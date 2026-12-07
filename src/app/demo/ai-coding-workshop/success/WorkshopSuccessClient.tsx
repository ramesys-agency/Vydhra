"use client";

import Link from "next/link";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { WORKSHOP } from "../workshop.config";
import { RECEIPT_KEY } from "../RegisterForm";
import { trackPurchaseOnce } from "../analytics";
import WorkshopHeader from "../WorkshopHeader";

type Receipt = {
  paymentId: string;
  amount: number;
  currency: string;
  paidAt: string;
  name: string;
  email: string;
  dateLabel?: string;
  timeLabel?: string;
  whatsappGroupUrl?: string | null;
};

/** Only a real WhatsApp invite link is ever rendered as a link. */
function safeWhatsappUrl(url: string | null | undefined): string | null {
  return url && /^https:\/\/chat\.whatsapp\.com\/\S+$/.test(url) ? url : null;
}

function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`material-icons ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

export default function WorkshopSuccessClient() {
  // undefined = server render / not read yet, null = no verified payment in this browser session.
  const raw = useSyncExternalStore(
    () => () => {},
    () => sessionStorage.getItem(RECEIPT_KEY),
    () => undefined,
  );
  const receipt = useMemo<Receipt | null | undefined>(() => {
    if (raw === undefined) return undefined;
    try {
      return JSON.parse(raw || "null");
    } catch {
      return null;
    }
  }, [raw]);

  useEffect(() => {
    // Only reached after /api/payment/verify succeeded, so this is a verified paid registration.
    if (receipt?.paymentId) trackPurchaseOnce(receipt.paymentId, receipt.amount);
  }, [receipt]);

  if (receipt === undefined) return <main className="min-h-screen bg-background" />;
  const groupUrl = safeWhatsappUrl(receipt?.whatsappGroupUrl);

  return (
    <>
      <WorkshopHeader minimal />
      <main className="min-h-screen bg-background px-4 py-14 sm:px-6 md:py-20">
        <div className="mx-auto max-w-2xl">
          {receipt ? (
            <div className="rounded-3xl border border-border bg-card p-6 shadow-xl shadow-primary/5 md:p-10">
              <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-600 text-white">
                <Icon name="check" className="text-3xl" />
              </span>
              <h1 className="text-balance text-3xl font-black tracking-tight text-foreground sm:text-4xl">
                You&apos;re in, {receipt.name.split(" ")[0]}! Your seat is confirmed.
              </h1>
              <p className="mt-3 text-muted-foreground">
                Payment received for <span className="font-semibold text-foreground">{WORKSHOP.title}</span>.
              </p>

              <dl className="mt-8 divide-y divide-border rounded-2xl border border-border">
                {[
                  ...(receipt.dateLabel ? [{ k: "Date", v: receipt.dateLabel }] : []),
                  ...(receipt.timeLabel ? [{ k: "Time", v: receipt.timeLabel }] : []),
                  { k: "Format", v: `${WORKSHOP.format} · ${WORKSHOP.durationLabel}` },
                  {
                    k: "Amount paid",
                    v: `${receipt.currency === "INR" ? "₹" : `${receipt.currency} `}${Number(receipt.amount).toFixed(2)} (incl. taxes)`,
                  },
                  { k: "Payment ID", v: receipt.paymentId },
                ].map((row) => (
                  <div key={row.k} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                    <dt className="text-sm text-muted-foreground">{row.k}</dt>
                    <dd className="break-all text-right text-sm font-bold text-foreground">{row.v}</dd>
                  </div>
                ))}
              </dl>

              {groupUrl && (
                <div className="mt-8 rounded-2xl border border-green-600/30 bg-green-600/5 p-5">
                  <p className="font-bold text-foreground">Join the workshop WhatsApp group now</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    The session joining details and any updates are shared there.
                  </p>
                  <a
                    href={groupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-green-700"
                  >
                    <Icon name="groups" className="text-lg" />
                    Join the WhatsApp group
                  </a>
                </div>
              )}

              <h2 className="mt-10 text-lg font-bold text-foreground">What happens next</h2>
              <ol className="mt-4 space-y-4">
                {[
                  {
                    icon: "mail",
                    t: "Check your email",
                    d: (
                      <>
                        We&apos;ve sent a confirmation to <span className="font-semibold text-foreground">{receipt.email}</span>{" "}
                        with your payment details and the link to the workshop WhatsApp group. Check your spam or
                        promotions folder if it isn&apos;t in your inbox.
                      </>
                    ),
                  },
                  {
                    icon: "groups",
                    t: "Join the workshop WhatsApp group",
                    d: groupUrl ? (
                      <>
                        The session joining details and any updates are shared in that group.{" "}
                        <a href={groupUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
                          Join here
                        </a>
                        .
                      </>
                    ) : (
                      <>The session joining details and any updates are shared in that group.</>
                    ),
                  },
                  {
                    icon: "event",
                    t: "Block the time",
                    d: (
                      <>
                        {receipt.dateLabel ? `${receipt.dateLabel}, ${receipt.timeLabel}.` : "See your confirmation email for the date and time."}
                      </>
                    ),
                  },
                ].map((s) => (
                  <li key={s.t} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon name={s.icon} />
                    </span>
                    <div>
                      <p className="font-bold text-foreground">{s.t}</p>
                      <p className="text-sm leading-relaxed text-muted-foreground">{s.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div className="rounded-3xl border border-border bg-card p-6 md:p-10">
              <h1 className="text-2xl font-black tracking-tight text-foreground">We can&apos;t show your confirmation here</h1>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                This page only shows details right after payment in the same browser. If you&apos;ve paid, your
                confirmation email has everything you need, including the WhatsApp group link.
              </p>
              <Link
                href="/demo/ai-coding-workshop#register"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-white hover:bg-orange-600"
              >
                Go to registration <Icon name="arrow_forward" />
              </Link>
            </div>
          )}

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Didn&apos;t get the email within an hour? Write to{" "}
            <a href={`mailto:${WORKSHOP.supportEmail}`} className="font-bold text-primary hover:underline">
              {WORKSHOP.supportEmail}
            </a>{" "}
            or{" "}
            <a
              href={`https://wa.me/${WORKSHOP.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-primary hover:underline"
            >
              message us on WhatsApp
            </a>
            {receipt ? " with your payment ID." : "."}
          </p>
        </div>
      </main>
    </>
  );
}
