import type { Metadata } from "next";
import "./globals.css";
import "@fontsource-variable/inter";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "DSA Tracker",
  description: "Browse and filter your DSA problem sheet.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
