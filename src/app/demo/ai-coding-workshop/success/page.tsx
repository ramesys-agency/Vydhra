import type { Metadata } from "next";
import WorkshopSuccessClient from "./WorkshopSuccessClient";

export const metadata: Metadata = {
  title: "Seat Confirmed | AI Power User Workshop | Vydhra",
  robots: { index: false, follow: false },
};

export default function WorkshopSuccessPage() {
  return <WorkshopSuccessClient />;
}
