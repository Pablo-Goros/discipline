import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Discipline",
  description: "Plan and act on today's habits and priority tasks.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
