import type { DepartmentOption, QuickPrompt } from '../types/advising';

export const DEPARTMENTS: DepartmentOption[] = [
  {
    id: 'all',
    name: '인문대학 공통',
    code: 'HUM',
    focus: '전공 이수·다전공·졸업 공통 규정',
  },
  {
    id: 'kor',
    name: '국어국문학과',
    code: 'KOR',
    focus: '국어학·고전문학·현대문학·창작',
  },
  {
    id: 'eng',
    name: '영어영문학과',
    code: 'ENG',
    focus: '영어학·영미문학·번역·실용영어',
  },
  {
    id: 'his',
    name: '사학과',
    code: 'HIS',
    focus: '한국사·동양사·서양사·사료강독',
  },
  {
    id: 'phi',
    name: '철학과',
    code: 'PHI',
    focus: '동서양철학·논리학·윤리학',
  },
  {
    id: 'chn',
    name: '중어중문학과',
    code: 'CHN',
    focus: '중국어학·고전산문·현대문학',
  },
  {
    id: 'jpn',
    name: '일어일문학과',
    code: 'JPN',
    focus: '일본어학·일본문학·일본문화',
  },
  {
    id: 'lin',
    name: '언어정보학과',
    code: 'LIN',
    focus: '일반언어학·코퍼스·전산언어',
  },
];

export const STUDENT_YEARS = [
  '전체 학번',
  '2026학번 (1학년)',
  '2025학번 (2학년)',
  '2024학번 (3학년)',
  '2023학번 이상 (4학년)',
];

export const QUICK_PROMPTS: QuickPrompt[] = [
  {
    id: 'qp-1',
    category: '전공 이수',
    question: '단일전공(심화전공)과 복수전공을 선택할 때 전공필수·전공선택 이수 학점 차이가 어떻게 되나요?',
  },
  {
    id: 'qp-2',
    category: '복수·부전공',
    question: '인문대 학생이 타 단과대(경영·미디어·소프트웨어) 복수전공이나 부전공을 신청할 때 성적 기준과 시기가 궁금합니다.',
  },
  {
    id: 'qp-3',
    category: '졸업 요건',
    question: '졸업논문 대신 외국어 공인성적(TOEIC·JLPT·HSK 등)이나 졸업종합시험으로 대체할 수 있나요?',
  },
  {
    id: 'qp-4',
    category: '교직·진로',
    question: '인문대학 교직이수 선발 기준(평점, 신청 학기)과 교직 적성·인성 검사 요건을 알려주세요.',
  },
];

export interface CreditReferenceRow {
  track: string;
  majorRequired: string;
  majorElective: string;
  totalMajor: string;
  note: string;
}

export const CREDIT_REFERENCE_ROWS: CreditReferenceRow[] = [
  {
    track: '심화전공 (단일전공)',
    majorRequired: '18 – 24학점',
    majorElective: '36 – 48학점',
    totalMajor: '60 – 72학점',
    note: '부·복수전공 미이수 시 졸업 필수 트랙',
  },
  {
    track: '주전공 + 복수전공',
    majorRequired: '15 – 21학점',
    majorElective: '21 – 27학점',
    totalMajor: '각 36 – 42학점',
    note: '주전공과 복수전공 학과 모두 졸업요건 충족 필요',
  },
  {
    track: '주전공 + 부전공',
    majorRequired: '18 – 24학점',
    majorElective: '부전공 21학점',
    totalMajor: '주 48+ / 부 21학점',
    note: '부전공은 학위 수여가 아닌 이수 인정 표기',
  },
  {
    track: '교직이수 과정',
    majorRequired: '기본이수과목 포함',
    majorElective: '교직과목 22학점',
    totalMajor: '전공 50+ / 교직 22학점',
    note: '2학년 1~2학기 신청, 교직 적·인성 검사 및 교육봉사 필수',
  },
];

export interface AcademicMilestone {
  period: string;
  title: string;
  detail: string;
}

export const ACADEMIC_MILESTONES: AcademicMilestone[] = [
  {
    period: '1월 · 7월',
    title: '예비 수강신청 및 교육과정 열람',
    detail: '학번별 전공필수 지정 과목과 선수과목 여부를 수강편람에서 먼저 확인합니다.',
  },
  {
    period: '2월 · 8월',
    title: '정규 수강신청 및 정정 기간',
    detail: '타 학과 전공 인정 교과목 및 교양 필수 이수 영역 배분을 점검합니다.',
  },
  {
    period: '5월 · 11월',
    title: '복수전공 · 부전공 · 연계전공 신청',
    detail: '직전 학기까지의 이수 학점과 평점평균(GPA) 기준으로 다전공 지원이 진행됩니다.',
  },
  {
    period: '4월 · 10월',
    title: '졸업예정자 예비사정 및 논문·인증 제출',
    detail: '졸업논문 계획서, 어학 공인성적표, 한자·전산 인증 서류를 학과 사무실에 제출합니다.',
  },
];
