import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your CivicSense account to report and track local civic issues.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
