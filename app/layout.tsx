import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { PageTransition } from "@/components/page-transition";
import { SessionIdleLogout } from "@/components/session-idle-logout";


export const metadata: Metadata = {
  title: "SmartFarm | Farm management, connected",
  description: "Bring field work, crops, livestock, harvest, and farm finances into one practical workspace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The suppressHydrationWarning is REQUIRED when using next-themes
    <html lang="en" suppressHydrationWarning className="h-full">
      <body className="h-full bg-background antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          storageKey="smartfarm-system-theme"
          disableTransitionOnChange
        >
          <SessionIdleLogout />
          <PageTransition>{children}</PageTransition>
        </ThemeProvider>
      </body>
    </html>
  );
}
