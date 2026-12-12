"use client";

import React from "react";
import Link from "next/link";
import { Award, Fingerprint, ShieldCheck, Zap } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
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

const PARTNER_LOGOS = [
  { name: "Webflow", style: "font-bold tracking-tight" },
  { name: "Zapier", style: "font-extrabold tracking-tight lowercase" },
  { name: "BARRY'S", style: "font-bold tracking-widest uppercase text-[14px]" },
  { name: "HubSpot", style: "font-bold tracking-tight" },
  { name: "HERMÈS", style: "font-serif tracking-[0.2em] uppercase text-[14px]" },
];

export default function MarketingHomePage(): React.ReactElement {
  const { user, loading } = useAuth();
  const primaryHref = !loading && user ? "/workspace" : "/signup";

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <AnnouncementBanner />
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section matching 134825 / 134846 */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <h1 className="font-serif text-[42px] sm:text-[56px] font-normal leading-[1.06] tracking-tight text-ink">
              Simplify form creation with an intuitive form builder
            </h1>

            <p className="text-[16px] sm:text-[17px] text-ink-muted leading-relaxed">
              With our simple (yet powerful!) online form builder, 95% of our customers collect more
              data with less effort. Create forms that&apos;ll actually get filled out—and then use
              those insights to act on what really matters. Get started for free.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href={primaryHref}
                className="h-12 px-7 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[14px] font-medium inline-flex items-center transition-colors shadow-soft"
              >
                Create a form
              </Link>
              <Link
                href="/to/product-feedback"
                className="h-12 px-5 rounded-control border border-borderSubtle bg-white hover:bg-[#FAF9FB] text-ink text-[14px] font-medium inline-flex items-center transition-colors"
              >
                Try live demo
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <HeroDeviceMockup />
            <div className="h-3 rounded-b-full bg-[#3A353B] mx-2 shadow-soft" />
          </div>
        </section>

        {/* Trusted Logo Row matching 134857 */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 text-center">
          <h2 className="text-[26px] sm:text-[32px] font-medium tracking-tight text-ink mb-8">
            Trusted by 95% of the Fortune 500
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {PARTNER_LOGOS.map((brand) => (
              <div
                key={brand.name}
                className="h-20 rounded-card border border-borderSubtle bg-[#FCFBFC] px-4 flex items-center justify-center text-[17px] text-ink"
              >
                <span className={brand.style}>{brand.name}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Gather Every Type of Data matching 134857 / 134908 */}
        <section id="gather-data" className="max-w-6xl mx-auto px-4 sm:px-8 py-16">
          <div className="text-center space-y-2 mb-12">
            <h2 className="font-serif text-[38px] sm:text-[48px] font-normal tracking-tight text-ink">
              Gather every type of data
            </h2>
            <p className="text-[16px] text-ink-muted">With 28 question types</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            <article className="space-y-4">
              <DataTypeCardVisual kind="email" />
              <div className="space-y-2 pt-1">
                <h3 className="text-[20px] font-medium text-ink">For signup forms</h3>
                <p className="text-[14px] text-ink-muted leading-relaxed">
                  Help people subscribe, register, or contact you with question types that collect
                  their personal details—like name and email.
                </p>
                <Link
                  href="/to/event-registration"
                  className="inline-block text-[14px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  Browse signup forms
                </Link>
              </div>
            </article>

            <article className="space-y-4">
              <DataTypeCardVisual kind="rating" />
              <div className="space-y-2 pt-1">
                <h3 className="text-[20px] font-medium text-ink">For feedback forms</h3>
                <p className="text-[14px] text-ink-muted leading-relaxed">
                  Hear what people think about a purchase or experience with question types that let
                  them rank, rate, and share opinions.
                </p>
                <Link
                  href="/to/product-feedback"
                  className="inline-block text-[14px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  Browse feedback forms
                </Link>
              </div>
            </article>

            <article className="space-y-4">
              <DataTypeCardVisual kind="payment" />
              <div className="space-y-2 pt-1">
                <h3 className="text-[20px] font-medium text-ink">For order forms</h3>
                <p className="text-[14px] text-ink-muted leading-relaxed">
                  Sell your products or services online with question types that let people checkout
                  and make payments securely.
                </p>
                <Link
                  href="/pricing"
                  className="inline-block text-[14px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  Browse order forms
                </Link>
              </div>
            </article>
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              href={primaryHref}
              className="h-11 px-8 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[14px] font-medium inline-flex items-center transition-colors"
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
            <BuilderPreviewMockup />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-[30px] sm:text-[36px] font-medium leading-[1.15] tracking-tight text-ink">
              Streamline data collection with an easy-to-use form builder
            </h2>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              Creating a form shouldn&apos;t be complicated. Use our straightforward, drag-and-drop
              editor to publish responsive, professional-looking forms without any technical skills
              needed.
            </p>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              Easily embed forms on your site, share a link to your social channels, or reach a
              targeted audience through an email campaign.
            </p>
          </div>
        </section>

        {/* Feature Section 2: Customizable forms matching 134931 */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4 order-2 lg:order-1">
            <h2 className="text-[30px] sm:text-[36px] font-medium leading-[1.15] tracking-tight text-ink">
              Customizable forms—built exactly the way you want them
            </h2>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              You don&apos;t have to sacrifice form for function. Creating forms has never been
              easier thanks to our drag-and-drop interface and guided tools. Customize flexible
              forms to your needs (and your brand) without writing a single line of code.
            </p>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              Plus, make forms more customized to each form taker. Configure welcome screens,
              thank-you endings, and per-question validation to create forms that are friendlier
              for respondents.
            </p>
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2">
            <RecallPreviewMockup />
          </div>
        </section>

        {/* Feature Section 3: 1,500 templates matching 134940 */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <TemplatesCalendarMockup />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-[30px] sm:text-[36px] font-medium leading-[1.15] tracking-tight text-ink">
              1,500 templates for fast form creation
            </h2>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              Not sure where to start? Well, we probably have a pre-made form template for that!
              Get started quickly with our library of 1,500 templates that include ready-to-edit
              questions and themes.
            </p>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              Explore interactive and intuitive designs that are ready to use and easy to customize.
              Whether you&apos;re looking to build a lead generation form, registration form, or
              customer feedback survey, we&apos;ve got you covered.
            </p>
          </div>
        </section>

        {/* Security Section matching 134953 */}
        <section id="security" className="max-w-6xl mx-auto px-4 sm:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <h2 className="font-serif text-[36px] sm:text-[44px] font-normal leading-[1.1] text-ink">
              Stay protected with advanced security features
            </h2>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              We know that trust and collaboration are essential when collecting sensitive data.
              That&apos;s why we prioritize robust security features and seamless team collaboration
              tools.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="space-y-3">
              <div className="h-10 w-10 rounded-control bg-[#F3E8FF] text-[#8B5CF6] inline-flex items-center justify-center">
                <Award className="h-5 w-5" />
              </div>
              <h3 className="text-[20px] font-medium text-ink">Compliance and Access Control</h3>
              <ul className="space-y-1.5 text-[14px] text-ink-muted list-disc pl-5">
                <li>GDPR-ready and structured form access</li>
                <li>Signed JWT session authentication</li>
                <li>Scoped creator workspace permissions</li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="h-10 w-10 rounded-control bg-[#F3E8FF] text-[#8B5CF6] inline-flex items-center justify-center">
                <Fingerprint className="h-5 w-5" />
              </div>
              <h3 className="text-[20px] font-medium text-ink">Data Protection</h3>
              <ul className="space-y-1.5 text-[14px] text-ink-muted list-disc pl-5">
                <li>Hashed credentials and strict ownership checks</li>
                <li>Server-side validation and CSV export escaping</li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="h-10 w-10 rounded-control bg-[#F3E8FF] text-[#8B5CF6] inline-flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-[20px] font-medium text-ink">System Reliability</h3>
              <ul className="space-y-1.5 text-[14px] text-ink-muted list-disc pl-5">
                <li>Frozen published snapshots for live links</li>
                <li>Post-submit response locking & limits</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Feature Section 5: Collaborative features matching 135003 */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-[30px] sm:text-[36px] font-medium leading-[1.15] tracking-tight text-ink">
              Collaborative features for powerful forms
            </h2>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              Work together easily with tools that help your team stay connected. Share ideas,
              update forms cleanly, and launch surveys or event registrations in seconds.
            </p>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              Save time with customizable slugs, one-click embed snippets, QR downloads, and instant
              social sharing links to keep every campaign on track.
            </p>
          </div>
          <div className="lg:col-span-7">
            <ShareMockup />
          </div>
        </section>

        {/* Feature Section 6: Powerful integrations matching 135017 */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <ResultsMockup />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-[30px] sm:text-[36px] font-medium leading-[1.15] tracking-tight text-ink">
              Powerful integrations with your favorite tools
            </h2>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              {APP_NAME} connects with the tools you already use—so you can move faster and do even
              more with your data. Export CSVs, inspect individual responses, and track completion
              funnels effortlessly.
            </p>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              Monitor views, starts, submissions, and time to complete in real time so your team can
              act on valuable feedback right away.
            </p>
          </div>
        </section>

        {/* Integrations Scrolling Marquee matching 135030 */}
        <IntegrationsMarquee />

        {/* Templates Showcase matching 135042 / 135057 */}
        <section id="templates" className="max-w-6xl mx-auto px-4 sm:px-8 py-16">
          <h2 className="font-serif text-[36px] sm:text-[44px] font-normal text-center text-ink tracking-tight mb-12">
            Start with a popular form template
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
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
                <h3 className="text-[19px] font-medium text-ink">Online registration form</h3>
                <p className="text-[14px] text-ink-muted leading-relaxed">
                  Get more sign-ups with this easy-to-use and completely customizable template.
                </p>
                <Link
                  href="/to/event-registration"
                  className="inline-block text-[14px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  Try it out
                </Link>
              </div>
            </article>

            <article className="space-y-4">
              <div data-keep-light className="h-60 rounded-card bg-[#E8CAF8] p-7 flex flex-col justify-center space-y-3">
                <p className="text-[20px] font-medium text-ink">How can we help you?</p>
                <div className="space-y-2">
                  <div className="rounded-[6px] border border-[#7E5B96] bg-[#DEC0F0] px-3.5 py-2 text-[14px] text-ink">
                    Art Direction
                  </div>
                  <div className="rounded-[6px] border border-[#7E5B96] bg-[#DEC0F0] px-3.5 py-2 text-[14px] text-ink">
                    App Development
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[19px] font-medium text-ink">Lead generation form</h3>
                <p className="text-[14px] text-ink-muted leading-relaxed">
                  Capture prospects and convert them to customers with this out-of-the-box solution.
                </p>
                <Link
                  href={primaryHref}
                  className="inline-block text-[14px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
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
                <h3 className="text-[19px] font-medium text-ink">Customer feedback form</h3>
                <p className="text-[14px] text-ink-muted leading-relaxed">
                  Unlock insights and improve the customer experience with this template.
                </p>
                <Link
                  href="/to/product-feedback"
                  className="inline-block text-[14px] font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                >
                  Try it out
                </Link>
              </div>
            </article>
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              href={primaryHref}
              className="h-11 px-7 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[14px] font-medium inline-flex items-center transition-colors"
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
            <div className="h-14 w-14 rounded-full bg-gradient-to-br from-[#E9D5FF] to-[#C7DDF6] text-[#2A222B] font-semibold text-[15px] inline-flex items-center justify-center border border-borderSubtle">
              PM
            </div>
            <div className="text-[14px] font-medium text-ink">Product Marketing Lead</div>
            <div className="text-[13px] text-ink-muted">Customer Insights Team</div>
          </div>
        </section>

        {/* Forms FAQs Accordion matching 135131 / 135141 */}
        <FaqAccordion />

        {/* Bottom CTA Band matching 135153 */}
        <section className="bg-[#262027]">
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
                  className="h-11 px-7 rounded-control bg-[#262027] hover:bg-[#3C323E] text-white text-[14px] font-medium inline-flex items-center transition-colors"
                >
                  {user ? "Open workspace" : "Sign up"}
                </Link>
                <Link
                  href="/pricing"
                  className="h-11 px-6 rounded-control border border-[#2A222B] bg-white hover:bg-appBg text-ink text-[14px] font-medium inline-flex items-center transition-colors"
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
