import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SidebarProvider } from "@/components/providers/SidebarProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ProfitPilot | AI-Driven Profitability Dashboard",
  description: "AWS-powered unified dashboard for MSPs to analyze client profitability, monitor budgets, and get AI-driven financial growth recommendations.",
  keywords: ["MSP", "Profitability", "AWS", "Dashboard", "AI", "SageMaker", "Financial Analytics"],
  authors: [{ name: "ProfitPilot Team" }],
  openGraph: {
    title: "ProfitPilot | AI-Driven Profitability Dashboard",
    description: "AWS-powered unified dashboard for Managed Service Providers",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <SidebarProvider children={children} />
      </body>
    </html>
  );
}
