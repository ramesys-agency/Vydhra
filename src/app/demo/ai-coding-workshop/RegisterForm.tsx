"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SiRazorpay } from "react-icons/si";
import { WORKSHOP } from "./workshop.config";
import { formatInr } from "./format";
import type { WorkshopEvent } from "./event";
import { captureUtm, track, trackBeginCheckout } from "./analytics";

// Optional: stored with the registration (as an enquiry) so follow-ups can be segmented.
const PROFILES = [
  "Student / Fresher",
  "Working Professional",
  "Freelancer / Creator",
  "Business Owner / Entrepreneur",
  "Other",
];

export const RECEIPT_KEY = "workshopReceipt";

type Status = "idle" | "saving" | "paying" | "verifying";
type Field = "name" | "email" | "phone" | "terms";
type Notice = { tone: "error" | "info"; title: string; body: string };

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};
type RazorpayInstance = { open: () => void; on: (event: string, cb: (r: unknown) => void) => void };

// checkout.js sets window.Razorpay (typed loosely as `any` elsewhere, so read it through a local type).
const getRazorpay = () =>
  (window as unknown as { Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance }).Razorpay;

/**
 * Registration + payment for the workshop. Uses the same backend flow as buying a course:
 * POST /api/enroll (creates the student, a PENDING enrollment and a Razorpay order with the server-computed
 * amount) → Razorpay Checkout → POST /api/payment/verify (signature + amount checked against Razorpay,
 * enrollment marked paid, invoice + confirmation email with the batch's WhatsApp group link).
 */
function RequiredMark() {
  return (
    <span className="text-red-600 dark:text-red-400" aria-hidden="true">
      {" "}
      *
    </span>
  );
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1 text-sm font-medium text-red-600 dark:text-red-400">
      <span className="material-icons text-base" aria-hidden="true">
        error
      </span>
      {msg}
    </p>
  );
}

type AppliedCoupon = { code: string; discountAmount: number; total: number };

