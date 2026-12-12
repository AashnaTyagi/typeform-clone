import { API_BASE_URL, AUTH_TOKEN_STORAGE_KEY } from "@/lib/constants";
import type {
  AnswerItemInput,
  AuthTokenResponse,
  AuthUser,
  OrgMember,
  PlanUsage,
  FormDetail,
  FormListItem,
  FormSettingsConfig,
  LogicRule,
  PublicForm,
  Question,
  QuestionOption,
  QuestionSettings,
  QuestionType,
  ResponseDetail,
  ResponsesPage,
  ResultsSummary,
  StartResponseOut,
  SubmitResponseOut,
  ThankYouConfig,
  ThemeConfig,
  UploadedFileMeta,
  WelcomeScreenConfig,
} from "@/lib/types";

export interface ApiErrorDetail {
  message?: string;
  field_errors?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

async function request<T>(
  path: string,
  init?: RequestInit,
  options?: { auth?: boolean }
): Promise<T> {
  const sendAuth = options?.auth !== false;
  const token = sendAuth ? getStoredToken() : null;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...headers,
      ...(init?.headers ?? {}),
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && sendAuth && token) {
      setStoredToken(null);
    }

    let message = `Request failed (${response.status})`;
    let fieldErrors: Record<string, string> = {};

    if (parsed && typeof parsed === "object" && "detail" in parsed) {
      const detail = (parsed as { detail: unknown }).detail;
      if (typeof detail === "string") {
        message = detail;
      } else if (Array.isArray(detail) && detail.length > 0) {
        const first = detail[0] as { msg?: string };
        if (first?.msg) message = first.msg;
      } else if (detail && typeof detail === "object") {
        const obj = detail as ApiErrorDetail;
        if (obj.message) message = obj.message;
        if (obj.field_errors) fieldErrors = obj.field_errors;
      }
    }
    throw new ApiError(response.status, message, fieldErrors);
  }

  return parsed as T;
}

export interface ListFormsParams {
  search?: string;
  sort?: "updated_at" | "created_at" | "title";
  order?: "asc" | "desc";
}

export interface UpdateFormPayload {
  title?: string;
  slug?: string;
  theme?: ThemeConfig;
  welcome_screen?: WelcomeScreenConfig;
  thankyou?: ThankYouConfig;
  settings?: FormSettingsConfig;
}

export interface CreateQuestionPayload {
  type: QuestionType;
  title?: string;
  description?: string | null;
  required?: boolean;
  position?: number;
  settings?: QuestionSettings;
  logic?: LogicRule[];
  options?: Array<{ id?: string; label: string }>;
}

export interface UpdateQuestionPayload {
  type?: QuestionType;
  title?: string;
  description?: string | null;
  required?: boolean;
  settings?: QuestionSettings;
  logic?: LogicRule[];
  options?: Array<Pick<QuestionOption, "label"> & { id?: string }>;
}

