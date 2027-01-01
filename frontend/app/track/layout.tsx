import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track Complaint",
  description: "Check the live status of a civic issue report by ID and explore nearby public reports without personal details.",
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
