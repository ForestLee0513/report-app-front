import { api } from "@/lib/axios";
import { REPORTS_BASE } from "./constants";
import type { ReportDetail, ReportDraft, ReportList, ReportListParams, ReportUpdate } from "./types";

export async function getReports(params: ReportListParams) {
  const { data } = await api.get<ReportList>(REPORTS_BASE, { params });
  return data;
}

export async function getReport(reportId: number) {
  const { data } = await api.get<ReportDetail>(`${REPORTS_BASE}/${reportId}`);
  return data;
}

export async function createReport(draft: ReportDraft) {
  const { data } = await api.post<ReportDetail>(REPORTS_BASE, draft);
  return data;
}

export async function updateReport(reportId: number, update: ReportUpdate) {
  const { data } = await api.put<ReportDetail>(`${REPORTS_BASE}/${reportId}`, update);
  return data;
}

export async function deleteReport(reportId: number, revision: number) {
  const { data } = await api.delete<{ report_id: number; deleted: true }>(`${REPORTS_BASE}/${reportId}`, {
    params: { revision },
  });
  return data;
}