export const api = {
  auth: {
    signup(payload: { name?: string; email: string; password: string }): Promise<AuthTokenResponse> {
      return request<AuthTokenResponse>(
        "/auth/signup",
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
        { auth: false }
      );
    },
    login(payload: { email: string; password: string }): Promise<AuthTokenResponse> {
      return request<AuthTokenResponse>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
        { auth: false }
      );
    },
    me(): Promise<AuthUser> {
      return request<AuthUser>("/auth/me");
    },
  },
  forms: {
    list(params?: ListFormsParams): Promise<FormListItem[]> {
      const query = new URLSearchParams();
      if (params?.search) query.set("search", params.search);
      if (params?.sort) query.set("sort", params.sort);
      if (params?.order) query.set("order", params.order);
      const qs = query.toString();
      return request<FormListItem[]>(`/forms${qs ? `?${qs}` : ""}`);
    },
    create(payload: { title?: string; starter_type?: QuestionType }): Promise<FormDetail> {
      return request<FormDetail>("/forms", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    get(formId: string): Promise<FormDetail> {
      return request<FormDetail>(`/forms/${encodeURIComponent(formId)}`);
    },
    update(formId: string, payload: UpdateFormPayload): Promise<FormDetail> {
      return request<FormDetail>(`/forms/${encodeURIComponent(formId)}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    },
    delete(formId: string): Promise<void> {
      return request<void>(`/forms/${encodeURIComponent(formId)}`, {
        method: "DELETE",
      });
    },
    duplicate(formId: string): Promise<FormDetail> {
      return request<FormDetail>(`/forms/${encodeURIComponent(formId)}/duplicate`, {
        method: "POST",
      });
    },
    publish(formId: string): Promise<FormDetail> {
      return request<FormDetail>(`/forms/${encodeURIComponent(formId)}/publish`, {
        method: "POST",
      });
    },
    unpublish(formId: string): Promise<FormDetail> {
      return request<FormDetail>(`/forms/${encodeURIComponent(formId)}/unpublish`, {
        method: "POST",
      });
    },
  },
  questions: {
    create(formId: string, payload: CreateQuestionPayload): Promise<Question> {
      return request<Question>(`/forms/${encodeURIComponent(formId)}/questions`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    update(formId: string, questionId: string, payload: UpdateQuestionPayload): Promise<Question> {
      return request<Question>(
        `/forms/${encodeURIComponent(formId)}/questions/${encodeURIComponent(questionId)}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        }
      );
    },
    delete(formId: string, questionId: string): Promise<void> {
      return request<void>(
        `/forms/${encodeURIComponent(formId)}/questions/${encodeURIComponent(questionId)}`,
        {
          method: "DELETE",
        }
      );
    },
    reorder(formId: string, questionIds: string[]): Promise<Question[]> {
      return request<Question[]>(`/forms/${encodeURIComponent(formId)}/questions/reorder`, {
        method: "PUT",
        body: JSON.stringify({ question_ids: questionIds }),
      });
    },
  },
  publicForms: {
    get(slug: string): Promise<PublicForm> {
      return request<PublicForm>(
        `/public/forms/${encodeURIComponent(slug)}`,
        undefined,
        { auth: false }
      );
    },
    recordView(slug: string): Promise<{ views: number }> {
      return request<{ views: number }>(
        `/public/forms/${encodeURIComponent(slug)}/view`,
        { method: "POST" },
        { auth: false }
      );
    },
    startResponse(slug: string, answers: AnswerItemInput[]): Promise<StartResponseOut> {
      return request<StartResponseOut>(
        `/public/forms/${encodeURIComponent(slug)}/responses`,
        {
          method: "POST",
          body: JSON.stringify({ answers }),
        },
        { auth: false }
      );
    },
    saveAnswers(
      responseId: string,
      answers: AnswerItemInput[]
    ): Promise<{ response_id: string; saved_question_ids: string[] }> {
      return request<{ response_id: string; saved_question_ids: string[] }>(
        `/public/responses/${encodeURIComponent(responseId)}/answers`,
        {
          method: "PATCH",
          body: JSON.stringify({ answers }),
        },
        { auth: false }
      );
    },
    submit(responseId: string, answers: AnswerItemInput[] = []): Promise<SubmitResponseOut> {
      return request<SubmitResponseOut>(
        `/public/responses/${encodeURIComponent(responseId)}/submit`,
        {
          method: "POST",
          body: JSON.stringify({ answers }),
        },
        { auth: false }
      );
    },
    async uploadFile(slug: string, questionId: string, file: File): Promise<UploadedFileMeta> {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch(
        `${API_BASE_URL}/public/forms/${encodeURIComponent(slug)}/upload?question_id=${encodeURIComponent(questionId)}`,
        {
          method: "POST",
          body: formData,
        }
      );
      const text = await response.text();
      let parsed: unknown = null;
      if (text) {
        try {
          parsed = JSON.parse(text);
        } catch {
          parsed = text;
        }
      }
      if (!response.ok) {
        const detail =
          parsed && typeof parsed === "object" && "detail" in parsed
            ? (parsed as { detail?: unknown }).detail
            : null;
        const msg =
          typeof detail === "string"
            ? detail
            : `Upload failed (${response.status})`;
        throw new ApiError(response.status, msg);
      }
      return parsed as UploadedFileMeta;
    },
  },
  results: {
    summary(formId: string): Promise<ResultsSummary> {
      return request<ResultsSummary>(`/forms/${encodeURIComponent(formId)}/results/summary`);
    },
    responses(
      formId: string,
      params?: { search?: string; page?: number; page_size?: number }
    ): Promise<ResponsesPage> {
      const query = new URLSearchParams();
      if (params?.search) query.set("search", params.search);
      if (params?.page) query.set("page", String(params.page));
      if (params?.page_size) query.set("page_size", String(params.page_size));
      const qs = query.toString();
      return request<ResponsesPage>(
        `/forms/${encodeURIComponent(formId)}/results/responses${qs ? `?${qs}` : ""}`
      );
    },
    responseDetail(formId: string, responseId: string): Promise<ResponseDetail> {
      return request<ResponseDetail>(
        `/forms/${encodeURIComponent(formId)}/results/responses/${encodeURIComponent(responseId)}`
      );
    },
    async downloadFile(formId: string, fileId: string, filename: string): Promise<void> {
      const token = getStoredToken();
      const response = await fetch(
        `${API_BASE_URL}/forms/${encodeURIComponent(formId)}/results/files/${encodeURIComponent(fileId)}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (!response.ok) {
        throw new ApiError(response.status, "Could not download file.");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename || "download";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    },
    async downloadCsv(formId: string, slug: string): Promise<void> {
      const token = getStoredToken();
      const response = await fetch(
        `${API_BASE_URL}/forms/${encodeURIComponent(formId)}/results/export.csv`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (!response.ok) {
        throw new ApiError(response.status, "Could not export CSV.");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${slug || "form"}-responses.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    },
  },  account: {
    updateWorkspace(workspaceName: string): Promise<AuthUser> {
      return request<AuthUser>("/account/workspace", {
        method: "PATCH",
        body: JSON.stringify({ workspace_name: workspaceName }),
      });
    },
    members(): Promise<OrgMember[]> {
      return request<OrgMember[]>("/account/members");
    },
    usage(): Promise<PlanUsage> {
      return request<PlanUsage>("/account/usage");
    },
  },
};
