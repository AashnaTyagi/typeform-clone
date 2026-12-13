"use client";

import React from "react";
import Link from "next/link";

/* Header mega-menus. Content, order, badges and links are taken from the
   reference site's navigation (typeform.com/forms). Links to pages this app
   does not have go to the reference site. Styling follows its CSS:
   panel 62rem wide, 3 columns, 2rem gutter, 3rem vertical padding, items
   1rem/1.4 that indent .5rem on hover, sub-text .75rem secondary colour. */

const REF = "https://www.typeform.com";

export type MenuKey = "platform" | "solutions" | "resources";

type Item = { label: string; href: string; sub?: string; isNew?: boolean };

type ListColumn = { kind: "list"; heading: string; icon: string; items: Item[] };

type FeatureCard = {
  heading: string;
  icon: string;
  image: string;
  imageAlt: string;
  text: string;
  cta: string;
  href: string;
};

type FeatureColumn = { kind: "features"; cards: FeatureCard[] };

type Column = ListColumn | FeatureColumn;

const NAV = "/marketing/nav";

export const MENUS: Record<MenuKey, Column[]> = {
  platform: [
    {
      kind: "list",
      heading: "Platform",
      icon: `${NAV}/by-workflow.svg`,
      items: [
        { label: "Platform overview", href: `${REF}/platform-overview`, sub: "What is Typeform?" },
        { label: "Typeform AI", href: `${REF}/ai`, sub: "Your AI know-pilot" },
        { label: "Typeform MCP", href: `${REF}/mcp`, sub: "Use Typeform from your AI tools", isNew: true },
        { label: "Growth Flow", href: `${REF}/growth`, sub: "Automated workflows for GTM teams", isNew: true },
        { label: "Research Flow", href: `${REF}/research-flow`, sub: "AI-moderated research studies", isNew: true },
        { label: "Contacts & Automations", href: `${REF}/contacts-and-automations`, sub: "Automated workflows to grow your business" },
        { label: "Video engagement", href: `${REF}/video`, sub: "Interactive video forms" },
        { label: "Analytics and reporting", href: `${REF}/reporting`, sub: "Answers you can act on" },
        { label: "Integrations", href: `${REF}/connect`, sub: "Connect all your apps" },
      ],
    },
    {
      kind: "list",
      heading: "Tools",
      icon: `${NAV}/tools.svg`,
      items: [
        { label: "Form builder", href: "/" },
        { label: "Survey maker", href: `${REF}/surveys` },
        { label: "Quiz maker", href: `${REF}/quizzes` },
        { label: "Test maker", href: `${REF}/test-maker` },
        { label: "Poll builder", href: `${REF}/poll-builder` },
        { label: "Application form builder", href: `${REF}/application-form-builder` },
        { label: "Landing page builder", href: `${REF}/landing-page-builder` },
        { label: "NPS form builder", href: `${REF}/nps-form-builder` },
        { label: "Registration form builder", href: `${REF}/registration-form-builder` },
        { label: "Short form builder", href: `${REF}/short-form-builder` },
      ],
    },
    {
      kind: "features",
      cards: [
        {
          heading: "Templates",
          icon: `${NAV}/templates.svg`,
          image: `${NAV}/templates-image.webp`,
          imageAlt: "ZoDigital branded web form mockup",
          text: "Free form, survey, and quiz templates",
          cta: "Choose one",
          href: `${REF}/templates`,
        },
        {
          heading: "Research Flow",
          icon: `${NAV}/star.svg`,
          image: `${NAV}/research-flow.avif`,
          imageAlt: "",
          text: "Run in-depth AI-moderated studies in hours",
          cta: "Learn more",
          href: `${REF}/research-flow`,
        },
      ],
    },
  ],
  solutions: [
    {
      kind: "list",
      heading: "Teams",
      icon: `${NAV}/by-team.svg`,
      items: [
        { label: "Marketing", href: `${REF}/roles/b2b-marketing`, sub: "For B2B and B2C marketing" },
        { label: "Product", href: `${REF}/templates-category/product`, sub: "For product, UX, and research" },
        { label: "Human resources", href: `${REF}/roles/hr`, sub: "For HR, ops, and talent" },
        { label: "Customer success", href: `${REF}/templates-category/customer-success`, sub: "For CS and education" },
      ],
    },
    {
      kind: "list",
      heading: "Use cases",
      icon: `${NAV}/by-goal.svg`,
      items: [
        { label: "Lead generation", href: `${REF}/use-case/lead-generation` },
        { label: "Employee onboarding", href: `${REF}/use-case/employee-onboarding` },
        { label: "Employee satisfaction", href: `${REF}/use-case/employee-satisfaction` },
        { label: "Employee engagement", href: `${REF}/use-case/employee-engagement` },
        { label: "Customer feedback", href: `${REF}/use-case/customer-feedback` },
      ],
    },
    {
      kind: "list",
      heading: "Plans",
      icon: `${NAV}/by-workflow.svg`,
      items: [
        { label: "Core", href: "/pricing", sub: "Plans for everyone" },
        { label: "Growth", href: `${REF}/growth`, sub: "Plans for GTM teams", isNew: true },
        { label: "Research Flow", href: `${REF}/research-flow`, sub: "Plans for research teams", isNew: true },
        { label: "Talent", href: `${REF}/pricing/talent`, sub: "Plans for HR and people teams" },
        { label: "Enterprise", href: `${REF}/enterprise`, sub: "Plans for larger orgs" },
      ],
    },
  ],
  resources: [
    {
      kind: "list",
      heading: "Support",
      icon: `${NAV}/support.svg`,
      items: [
        { label: "Help center", href: "https://help.typeform.com/hc/en-us", sub: "Find quick answers" },
        { label: "Community", href: "https://community.typeform.com/", sub: "Share and interact" },
        { label: "Contact us", href: "https://help.typeform.com/hc/en-us/requests/new", sub: "Speak to our team" },
      ],
    },
    {
      kind: "list",
      heading: "Company",
      icon: `${NAV}/company.svg`,
      items: [
        { label: "Partners", href: `${REF}/partners`, sub: "Browse or join" },
        { label: "Careers", href: `${REF}/careers`, sub: "Join our team" },
        { label: "Webinars", href: `${REF}/webinars`, sub: "Learn and get inspired" },
      ],
    },
    {
      kind: "features",
      cards: [
        {
          heading: "Blog",
          icon: `${NAV}/blog.svg`,
          image: `${NAV}/blog-image.webp`,
          imageAlt: "Illustration of a web page layout with a hand reaching for a button",
          text: "Our guides, latest news, and more.",
          cta: "Browse blog",
          href: `${REF}/blog`,
        },
      ],
    },
  ],
};

