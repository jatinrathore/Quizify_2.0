import type { Metadata } from "next";
import "./globals.css";
import "./theme.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "Quizify - A learning platform",
  description: "Sharpen skills with interview MCQs on diverse topics and test knowledge with timed quizzes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
