import { useState } from 'react';
import { Bookmark, Check, Copy, Trash2 } from 'lucide-react';
import type { AdvisingCardItem } from '../types/advising';

interface AnswerCardProps {
  item: AdvisingCardItem;
  cardNumber: string;
  isLoading: boolean;
  onToggleCheck: (cardId: string, stepIndex: number) => void;
  onToggleSave: (cardId: string) => void;
  onDeleteCard: (cardId: string) => void;
  onAskFollowUp: (question: string) => void;
}

export function AnswerCard({
  item,
  cardNumber,
  isLoading,
  onToggleCheck,
  onToggleSave,
  onDeleteCard,
  onAskFollowUp,
}: AnswerCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const { answer, question, department } = item;
    const text = [
      `[${answer.category} · ${department}] ${answer.title}`,
      `질문: ${question}`,
      '',
      answer.summary,
      '',
      ...answer.keyPoints.map((kp) => `- ${kp.label} (${kp.value}): ${kp.detail}`),
      '',
      '확인 체크리스트:',
      ...answer.actionChecklist.map((step) => `• ${step}`),
      '',
      `유의사항: ${answer.cautionNote}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const timeString = new Date(item.createdAt).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const completedCount = item.checkedSteps.filter(Boolean).length;
  const totalSteps = item.answer.actionChecklist.length;

  return (
    <article className="rounded-xl border border-[#E4DFD5] bg-white p-6 transition-colors sm:p-8">
      {/* Top Metadata & Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE6] pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B655D]">
          <span className="font-mono font-medium tabular-nums text-[#1B3B5C]">
            {cardNumber}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#8C4A27]">{item.answer.category}</span>
          <span aria-hidden="true">·</span>
          <span>{item.department}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={item.createdAt} className="font-mono tabular-nums">
            {timeString}
          </time>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-2.5 py-1.5 text-xs font-medium text-[#44403C] transition-colors hover:border-[#C9C1B3] hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#14532D]" aria-hidden="true" />
                <span className="text-[#14532D]">복사됨</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>복사</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(item.id)}
            aria-pressed={Boolean(item.saved)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5C] whitespace-nowrap shrink-0 cursor-pointer ${
              item.saved
                ? 'border-[#1B3B5C] bg-[#1B3B5C] text-white'
                : 'border-[#E4DFD5] bg-[#F8F6F1] text-[#44403C] hover:border-[#C9C1B3] hover:text-[#1C1917]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{item.saved ? '저장됨' : '저장'}</span>
          </button>

          <button
            type="button"
            onClick={() => onDeleteCard(item.id)}
            aria-label="이 답변 카드 삭제"
            className="inline-flex items-center justify-center rounded-md border border-transparent p-1.5 text-[#78716C] transition-colors hover:border-[#E4DFD5] hover:bg-[#F8F6F1] hover:text-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5C] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Original Question */}
      <div className="mt-4">
        <p className="text-sm font-medium text-[#57534E]">
          <span className="mr-1.5 font-serif font-bold text-[#1B3B5C]">Q.</span>
          {item.question}
        </p>
      </div>

      {/* Answer Card Title & Summary */}
      <div className="mt-3">
        <h3 className="font-serif text-xl font-bold leading-snug text-[#1C1917] sm:text-2xl [text-wrap:balance]">
          {item.answer.title}
        </h3>
        <p className="mt-3 max-w-prose whitespace-pre-line text-base leading-relaxed text-[#292524]">
          {item.answer.summary}
        </p>
      </div>

      {/* Structured Key Points */}
      {item.answer.keyPoints.length > 0 && (
        <div className="mt-7 border-t border-[#EFECE6] pt-5">
          <h4 className="text-xs font-semibold tracking-wide text-[#6B655D]">
            주요 안내 기준
          </h4>
          <dl className="mt-3 divide-y divide-[#EFECE6]">
            {item.answer.keyPoints.map((kp, idx) => (
              <div
                key={`${item.id}-kp-${idx}`}
                className="grid grid-cols-1 gap-1.5 py-3 first:pt-1 last:pb-1 sm:grid-cols-12 sm:gap-4"
              >
                <dt className="text-sm font-semibold text-[#1C1917] sm:col-span-4">
                  {kp.label}
                </dt>
                <dd className="sm:col-span-8">
                  <div className="font-mono text-sm font-medium tabular-nums text-[#1B3B5C]">
                    {kp.value}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#57534E]">
                    {kp.detail}
                  </p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Action Checklist */}
      {item.answer.actionChecklist.length > 0 && (
        <div className="mt-6 border-t border-[#EFECE6] pt-5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold tracking-wide text-[#6B655D]">
              확인 체크리스트
            </h4>
            <span className="font-mono text-xs tabular-nums text-[#6B655D]">
              {completedCount}/{totalSteps} 완료
            </span>
          </div>
          <ul className="mt-3 space-y-2">
            {item.answer.actionChecklist.map((step, idx) => {
              const checked = Boolean(item.checkedSteps[idx]);
              return (
                <li key={`${item.id}-step-${idx}`}>
                  <button
                    type="button"
                    onClick={() => onToggleCheck(item.id, idx)}
                    aria-pressed={checked}
                    className="flex w-full items-start gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-[#F8F6F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5C] cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        checked
                          ? 'border-[#1B3B5C] bg-[#1B3B5C] text-white'
                          : 'border-[#C9C1B3] bg-white'
                      }`}
                      aria-hidden="true"
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <span
                      className={`text-sm leading-relaxed ${
                        checked ? 'text-[#8A837A] line-through' : 'text-[#292524]'
                      }`}
                    >
                      {step}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Caution Note */}
      <div className="mt-6 rounded-lg border border-[#E4DFD5] bg-[#F8F6F1] px-4 py-3.5">
        <p className="text-xs font-semibold text-[#8C4A27]">학과 및 학번별 확인 사항</p>
        <p className="mt-1 text-sm leading-relaxed text-[#44403C]">
          {item.answer.cautionNote}
        </p>
      </div>

      {/* Follow-up Questions */}
      {item.answer.followUpQuestions.length > 0 && (
        <div className="mt-6 border-t border-[#EFECE6] pt-5">
          <h4 className="text-xs font-semibold tracking-wide text-[#6B655D]">
            이어서 물어보기
          </h4>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {item.answer.followUpQuestions.map((followUp, idx) => (
              <button
                key={`${item.id}-fu-${idx}`}
                type="button"
                disabled={isLoading}
                onClick={() => onAskFollowUp(followUp)}
                className="rounded-lg border border-[#E4DFD5] bg-[#F8F6F1] px-3 py-2 text-left text-xs font-medium text-[#292524] transition-colors hover:border-[#1B3B5C] hover:bg-white hover:text-[#1B3B5C] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5C] cursor-pointer"
              >
                {followUp}
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
