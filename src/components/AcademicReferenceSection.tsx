import { ACADEMIC_MILESTONES, CREDIT_REFERENCE_ROWS } from '../data/humanitiesData';

export function AcademicReferenceSection() {
  return (
    <div className="border-t border-[#E4DFD5] bg-white">
      {/* Credit & Track Reference Table */}
      <section
        id="department-guide"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#8C4A27]">이수 기준 요약</p>
          <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#1C1917] [text-wrap:balance]">
            인문대학 전공 트랙별 표준 학점 안내
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            아래 수치는 일반적인 한국 대학 인문대학의 표준 이수 범위입니다. 소속 대학 및 입학 학번별 수강편람에 따라 세부 학점이 다를 수 있습니다.
          </p>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-[#E4DFD5]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4DFD5] bg-[#F8F6F1] text-xs font-semibold text-[#57534E]">
                <th scope="col" className="px-5 py-3.5">
                  전공 이수 트랙
                </th>
                <th scope="col" className="px-5 py-3.5">
                  전공필수
                </th>
                <th scope="col" className="px-5 py-3.5">
                  전공선택 · 교직
                </th>
                <th scope="col" className="px-5 py-3.5">
                  총 전공 학점
                </th>
                <th scope="col" className="px-5 py-3.5">
                  비고
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] bg-white text-[#292524]">
              {CREDIT_REFERENCE_ROWS.map((row) => (
                <tr key={row.track} className="hover:bg-[#F8F6F1]/60">
                  <td className="px-5 py-4 font-semibold text-[#1C1917]">
                    {row.track}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs tabular-nums text-[#44403C]">
                    {row.majorRequired}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs tabular-nums text-[#44403C]">
                    {row.majorElective}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs font-semibold tabular-nums text-[#1B3B5C]">
                    {row.totalMajor}
                  </td>
                  <td className="px-5 py-4 text-xs leading-relaxed text-[#57534E]">
                    {row.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Academic Calendar Strip */}
      <section
        id="academic-calendar"
        className="border-t border-[#EFECE6] bg-[#F8F6F1]"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#8C4A27]">연간 학사 흐름</p>
            <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#1C1917] [text-wrap:balance]">
              인문대 학생이 놓치지 말아야 할 학사 일정
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ACADEMIC_MILESTONES.map((item, idx) => (
              <div
                key={item.period}
                className="rounded-xl border border-[#E4DFD5] bg-white p-5"
              >
                <div className="flex items-center justify-between text-xs text-[#6B655D]">
                  <span className="font-mono font-medium tabular-nums text-[#1B3B5C]">
                    0{idx + 1}
                  </span>
                  <span className="font-mono tabular-nums">{item.period}</span>
                </div>
                <h3 className="mt-3 font-serif text-base font-bold leading-snug text-[#1C1917]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
