"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Award, Fingerprint, ShieldCheck, Zap } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { CustomerLogoRow } from "@/components/marketing/CustomerLogoRow";
import { ScrollReveal } from "@/components/marketing/ScrollReveal";
import {
  BuildShareLearnSection,
  CookieConsentBar,
  FaqAccordion,
  FloatingAskWidget,
  IntegrationsMarquee,
} from "@/components/marketing/LandingExtras";
import {
  BuilderPreviewMockup,
  DataTypeCardVisual,
  HeroDeviceMockup,
  RecallPreviewMockup,
  ResultsMockup,
  ShareMockup,
  TemplatesCalendarMockup,
} from "@/components/marketing/LandingMockups";
import {
  AnnouncementBanner,
  PublicFooter,
  PublicNavbar,
} from "@/components/marketing/MarketingChrome";
import { APP_NAME } from "@/lib/constants";


export default function MarketingHomePage(): React.ReactElement {
  const { user, loading } = useAuth();
  const primaryHref = !loading && user ? "/workspace" : "/signup";

  return (
    <div className="min-h-screen flex flex-col bg-marketingBg text-ink">
      <AnnouncementBanner />
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero. Geometry mirrors typeform.com/forms measured at 1512px wide:
            1536px max container, 48px gutters, 12 columns, 32px gap; text and
            media each span 6; the media column eats the right gutter so the
            device runs flush to the viewport edge. */}
        <section className="overflow-hidden pt-8 pb-12">
          <div className="mx-auto grid max-w-[1536px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12">
            <div className="flex flex-col gap-5 lg:col-span-6">
              <h1 className="text-balance font-serif font-normal text-ink text-[44px] leading-[1.02] tracking-[-0.025em] sm:text-[60px] lg:text-[72px] lg:leading-[72px] lg:tracking-[-2px]">
                Simplify form creation with an intuitive form builder
              </h1>

              <p className="max-w-[576px] text-[17px] leading-[24px] text-ink lg:text-[20px] lg:leading-[26px]">
                With our simple (yet powerful!) online form builder, 95% of our customers collect
                more data with less effort. Create forms that&apos;ll actually get filled out—and
                then use those insights to act on what really matters. Get started for free.
              </p>

              <div className="mt-4 lg:mt-6">
                <Link
                  href={primaryHref}
                  className="inline-flex h-12 items-center rounded-[12px] bg-[#2A222B] px-6 text-[16px] font-normal text-white transition-colors hover:bg-[#3C323E]"
                >
                  Create a form
                </Link>
              </div>
            </div>

            {/* 740x740 media box, flush to the right edge: the column spans 6
                and eats the 48px gutter. The artwork carries its own crop. */}
            <div className="lg:col-span-6 lg:-mr-12 lg:pb-12 lg:pt-8">
              <div className="mx-auto w-full max-w-[740px] lg:max-w-none">
                <HeroDeviceMockup />
              </div>
            </div>
          </div>
        </section>

        {/* Trusted Logo Row. Reference: 48px/52.8px heading, 52px below it a
            1056px row of five 202x80 cards whose logos swap on a stagger. */}
        <section className="mx-auto max-w-[1536px] px-5 py-12 text-center sm:px-8 lg:px-12">
          <h2 className="mb-[52px] text-[32px] font-[350] text-ink sm:text-[40px] lg:text-[48px] lg:leading-[52.8px]">
            Trusted by 95% of the Fortune 500
          </h2>
          <CustomerLogoRow />
        </section>

        {/* Gather Every Type of Data matching 134857 / 134908 */}
        <section id="gather-data" className="mx-auto max-w-[1536px] px-5 py-16 sm:px-8 lg:px-12">
          <div className="text-center space-y-2 mb-12">
            <h2 className="font-serif text-[40px] font-normal text-ink sm:text-[52px] lg:text-[64px] lg:leading-[70.4px]">
              Gather every type of data
            </h2>
            <p className="text-[20px] leading-[28px] text-ink">With 28 question types</p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <article className="space-y-4">
              <DataTypeCardVisual kind="email" />
              <div className="space-y-2 pt-1">
                <h3 className="text-[24px] font-medium leading-[27.6px] text-ink">For signup forms</h3>
                <p className="text-[16px] leading-[20.8px] text-ink">
                  Help people subscribe, register, or contact you with question types that collect
                  their personal details—like name and email.
                </p>
                <Link
                  href="/to/event-registration"
                  className="inline-block text-[16px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  Browse signup forms
                </Link>
              </div>
            </article>

            <article className="space-y-4">
              <DataTypeCardVisual kind="rating" />
              <div className="space-y-2 pt-1">
                <h3 className="text-[24px] font-medium leading-[27.6px] text-ink">For feedback forms</h3>
                <p className="text-[16px] leading-[20.8px] text-ink">
                  Hear what people think about a purchase or experience with question types that let
                  them rank, rate, and share opinions.
                </p>
                <Link
                  href="/to/product-feedback"
                  className="inline-block text-[16px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  Browse feedback forms
                </Link>
              </div>
            </article>

            <article className="space-y-4">
              <DataTypeCardVisual kind="payment" />
              <div className="space-y-2 pt-1">
                <h3 className="text-[24px] font-medium leading-[27.6px] text-ink">For order forms</h3>
                <p className="text-[16px] leading-[20.8px] text-ink">
                  Sell your products or services online with question types that let people checkout
                  and make payments securely.
                </p>
                <Link
                  href="/pricing"
                  className="inline-block text-[16px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  Browse order forms
                </Link>
              </div>
            </article>
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              href={primaryHref}
              className="h-11 px-8 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[16px] font-medium inline-flex items-center transition-colors"
            >
              Sign up
            </Link>
          </div>
        </section>

        {/* Feature Section 1: Streamline data collection matching 134918 */}
        <section
          id="features"
          className="max-w-6xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
        >
          <div className="lg:col-span-6">
            <ScrollReveal>
              <BuilderPreviewMockup />
            </ScrollReveal>
          </div>
          <div className="space-y-4 lg:col-span-6 lg:max-w-[451px]">
            <h2 className="text-[30px] font-normal leading-[1.15] text-ink sm:text-[36px] sm:leading-[39.6px]">
              Streamline data collection with an easy-to-use form builder
            </h2>
            <p className="text-[17px] leading-[22px] text-ink lg:text-[20px] lg:leading-[26px]">
              Creating a form shouldn&apos;t be complicated. Use our straightforward, drag-and-drop
              editor to publish responsive, professional-looking forms without any technical skills
              needed.
            </p>
            <p className="text-[17px] leading-[22px] text-ink lg:text-[20px] lg:leading-[26px]">
              Easily embed forms on your site, share a link to your social channels, or reach a
              targeted audience through an email campaign.
            </p>
          </div>
        </section>

        {/* Feature Section 2: Customizable forms matching 134931 */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="order-2 space-y-4 lg:order-1 lg:col-span-6 lg:max-w-[451px]">
            <h2 className="text-[30px] font-normal leading-[1.15] text-ink sm:text-[36px] sm:leading-[39.6px]">
              Customizable forms—built exactly the way you want them
            </h2>
            <p className="text-[17px] leading-[22px] text-ink lg:text-[20px] lg:leading-[26px]">
              You don&apos;t have to sacrifice form for function. Creating forms has never been
              easier thanks to our drag-and-drop interface and guided tools. Customize flexible
              forms to your needs (and your brand) without writing a single line of code.
            </p>
            <p className="text-[17px] leading-[22px] text-ink lg:text-[20px] lg:leading-[26px]">
              Plus, make forms more customized to each form taker. Configure welcome screens,
              thank-you endings, and per-question validation to create forms that are friendlier
              for respondents.
            </p>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-6">
            <ScrollReveal>
              <RecallPreviewMockup />
            </ScrollReveal>
          </div>
        </section>

        {/* Feature Section 3: 1,500 templates matching 134940 */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <ScrollReveal>
              <TemplatesCalendarMockup />
            </ScrollReveal>
          </div>
          <div className="space-y-4 lg:col-span-6 lg:max-w-[451px]">
            <h2 className="text-[30px] font-normal leading-[1.15] text-ink sm:text-[36px] sm:leading-[39.6px]">
              <span className="lg:whitespace-nowrap">1,500 templates for fast form</span> creation
            </h2>
            <p className="text-[17px] leading-[22px] text-ink lg:text-[20px] lg:leading-[26px]">
              Not sure where to start? Well, we probably have a pre-made form template for that!
              Get started quickly with our library of 1,500 templates that include ready-to-edit
              questions and themes.
            </p>
            <p className="text-[17px] leading-[22px] text-ink lg:text-[20px] lg:leading-[26px]">
              Explore interactive and intuitive designs that are ready to use and easy to customize.
              Whether you&apos;re looking to build a lead generation form, registration form, or
              customer feedback survey, we&apos;ve got you covered.
            </p>
          </div>
        </section>

        {/* Security Section matching 134953 */}
        <section id="security" className="max-w-6xl mx-auto px-4 sm:px-8 py-16">
          <div className="mx-auto max-w-[1216px] space-y-3 text-center mb-14">
            <h2 className="font-serif text-[40px] font-normal text-ink sm:text-[52px] lg:text-[64px] lg:leading-[70.4px]">
              Stay protected with advanced security features
            </h2>
            <p className="text-[17px] leading-[22px] text-ink lg:text-[20px] lg:leading-[26px]">
              We know that trust and collaboration are essential when collecting sensitive data.
              That&apos;s why we prioritize robust security features and seamless team collaboration
              tools.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="space-y-3">
              <Image src="/marketing/icons/badge.svg" alt="Compliance badge" width={48} height={48} className="h-12 w-12" />
              <h3 className="text-[24px] font-medium leading-[27.6px] text-ink">Compliance and Access Control</h3>
              <ul className="list-disc space-y-1.5 pl-5 text-[16px] leading-[20.8px] text-ink">
                <li>GDPR-ready and structured form access</li>
                <li>Signed JWT session authentication</li>
                <li>Scoped creator workspace permissions</li>
              </ul>
            </div>

            <div className="space-y-3">
              <Image src="/marketing/icons/fingerprint.svg" alt="Fingerprint" width={48} height={48} className="h-12 w-12" />
              <h3 className="text-[24px] font-medium leading-[27.6px] text-ink">Data Protection</h3>
              <ul className="list-disc space-y-1.5 pl-5 text-[16px] leading-[20.8px] text-ink">
                <li>Hashed credentials and strict ownership checks</li>
                <li>Server-side validation and CSV export escaping</li>
              </ul>
            </div>

            <div className="space-y-3">
              <Image src="/marketing/icons/focus-lock.svg" alt="Lock" width={48} height={48} className="h-12 w-12" />
              <h3 className="text-[24px] font-medium leading-[27.6px] text-ink">System Reliability</h3>
              <ul className="list-disc space-y-1.5 pl-5 text-[16px] leading-[20.8px] text-ink">
                <li>Frozen published snapshots for live links</li>
                <li>Post-submit response locking & limits</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Feature Section 5: Collaborative features matching 135003 */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="space-y-4 lg:col-span-6 lg:max-w-[451px]">
            <h2 className="text-[30px] font-normal leading-[1.15] text-ink sm:text-[36px] sm:leading-[39.6px]">
              Collaborative features for powerful forms
            </h2>
            <p className="text-[17px] leading-[22px] text-ink lg:text-[20px] lg:leading-[26px]">
              Work together easily with tools that help your team stay connected. Share ideas,
              update forms cleanly, and launch surveys or event registrations in seconds.
            </p>
            <p className="text-[17px] leading-[22px] text-ink lg:text-[20px] lg:leading-[26px]">
              Save time with customizable slugs, one-click embed snippets, QR downloads, and instant
              social sharing links to keep every campaign on track.
            </p>
          </div>
          <div className="lg:col-span-6">
            <ScrollReveal>
              <ShareMockup />
            </ScrollReveal>
          </div>
        </section>

        {/* Feature Section 6: Powerful integrations matching 135017 */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <ScrollReveal>
              <ResultsMockup />
            </ScrollReveal>
          </div>
          <div className="space-y-4 lg:col-span-6 lg:max-w-[451px]">
            <h2 className="text-[30px] font-normal leading-[1.15] text-ink sm:text-[36px] sm:leading-[39.6px]">
              Powerful integrations with your favorite tools
            </h2>
            <p className="text-[17px] leading-[22px] text-ink lg:text-[20px] lg:leading-[26px]">
              {APP_NAME} connects with the tools you already use—so you can move faster and do even
              more with your data. Export CSVs, inspect individual responses, and track completion
              funnels effortlessly.
            </p>
            <p className="text-[17px] leading-[22px] text-ink lg:text-[20px] lg:leading-[26px]">
              Monitor views, starts, submissions, and time to complete in real time so your team can
              act on valuable feedback right away.
            </p>
          </div>
        </section>

        {/* Integrations Scrolling Marquee matching 135030 */}
        <IntegrationsMarquee />

        {/* Templates Showcase matching 135042 / 135057 */}
        <section id="templates" className="max-w-6xl mx-auto px-4 sm:px-8 py-16">
          <h2 className="mb-12 text-center font-serif text-[32px] font-[350] text-ink sm:text-[40px] lg:text-[48px] lg:leading-[52.8px]">
            Start with a popular form template
          </h2>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <article className="space-y-4">
              <div data-keep-light className="h-60 rounded-card bg-[#FDF1C9] p-7 flex flex-col justify-center">
                <p className="text-[20px] font-medium text-ink leading-snug">
                  What email address can we reach you at?
                </p>
                <p className="mt-5 text-[16px] text-[#8E7748] border-b border-[#B79D63] pb-1 w-4/5">
                  name@example.com
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[24px] font-medium leading-[27.6px] text-ink">Online registration form</h3>
                <p className="text-[16px] leading-[20.8px] text-ink">
                  Get more sign-ups with this easy-to-use and completely customizable template.
                </p>
                <Link
                  href="/to/event-registration"
                  className="inline-block text-[16px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  Try it out
                </Link>
              </div>
            </article>

            <article className="space-y-4">
              <div data-keep-light className="h-60 rounded-card bg-[#E8CAF8] p-7 flex flex-col justify-center space-y-3">
                <p className="text-[24px] font-medium leading-[27.6px] text-ink">How can we help you?</p>
                <div className="space-y-2">
                  <div className="rounded-[6px] border border-[#7E5B96] bg-[#DEC0F0] px-3.5 py-2 text-[16px] text-ink">
                    Art Direction
                  </div>
                  <div className="rounded-[6px] border border-[#7E5B96] bg-[#DEC0F0] px-3.5 py-2 text-[16px] text-ink">
                    App Development
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[24px] font-medium leading-[27.6px] text-ink">Lead generation form</h3>
                <p className="text-[16px] leading-[20.8px] text-ink">
                  Capture prospects and convert them to customers with this out-of-the-box solution.
                </p>
                <Link
                  href={primaryHref}
                  className="inline-block text-[16px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  Try it out
                </Link>
              </div>
            </article>

            <article className="space-y-4">
              <div data-keep-light className="h-60 rounded-card bg-[#F7ECF8] p-7 flex flex-col justify-center space-y-4">
                <p className="text-[20px] font-medium text-ink leading-snug">
                  How would you rate the delivery?
                </p>
                <div className="flex items-center gap-2 text-ink">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Zap key={n} className="h-7 w-7 stroke-[1.5]" />
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[24px] font-medium leading-[27.6px] text-ink">Customer feedback form</h3>
                <p className="text-[16px] leading-[20.8px] text-ink">
                  Unlock insights and improve the customer experience with this template.
                </p>
                <Link
                  href="/to/product-feedback"
                  className="inline-block text-[16px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  Try it out
                </Link>
              </div>
            </article>
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              href={primaryHref}
              className="h-11 px-7 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[16px] font-medium inline-flex items-center transition-colors"
            >
              Browse all templates
            </Link>
          </div>
        </section>

        {/* Interactive 1-2-3 Accordion matching 135057 / 135114 */}
        <BuildShareLearnSection />

        {/* Testimonial Quote matching 135131 */}
        <section className="max-w-4xl mx-auto px-4 sm:px-8 py-14 text-center space-y-6">
          <blockquote className="font-serif text-[28px] sm:text-[36px] font-normal leading-[1.25] text-ink">
            &ldquo;We&apos;ve received 3x the responses using {APP_NAME} than from a professionally
            commissioned market research study&rdquo;
          </blockquote>
          <div className="flex flex-col items-center gap-2">
            <Image
              src="/marketing/avatar.webp"
              alt="Product marketing lead"
              width={96}
              height={96}
              className="h-14 w-14 rounded-full border border-borderSubtle object-cover"
            />
            <div className="text-[16px] font-medium text-ink">Product Marketing Lead</div>
            <div className="text-[16px] text-ink-muted">Customer Insights Team</div>
          </div>
        </section>

        {/* Forms FAQs Accordion matching 135131 / 135141 */}
        <FaqAccordion />

        {/* Bottom CTA Band matching 135153 */}
        <section className="bg-[#2a222b]">
          <div className="bg-white rounded-b-[40px] sm:rounded-b-[56px] px-4 sm:px-8 py-16 text-center">
            <div className="max-w-3xl mx-auto space-y-5">
              <h2 className="font-serif text-[36px] sm:text-[48px] font-normal leading-[1.1] tracking-tight text-ink">
                Try building refreshingly different forms for free
              </h2>

              <div className="text-[16px] text-ink space-y-1 pt-1">
                <p>Our Free Plan lets you:</p>
                <p>1. Create unlimited forms</p>
                <p>2. Access 3,000+ templates</p>
                <p>3. Start getting responses</p>
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={primaryHref}
                  className="h-11 px-7 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[16px] font-medium inline-flex items-center transition-colors"
                >
                  {user ? "Open workspace" : "Sign up"}
                </Link>
                <Link
                  href="/pricing"
                  className="h-11 px-6 rounded-control border border-[#2A222B] bg-white hover:bg-appBg text-ink text-[16px] font-medium inline-flex items-center transition-colors"
                >
                  Compare plans
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
      <FloatingAskWidget />
      <CookieConsentBar />
    </div>
  );
}
