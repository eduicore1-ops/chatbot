import { useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, KeyRound, Loader2, Trash2 } from 'lucide-react';
import { DEPARTMENTS, QUICK_PROMPTS, STUDENT_YEARS } from '../data/humanitiesData';

interface QuestionComposerProps {
  question: string;
  onQuestionChange: (value: string) => void;
  selectedDepartmentId: string;
  onSelectDepartment: (id: string) => void;
  selectedYear: string;
  onSelectYear: (year: string) => void;
  hasApiKey: boolean;
  onSaveApiKey: (key: string) => void;
  onClearApiKey: () => void;
  apiKeyInputRef: RefObject<HTMLInputElement | null>;
  isLoading: boolean;
  errorMessage: string | null;
  onSubmit: (customQuestion?: string) => void;
  inputRef: RefObject<HTMLTextAreaElement | null>;
}

export function QuestionComposer({
  question,
  onQuestionChange,
  selectedDepartmentId,
  onSelectDepartment,
  selectedYear,
  onSelectYear,
  hasApiKey,
  onSaveApiKey,
  onClearApiKey,
  apiKeyInputRef,
  isLoading,
  errorMessage,
  onSubmit,
  inputRef,
}: QuestionComposerProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [keyDraft, setKeyDraft] = useState('');
  const [keyNotice, setKeyNotice] = useState<string | null>(null);
  const activeDept = DEPARTMENTS.find((d) => d.id === selectedDepartmentId) ?? DEPARTMENTS[0];

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (!isLoading && question.trim()) {
        onSubmit();
      }
    }
  };

  const handleSaveKeySubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = keyDraft.trim();
    if (!trimmed) {
      setKeyNotice('Gemini API 키를 입력해 주세요.');
      return;
    }
    onSaveApiKey(trimmed);
    setKeyDraft('');
    setKeyNotice('현재 탭의 sessionStorage에 임시 저장되었습니다.');
  };

  const handleClearKey = () => {
    onClearApiKey();
    setKeyDraft('');
    setKeyNotice('저장된 API 키를 삭제했습니다.');
  };

  return (
    <section
      id="ask-desk"
      className="border-b border-[#E4DFD5] bg-[#F8F6F1] pt-8 pb-10 sm:pt-10 sm:pb-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-wide text-[#6B655D]">
            인문대학 전공·학사 안내 데스크 · {activeDept.name}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold leading-snug tracking-tight text-[#1C1917] sm:text-4xl [text-wrap:balance]">
            전공 이수부터 졸업 요건까지,
            <br className="hidden sm:inline" /> 궁금한 학사 규정을 질문해 보세요
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#57534E]">
            소속 학과와 학번을 선택한 뒤 질문을 입력하면 핵심 기준과 확인 체크리스트를 한눈에 볼 수 있는 답변 카드로 정리해 드립니다.
          </p>
        </div>

        {/* Gemini API Key Bar (Password-masked + sessionStorage) */}
        <div className="mt-6 rounded-xl border border-[#E4DFD5] bg-white p-4 sm:px-5 sm:py-4">
          <form
            onSubmit={handleSaveKeySubmit}
            className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
          >
            <div className="flex items-start gap-2.5 md:items-center">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B5C] md:mt-0" aria-hidden="true" />
              <div className="text-xs leading-relaxed">
                <label
                  htmlFor="gemini-api-key-input"
                  className="font-semibold text-[#1C1917]"
                >
                  본인 Gemini API 키 설정
                </label>
                <span className="mx-1.5 text-[#C9C1B3]" aria-hidden="true">·</span>
                {hasApiKey ? (
                  <span className="inline-flex items-center gap-1 font-medium text-[#14532D]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    입력됨 (sessionStorage 임시 보관 · 탭을 닫으면 사라짐)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-medium text-[#9A3412]">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    미입력 (브라우저 탭 종료 시 자동 삭제)
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <input
                ref={apiKeyInputRef}
                id="gemini-api-key-input"
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={keyDraft}
                onChange={(e) => {
                  setKeyDraft(e.target.value);
                  if (keyNotice) setKeyNotice(null);
                }}
                placeholder={hasApiKey ? '새 키로 변경하려면 입력' : 'Gemini API 키를 입력하세요'}
                className="w-full min-w-[220px] flex-1 rounded-lg border border-[#D8D1C5] bg-[#F8F6F1] px-3 py-2 text-xs text-[#1C1917] placeholder:text-[#9A9389] focus:border-[#1B3B5C] focus:bg-white focus:outline-none sm:w-64"
              />
              <button
                type="submit"
                disabled={!keyDraft.trim()}
                className="rounded-lg bg-[#1B3B5C] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#142C46] disabled:cursor-not-allowed disabled:bg-[#9E978E] whitespace-nowrap shrink-0 cursor-pointer"
              >
                임시 저장
              </button>
              {hasApiKey && (
                <button
                  type="button"
                  onClick={handleClearKey}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-xs font-medium text-[#57534E] transition-colors hover:border-[#991B1B]/40 hover:text-[#991B1B] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>키 삭제</span>
                </button>
              )}
            </div>
          </form>

          {!hasApiKey && (
            <p className="mt-2.5 border-t border-[#EFECE6] pt-2.5 text-xs leading-relaxed text-[#7C2D12]">
              안내: 아직 Gemini API 키가 입력되지 않았습니다. 위 입력창에 본인의 Gemini API 키를 입력해 주세요. 정적 웹페이지에서 직접 API를 호출하므로 공용 사이트에 공유할 때는 사용량 제한이 걸린 테스트 키 사용을 권장합니다.
            </p>
          )}
          {keyNotice && (
            <p className="mt-2 text-xs font-medium text-[#1B3B5C]">{keyNotice}</p>
          )}
        </div>

        {/* Department & Student Year Controls */}
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="소속 학과 선택"
              className="flex flex-wrap items-center gap-1.5"
            >
              {DEPARTMENTS.map((dept) => {
                const isActive = dept.id === selectedDepartmentId;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectDepartment(dept.id)}
                    className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5C] ${
                      isActive
                        ? 'bg-[#1B3B5C] text-white'
                        : 'border border-[#E4DFD5] bg-white text-[#44403C] hover:border-[#C9C1B3] hover:text-[#1C1917]'
                    }`}
                  >
                    {dept.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="student-year-select" className="text-xs font-medium text-[#6B655D] whitespace-nowrap">
                기준 학번
              </label>
              <select
                id="student-year-select"
                value={selectedYear}
                onChange={(e) => onSelectYear(e.target.value)}
                className="rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-xs font-medium text-[#1C1917] focus:border-[#1B3B5C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5C]/20 cursor-pointer"
              >
                {STUDENT_YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-xs text-[#6B655D]">
            선택 전공 영역: <span className="font-medium text-[#44403C]">{activeDept.focus}</span>
          </p>
        </div>

        {/* Primary Question Input Box + [질문하기] Button */}
        <form
          ref={formRef}
          onSubmit={handleFormSubmit}
          className="mt-5 rounded-xl border border-[#D8D1C5] bg-white p-4 shadow-xs transition-colors focus-within:border-[#1B3B5C] sm:p-5"
        >
          <label htmlFor="academic-question-input" className="sr-only">
            전공 학사 질문 입력창
          </label>
          <textarea
            ref={inputRef}
            id="academic-question-input"
            rows={3}
            value={question}
            onChange={(e) => onQuestionChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="예: 국어국문학과 복수전공 시 전공필수 학점은 몇 학점인가요? 또는 졸업논문 대체 기준이 궁금합니다."
            disabled={isLoading}
            className="w-full resize-none bg-transparent text-base leading-relaxed text-[#1C1917] placeholder:text-[#9A9389] focus:outline-none disabled:opacity-60"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0ECE4] pt-3">
            <span className="text-xs text-[#6B655D]">
              Enter로 바로 질문 · Shift+Enter로 줄바꿈
            </span>

            <button
              type="submit"
              disabled={isLoading || !question.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B3B5C] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#142C46] disabled:cursor-not-allowed disabled:bg-[#9E978E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>답변 정리 중</span>
                </>
              ) : (
                <>
                  <span>질문하기</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>

        {errorMessage && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
          >
            <span className="font-semibold">안내: </span>
            {errorMessage}
          </div>
        )}

        {/* Quick Clickable Questions */}
        <div className="mt-6">
          <p className="text-xs font-medium text-[#6B655D]">자주 묻는 학사 질문</p>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={isLoading}
                onClick={() => onSubmit(item.question)}
                className="group flex flex-col items-start rounded-lg border border-[#E4DFD5] bg-white/80 px-4 py-3 text-left transition-colors duration-150 hover:border-[#1B3B5C]/50 hover:bg-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5C] cursor-pointer"
              >
                <span className="text-xs font-medium text-[#8C4A27]">{item.category}</span>
                <span className="mt-1 text-sm leading-snug text-[#292524] group-hover:text-[#1B3B5C]">
                  {item.question}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
