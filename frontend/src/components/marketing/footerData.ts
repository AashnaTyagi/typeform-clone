// Footer content copied from https://www.typeform.com/forms (saved reference HTML).
// Generated from the reference markup: column headings, links, expandable groups and social icons.

export type FooterLink = { label: string; href: string };
export type FooterItem =
  | { kind: "link"; label: string; href: string }
  | { kind: "group"; label: string; links: FooterLink[] };
export type FooterColumn = { heading: string; items: FooterItem[] };

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "PRODUCT",
    items: [
      { kind: "link", label: "Pricing", href: "/pricing" },
      {
        kind: "group",
        label: "Enterprise",
        links: [
          { label: "Enterprise Overview", href: "https://www.typeform.com/enterprise" },
          { label: "Healthcare", href: "https://www.typeform.com/enterprise/healthcare" },
        ],
      },
    ],
  },
  {
    heading: "Templates",
    items: [
      {
        kind: "group",
        label: "Popular templates",
        links: [
          { label: "Interactive story template", href: "https://www.typeform.com/templates/interactive-fiction" },
          { label: "Trivia quiz", href: "https://www.typeform.com/templates/trivia" },
          { label: "Job application form", href: "https://www.typeform.com/templates/employee-job-application" },
          { label: "Event registration form", href: "https://www.typeform.com/templates/event-registration" },
          { label: "NPS survey", href: "https://www.typeform.com/templates/nps-survey-template" },
        ],
      },
      {
        kind: "group",
        label: "Recent templates",
        links: [
          { label: "Photo upload form", href: "https://www.typeform.com/templates/photo-upload-form-template" },
          { label: "Customer satisfaction form", href: "https://www.typeform.com/templates/customer-satisfaction" },
          { label: "Website questionnaire template", href: "https://www.typeform.com/templates/website-questionnaire-template" },
          { label: "Beta product feedback survey", href: "https://www.typeform.com/templates/beta-product-feedback-survey-template" },
          { label: "Pre-order form template", href: "https://www.typeform.com/templates/pre-order-form-template" },
        ],
      },
      {
        kind: "group",
        label: "Popular categories",
        links: [
          { label: "Lead gen forms", href: "https://www.typeform.com/templates-sub-category/lead-generation-forms" },
          { label: "Lead gen quizzes", href: "https://www.typeform.com/templates-sub-category/lead-generation-quizzes" },
          { label: "Registration forms", href: "https://www.typeform.com/templates-sub-category/registration" },
          { label: "Customer success forms", href: "https://www.typeform.com/templates-sub-category/customer-success-forms" },
        ],
      },
      {
        kind: "group",
        label: "Recent categories",
        links: [
          { label: "File upload forms", href: "https://www.typeform.com/templates-sub-category/file-upload" },
          { label: "Job application forms", href: "https://www.typeform.com/templates-sub-category/job-application" },
          { label: "Application forms", href: "https://www.typeform.com/templates-sub-category/application" },
          { label: "Event forms", href: "https://www.typeform.com/templates-sub-category/event-forms" },
          { label: "Educational templates", href: "https://www.typeform.com/templates-category/education" },
        ],
      },
    ],
  },
  {
    heading: "Integrations",
    items: [
      {
        kind: "group",
        label: "Popular integration apps",
        links: [
          { label: "Slack integration", href: "https://www.typeform.com/connect/slack" },
          { label: "Mailchimp integration", href: "https://www.typeform.com/connect/mailchimp" },
          { label: "Klaviyo integration", href: "https://www.typeform.com/connect/klaviyo" },
          { label: "Wordpress integration", href: "https://www.typeform.com/connect/wordpress" },
          { label: "Pipedrive integration", href: "https://www.typeform.com/connect/pipedrive" },
        ],
      },
      {
        kind: "group",
        label: "More integration apps",
        links: [
          { label: "Google Calendar integration", href: "https://www.typeform.com/connect/google-calendar" },
          { label: "Zoho integration", href: "https://www.typeform.com/connect/zoho-crm" },
          { label: "Office 365 integration", href: "https://www.typeform.com/connect/office-365" },
          { label: "Zendesk integration", href: "https://www.typeform.com/connect/zendesk" },
        ],
      },
      {
        kind: "group",
        label: "Popular app categories",
        links: [
          { label: "Analytics reporting integration", href: "https://www.typeform.com/connect-category/analytics-reporting" },
          { label: "Sales and CRM Integration", href: "https://www.typeform.com/connect-category/sales-and-crm" },
          { label: "Payments integration", href: "https://www.typeform.com/connect-category/payments" },
          { label: "Scheduling integration", href: "https://www.typeform.com/connect-category/scheduling" },
          { label: "Email marketing integration", href: "https://www.typeform.com/connect-category/email-marketing" },
        ],
      },
      {
        kind: "group",
        label: "More app categories",
        links: [
          { label: "Customer Support integration", href: "https://www.typeform.com/connect-category/customer-support" },
          { label: "Automation integration", href: "https://www.typeform.com/connect-category/automation" },
          { label: "Documents integration", href: "https://www.typeform.com/connect-category/documents" },
          { label: "Rewards integration", href: "https://www.typeform.com/connect-category/rewards" },
          { label: "Collaboration integration", href: "https://www.typeform.com/connect-category/collaboration" },
        ],
      },
    ],
  },
  {
    heading: "Resources",
    items: [
      { kind: "link", label: "Blog", href: "https://www.typeform.com/blog" },
      { kind: "link", label: "Guides", href: "https://www.typeform.com/guides" },
      { kind: "link", label: "Help center", href: "https://help.typeform.com/hc/en-us" },
      { kind: "link", label: "Community", href: "https://community.typeform.com" },
      { kind: "link", label: "Tutorials", href: "https://help.typeform.com/hc/en-us/categories/33840731976596-Videos" },
      { kind: "link", label: "FAQs", href: "https://help.typeform.com/hc/en-us/articles/360029423551-FAQ" },
      {
        kind: "group",
        label: "Why Typeform?",
        links: [
          { label: "Typeform vs Jotform", href: "https://www.typeform.com/blog/typeform-vs-jotform" },
          { label: "Typeform vs Formstack", href: "https://www.typeform.com/blog/typeform-vs-formstack" },
        ],
      },
      { kind: "link", label: "Referral program", href: "https://www.typeform.com/refer-a-friend" },
      {
        kind: "group",
        label: "Partners",
        links: [
          { label: "Agency", href: "https://www.typeform.com/partners/agencies" },
          { label: "Technology", href: "https://www.typeform.com/partners/technology" },
          { label: "Agency directory", href: "https://www.typeform.com/agencies" },
          { label: "Startups", href: "https://www.typeform.com/partners/startups" },
        ],
      },
      { kind: "link", label: "System status", href: "https://status.typeform.com" },
      { kind: "link", label: "Developers / API", href: "https://www.typeform.com/developers/" },
      { kind: "link", label: "AI Info", href: "https://www.typeform.com/ai-info" },
    ],
  },
  {
    heading: "Get to know us",
    items: [
      { kind: "link", label: "About us", href: "https://www.typeform.com/about-us" },
      { kind: "link", label: "Careers", href: "https://www.typeform.com/careers" },
      { kind: "link", label: "Contact sales", href: "https://tfsales.typeform.com/to/PxcVKQGb?source=Website&source2=Contact%20Us" },
      { kind: "link", label: "Legal", href: "https://www.typeform.com/legal" },
      { kind: "link", label: "Newsletter", href: "https://tfproductops.typeform.com/to/f9ErlyGj/" },
    ],
  },
];

