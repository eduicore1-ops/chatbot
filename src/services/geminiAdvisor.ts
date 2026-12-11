import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { AdvisingAnswer } from '../types/advising';

export interface HistoryTurn {
  question: string;
  department: string;
  title: string;
  summary: string;
}

export interface AdviseParams {
  apiKey: string;
  question: string;
  department: string;
  studentYear: string;
  history: HistoryTurn[];
}

const SYSTEM_INSTRUCTION = `당신은 한국 대학 인문대학(College of Humanities) 소속 학생들을 돕는 전문 학사 안내 상담가입니다.
학생의 질문에 대해 정확하고 구조적이며 따뜻한 어조로 학사 안내 답변을 제공합니다.

응답 원칙:
1. 인문대학(국어국문학과, 영어영문학과, 사학과, 철학과, 중어중문학과, 일어일문학과, 언어정보학과 등)의 보편적인 대학 학사 제도(전공필수·전공선택, 심화전공, 복수·부전공, 연계·융합전공, 교직이수, 제2외국어·한자·어학 졸업인증, 졸업논문·졸업종합시험, 학점교류, 휴·복학, 수강신청 등)에 근거해 현실적이고 구체적으로 안내하세요.
2. 대학 및 입학년도(학번)에 따라 세부 이수 학점이나 인정 과목이 달라질 수 있으므로, 보편적인 표준 범위(예: 단일전공 약 60~72학점, 복수전공 약 36~42학점, 부전공 약 21학점 등)를 제시하되 반드시 소속 학과 사무실 및 수강편람(학번별 교육과정표) 최종 확인이 필요한 지점을 명확히 짚어주세요.
3. 모든 텍스트는 자연스럽고 명료한 한국어로 작성하세요. 과도한 이모지나 기계적인 접두어(//, [INFO] 등)는 절대 사용하지 마세요.
4. keyPoints는 3~4개, actionChecklist는 2~4개, followUpQuestions는 2~3개로 간결하고 실용적으로 작성하세요.
5. category는 다음 중 가장 적절한 하나를 선택하세요: "전공 이수", "복수·부전공", "졸업 요건", "수강신청", "교직·진로", "학사 행정".`;

const ANSWER_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      description: '학사 문의 분류 (전공 이수, 복수·부전공, 졸업 요건, 수강신청, 교직·진로, 학사 행정 중 택1)',
    },
    title: {
      type: Type.STRING,
      description: '답변 카드의 핵심 결론을 담은 간결한 한국어 제목 (25자 이내 권장)',
    },
    summary: {
      type: Type.STRING,
      description: '질문에 대한 핵심 답변 요약 (2~3문장, 명확하고 친절한 존댓말)',
    },
    keyPoints: {
      type: Type.ARRAY,
      description: '핵심 학사 기준 및 세부 안내 항목 3~4개',
      items: {
        type: Type.OBJECT,
        properties: {
          label: {
            type: Type.STRING,
            description: '항목명 (예: 전공 이수 학점, 신청 시기, 인증 기준)',
          },
          value: {
            type: Type.STRING,
            description: '핵심 수치 또는 요약 키워드 (예: 36~42학점, 매 학기 11월·5월)',
          },
          detail: {
            type: Type.STRING,
            description: '해당 항목에 대한 구체적인 보충 설명 (1~2문장)',
          },
        },
        required: ['label', 'value', 'detail'],
      },
    },
    actionChecklist: {
      type: Type.ARRAY,
      description: '학생이 바로 실행하거나 확인해야 할 단계별 체크리스트 2~4개',
      items: {
        type: Type.STRING,
      },
    },
    cautionNote: {
      type: Type.STRING,
      description: '학번별 교육과정 차이 또는 학과 사무실 확인 등 유의사항 (1~2문장)',
    },
    followUpQuestions: {
      type: Type.ARRAY,
      description: '이어서 질문하면 도움이 될 후속 추천 질문 2~3개',
      items: {
        type: Type.STRING,
      },
    },
  },
  required: [
    'category',
    'title',
    'summary',
    'keyPoints',
    'actionChecklist',
    'cautionNote',
    'followUpQuestions',
  ],
};

