export const APP_NAME = "TypeForm";

export const FOOTER_DISCLAIMER = "Student assignment project. Not affiliated with Typeform.";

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
