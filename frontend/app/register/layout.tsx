import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register",
  description: "Create a free CivicSense citizen account to report and track local civic issues.",
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
