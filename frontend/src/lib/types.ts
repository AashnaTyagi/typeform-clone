export interface AuthUser {
  id: string;
  name: string;
  email: string;
  workspace_name?: string | null;
  created_at: string;
}

export interface OrgMember {
  id: string;
  name: string;
  email: string;
  role: "owner";
}

export interface PlanUsage {
  plan: string;
  responses_used: number;
  response_limit: number;
  member_count: number;
}

export interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export type QuestionType =
  | "short_text"
  | "long_text"
  | "multiple_choice"
  | "dropdown"
  | "email"
  | "number"
  | "yes_no"
  | "rating"
  | "file_upload";

export type FormStatus = "draft" | "published";

export type FontFamilyOption = "Inter" | "Newsreader" | "DM Sans" | "JetBrains Mono";

export interface ThemeConfig {
  bg_color: string;
  text_color: string;
  accent_color: string;
  button_color: string;
  button_text_color: string;
  font_family: FontFamilyOption;
}

export interface WelcomeScreenConfig {
  enabled: boolean;
  title: string;
  description: string;
  button_text: string;
}

export interface ThankYouConfig {
  title: string;
  description: string;
  button_text: string;
  show_button: boolean;
}

export interface FormSettingsConfig {
  show_progress_bar: boolean;
  show_navigation_arrows: boolean;
  show_question_number: boolean;
  confirm_button_text: string;
  hide_branding?: boolean;
  free_navigation?: boolean;
  closes_at?: string | null;
  max_responses?: number | null;
  closed_message?: string | null;
}

export interface QuestionOption {
  id: string;
  label: string;
  position: number;
}

export interface QuestionSettings {
  allow_multiple?: boolean;
  rating_max?: number;
  min_value?: number | null;
  max_value?: number | null;
  max_chars?: number | null;
  placeholder?: string;
  show_description?: boolean;
  max_file_size_mb?: number;
  allowed_extensions?: string[];
}

export type LogicOperator = "equals" | "not_equals" | "contains";
export type LogicTargetType = "question" | "ending";

export interface LogicRule {
  id: string;
  op: LogicOperator;
  value: string;
  target_type: LogicTargetType;
  target_question_id: string | null;
}

export interface Question {
  id: string;
  form_id: string;
  type: QuestionType;
  title: string;
  description: string | null;
  required: boolean;
  position: number;
  settings: QuestionSettings;
  logic?: LogicRule[];
  options: QuestionOption[];
  replaced_question_id?: string | null;
}

export interface FormListItem {
  id: string;
  title: string;
  slug: string;
  status: FormStatus;
  views: number;
  response_count: number;
  start_count: number;
  completion_rate: number;
  question_count: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface FormDetail {
  id: string;
  user_id: string;
  title: string;
  slug: string;
  status: FormStatus;
  theme: ThemeConfig;
  welcome_screen: WelcomeScreenConfig;
  thankyou: ThankYouConfig;
  settings: FormSettingsConfig;
  views: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  has_unpublished_changes: boolean;
  questions: Question[];
}

export interface PublicQuestion {
  id: string;
  type: QuestionType;
  title: string;
  description: string | null;
  required: boolean;
  position: number;
  settings: QuestionSettings;
  logic?: LogicRule[];
  options: QuestionOption[];
}

export interface PublicForm {
  id: string;
  slug: string;
  title: string;
  theme: ThemeConfig;
  welcome_screen: WelcomeScreenConfig;
  thankyou: ThankYouConfig;
  settings: FormSettingsConfig;
  questions: PublicQuestion[];
}

export interface UploadedFileMeta {
  file_id: string;
  filename: string;
  size_bytes: number;
  content_type: string;
}

export type AnswerValue = string | number | boolean | string[] | UploadedFileMeta | null;

export interface AnswerItemInput {
  question_id: string;
  value: AnswerValue;
}

export interface StartResponseOut {
  response_id: string;
  started_at: string;
  saved_question_ids: string[];
}

export interface SubmitResponseOut {
  response_id: string;
  submitted_at: string;
  thankyou: ThankYouConfig;
}

export interface OptionStat {
  option_id: string;
  label: string;
  count: number;
  percentage: number;
}

export interface RatingDistItem {
  score: number;
  count: number;
  percentage: number;
}

export interface TextAnswerPreview {
  value: string;
  submitted_at: string;
  file_id?: string | null;
  size_bytes?: number | null;
}

export interface QuestionBreakdownStats {
  options?: OptionStat[];
  rating_max?: number;
  average?: number | null;
  distribution?: RatingDistItem[];
  min?: number | null;
  max?: number | null;
  latest_answers?: TextAnswerPreview[];
}

export interface QuestionBreakdown {
  question_id: string;
  type: QuestionType;
  title: string;
  position: number;
  deleted: boolean;
  total_answers: number;
  answered_count: number;
  stats: QuestionBreakdownStats;
}

export interface ResultsSummary {
  form_id: string;
  form_title: string;
  views: number;
  starts: number;
  submissions: number;
  completion_rate: number;
  average_time_seconds: number | null;
  questions: QuestionBreakdown[];
}

export interface ResponseColumn {
  question_id: string;
  title: string;
  type: QuestionType;
  deleted: boolean;
}

export interface ResponseListItem {
  id: string;
  started_at: string;
  submitted_at: string | null;
  duration_seconds: number | null;
  answers: Record<string, string>;
}

export interface ResponsesPage {
  total: number;
  page: number;
  page_size: number;
  columns: ResponseColumn[];
  items: ResponseListItem[];
}

export interface ResponseAnswerCell {
  question_id: string;
  question_title: string;
  question_type: QuestionType;
  raw_value: AnswerValue;
  display_value: string;
}

export interface ResponseDetail {
  id: string;
  form_id: string;
  started_at: string;
  submitted_at: string | null;
  duration_seconds: number | null;
  answers: ResponseAnswerCell[];
}
