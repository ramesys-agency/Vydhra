import { getCourseBySlug } from "@/lib/api";
import { WORKSHOP } from "./workshop.config";

// Date, time, price and registration state come from the admin's Workshops tab (the workshop course + its
// batch). workshop.config.ts only supplies fallbacks for when the admin API is unreachable.

export type WorkshopEvent = {
  title: string;
  dateLabel: string; // "Sunday, 14 February 2027"
  dateShort: string; // "14 Feb"
  dateShortWithYear: string; // "14 Feb 2027"
  timeLabel: string; // "11:00 AM – 1:00 PM IST"
  /** Total charged, incl. GST (INR). */
  price: number;
  meetingPlatform: string | null;
  batchId: string | null;
  /** open = taking payments; closed = switched off in admin; unavailable = admin unreachable / not set up. */
  status: "open" | "closed" | "unavailable";
};

const TZ = "Asia/Kolkata";
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleString("en-GB", { timeZone: TZ, ...o });
const time = (d: Date) => d.toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });

function labels(start: Date, end: Date) {
  return {
    dateLabel: fmt(start, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(/^(\w+) /, "$1, "),
    dateShort: fmt(start, { day: "numeric", month: "short" }),
    dateShortWithYear: fmt(start, { day: "numeric", month: "short", year: "numeric" }),
    timeLabel: `${time(start)} – ${time(end)} IST`,
  };
}

const FALLBACK: WorkshopEvent = {
  title: WORKSHOP.title,
  ...labels(new Date(WORKSHOP.startsAt), new Date(WORKSHOP.endsAt)),
  price: WORKSHOP.price,
  meetingPlatform: WORKSHOP.meetingPlatform,
  batchId: null,
  status: "unavailable",
};

export async function getWorkshopEvent(): Promise<WorkshopEvent> {
  try {
    const course = await getCourseBySlug(WORKSHOP.courseSlug);
    if (!course || course.status === "COMING_SOON") return FALLBACK;

    // The session = the latest open batch (the public API only returns UPCOMING / ACTIVE batches).
    const batch = [...(course.batches ?? [])].sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
    if (!batch) return FALLBACK;

    const d = course as unknown as { priceInclTax?: number; registrationOpen?: boolean; meetingPlatform?: string | null };
    const base = course.pricing?.INR;
    const price =
      typeof d.priceInclTax === "number" ? d.priceInclTax : typeof base === "number" ? Math.round(base * 1.18 * 100) / 100 : null;
    if (price === null) return FALLBACK;

    return {
      title: course.title || WORKSHOP.title,
      ...labels(new Date(batch.startDate), new Date(batch.endDate)),
      price,
      meetingPlatform: d.meetingPlatform ?? null,
      batchId: batch.id,
      status: d.registrationOpen === false ? "closed" : "open",
    };
  } catch {
    return FALLBACK;
  }
}

