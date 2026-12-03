import type { ReportCategory } from "./constants";

export interface ReportRow {
  report_id: number;
  title: string;
  category_code: ReportCategory;
  revision: number;
  index_status: "pending" | "ready" | "failed";
  embedding_fresh: boolean;
  editable: boolean;
}

export interface ReportList {
  rows: ReportRow[];
  total: number;
  page: number;
  page_size: number;
}

export interface ReportDetail extends ReportRow {
  author: string;
  content: string;
  overview: string;
  details: Record<string, string>;
  active_version_no?: number | null;
}

export interface ReportDraft {
  category_code: ReportCategory;
  title: string;
  author: string;
  content: string;
  overview: string;
  details: Record<string, string>;
}

export interface ReportUpdate extends ReportDraft {
  revision: number;
}

export interface ReportListParams {
  category_code?: ReportCategory;
  keyword?: string;
  page: number;
  page_size: number;
}
