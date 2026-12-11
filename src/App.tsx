import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Loader2 } from 'lucide-react';
import { Header } from './components/Header';
import { QuestionComposer } from './components/QuestionComposer';
import { AnswerCard } from './components/AnswerCard';
import { AcademicReferenceSection } from './components/AcademicReferenceSection';
import { DEPARTMENTS, QUICK_PROMPTS, STUDENT_YEARS } from './data/humanitiesData';
import { requestAcademicAdvice } from './services/geminiAdvisor';
import type { AdvisingCardItem } from './types/advising';

const CARDS_STORAGE_KEY = 'humanities_advising_cards_v1';
const API_KEY_SESSION_KEY = 'humanities_gemini_api_key';

function loadStoredCards(): AdvisingCardItem[] {
  try {
    const raw = localStorage.getItem(CARDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSessionApiKey(): string {
  try {
    return sessionStorage.getItem(API_KEY_SESSION_KEY) ?? '';
  } catch {
    return '';
  }
}

export default function App() {
  const [cards, setCards] = useState<AdvisingCardItem[]>(() => loadStoredCards());
  const [apiKey, setApiKey] = useState<string>(() => loadSessionApiKey());
  const [question, setQuestion] = useState('');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>(STUDENT_YEARS[0]);

  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const apiKeyInputRef = useRef<HTMLInputElement | null>(null);
  const cardsSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(cards));
    } catch {
      // Ignore storage quota errors
    }
  }, [cards]);

  const activeDepartment = useMemo(
    () => DEPARTMENTS.find((d) => d.id === selectedDepartmentId) ?? DEPARTMENTS[0],
    [selectedDepartmentId]
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const card of cards) {
      if (card.answer.category) {
        set.add(card.answer.category);
      }
    }
    return Array.from(set);
  }, [cards]);

  const filteredCards = useMemo(() => {
    if (activeFilter === 'all') return cards;
    if (activeFilter === 'saved') return cards.filter((c) => c.saved);
    return cards.filter((c) => c.answer.category === activeFilter);
  }, [cards, activeFilter]);

  const handleSaveApiKey = (nextKey: string) => {
    try {
      sessionStorage.setItem(API_KEY_SESSION_KEY, nextKey);
    } catch {
      // Ignore sessionStorage errors
    }
    setApiKey(nextKey);
    setErrorMessage(null);
  };

  const handleClearApiKey = () => {
    try {
      sessionStorage.removeItem(API_KEY_SESSION_KEY);
    } catch {
      // Ignore sessionStorage errors
    }
    setApiKey('');
  };

  const handleFocusComposer = () => {
    setErrorMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      inputRef.current?.focus();
    }, 180);
  };

  const handleSubmitQuestion = async (customQuestion?: string) => {
    const targetQuestion = (customQuestion ?? question).trim();
    if (!targetQuestion) {
      setErrorMessage('질문 내용을 입력한 뒤 [질문하기]를 눌러 주세요.');
      inputRef.current?.focus();
      return;
    }
    if (isLoading) return;

    const currentKey = (apiKey || loadSessionApiKey()).trim();
    if (!currentKey) {
      setErrorMessage(
        'Gemini API 키가 입력되지 않았습니다. 상단의 [본인 Gemini API 키 설정] 입력창에 키를 입력하고 [임시 저장]을 눌러 주세요.'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        apiKeyInputRef.current?.focus();
      }, 180);
      return;
    }

    if (customQuestion) {
      setQuestion(customQuestion);
    }

    setErrorMessage(null);
    setIsLoading(true);
    setPendingQuestion(targetQuestion);

    try {
      const historyPayload = cards.slice(0, 3).map((c) => ({
        question: c.question,
        department: c.department,
        title: c.answer.title,
        summary: c.answer.summary,
      }));

      const answer = await requestAcademicAdvice({
        apiKey: currentKey,
        question: targetQuestion,
        department: activeDepartment.name,
        studentYear: selectedYear,
        history: historyPayload,
      });

      const newCard: AdvisingCardItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        question: targetQuestion,
        department: activeDepartment.name,
        createdAt: new Date().toISOString(),
        answer,
        checkedSteps: new Array(answer.actionChecklist.length).fill(false),
        saved: false,
      };

      setCards((prev) => [newCard, ...prev]);
      setQuestion('');
      setActiveFilter('all');

      setTimeout(() => {
        cardsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : '요청 처리 중 문제가 발생했습니다.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
      setPendingQuestion(null);
    }
  };

  const handleToggleCheck = (cardId: string, stepIndex: number) => {
    setCards((prev) =>
      prev.map((card) => {
        if (card.id !== cardId) return card;
        const nextChecked = [...card.checkedSteps];
        nextChecked[stepIndex] = !nextChecked[stepIndex];
        return { ...card, checkedSteps: nextChecked };
      })
    );
  };

  const handleToggleSave = (cardId: string) => {
    setCards((prev) =>
      prev.map((card) =>
        card.id === cardId ? { ...card, saved: !card.saved } : card
      )
    );
  };

  const handleDeleteCard = (cardId: string) => {
    setCards((prev) => prev.filter((card) => card.id !== cardId));
  };

  const handleClearAll = () => {
    setCards([]);
    setActiveFilter('all');
  };

  const savedCount = cards.filter((c) => c.saved).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#1C1917]">
      <Header onNewQuestion={handleFocusComposer} />

      <main className="flex-1">
        <QuestionComposer
          question={question}
          onQuestionChange={setQuestion}
          selectedDepartmentId={selectedDepartmentId}
          onSelectDepartment={setSelectedDepartmentId}
          selectedYear={selectedYear}
          onSelectYear={setSelectedYear}
          hasApiKey={Boolean(apiKey.trim())}
          onSaveApiKey={handleSaveApiKey}
          onClearApiKey={handleClearApiKey}
          apiKeyInputRef={apiKeyInputRef}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onSubmit={handleSubmitQuestion}
          inputRef={inputRef}
        />

        {/* Answer Cards Section */}
        <section
          id="answer-cards"
          ref={cardsSectionRef}
          className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DFD5] pb-4">
            <div>
              <p className="text-xs font-medium text-[#8C4A27]">상담 답변 기록</p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#1C1917]">
                학사 안내 답변 카드{' '}
                <span className="font-mono text-lg font-medium tabular-nums text-[#6B655D]">
                  ({cards.length})
                </span>
              </h2>
            </div>

            {cards.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="tablist"
                  aria-label="답변 카드 분류 필터"
                  className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E4DFD5] bg-white p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === 'all'}
                    onClick={() => setActiveFilter('all')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeFilter === 'all'
                        ? 'bg-[#1B3B5C] text-white'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    전체
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === 'saved'}
                    onClick={() => setActiveFilter('saved')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeFilter === 'saved'
                        ? 'bg-[#1B3B5C] text-white'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    저장됨 ({savedCount})
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={activeFilter === cat}
                      onClick={() => setActiveFilter(cat)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeFilter === cat
                          ? 'bg-[#1B3B5C] text-white'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleClearAll}
                  className="rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-xs font-medium text-[#57534E] transition-colors hover:border-[#C9C1B3] hover:text-[#991B1B] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  기록 비우기
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-6">
            {/* Live Loading Card */}
            {isLoading && pendingQuestion && (
              <div
                aria-live="polite"
                className="rounded-xl border border-[#1B3B5C]/30 bg-white p-6 sm:p-8"
              >
                <div className="flex items-center gap-2.5 text-xs font-medium text-[#1B3B5C]">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{activeDepartment.name} 학사 안내 답변 카드를 작성하고 있습니다</span>
                </div>
                <p className="mt-3 text-sm font-medium text-[#57534E]">
                  <span className="mr-1.5 font-serif font-bold text-[#1B3B5C]">Q.</span>
                  {pendingQuestion}
                </p>
                <div className="mt-5 space-y-3">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-[#EFECE6]" />
                  <div className="h-4 w-full animate-pulse rounded bg-[#F5F2EC]" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-[#F5F2EC]" />
                </div>
              </div>
            )}

            {/* Empty State Card */}
            {!isLoading && filteredCards.length === 0 && (
              <div className="rounded-xl border border-[#E4DFD5] bg-white p-8 sm:p-10">
                <div className="max-w-xl">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DFD5] bg-[#F8F6F1] text-[#1B3B5C]">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-bold text-[#1C1917]">
                    {activeFilter === 'saved'
                      ? '저장해 둔 답변 카드가 아직 없습니다'
                      : '첫 학사 질문을 입력해 보세요'}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                    {activeFilter === 'saved'
                      ? '답변 카드 상단의 [저장] 버튼을 누르면 중요한 전공 요건 카드를 모아볼 수 있습니다.'
                      : '상단에서 본인의 Gemini API 키를 임시 저장한 뒤 질문 입력창에 궁금한 내용을 입력하고 [질문하기] 버튼을 누르면 구조화된 답변 카드가 이곳에 생성됩니다.'}
                  </p>

                  {activeFilter === 'all' && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {QUICK_PROMPTS.slice(0, 2).map((qp) => (
                        <button
                          key={qp.id}
                          type="button"
                          onClick={() => handleSubmitQuestion(qp.question)}
                          className="rounded-lg border border-[#E4DFD5] bg-[#F8F6F1] px-3.5 py-2 text-xs font-medium text-[#1B3B5C] transition-colors hover:border-[#1B3B5C] hover:bg-white cursor-pointer"
                        >
                          예시 질문: {qp.category} 물어보기
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Rendered Answer Cards */}
            {filteredCards.map((card, idx) => {
              const orderNumber = String(filteredCards.length - idx).padStart(2, '0');
              return (
                <AnswerCard
                  key={card.id}
                  item={card}
                  cardNumber={orderNumber}
                  isLoading={isLoading}
                  onToggleCheck={handleToggleCheck}
                  onToggleSave={handleToggleSave}
                  onDeleteCard={handleDeleteCard}
                  onAskFollowUp={(followUp) => handleSubmitQuestion(followUp)}
                />
              );
            })}
          </div>
        </section>

        <AcademicReferenceSection />
      </main>

      <footer className="border-t border-[#E4DFD5] bg-[#F8F6F1]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-[#6B655D] sm:px-6 lg:px-8">
          <p className="font-serif font-medium text-[#44403C]">
            인문대학 학사안내실
          </p>
          <p>
            본 안내 내용은 일반 대학 학사 기준을 바탕으로 정리되었으며, 최종 졸업 사정 기준은 소속 학과 사무실 및 수강편람을 확인해 주세요.
          </p>
        </div>
      </footer>
    </div>
  );
}
