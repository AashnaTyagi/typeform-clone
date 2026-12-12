export const APP_NAME = "TypeForm";

export const FOOTER_DISCLAIMER = "Student assignment project. Not affiliated with Typeform.";

export const FOOTER_CREDIT = "Built by Aashna";

export const AUTH_TOKEN_STORAGE_KEY = "typeform_access_token";

export const DEMO_CREDENTIALS = {
  email: "creator@example.com",
  password: "demo1234",
} as const;

export const DEMO_CREATOR = {
  name: "Demo Creator",
  initials: "DC",
  email: "creator@example.com",
  workspaceName: "My workspace",
  orgName: "demo.workspace",
  monthlyLimit: 10,
} as const;

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8000/api";
