import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/store/appStore";

export const metadata: Metadata = {
  title: "AgriAI - Smart Agriculture Intelligence System",
  description: "AI-powered smart farming dashboard with soil detection, disease monitoring, and fertilizer optimization",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
