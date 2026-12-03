export const REPORTS_BASE = "/api/v1/reports";

export const reportCategories = [
  { code: "DAILY_WORK", label: "일일업무" },
  { code: "EXPERIMENT", label: "실험" },
  { code: "RESEARCH_PLAN", label: "연구계획" },
  { code: "DATA_PROCESSING", label: "데이터 처리" },
  { code: "PROMPT", label: "프롬프트" },
  { code: "MEETING", label: "회의" },
] as const;

export type ReportCategory = (typeof reportCategories)[number]["code"];

export const reportCategoryLabel = (category: string) =>
  reportCategories.find(({ code }) => code === category)?.label ?? category;
