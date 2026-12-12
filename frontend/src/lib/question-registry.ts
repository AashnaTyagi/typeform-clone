import type { LucideIcon } from "lucide-react";
import {
  AlignLeft,
  CheckSquare,
  ChevronDownCircle,
  CreditCard,
  Hash,
  Mail,
  Minus,
  Star,
  ToggleLeft,
  Upload,
} from "lucide-react";
import type { AnswerValue, QuestionSettings, QuestionType, UploadedFileMeta } from "@/lib/types";

export interface QuestionTypeDefinition {
  type: QuestionType;
  label: string;
  description: string;
  group: "Text" | "Choice" | "Contact info" | "Rating & ranking" | "Other";
  icon: LucideIcon;
  badgeBg: string;
  badgeText: string;
  hasOptions: boolean;
  autoAdvanceOnSelect: boolean;
  defaultTitle: string;
  defaultSettings: QuestionSettings;
  defaultOptions?: string[];
  validateClient: (
    value: AnswerValue,
    required: boolean,
    settings: QuestionSettings
  ) => string | null;
  resultsMode: "choices" | "rating" | "number" | "text";
}

export interface ComingSoonElementDefinition {
  key: string;
  label: string;
  group: "Other";
  icon: LucideIcon;
  badgeBg: string;
  badgeText: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isEmpty(value: AnswerValue): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") {
    return !("file_id" in value) || !value.file_id;
  }
  return false;
}