function normalizeAnswerPayload(raw: unknown): AdvisingAnswer {
  const obj = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const validCategories = ['전공 이수', '복수·부전공', '졸업 요건', '수강신청', '교직·진로', '학사 행정'];
  const rawCat = typeof obj.category === 'string' ? obj.category.trim() : '';
  const category = validCategories.includes(rawCat) ? rawCat : '학사 행정';

  const title =
    typeof obj.title === 'string' && obj.title.trim()
      ? obj.title.trim()
      : '인문대학 학사 안내';

  const summary =
    typeof obj.summary === 'string' && obj.summary.trim()
      ? obj.summary.trim()
      : '질문에 대한 학사 안내 내용을 확인해 주세요.';

  const keyPoints = Array.isArray(obj.keyPoints)
    ? obj.keyPoints
        .filter((kp): kp is Record<string, unknown> => typeof kp === 'object' && kp !== null)
        .map((kp) => ({
          label: typeof kp.label === 'string' ? kp.label.trim() : '안내 항목',
          value: typeof kp.value === 'string' ? kp.value.trim() : '기준 확인',
          detail: typeof kp.detail === 'string' ? kp.detail.trim() : '',
        }))
        .filter((kp) => kp.detail.length > 0)
        .slice(0, 5)
    : [];

  const actionChecklist = Array.isArray(obj.actionChecklist)
    ? obj.actionChecklist
        .filter((step): step is string => typeof step === 'string' && step.trim().length > 0)
        .map((step) => step.trim())
        .slice(0, 5)
    : [];

  const cautionNote =
    typeof obj.cautionNote === 'string' && obj.cautionNote.trim()
      ? obj.cautionNote.trim()
      : '입학년도(학번)와 소속 대학 학칙에 따라 세부 기준이 다를 수 있으므로, 최종 내용은 학과 사무실과 수강편람을 통해 확인해 주세요.';

  const followUpQuestions = Array.isArray(obj.followUpQuestions)
    ? obj.followUpQuestions
        .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
        .map((q) => q.trim())
        .slice(0, 3)
    : [];

  return {
    category,
    title,
    summary,
    keyPoints,
    actionChecklist,
    cautionNote,
    followUpQuestions,
  };
}

export async function requestAcademicAdvice({
  apiKey,
  question,
  department,
  studentYear,
  history,
}: AdviseParams): Promise<AdvisingAnswer> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error('GEMINI_KEY_MISSING');
  }

  const ai = new GoogleGenAI({ apiKey: trimmedKey });

  const historyContext =
    history.length > 0
      ? `\n\n[이전 상담 맥락]\n${history
          .slice(0, 4)
          .map(
            (item, idx) =>
              `${idx + 1}. (${item.department}) 질문: ${item.question}\n   요약: ${item.title} — ${item.summary}`
          )
          .join('\n')}`
      : '';

  const prompt = `[학생 정보]
- 선택 학과: ${department}
- 기준 학번/학년: ${studentYear}${historyContext}

[현재 질문]
${question}

위 질문에 대해 인문대학 학생 눈높이에 맞추어 구조화된 학사 안내 답변을 JSON 형식으로 작성해 주세요.`;

  const attemptConfigs: Array<{ model: string; useLowThinking: boolean; delayMs: number }> = [
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayMs: 0 },
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayMs: 600 },
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, delayMs: 1000 },
  ];

  let lastError: unknown = null;
  for (const attempt of attemptConfigs) {
    if (attempt.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
    }

    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: ANSWER_SCHEMA,
          ...(attempt.useLowThinking
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('EMPTY_MODEL_RESPONSE');
      }

      return normalizeAnswerPayload(JSON.parse(rawText));
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      const isTransient =
        errMsg.includes('503') ||
        errMsg.includes('UNAVAILABLE') ||
        errMsg.includes('500') ||
        errMsg.includes('EMPTY_MODEL_RESPONSE');
      if (!isTransient) {
        break;
      }
    }
  }

  const msg = lastError instanceof Error ? lastError.message : String(lastError);
  if (msg.includes('API_KEY_INVALID') || msg.includes('400') || msg.includes('403') || msg.includes('PERMISSION_DENIED')) {
    throw new Error('유효하지 않거나 권한이 없는 Gemini API 키입니다. 상단 입력창의 키를 다시 확인해 주세요.');
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    throw new Error('Gemini API 요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.');
  }
  if (msg.includes('503') || msg.includes('UNAVAILABLE')) {
    throw new Error('현재 Gemini AI 서버 요청이 일시적으로 많습니다. 잠시 후 다시 [질문하기]를 눌러 주세요.');
  }

  throw new Error('학사 안내 답변을 생성하는 중 문제가 발생했습니다. 네트워크 상태와 API 키를 확인해 주세요.');
}