function MenuLink({
  href,
  className,
  onNavigate,
  children,
}: {
  href: string;
  className: string;
  onNavigate: () => void;
  children: React.ReactNode;
}): React.ReactElement {
  if (href.startsWith("/")) {
    return (
      <Link href={href} onClick={onNavigate} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} onClick={onNavigate} className={className}>
      {children}
    </a>
  );
}

function ColumnHeading({ icon, label }: { icon: string; label: string }): React.ReactElement {
  return (
    <div className="flex items-center gap-2 uppercase text-[#655d67]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={icon} alt="" width={16} height={16} className="h-4 w-4" />
      <h3 className="text-[14px] leading-none">{label}</h3>
    </div>
  );
}

function NewBadge(): React.ReactElement {
  return (
    <span className="inline-flex items-center justify-center rounded-full bg-[linear-gradient(90deg,#a057bb,#eeecee_50%,#a057bb)] p-px font-medium shadow-[0_0_15px_0_#b66dd5]">
      <span className="rounded-full bg-[#a057bb] px-2 py-1 text-[12px] uppercase leading-none text-[#f9f2fd]">
        New
      </span>
    </span>
  );
}

export function MegaMenuPanel({
  menu,
  onNavigate,
}: {
  menu: MenuKey;
  onNavigate: () => void;
}): React.ReactElement {
  const columns = MENUS[menu];

  return (
    <div
      data-keep-light
      className="absolute inset-x-0 top-full border-b border-[#e5e1e5] bg-[#faf9fb] shadow-[0_4px_4px_#0000000a]"
    >
      <div className="mx-auto grid max-w-[62rem] grid-cols-3 gap-8 px-5 py-12 lg:px-0">
        {columns.map((column, index) => {
          const isLast = index === columns.length - 1;
          const colClass = `flex flex-col items-start pr-8 ${
            isLast ? "" : "border-r border-[#e5e1e5]"
          } ${column.kind === "features" ? "gap-12" : "gap-8"}`;

          if (column.kind === "features") {
            return (
              <div key={`features-${index}`} className={colClass}>
                {column.cards.map((card) => (
                  <div key={card.heading} className="group relative flex w-full flex-col items-start gap-8">
                    <ColumnHeading icon={card.icon} label={card.heading} />
                    <div className="w-full">
                      <div className="mb-4 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={card.image}
                          alt={card.imageAlt}
                          className="aspect-[1.5] w-full object-cover transition-transform duration-150 ease-in-out group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex flex-col items-start gap-2">
                        <p className="text-[14px] leading-[1.3] text-ink">{card.text}</p>
                        <span className="inline-flex items-center gap-1 border-b border-ink pb-0.5 text-[16px] font-medium text-ink">
                          {card.cta} →
                        </span>
                      </div>
                    </div>
                    <MenuLink
                      href={card.href}
                      onNavigate={onNavigate}
                      className="absolute inset-0 z-10"
                    >
                      <span className="sr-only">
                        {card.heading}: {card.cta}
                      </span>
                    </MenuLink>
                  </div>
                ))}
              </div>
            );
          }

          return (
            <div key={column.heading} className={colClass}>
              <ColumnHeading icon={column.icon} label={column.heading} />
              <ul className="m-0 flex list-none flex-col gap-6 p-0">
                {column.items.map((item) => (
                  <li key={`${item.label}-${item.href}`}>
                    <MenuLink
                      href={item.href}
                      onNavigate={onNavigate}
                      className="flex flex-col text-[16px] leading-[1.4] text-ink no-underline transition-[padding] duration-[250ms] ease-out hover:pl-2"
                    >
                      <span className="flex items-center gap-2">
                        {item.label}
                        {item.isNew ? <NewBadge /> : null}
                      </span>
                      {item.sub ? (
                        <span className="text-[12px] leading-[1.3] text-[#655d67]">{item.sub}</span>
                      ) : null}
                    </MenuLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
