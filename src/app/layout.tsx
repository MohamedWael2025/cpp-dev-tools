import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/providers/theme-provider"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "C++ Developer Tools | Code Formatter, Linter & Analyzer",
  description: "Professional C++ development tools including code formatter, static analyzer, linter, and online compiler. Free, fast, and runs entirely in your browser.",
  keywords: ["C++", "code formatter", "linter", "static analysis", "developer tools", "online compiler"],
  authors: [{ name: "Mohamed Wael" }],
  openGraph: {
    title: "C++ Developer Tools",
    description: "Professional C++ code formatter, linter, and analyzer",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
