import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Officer Portal",
};

export default function OfficerDashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