export type FooterSocial = {
  name: string;
  ariaLabel: string;
  href: string;
  width: number;
  height: number;
  viewBox: string;
  evenOdd: boolean;
  path: string;
};

export const FOOTER_SOCIALS: FooterSocial[] = [
  {
    name: "Facebook",
    ariaLabel: "Open Typeform's Facebook account",
    href: "https://www.facebook.com/typeform/",
    width: 25,
    height: 25,
    viewBox: "0 0 25 25",
    evenOdd: true,
    path: "M0.294922 12.9245C0.294922 18.8909 4.65246 23.8518 10.3508 24.8574L10.4176 24.804C10.395 24.7996 10.3723 24.7952 10.3497 24.7906V16.2767H7.33296V12.9247H10.3497V10.2431C10.3497 7.22639 12.2939 5.55041 15.0425 5.55041C15.914 5.55041 16.8525 5.68449 17.724 5.81857V8.90237H16.1821C14.7073 8.90237 14.3721 9.6398 14.3721 10.5783V12.9247H17.59L17.0536 16.2767H14.3721V24.7906C14.35 24.795 14.328 24.7994 14.3059 24.8036L14.3731 24.8574C20.0715 23.8518 24.429 18.8909 24.429 12.9245C24.429 6.28759 18.9988 0.857422 12.362 0.857422C5.72509 0.857422 0.294922 6.28759 0.294922 12.9245Z",
  },
  {
    name: "Twitter/X",
    ariaLabel: "Open Typeform's Twitter/X account",
    href: "https://www.twitter.com/typeform/",
    width: 21,
    height: 21,
    viewBox: "0 0 25 25",
    evenOdd: false,
    path: "M14.5585 10.5858L23.6652 0H21.5072L13.5998 9.1915L7.28426 0H0L9.55038 13.8992L0 25H2.15812L10.5085 15.2935L17.1782 25H24.4624L14.5579 10.5858H14.5585ZM11.6026 14.0216L10.635 12.6376L2.93572 1.6246H6.25046L12.4639 10.5124L13.4315 11.8965L21.5082 23.4493H18.1934L11.6026 14.0222V14.0216Z",
  },
  {
    name: "Instagram",
    ariaLabel: "Open Typeform's Instagram account",
    href: "https://www.instagram.com/typeform/",
    width: 25,
    height: 25,
    viewBox: "0 0 25 25",
    evenOdd: false,
    path: "M7.73427 0.941348C6.45746 1.00159 5.58553 1.20535 4.82328 1.50487C4.03439 1.81232 3.36575 2.22488 2.70046 2.89257C2.03517 3.56025 1.62549 4.22938 1.32021 5.01947C1.02476 5.7834 0.824602 6.65605 0.768202 7.93358C0.711801 9.21111 0.699321 9.62176 0.705561 12.8805C0.711801 16.1393 0.726201 16.5477 0.788122 17.8279C0.849082 19.1045 1.05212 19.9762 1.35165 20.7387C1.65957 21.5276 2.07165 22.196 2.73958 22.8615C3.40751 23.527 4.07615 23.9357 4.86816 24.2415C5.63137 24.5365 6.50426 24.7376 7.78155 24.7935C9.05885 24.8494 9.46997 24.8624 12.7278 24.8562C15.9856 24.8499 16.3957 24.8355 17.6757 24.7748C18.9556 24.7141 19.8227 24.5096 20.5854 24.2115C21.3743 23.9029 22.0432 23.4915 22.7083 22.8233C23.3733 22.1552 23.7828 21.4856 24.0878 20.695C24.3835 19.9318 24.5844 19.0589 24.6398 17.7826C24.6957 16.5017 24.7089 16.0927 24.7027 12.8344C24.6964 9.57616 24.6818 9.16767 24.6211 7.88798C24.5604 6.60829 24.3571 5.73924 24.0578 4.97627C23.7494 4.18738 23.3378 3.51945 22.6701 2.85345C22.0024 2.18744 21.3323 1.77824 20.542 1.47391C19.7783 1.17847 18.9059 0.977108 17.6286 0.921908C16.3513 0.866707 15.9402 0.852547 12.6812 0.858787C9.42221 0.865027 9.01421 0.878947 7.73427 0.941348ZM7.87443 22.6347C6.70442 22.5838 6.06914 22.3894 5.64577 22.2267C5.08512 22.0107 4.68576 21.7496 4.26384 21.3317C3.84191 20.9139 3.58271 20.5131 3.36383 19.9536C3.19943 19.5303 3.00142 18.8957 2.9467 17.7257C2.88718 16.4611 2.8747 16.0814 2.86774 12.8776C2.86078 9.67384 2.87302 9.29463 2.92846 8.02958C2.97838 6.86053 3.17399 6.22452 3.33647 5.8014C3.55247 5.24003 3.81263 4.84139 4.23144 4.4197C4.65024 3.99802 5.04984 3.73834 5.60977 3.51945C6.03265 3.35433 6.66722 3.15801 7.83675 3.10233C9.10229 3.04233 9.48149 3.03033 12.6848 3.02337C15.8881 3.01641 16.2683 3.02841 17.5343 3.08409C18.7033 3.13497 19.3396 3.32865 19.7622 3.49209C20.3231 3.7081 20.7222 3.96754 21.1439 4.38706C21.5656 4.80659 21.8255 5.20475 22.0444 5.76588C22.2098 6.18756 22.4061 6.82189 22.4613 7.99214C22.5215 9.25767 22.5352 9.63712 22.541 12.8402C22.5467 16.0433 22.5355 16.4237 22.48 17.6882C22.4289 18.8583 22.235 19.4938 22.072 19.9176C21.856 20.478 21.5956 20.8776 21.1766 21.2991C20.7575 21.7205 20.3584 21.9802 19.7982 22.1991C19.3758 22.364 18.7405 22.5608 17.572 22.6164C16.3064 22.676 15.9272 22.6884 12.7227 22.6954C9.51821 22.7024 9.14021 22.6894 7.87467 22.6347M17.6572 6.44388C17.6576 6.72871 17.7426 7.007 17.9012 7.24356C18.0599 7.48011 18.2851 7.66431 18.5484 7.77284C18.8118 7.88138 19.1014 7.90939 19.3806 7.85332C19.6599 7.79725 19.9163 7.65963 20.1173 7.45786C20.3183 7.25608 20.455 6.99922 20.5101 6.71977C20.5651 6.44031 20.536 6.1508 20.4265 5.88786C20.317 5.62493 20.132 5.40037 19.8949 5.24259C19.6577 5.08481 19.3791 5.0009 19.0943 5.00147C18.7125 5.00223 18.3466 5.15461 18.0771 5.42511C17.8076 5.6956 17.6565 6.06205 17.6572 6.44388ZM6.54266 12.8695C6.54938 16.2727 9.31325 19.0253 12.7158 19.0188C16.1183 19.0123 18.8728 16.2487 18.8663 12.8455C18.8598 9.44223 16.0952 6.68893 12.6922 6.69565C9.28925 6.70237 6.53618 9.46671 6.54266 12.8695ZM8.70412 12.8651C8.70256 12.074 8.93563 11.3002 9.37387 10.6415C9.8121 9.98279 10.4358 9.46885 11.1661 9.16464C11.8965 8.86044 12.7006 8.77963 13.4769 8.93244C14.2531 9.08525 14.9666 9.46481 15.5271 10.0231C16.0877 10.5814 16.4701 11.2934 16.6259 12.0691C16.7818 12.8447 16.7042 13.6492 16.4029 14.3807C16.1016 15.1122 15.5901 15.738 14.9332 16.1788C14.2762 16.6196 13.5033 16.8558 12.7122 16.8573C12.1868 16.8585 11.6664 16.7561 11.1807 16.556C10.695 16.356 10.2534 16.0622 9.88119 15.6915C9.50899 15.3208 9.21348 14.8804 9.01151 14.3954C8.80955 13.9105 8.7051 13.3905 8.70412 12.8651Z",
  },
  {
    name: "YouTube",
    ariaLabel: "Open Typeform's YouTube account",
    href: "https://www.youtube.com/channel/UC2nRv6J0FsJVePJTLhUDKgg/",
    width: 25,
    height: 21,
    viewBox: "0 0 25 21",
    evenOdd: true,
    path: "M22.2646 2.27445C23.3401 2.56188 24.187 3.40895 24.4745 4.48439C24.9967 6.43381 24.9967 10.501 24.9967 10.501C24.9967 10.501 24.9967 14.5683 24.4745 16.5176C24.187 17.593 23.3401 18.4401 22.2646 18.7275C20.3151 19.25 12.4984 19.25 12.4984 19.25C12.4984 19.25 4.68171 19.25 2.73228 18.7275C1.65686 18.4401 0.809784 17.593 0.52236 16.5176C0 14.5683 0 10.501 0 10.501C0 10.501 0 6.43381 0.52236 4.48439C0.809784 3.40895 1.65686 2.56188 2.73228 2.27445C4.68171 1.75208 12.4984 1.75208 12.4984 1.75208C12.4984 1.75208 20.3151 1.75208 22.2646 2.27445ZM9.99873 6.75146V14.2506L16.4929 10.5011L9.99873 6.75146Z",
  },
  {
    name: "LinkedIn",
    ariaLabel: "Open Typeform's Linkedin account",
    href: "https://www.linkedin.com/company/typeform-com/",
    width: 25,
    height: 24,
    viewBox: "0 0 25 24",
    evenOdd: true,
    path: "M2.3591 0.199219C1.44507 0.199219 0.704102 0.940188 0.704102 1.85422V21.8605C0.704102 22.7746 1.44507 23.5156 2.3591 23.5156H22.3654C23.2795 23.5156 24.0204 22.7746 24.0204 21.8605V1.85422C24.0204 0.940189 23.2795 0.199219 22.3654 0.199219H2.3591ZM5.93755 7.44014C7.05465 7.44014 7.96023 6.53455 7.96023 5.41744C7.96023 4.30034 7.05465 3.39475 5.93755 3.39475C4.82045 3.39475 3.91486 4.30034 3.91486 5.41744C3.91486 6.53455 4.82045 7.44014 5.93755 7.44014ZM9.81267 8.93496H13.1649V10.4706C13.1649 10.4706 14.0746 8.65129 16.5497 8.65129C18.7576 8.65129 20.5866 9.73895 20.5866 13.0542V20.0453H17.1127V13.9014C17.1127 11.9457 16.0686 11.7306 15.273 11.7306C13.6218 11.7306 13.3391 13.1548 13.3391 14.1565V20.0453H9.81267V8.93496ZM7.70078 8.93498H4.17432V20.0453H7.70078V8.93498Z",
  },
];

/** Chevron used by every expandable footer group (viewBox 0 0 17 16). */
export const FOOTER_CHEVRON_PATH = "M13.2803 5.88965C13.5732 6.18255 13.5732 6.65742 13.2803 6.95031L9.38387 10.8468C8.89572 11.3349 8.10426 11.3349 7.61611 10.8468L3.71967 6.95031C3.42678 6.65742 3.42678 6.18255 3.71967 5.88965C4.01256 5.59676 4.48744 5.59676 4.78033 5.88965L8.49999 9.60932L12.2197 5.88965C12.5126 5.59676 12.9874 5.59676 13.2803 5.88965Z";

export const FOOTER_BOTTOM_LINKS: FooterLink[] = [
  { label: "Check our cookies policy to delete cookies", href: "https://www.typeform.com/legal/cookie-policy" },
  { label: "Report abuse", href: "https://www.typeform.com/help/a/report-abuse-360034113252/" },
];
