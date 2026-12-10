import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  ExternalLink,
  Hourglass,
  Mail,
  Tag,
} from "lucide-react";
import { AnnouncementBadges } from "@/components/announcements/AnnouncementBadges";
import { AnnouncementCard } from "@/components/announcements/AnnouncementCard";
import { AnnouncementsHero } from "@/components/announcements/AnnouncementsHero";
import { CopyLinkButton } from "@/components/announcements/CopyLinkButton";
import { WhatsAppLogo } from "@/components/common/WhatsAppLogo";
import {
  announcementExcerpt,
  formatAnnouncementDate,
  isExternalLink,
} from "@/lib/announcements";
import { getAnnouncementBySlug, getLiveAnnouncements } from "@/lib/cms";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.sarifinnovation.com"
).replace(/\/+$/, "");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getAnnouncementBySlug(slug);
  if (!item) return { title: "Announcement not found" };
  return {
    title: item.title,
    description: announcementExcerpt(item, 160),
    alternates: { canonical: `/announcements/${item.slug}` },
    openGraph: {
      title: item.title,
      description: announcementExcerpt(item, 160),
      type: "article",
      publishedTime: item.published_at,
      images: item.image_url ? [item.image_url] : undefined,
    },
  };
}

function LinkedInMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

export default async function AnnouncementDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getAnnouncementBySlug(slug);
  if (!item) notFound();

  const { items: latest } = await getLiveAnnouncements(1, 4);
  const more = latest.filter((a) => a.id !== item.id).slice(0, 3);

  const paragraphs = (item.body || item.summary || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const words = `${item.summary ?? ""} ${item.body ?? ""}`.trim().split(/\s+/).length;
  const readMinutes = Math.max(1, Math.round(words / 200));
  const external = item.link_url ? isExternalLink(item.link_url) : false;

  const pageUrl = `${SITE_URL}/announcements/${item.slug}`;
  const shareText = `${item.title} | SARIF`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${pageUrl}`)}`;
  const whatsappBtn =
    "inline-flex h-10 w-10 items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2";
  const shareLinks = [
    {
      label: "Share on LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`,
      icon: <LinkedInMark className="h-4 w-4" />,
    },
    {
      label: "Share by email",
      href: `mailto:?subject=${encodeURIComponent(shareText)}&body=${encodeURIComponent(pageUrl)}`,
      icon: <Mail className="h-4 w-4" aria-hidden="true" />,
    },
  ];
  const shareBtn =
    "inline-flex h-10 w-10 items-center justify-center rounded-full border border-soft-grey bg-white text-navy transition-colors hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";

  const details = [
    {
      icon: CalendarDays,
      label: "Published",
      value: formatAnnouncementDate(item.published_at),
    },
    ...(item.expires_at
      ? [{ icon: Hourglass, label: "Valid until", value: formatAnnouncementDate(item.expires_at) }]
      : []),
    ...(item.badge_label ? [{ icon: Tag, label: "Category", value: item.badge_label }] : []),
    { icon: Clock, label: "Reading time", value: `${readMinutes} min read` },
  ];

  return (
    <main id="main-content" className="bg-ivory text-charcoal">
      <AnnouncementsHero title={item.title} crumb={item.title}>
        <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <AnnouncementBadges item={item} />
          <span className="inline-flex items-center gap-4 font-body text-sm text-ivory/80">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-gold" aria-hidden="true" />
              <time dateTime={item.published_at}>
                {formatAnnouncementDate(item.published_at)}
              </time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-gold" aria-hidden="true" />
              {readMinutes} min read
            </span>
          </span>
        </div>
      </AnnouncementsHero>

      <div className="mx-auto w-full max-w-[1380px] px-5 py-10 sm:px-6 sm:py-14 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
          {/* Article */}
          <article className="overflow-hidden rounded-card border border-soft-grey bg-white shadow-card">
            {item.image_url && (
              <div className="relative aspect-[16/9] w-full bg-ivory">
                <Image
                  src={item.image_url}
                  alt={item.image_alt || item.title}
                  fill
                  priority
                  sizes="(min-width: 1024px) 900px, 100vw"
                  className="object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-10">
              {item.summary && item.body && (
                <p className="border-l-4 border-gold bg-gold/[0.07] py-3 pl-5 pr-4 font-heading text-lg font-medium leading-relaxed text-navy sm:text-xl">
                  {item.summary}
                </p>
              )}

              <div className="mt-6 space-y-5 font-body text-[15.5px] leading-[1.85] text-charcoal/85 sm:text-[17px]">
                {paragraphs.map((p, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {p}
                  </p>
                ))}
              </div>

              {item.link_url && (
                <div className="mt-8 flex flex-col gap-4 rounded-card border border-gold/30 bg-gradient-to-r from-navy to-navy-dark p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <div>
                    <p className="font-heading text-lg font-semibold text-white">
                      Interested? Take the next step.
                    </p>
                    <p className="mt-0.5 font-body text-sm text-ivory/75">
                      {external ? "Opens in a new tab." : "Continue on the SARIF website."}
                    </p>
                  </div>
                  <a
                    href={item.link_url}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-button bg-gold px-6 py-3 font-body text-xs font-semibold uppercase tracking-wider text-navy-dark shadow-gold transition-colors hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {item.link_label || "Learn more"}
                    {external ? (
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    )}
                  </a>
                </div>
              )}

              <div className="mt-10 flex flex-col gap-4 border-t border-soft-grey pt-6 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href="/announcements"
                  className="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-navy hover:text-gold"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  All announcements
                </Link>
                <div className="flex items-center gap-2 lg:hidden">
                  <span className="mr-1 font-body text-xs font-semibold uppercase tracking-wider text-navy/70">
                    Share
                  </span>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Share on WhatsApp"
                    title="Share on WhatsApp"
                    className={whatsappBtn}
                  >
                    <WhatsAppLogo className="h-10 w-10" gradientId="wa-share-mobile" />
                  </a>
                  {shareLinks.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      title={s.label}
                      className={shareBtn}
                    >
                      {s.icon}
                    </a>
                  ))}
                  <CopyLinkButton url={pageUrl} className={shareBtn} />
                </div>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-card border border-soft-grey bg-white p-6 shadow-card">
              <h2 className="font-heading text-lg font-semibold text-navy">
                Announcement details
              </h2>
              <dl className="mt-4 divide-y divide-soft-grey">
                {details.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 py-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <dt className="font-body text-[11px] font-semibold uppercase tracking-wider text-charcoal/55">
                        {label}
                      </dt>
                      <dd className="truncate font-body text-sm font-semibold text-navy">
                        {value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>

              {item.link_url && (
                <a
                  href={item.link_url}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-button bg-gold px-5 py-3 font-body text-xs font-semibold uppercase tracking-wider text-navy-dark shadow-gold transition-colors hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  {item.link_label || "Learn more"}
                  {external ? (
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  )}
                </a>
              )}
            </div>

            <div className="hidden rounded-card border border-soft-grey bg-white p-6 shadow-card lg:block">
              <h2 className="font-heading text-lg font-semibold text-navy">
                Share this announcement
              </h2>
              <div className="mt-4 flex items-center gap-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on WhatsApp"
                  title="Share on WhatsApp"
                  className={whatsappBtn}
                >
                  <WhatsAppLogo className="h-10 w-10" gradientId="wa-share-desktop" />
                </a>
                {shareLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className={shareBtn}
                  >
                    {s.icon}
                  </a>
                ))}
                <CopyLinkButton url={pageUrl} className={shareBtn} />
              </div>
            </div>

            <div className="relative overflow-hidden rounded-card bg-gradient-to-br from-navy-dark via-navy to-navy-dark p-6 text-ivory shadow-card">
              <div
                aria-hidden="true"
                className="absolute -right-10 -top-10 h-32 w-32 rounded-full border border-gold/25"
              />
              <p className="relative font-heading text-lg font-semibold text-white">
                Have a question?
              </p>
              <p className="relative mt-1 font-body text-sm text-ivory/75">
                Our team is happy to help with registrations and details.
              </p>
              <Link
                href="/contact"
                className="relative mt-4 inline-flex items-center gap-1.5 font-body text-sm font-semibold text-gold-light hover:text-gold"
              >
                Contact SARIF
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>

        {more.length > 0 && (
          <section aria-labelledby="more-announcements" className="mt-16">
            <div className="flex items-center justify-between gap-4">
              <h2
                id="more-announcements"
                className="min-w-0 font-heading text-xl font-semibold leading-tight text-navy sm:text-3xl"
              >
                More <span className="text-gold">Announcements</span>
              </h2>
              <Link
                href="/announcements"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-body text-sm font-semibold text-navy hover:text-gold"
              >
                View all
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {more.map((a) => (
                <AnnouncementCard key={a.id} item={a} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