export const QUESTION_REGISTRY: Record<QuestionType, QuestionTypeDefinition> = {
  short_text: {
    type: "short_text",
    label: "Short Text",
    description: "Names, titles, or brief responses",
    group: "Text",
    icon: Minus,
    badgeBg: "#E6F0FD",
    badgeText: "#1D5FB8",
    hasOptions: false,
    autoAdvanceOnSelect: false,
    defaultTitle: "What is your answer?",
    defaultSettings: { max_chars: null, placeholder: "Type your answer here..." },
    resultsMode: "text",
    validateClient: (value, required, settings) => {
      if (isEmpty(value)) return required ? "Please fill this in" : null;
      if (typeof value !== "string") return "Please enter text";
      if (settings.max_chars && value.trim().length > settings.max_chars) {
        return `Please keep your answer under ${settings.max_chars} characters`;
      }
      return null;
    },
  },
  long_text: {
    type: "long_text",
    label: "Long Text",
    description: "Detailed feedback, stories, or notes",
    group: "Text",
    icon: AlignLeft,
    badgeBg: "#E6F0FD",
    badgeText: "#1D5FB8",
    hasOptions: false,
    autoAdvanceOnSelect: false,
    defaultTitle: "Tell us more...",
    defaultSettings: { max_chars: null, placeholder: "Type your answer here..." },
    resultsMode: "text",
    validateClient: (value, required, settings) => {
      if (isEmpty(value)) return required ? "Please fill this in" : null;
      if (typeof value !== "string") return "Please enter text";
      if (settings.max_chars && value.trim().length > settings.max_chars) {
        return `Please keep your answer under ${settings.max_chars} characters`;
      }
      return null;
    },
  },
  multiple_choice: {
    type: "multiple_choice",
    label: "Multiple Choice",
    description: "Single or multi-select lettered options",
    group: "Choice",
    icon: CheckSquare,
    badgeBg: "#F3E8FF",
    badgeText: "#7E22CE",
    hasOptions: true,
    autoAdvanceOnSelect: true,
    defaultTitle: "Choose an option",
    defaultSettings: { allow_multiple: false },
    defaultOptions: ["Choice A", "Choice B", "Choice C"],
    resultsMode: "choices",
    validateClient: (value, required) => {
      if (isEmpty(value)) return required ? "Please make a selection" : null;
      return null;
    },
  },
  dropdown: {
    type: "dropdown",
    label: "Dropdown",
    description: "Searchable list of options",
    group: "Choice",
    icon: ChevronDownCircle,
    badgeBg: "#F3E8FF",
    badgeText: "#7E22CE",
    hasOptions: true,
    autoAdvanceOnSelect: false,
    defaultTitle: "Select from the list",
    defaultSettings: {},
    defaultOptions: ["Option 1", "Option 2", "Option 3"],
    resultsMode: "choices",
    validateClient: (value, required) => {
      if (isEmpty(value)) return required ? "Please select an option" : null;
      return null;
    },
  },
  email: {
    type: "email",
    label: "Email",
    description: "Validated email address input",
    group: "Contact info",
    icon: Mail,
    badgeBg: "#FCE7F3",
    badgeText: "#BE185D",
    hasOptions: false,
    autoAdvanceOnSelect: false,
    defaultTitle: "What is your email address?",
    defaultSettings: { placeholder: "name@example.com" },
    resultsMode: "text",
    validateClient: (value, required) => {
      if (isEmpty(value)) return required ? "Please enter your email address" : null;
      if (typeof value !== "string" || !EMAIL_PATTERN.test(value.trim())) {
        return "Hmm... that email doesn't look right";
      }
      return null;
    },
  },
  number: {
    type: "number",
    label: "Number",
    description: "Numeric input with optional min/max",
    group: "Other",
    icon: Hash,
    badgeBg: "#FEF3C7",
    badgeText: "#B45309",
    hasOptions: false,
    autoAdvanceOnSelect: false,
    defaultTitle: "Enter a number",
    defaultSettings: { min_value: null, max_value: null, placeholder: "Type a number..." },
    resultsMode: "number",
    validateClient: (value, required, settings) => {
      if (isEmpty(value)) return required ? "Please enter a number" : null;
      const num = typeof value === "number" ? value : Number(value);
      if (Number.isNaN(num)) return "Please enter a valid number";
      if (settings.min_value !== null && settings.min_value !== undefined && num < settings.min_value) {
        return `Must be at least ${settings.min_value}`;
      }
      if (settings.max_value !== null && settings.max_value !== undefined && num > settings.max_value) {
        return `Must be at most ${settings.max_value}`;
      }
      return null;
    },
  },
  yes_no: {
    type: "yes_no",
    label: "Yes/No",
    description: "Quick Y/N binary choice",
    group: "Choice",
    icon: ToggleLeft,
    badgeBg: "#F3E8FF",
    badgeText: "#7E22CE",
    hasOptions: false,
    autoAdvanceOnSelect: true,
    defaultTitle: "Yes or No?",
    defaultSettings: {},
    resultsMode: "choices",
    validateClient: (value, required) => {
      if (value === null || value === undefined) {
        return required ? "Please choose Yes or No" : null;
      }
      return null;
    },
  },
  rating: {
    type: "rating",
    label: "Rating",
    description: "Interactive star rating (3 to 10)",
    group: "Rating & ranking",
    icon: Star,
    badgeBg: "#DCFCE7",
    badgeText: "#15803D",
    hasOptions: false,
    autoAdvanceOnSelect: true,
    defaultTitle: "How would you rate this?",
    defaultSettings: { rating_max: 5 },
    resultsMode: "rating",
    validateClient: (value, required, settings) => {
      if (isEmpty(value)) return required ? "Please select a rating" : null;
      const max = settings.rating_max ?? 5;
      const num = Number(value);
      if (!Number.isInteger(num) || num < 1 || num > max) {
        return `Please choose a rating between 1 and ${max}`;
      }
      return null;
    },
  },
  file_upload: {
    type: "file_upload",
    label: "File Upload",
    description: "Accept documents, images, or PDFs",
    group: "Other",
    icon: Upload,
    badgeBg: "#FEF3C7",
    badgeText: "#B45309",
    hasOptions: false,
    autoAdvanceOnSelect: false,
    defaultTitle: "Upload a file",
    defaultSettings: {
      max_file_size_mb: 10,
      allowed_extensions: ["pdf", "png", "jpg", "jpeg", "doc", "docx", "txt"],
    },
    resultsMode: "text",
    validateClient: (value, required) => {
      if (isEmpty(value)) return required ? "Please upload a file" : null;
      if (
        typeof value !== "object" ||
        Array.isArray(value) ||
        !(value as UploadedFileMeta).file_id
      ) {
        return "Please upload a valid file";
      }
      return null;
    },
  },
};

export const QUESTION_TYPE_LIST: QuestionTypeDefinition[] = Object.values(QUESTION_REGISTRY);

export const COMING_SOON_QUESTION_ELEMENTS: ComingSoonElementDefinition[] = [
  {
    key: "payment",
    label: "Payment",
    group: "Other",
    icon: CreditCard,
    badgeBg: "#FEF3C7",
    badgeText: "#B45309",
  },
];

export function getQuestionDefinition(type: QuestionType): QuestionTypeDefinition {
  return QUESTION_REGISTRY[type];
}
