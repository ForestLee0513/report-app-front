"use client";

import Image from "next/image";
import { isAxiosError } from "axios";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import chevronDown from "@/public/figma/chevron-down.svg";
import {
  reportCategories,
  reportCategoryLabel,
  type ReportCategory,
} from "@/api/reports/constants";
import {
  useCreateReportMutation,
  useDeleteReportMutation,
  useReportQuery,
  useReportsQuery,
  useUpdateReportMutation,
} from "@/api/reports/queries";
import type { ReportDetail, ReportDraft } from "@/api/reports/types";

const PAGE_SIZE = 2;

interface ReportForm {
  category_code: ReportCategory;
  title: string;
  author: string;
  content: string;
  overview: string;
  workDate: string;
  progress: string;
  obstacle: string;
  details: Record<string, string>;
}

const emptyForm: ReportForm = {
  category_code: "DAILY_WORK",
  title: "",
  author: "",
  content: "",
  overview: "",
  workDate: "",
  progress: "",
  obstacle: "",
  details: {},
};

function toForm(report: ReportDetail): ReportForm {
  return {
    category_code: report.category_code,
    title: report.title,
    author: report.author,
    content: report.content,
    overview: report.overview,
    workDate: report.details.work_date ?? "",
    progress: report.details.progress ?? "",
    obstacle: report.details.obstacle ?? "",
    details: report.details,
  };
}

function toDraft(form: ReportForm): ReportDraft {
  return {
    category_code: form.category_code,
    title: form.title.trim(),
    author: form.author.trim(),
    content: form.content.trim(),
    overview: form.overview.trim(),
    details: {
      ...form.details,
      work_date: form.workDate,
      progress: form.progress,
      obstacle: form.obstacle,
    },
  };
}

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join(" · ");
    }
    return error.message || "요청을 처리하지 못했습니다.";
  }
  return "요청을 처리하지 못했습니다.";
}

