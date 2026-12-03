"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createReport, deleteReport, getReport, getReports, updateReport } from "./requests";
import type { ReportDraft, ReportListParams, ReportUpdate } from "./types";

export const reportsKeys = {
  all: ["reports"] as const,
  lists: () => [...reportsKeys.all, "list"] as const,
  list: (params: ReportListParams) => [...reportsKeys.lists(), params] as const,
  details: () => [...reportsKeys.all, "detail"] as const,
  detail: (reportId: number) => [...reportsKeys.details(), reportId] as const,
};

export function useReportsQuery(params: ReportListParams) {
  return useQuery({
    queryKey: reportsKeys.list(params),
    queryFn: () => getReports(params),
  });
}

export function useReportQuery(reportId: number | null) {
  return useQuery({
    queryKey: reportsKeys.detail(reportId ?? 0),
    queryFn: () => getReport(reportId as number),
    enabled: reportId !== null,
  });
}

export function useCreateReportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draft: ReportDraft) => createReport(draft),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportsKeys.lists() }),
  });
}

export function useUpdateReportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, update }: { reportId: number; update: ReportUpdate }) =>
      updateReport(reportId, update),
    onSuccess: (report) => {
      queryClient.setQueryData(reportsKeys.detail(report.report_id), report);
      queryClient.invalidateQueries({ queryKey: reportsKeys.lists() });
    },
  });
}

export function useDeleteReportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, revision }: { reportId: number; revision: number }) =>
      deleteReport(reportId, revision),
    onSuccess: (_result, { reportId }) => {
      queryClient.removeQueries({ queryKey: reportsKeys.detail(reportId) });
      queryClient.invalidateQueries({ queryKey: reportsKeys.lists() });
    },
  });
}
