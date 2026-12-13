"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FOOTER_BOTTOM_LINKS,
  FOOTER_CHEVRON_PATH,
  FOOTER_COLUMNS,
  FOOTER_SOCIALS,
  type FooterItem,
} from "@/components/marketing/footerData";

/*
 * Values below come from the reference stylesheet (typeform.com/forms, dark footer theme):
 *   background  #2a222b (neutral-1000)   text      #faf9fb (neutral-25)
 *   toggle hover #d4d1d5 (neutral-300)   social hover #ddb7f0 (purple-400)
 *   divider     1px #564b58 (neutral-800)
 *   body text 16px / line-height 20.8px (1.3em); headings 16px bold uppercase, 1em, 2rem below
 *   container max 96rem, side padding 3rem (2rem <=991px, 1rem <=767px)
 *   column grid 5 x 1fr, 2rem gaps (3 cols, 1rem/5rem gaps <=991px; single column, 3rem gap <=767px)
 *   top area padding 5rem (3rem <=767px); bottom bar padding 2rem, 14px text
 */

const isExternal = (href: string): boolean => /^https?:\/\//.test(href);

function FooterAnchor({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}): React.ReactElement {
  if (isExternal(href)) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

// `.footer_menu-item` + the inline hover rule (translateX(.5rem), transform .3s ease-out).
const MENU_ITEM =
  "flex items-center gap-2 m-0 p-0 text-[#faf9fb] visited:text-[#faf9fb] no-underline whitespace-normal " +
  "transition-transform duration-300 ease-out hover:translate-x-2 " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#015fcc]";

function FooterGroup({
  id,
  item,
  open,
  onToggle,
}: {
  id: string;
  item: Extract<FooterItem, { kind: "group" }>;
  open: boolean;
  onToggle: (id: string) => void;
}): React.ReactElement {
  const listId = `footer-group-${id}`;
  return (
    <div data-footer-group={id} className="relative inline-block max-w-full text-left align-top">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => onToggle(id)}
        className={
          "flex min-h-8 cursor-pointer select-none items-center gap-2 bg-transparent p-0 text-left text-[#faf9fb] " +
          "whitespace-normal transition-colors duration-[250ms] hover:text-[#d4d1d5] " +
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#015fcc]"
        }
      >
        <span>{item.label}</span>
        <span
          aria-hidden="true"
          className={`flex h-[1.125rem] w-[1.125rem] flex-col items-center justify-center transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        >
          <svg width="100%" height="100%" viewBox="0 0 17 16" fill="none" preserveAspectRatio="xMidYMid meet">
            <path fillRule="evenodd" clipRule="evenodd" d={FOOTER_CHEVRON_PATH} fill="currentColor" />
          </svg>
        </span>
      </button>
      <nav
        id={listId}
        aria-label={item.label}
        className={`${open ? "flex" : "hidden"} relative min-w-full flex-col items-start justify-start gap-4 bg-transparent pl-4 pr-6`}
      >
        {item.links.map((link) => (
          <FooterAnchor
            key={link.href + link.label}
            href={link.href}
            className={`${MENU_ITEM} first:mt-6 last:mb-6`}
          >
            {link.label}
          </FooterAnchor>
        ))}
      </nav>
    </div>
  );
}

export function SiteFooter(): React.ReactElement {
  const [openId, setOpenId] = useState<string | null>(null);

  // Webflow dropdown behaviour: one group open at a time; clicking elsewhere or Escape closes it.
  useEffect(() => {
    if (!openId) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target && target.closest(`[data-footer-group="${openId}"]`)) return;
      setOpenId(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenId(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  const toggle = (id: string) => setOpenId((current) => (current === id ? null : id));

  const openCookieSettings = () => {
    // The real site opens the OneTrust preference centre here. The clone's consent bar can listen for this event.
    window.dispatchEvent(new CustomEvent("typeform:open-cookie-settings"));
  };

  const container = "mx-auto w-full max-w-[96rem] px-12 max-[991px]:px-8 max-[767px]:px-4";

  return (
    <footer
      data-theme="dark"
      className="relative z-[1] bg-[#2a222b] font-sans text-[16px] font-normal leading-[20.8px] text-[#faf9fb]"
    >
      <div className="border-b border-[#564b58] py-20 max-[767px]:py-12">
        <div className={container}>
          <div className="grid grid-cols-5 gap-8 max-[991px]:grid-cols-3 max-[991px]:gap-x-4 max-[991px]:gap-y-20 max-[767px]:flex max-[767px]:flex-col max-[767px]:gap-12">
            {FOOTER_COLUMNS.map((column, colIndex) => (
              <div key={column.heading} className="w-full min-w-0 max-w-full">
                <h3 className="m-0 mb-8 text-[16px] font-bold uppercase leading-[1em]">{column.heading}</h3>
                <ul role="list" className="m-0 flex list-none flex-col gap-4 overflow-hidden p-0">
                  {column.items.map((item, itemIndex) => {
                    if (item.kind === "group") {
                      const id = `${colIndex}-${itemIndex}`;
                      return (
                        <li key={item.label}>
                          <FooterGroup id={id} item={item} open={openId === id} onToggle={toggle} />
                        </li>
                      );
                    }
                    return (
                      <li key={item.label}>
                        <FooterAnchor href={item.href} className={MENU_ITEM}>
                          <span>{item.label}</span>
                        </FooterAnchor>
                      </li>
                    );
                  })}
                </ul>
                {colIndex === FOOTER_COLUMNS.length - 1 ? (
                  <div className="mt-8 flex items-start justify-start gap-2">
                    {FOOTER_SOCIALS.map((social) => (
                      <a
                        key={social.name}
                        href={social.href}
                        target="_blank"
                        rel="nofollow noreferrer noopener"
                        aria-label={social.ariaLabel}
                        className="h-6 w-6 text-[#faf9fb] transition-colors hover:text-[#ddb7f0]"
                      >
                        <span className="flex h-6 w-6 items-center justify-center">
                          <svg
                            width={social.width}
                            height={social.height}
                            viewBox={social.viewBox}
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            role="img"
                          >
                            <title>{social.name}</title>
                            <path
                              d={social.path}
                              fill="currentColor"
                              {...(social.evenOdd ? { fillRule: "evenodd" as const, clipRule: "evenodd" as const } : {})}
                            />
                          </svg>
                        </span>
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            {/* The reference grid has a sixth (mobile-only, empty on desktop) column, which adds one row gap below the columns. */}
            <div aria-hidden="true" className="w-full min-w-0" />
          </div>
        </div>
      </div>

      <div className="py-8">
        <div className={container}>
          <div className="flex w-full flex-row items-center justify-between gap-8 text-[14px] leading-[20.8px] max-[991px]:flex-wrap max-[991px]:items-start max-[991px]:gap-4 max-[767px]:flex-col">
            <div className="flex flex-row items-center justify-center gap-4 max-[991px]:flex-wrap max-[767px]:items-start max-[767px]:justify-start max-[767px]:gap-y-1">
              <button
                type="button"
                onClick={openCookieSettings}
                className="cursor-pointer bg-transparent p-0 text-inherit underline"
              >
                Cookie settings
              </button>
              {FOOTER_BOTTOM_LINKS.map((link) => (
                <a key={link.href} href={link.href} className="text-inherit underline">
                  {link.label}
                </a>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>© Typeform</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