export default function RegisterForm({ event }: { event: WorkshopEvent }) {
  const uid = useId();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", profile: "" });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [started, setStarted] = useState(false);
  const [showCoupon, setShowCoupon] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const utm = useRef<Record<string, string>>({});

  const total = coupon ? coupon.total : event.price;
  const payLabel = total > 0 ? `Pay ${formatInr(total)} & Reserve My Seat` : "Reserve My Seat";

  // Preview only: /enroll recomputes the discount server-side from the same rules.
  async function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCheckingCoupon(true);
    setCouponError(null);
    try {
      const res = await fetch("/api/coupon/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, courseSlug: WORKSHOP.courseSlug, currency: "INR", email: form.email || null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.valid) {
        setCoupon(null);
        setCouponError(data.error || "This code isn't valid.");
        track("coupon_rejected", { coupon: code });
        return;
      }
      setCoupon({ code: data.code, discountAmount: data.discountAmount, total: data.totalAmount });
      track("coupon_applied", { coupon: data.code });
    } catch {
      setCouponError("Couldn't check the code. Please try again.");
    } finally {
      setCheckingCoupon(false);
    }
  }

  useEffect(() => {
    utm.current = captureUtm();
  }, []);

  const busy = status !== "idle";

  const onFirstInput = () => {
    if (started) return;
    setStarted(true);
    track("form_start", { form: "workshop_registration" });
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    onFirstInput();
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (k in errors) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  function validate() {
    const er: Partial<Record<Field, string>> = {};
    const phone = form.phone.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
    if (form.name.trim().length < 2) er.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) er.email = "Please enter a valid email address.";
    if (!/^[6-9]\d{9}$/.test(phone))
      er.phone = "Enter a valid 10-digit Indian mobile number (starting with 6, 7, 8 or 9).";
    if (!agreed) er.terms = "Please accept the Terms & Conditions to continue.";
    setErrors(er);
    for (const field of Object.keys(er)) track("form_error", { form: "workshop_registration", field });
    if (Object.keys(er).length > 0) {
      document.getElementById(`${uid}-${Object.keys(er)[0]}`)?.focus();
      return null;
    }
    return { name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: `+91${phone}` };
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return; // guards double submits / double payment attempts
    setNotice(null);
    const details = validate();
    if (!details) return;

    const Razorpay = getRazorpay();
    if (!Razorpay) {
      setNotice({
        tone: "error",
        title: "Secure checkout didn't load",
        body: "Please check your connection, disable any ad blocker for this page, and try again.",
      });
      return;
    }

    setStatus("saving");

    // Lead record (best effort): keeps the audience + campaign source and lets the team follow up if the
    // payment is abandoned. Never blocks checkout.
    const utmText = Object.entries(utm.current)
      .map(([k, v]) => `${k}=${v}`)
      .join(" ");
    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...details,
        message: [
          `[WORKSHOP REGISTRATION] ${event.title} · ${event.dateLabel} · ${event.timeLabel} · ${formatInr(total)}`,
          coupon && `Coupon: ${coupon.code}`,
          `Audience: ${form.profile || "Not specified"}`,
          utmText && `Source: ${utmText}`,
        ]
          .filter(Boolean)
          .join("\n"),
      }),
    }).catch(() => {});

    try {
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...details,
          country: "India",
          courseSlug: WORKSHOP.courseSlug,
          courseName: WORKSHOP.title,
          currency: "INR",
          couponCode: coupon?.code ?? null,
          batchId: event.batchId,
          acceptedTerms: true,
        }),
      });
      const order = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = String(order.error || "");
        if (/batch is full/i.test(msg)) throw new Error("Sorry, this workshop is sold out.");
        throw new Error(msg || "We couldn't start the payment.");
      }

      const amount: number = typeof order.totalAmount === "number" ? order.totalAmount : total;
      trackBeginCheckout(amount, coupon?.code);
      setStatus("paying");

      const rzp = new Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency ?? "INR",
        order_id: order.orderId,
        name: "Vydhra",
        description: event.title,
        image: "/logo_vydhra_dark.png",
        prefill: { name: details.name, email: details.email, contact: details.phone },
        notes: { workshop: WORKSHOP.shortTitle, ...utm.current },
        theme: { color: "#f97316" },
        modal: {
          // Closed without paying: nothing was charged and the seat is not reserved.
          ondismiss: () => {
            setStatus((s) => (s === "verifying" ? s : "idle"));
            setNotice((n) =>
              n ?? {
                tone: "info",
                title: "Payment not completed",
                body: "You haven't been charged and your seat isn't reserved yet. You can try again whenever you're ready.",
              },
            );
            track("checkout_cancelled");
          },
        },
        handler: async (r: RazorpayResponse) => {
          setStatus("verifying");
          try {
            const vr = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpayOrderId: r.razorpay_order_id,
                razorpayPaymentId: r.razorpay_payment_id,
                razorpaySignature: r.razorpay_signature,
              }),
            });
            const receipt = await vr.json().catch(() => ({}));
            if (!vr.ok) throw new Error(receipt.error || "verification failed");

            sessionStorage.setItem(
              RECEIPT_KEY,
              JSON.stringify({
                paymentId: receipt.razorpayPaymentId ?? r.razorpay_payment_id,
                amount: receipt.amount ?? amount,
                currency: receipt.currency ?? "INR",
                paidAt: receipt.paidAt ?? new Date().toISOString(),
                dateLabel: event.dateLabel,
                timeLabel: event.timeLabel,
                whatsappGroupUrl: typeof receipt.whatsappGroupUrl === "string" ? receipt.whatsappGroupUrl : null,
                name: details.name,
                email: details.email,
              }),
            );
            router.push("/demo/ai-coding-workshop/success");
          } catch {
            // The payment may have gone through even though we couldn't confirm it here. The Razorpay webhook
            // still reconciles it on the server, so don't tell the visitor it failed.
            setStatus("idle");
            setNotice({
              tone: "error",
              title: "We couldn't confirm your payment yet",
              body: `If money was deducted, your seat will be confirmed automatically and you'll get an email. If you don't receive it within an hour, contact us with payment ID ${r.razorpay_payment_id}.`,
            });
            track("payment_verification_error");
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        const err = (resp as { error?: { description?: string; reason?: string } }).error;
        setNotice({
          tone: "error",
          title: "Payment failed",
          body: `${err?.description || "Your payment couldn't be completed."} No seat has been reserved. You can retry in the payment window or choose another method.`,
        });
        track("payment_failed", { reason: err?.reason });
      });

      rzp.open();
    } catch (err) {
      setStatus("idle");
      setNotice({
        tone: "error",
        title: "Something went wrong",
        body: `${err instanceof Error ? err.message : "Please try again."} You have not been charged.`,
      });
    }
  }

  const errId = (f: Field) => `${uid}-${f}-error`;
  const fieldProps = (f: Field) => ({
    id: `${uid}-${f}`,
    "aria-invalid": errors[f] ? true : undefined,
    "aria-describedby": errors[f] ? errId(f) : undefined,
    onFocus: onFirstInput,
  });
  const input =
    "w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 aria-[invalid=true]:border-red-500";
  const label = "mb-1.5 block text-sm font-semibold text-foreground";
  if (event.status !== "open") {
    const closed = event.status === "closed";
    return (
      <div className="rounded-2xl border border-border bg-muted p-5 text-sm text-foreground" role="status">
        <p className="font-bold">
          {closed ? "Registration for this workshop is closed." : "Online registration is temporarily unavailable."}
        </p>
        <p className="mt-1 text-muted-foreground">
          {closed ? "Questions? " : "Please try again in a few minutes, or "}
          <a href={`mailto:${WORKSHOP.supportEmail}`} className="font-semibold text-primary hover:underline">
            email {WORKSHOP.supportEmail}
          </a>
          {closed ? "." : " and we'll help you register."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-label="Workshop registration">
      <Script id="razorpay-checkout-js" src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <p className="text-xs text-muted-foreground">
        Fields marked <span className="text-red-600 dark:text-red-400">*</span> are required.
      </p>
      <div>
        <label htmlFor={`${uid}-name`} className={label}>
          Full name
          <RequiredMark />
        </label>
        <input
          {...fieldProps("name")}
          className={input}
          placeholder="e.g. Priya Sharma"
          autoComplete="name"
          required
          value={form.name}
          onChange={set("name")}
        />
        <FieldError id={errId("name")} msg={errors.name} />
      </div>
      <div>
        <label htmlFor={`${uid}-email`} className={label}>
          Email address
          <RequiredMark />
        </label>
        <input
          {...fieldProps("email")}
          className={input}
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          value={form.email}
          onChange={set("email")}
        />
        <FieldError id={errId("email")} msg={errors.email} />
      </div>
      <div>
        <label htmlFor={`${uid}-phone`} className={label}>
          WhatsApp number
          <RequiredMark />
        </label>
        <div className="flex">
          <span
            aria-hidden="true"
            className="flex items-center rounded-l-xl border border-r-0 border-border bg-muted px-3 text-sm font-semibold text-muted-foreground"
          >
            +91
          </span>
          <input
            {...fieldProps("phone")}
            className={`${input} rounded-l-none`}
            type="tel"
            inputMode="numeric"
            placeholder="10-digit mobile number"
            autoComplete="tel-national"
            maxLength={14}
            required
            value={form.phone}
            onChange={set("phone")}
          />
        </div>
        <FieldError id={errId("phone")} msg={errors.phone} />
      </div>
      <div>
        <label htmlFor={`${uid}-profile`} className={label}>
          I am a <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <select id={`${uid}-profile`} className={input} value={form.profile} onChange={set("profile")}>
          <option value="">Select one</option>
          {PROFILES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${uid}-terms`} className="flex cursor-pointer items-start gap-3 text-sm text-muted-foreground">
          <input
            {...fieldProps("terms")}
            type="checkbox"
            checked={agreed}
            onChange={(e) => {
              onFirstInput();
              setAgreed(e.target.checked);
              setErrors((er) => ({ ...er, terms: undefined }));
            }}
            className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
          />
          <span>
            I agree to the{" "}
            <Link href="/terms" target="_blank" className="font-semibold text-foreground underline underline-offset-2">
              Terms &amp; Conditions
            </Link>
            , including the refund policy.
            <RequiredMark />
          </span>
        </label>
        <FieldError id={errId("terms")} msg={errors.terms} />
      </div>

      <div>
        {!showCoupon && !coupon ? (
          <button
            type="button"
            onClick={() => setShowCoupon(true)}
            className="text-sm font-semibold text-primary underline-offset-2 hover:underline"
          >
            Have a coupon code?
          </button>
        ) : coupon ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-green-600/30 bg-green-600/10 px-4 py-3 text-sm">
            <p className="text-foreground">
              <span className="font-mono font-bold">{coupon.code}</span> applied: −{formatInr(coupon.discountAmount)}
              <span className="text-muted-foreground"> (before GST)</span>
            </p>
            <button
              type="button"
              onClick={() => {
                setCoupon(null);
                setCouponInput("");
              }}
              className="shrink-0 font-semibold text-primary hover:underline"
            >
              Remove
            </button>
          </div>
        ) : (
          <div>
            <label htmlFor={`${uid}-coupon`} className={label}>
              Coupon code
            </label>
            <div className="flex gap-2">
              <input
                id={`${uid}-coupon`}
                className={`${input} font-mono uppercase`}
                placeholder="Enter code"
                autoComplete="off"
                value={couponInput}
                aria-invalid={couponError ? true : undefined}
                aria-describedby={couponError ? `${uid}-coupon-error` : undefined}
                onChange={(e) => {
                  setCouponInput(e.target.value.toUpperCase());
                  setCouponError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyCoupon();
                  }
                }}
              />
              <button
                type="button"
                onClick={applyCoupon}
                disabled={checkingCoupon || !couponInput.trim()}
                className="shrink-0 rounded-xl border border-border bg-background px-4 text-sm font-bold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
              >
                {checkingCoupon ? "Checking…" : "Apply"}
              </button>
            </div>
            <FieldError id={`${uid}-coupon-error`} msg={couponError ?? undefined} />
          </div>
        )}
      </div>

      {notice && (
        <div
          role="alert"
          className={`rounded-xl border p-4 text-sm ${
            notice.tone === "error"
              ? "border-red-500/40 bg-red-500/10 text-foreground"
              : "border-primary/30 bg-primary/10 text-foreground"
          }`}
        >
          <p className="font-bold">{notice.title}</p>
          <p className="mt-1 text-muted-foreground">{notice.body}</p>
          <p className="mt-2 text-muted-foreground">
            Need help?{" "}
            <a href={`mailto:${WORKSHOP.supportEmail}`} className="font-semibold text-primary hover:underline">
              {WORKSHOP.supportEmail}
            </a>{" "}
            ·{" "}
            <a
              href={`https://wa.me/${WORKSHOP.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              WhatsApp us
            </a>
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        aria-busy={busy}
        className="flex min-h-[3.5rem] w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-bold text-white shadow-lg shadow-primary/20 transition-colors hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-wait disabled:opacity-70 sm:text-lg"
      >
        {status === "idle" && (
          <>
            {payLabel}
            <span className="material-icons" aria-hidden="true">
              arrow_forward
            </span>
          </>
        )}
        {status === "saving" && "Preparing secure payment…"}
        {status === "paying" && "Complete payment in the Razorpay window…"}
        {status === "verifying" && "Confirming your payment…"}
      </button>

      {total > 0 && (
        <p className="flex flex-wrap items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <span className="material-icons text-sm text-green-600" aria-hidden="true">
            lock
          </span>
          Secure payment via <SiRazorpay className="h-3.5 w-3.5 text-[#3395FF]" aria-hidden="true" />
          <span className="font-semibold text-foreground">Razorpay</span> · UPI, cards &amp; netbanking
        </p>
      )}
      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        We use your details only for this registration and workshop updates. See our{" "}
        <Link href={WORKSHOP.privacyPolicyUrl} className="underline underline-offset-2 hover:text-foreground">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
