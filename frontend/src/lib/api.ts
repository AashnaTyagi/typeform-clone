import { API_BASE_URL } from "@/lib/constants";
import type {
  AnswerItemInput,
  FormDetail,
  FormListItem,
  FormSettingsConfig,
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

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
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
    let message = `Request failed (${response.status})`;
    let fieldErrors: Record<string, string> = {};

    if (parsed && typeof parsed === "object" && "detail" in parsed) {
      const detail = (parsed as { detail: unknown }).detail;
      if (typeof detail === "string") {
        message = detail;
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
  options?: Array<{ id?: string; label: string }>;
}

export interface UpdateQuestionPayload {
  type?: QuestionType;
  title?: string;
  description?: string | null;
  required?: boolean;
  settings?: QuestionSettings;
  options?: Array<Pick<QuestionOption, "label"> & { id?: string }>;
}

export const api = {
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
      return request<PublicForm>(`/public/forms/${encodeURIComponent(slug)}`);
    },
    recordView(slug: string): Promise<{ views: number }> {
      return request<{ views: number }>(`/public/forms/${encodeURIComponent(slug)}/view`, {
        method: "POST",
      });
    },
    startResponse(slug: string, answers: AnswerItemInput[]): Promise<StartResponseOut> {
      return request<StartResponseOut>(`/public/forms/${encodeURIComponent(slug)}/responses`, {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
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
        }
      );
    },
    submit(responseId: string, answers: AnswerItemInput[] = []): Promise<SubmitResponseOut> {
      return request<SubmitResponseOut>(
        `/public/responses/${encodeURIComponent(responseId)}/submit`,
        {
          method: "POST",
          body: JSON.stringify({ answers }),
        }
      );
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
    exportCsvUrl(formId: string): string {
      return `${API_BASE_URL}/forms/${encodeURIComponent(formId)}/results/export.csv`;
    },
  },
};
