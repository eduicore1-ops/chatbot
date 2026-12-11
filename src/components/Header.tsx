interface HeaderProps {
  onNewQuestion: () => void;
}

export function Header({ onNewQuestion }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E4DFD5] bg-[#F8F6F1]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#ask-desk"
          className="font-serif text-lg font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B5C]"
        >
          인문대학 학사안내실
        </a>

        <nav
          aria-label="주요 메뉴"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]"
        >
          <a
            href="#ask-desk"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1917] hover:underline underline-offset-4"
          >
            학사 질문
          </a>
          <a
            href="#answer-cards"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1917] hover:underline underline-offset-4"
          >
            답변 카드
          </a>
          <a
            href="#department-guide"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1917] hover:underline underline-offset-4"
          >
            이수 기준표
          </a>
          <a
            href="#academic-calendar"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1917] hover:underline underline-offset-4"
          >
            학사 일정
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewQuestion}
            className="rounded-lg bg-[#1B3B5C] px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#142C46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B5C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            새 질문 작성
          </button>
        </div>
      </div>
    </header>
  );
}
