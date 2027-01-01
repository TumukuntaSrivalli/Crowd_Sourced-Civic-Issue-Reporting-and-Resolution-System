import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Complaints",
};

export default function ComplaintsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
