export interface AdvisingKeyPoint {
  label: string;
  value: string;
  detail: string;
}

export interface AdvisingAnswer {
  category: string;
  title: string;
  summary: string;
  keyPoints: AdvisingKeyPoint[];
  actionChecklist: string[];
  cautionNote: string;
  followUpQuestions: string[];
}

export interface AdvisingCardItem {
  id: string;
  question: string;
  department: string;
  createdAt: string;
  answer: AdvisingAnswer;
  checkedSteps: boolean[];
  saved?: boolean;
}

export interface DepartmentOption {
  id: string;
  name: string;
  code: string;
  focus: string;
}

export interface QuickPrompt {
  id: string;
  category: string;
  question: string;
  departmentId?: string;
}
