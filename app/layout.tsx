import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Claimo - AI Expense Management",
  description: "Process expense reports in 30 seconds with AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
