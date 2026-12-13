import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pondo — Budget Tracker",
  description: "A calm, simple place to manage your money.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