export function ReportsManagement() {
  const [filterCategory, setFilterCategory] = useState<ReportCategory | "">("");
  const [filterKeyword, setFilterKeyword] = useState("");
  const [appliedCategory, setAppliedCategory] = useState<ReportCategory | "">("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isCreating, setIsCreating] = useState(true);
  const [isEditing, setIsEditing] = useState(true);
  const [form, setForm] = useState<ReportForm>(emptyForm);
  const [status, setStatus] = useState("보고서 작업 결과나 오류가 여기에 표시됩니다.");
  const [statusKind, setStatusKind] = useState<"neutral" | "error" | "success">("neutral");

  const listParams = useMemo(
    () => ({
      ...(appliedCategory ? { category_code: appliedCategory } : {}),
      ...(appliedKeyword ? { keyword: appliedKeyword } : {}),
      page,
      page_size: PAGE_SIZE,
    }),
    [appliedCategory, appliedKeyword, page],
  );
  const reportsQuery = useReportsQuery(listParams);
  const reportQuery = useReportQuery(selectedId);
  const createMutation = useCreateReportMutation();
  const updateMutation = useUpdateReportMutation();
  const deleteMutation = useDeleteReportMutation();
  const report = reportQuery.data;
  const reports = reportsQuery.data;
  const displayForm = !isCreating && !isEditing && report?.report_id === selectedId
    ? toForm(report)
    : form;
  const pageCount = Math.max(1, Math.ceil((reports?.total ?? 0) / PAGE_SIZE));
  const busy = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;
  const readOnly = !isCreating && !isEditing;

  function startNewReport() {
    setSelectedId(null);
    setIsCreating(true);
    setIsEditing(true);
    setForm(emptyForm);
    setStatus("새 보고서 정보를 입력한 뒤 저장하세요.");
    setStatusKind("neutral");
  }

  function searchReports(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedCategory(filterCategory);
    setAppliedKeyword(filterKeyword.trim());
    setPage(1);
    setSelectedId(null);
    setIsCreating(true);
    setForm(emptyForm);
  }

  function selectReport(reportId: number) {
    setSelectedId(reportId);
    setIsCreating(false);
    setIsEditing(false);
    setStatus("보고서 정보를 불러오고 있습니다.");
    setStatusKind("neutral");
  }

  function cancelChanges() {
    if (isCreating) {
      startNewReport();
      return;
    }
    if (report) {
      setForm(toForm(report));
      setIsEditing(false);
      setStatus("변경 내용을 취소했습니다.");
      setStatusKind("neutral");
    }
  }

  async function saveReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isCreating && !isEditing) return;
    if (!form.title.trim() || !form.author.trim() || !form.content.trim() || form.overview.trim().length < 10) {
      setStatus("제목, 작성자, 본문을 입력하고 검색용 개요는 10자 이상 작성해 주세요.");
      setStatusKind("error");
      return;
    }

    try {
      const draft = toDraft(form);
      if (isCreating) {
        const created = await createMutation.mutateAsync(draft);
        setSelectedId(created.report_id);
        setForm(toForm(created));
        setIsCreating(false);
        setIsEditing(false);
        setStatus(`보고서 ${created.report_id}번을 등록했습니다.`);
      } else if (report) {
        const updated = await updateMutation.mutateAsync({
          reportId: report.report_id,
          update: { ...draft, revision: report.revision },
        });
        setForm(toForm(updated));
        setIsEditing(false);
        setStatus(`보고서 ${updated.report_id}번을 수정했습니다.`);
      }
      setStatusKind("success");
    } catch (error) {
      setStatus(getErrorMessage(error));
      setStatusKind("error");
    }
  }

  async function removeReport() {
    if (!report || !report.editable) return;
    if (!window.confirm(`“${report.title}” 보고서를 삭제할까요?`)) return;
    try {
      await deleteMutation.mutateAsync({ reportId: report.report_id, revision: report.revision });
      startNewReport();
      setStatus(`보고서 ${report.report_id}번을 삭제했습니다.`);
      setStatusKind("success");
    } catch (error) {
      setStatus(getErrorMessage(error));
      setStatusKind("error");
    }
  }

  function updateForm<K extends keyof ReportForm>(key: K, value: ReportForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  const mutationError = createMutation.error ?? updateMutation.error ?? deleteMutation.error;
  const detailError = reportQuery.error ? getErrorMessage(reportQuery.error) : "";

  return (
    <main className="page-shell">
      <header className="page-heading">
        <h1>보고서 관리</h1>
        <p>보고서를 검색하고 등록하거나 수정하세요.</p>
      </header>

      <div className="divider" />

      <form className="search-row" onSubmit={searchReports}>
        <div className="field">
          <label htmlFor="filter-category">보고서 유형</label>
          <div className="select-wrap">
            <select
              className="select-control"
              id="filter-category"
              value={filterCategory}
              onChange={(event) => setFilterCategory(event.target.value as ReportCategory | "")}
            >
              <option value="">전체 유형</option>
              {reportCategories.map(({ code, label }) => (
                <option key={code} value={code}>{label}</option>
              ))}
            </select>
            <Image className="select-chevron" src={chevronDown} alt="" aria-hidden="true" />
          </div>
        </div>
        <div className="field search-keyword">
          <label htmlFor="filter-keyword">제목 검색</label>
          <input
            className="control"
            id="filter-keyword"
            maxLength={100}
            placeholder="보고서 제목 입력"
            value={filterKeyword}
            onChange={(event) => setFilterKeyword(event.target.value)}
          />
        </div>
        <div className="action-row">
          <button className="button button-outline" type="submit">검색</button>
          <button className="button button-primary" type="button" onClick={startNewReport}>+ 등록</button>
        </div>
      </form>

      <section className="content-grid" aria-label="보고서 목록 및 상세">
        <section className="card" aria-labelledby="reports-heading">
          <div className="card-heading">
            <h2 id="reports-heading">보고서 목록</h2>
            <p>검색 조건에 맞는 보고서를 확인하세요.</p>
          </div>

          <div className="table-frame">
            <table className="report-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">제목</th>
                  <th scope="col">유형</th>
                  <th scope="col">Rev.</th>
                  <th scope="col">보기</th>
                </tr>
              </thead>
              <tbody>
                {reportsQuery.isPending && (
                  <tr><td className="empty-row" colSpan={5}>보고서 목록을 불러오는 중입니다.</td></tr>
                )}
                {reportsQuery.isError && (
                  <tr><td className="empty-row" colSpan={5}>목록을 불러오지 못했습니다.</td></tr>
                )}
                {!reportsQuery.isPending && !reportsQuery.isError && reports?.rows.length === 0 && (
                  <tr><td className="empty-row" colSpan={5}>검색 조건에 맞는 보고서가 없습니다.</td></tr>
                )}
                {reports?.rows.map((row) => (
                  <tr key={row.report_id}>
                    <td>{row.report_id}</td>
                    <td className="report-title" title={row.title}>{row.title}</td>
                    <td><span className="badge">{reportCategoryLabel(row.category_code)}</span></td>
                    <td>{row.revision}</td>
                    <td>
                      <button
                        className={`button button-ghost${selectedId === row.report_id ? " is-selected" : ""}`}
                        type="button"
                        aria-label={`${row.title} 조회`}
                        onClick={() => selectReport(row.report_id)}
                      >
                        조회
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <nav className="pagination" aria-label="보고서 페이지 이동">
            <button
              className="button button-muted"
              type="button"
              disabled={page <= 1 || reportsQuery.isPending}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              이전
            </button>
            <span aria-live="polite">{page} / {pageCount}</span>
            <button
              className="button button-muted"
              type="button"
              disabled={page >= pageCount || reportsQuery.isPending}
              onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
            >
              다음
            </button>
          </nav>
        </section>

        <section className="card" aria-labelledby="detail-heading">
          <div className="card-heading">
            <h2 id="detail-heading">상세 / 등록 / 수정</h2>
            <p>보고서 정보를 확인하거나 입력하세요.</p>
          </div>

          <form className="detail-form" onSubmit={saveReport}>
            <div className="form-pair">
              <div className="field">
                <label htmlFor="report-category">유형</label>
                <div className="select-wrap">
                  <select
                    className="select-control"
                    id="report-category"
                    value={displayForm.category_code}
                    disabled={readOnly || busy}
                    onChange={(event) => updateForm("category_code", event.target.value as ReportCategory)}
                  >
                    {reportCategories.map(({ code, label }) => (
                      <option key={code} value={code}>{label}</option>
                    ))}
                  </select>
                  <Image className="select-chevron" src={chevronDown} alt="" aria-hidden="true" />
                </div>
              </div>
              <div className="field">
                <label htmlFor="report-title">제목</label>
                <input
                  className="control"
                  id="report-title"
                  maxLength={170}
                  required
                  disabled={readOnly || busy}
                  placeholder="보고서 제목을 입력하세요"
                  value={displayForm.title}
                  onChange={(event) => updateForm("title", event.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="report-author">작성자</label>
              <input
                className="control"
                id="report-author"
                maxLength={100}
                required
                disabled={readOnly || busy}
                placeholder="작성자 이름을 입력하세요"
                value={displayForm.author}
                onChange={(event) => updateForm("author", event.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="report-content">본문</label>
              <textarea
                className="textarea-control textarea-large"
                id="report-content"
                maxLength={20000}
                required
                disabled={readOnly || busy}
                placeholder="보고서 본문을 입력하세요"
                value={displayForm.content}
                onChange={(event) => updateForm("content", event.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="report-overview">검색용 개요</label>
              <input
                className="control"
                id="report-overview"
                minLength={10}
                maxLength={1000}
                required
                disabled={readOnly || busy}
                placeholder="검색에 사용할 개요를 입력하세요"
                value={displayForm.overview}
                onChange={(event) => updateForm("overview", event.target.value)}
              />
            </div>

            <div className="form-pair equal">
              <div className="field">
                <label htmlFor="work-date">업무일자</label>
                <input
                  className="control"
                  id="work-date"
                  type="date"
                  disabled={readOnly || busy}
                  value={displayForm.workDate}
                  onChange={(event) => updateForm("workDate", event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="work-progress">진행상황</label>
                <input
                  className="control"
                  id="work-progress"
                  disabled={readOnly || busy}
                  placeholder="진행상황을 입력하세요"
                  value={displayForm.progress}
                  onChange={(event) => updateForm("progress", event.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="work-obstacle">장애요인</label>
              <input
                className="control"
                id="work-obstacle"
                disabled={readOnly || busy}
                placeholder="장애요인을 입력하세요"
                value={displayForm.obstacle}
                onChange={(event) => updateForm("obstacle", event.target.value)}
              />
            </div>

            <div className="form-footer">
              <button
                className="button button-outline"
                type="button"
                disabled={isCreating || !report?.editable || busy}
                onClick={() => {
                  if (report) setForm(toForm(report));
                  setIsEditing(true);
                }}
              >
                수정
              </button>
              <button
                className="button button-danger"
                type="button"
                disabled={isCreating || !report?.editable || busy}
                onClick={removeReport}
              >
                삭제
              </button>
              <button className="button button-outline" type="button" disabled={busy} onClick={cancelChanges}>
                취소
              </button>
              <button
                className="button button-primary"
                type="submit"
                disabled={readOnly || busy || (!isCreating && !report?.editable)}
              >
                {busy ? "저장 중…" : "저장"}
              </button>
            </div>
          </form>
        </section>
      </section>

      <section className={`status-card${statusKind === "error" ? " status-error" : statusKind === "success" ? " status-success" : ""}`} aria-live="polite">
        <strong>상태 메시지</strong>
        <p>{mutationError ? getErrorMessage(mutationError) : detailError || status}</p>
      </section>
    </main>
  );
}
