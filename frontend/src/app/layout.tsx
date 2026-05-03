import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/contexts/auth-context";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Marketing SaaS Admin",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className="antialiased h-screen overflow-hidden">
          <ThemeProvider defaultTheme="system" enableSystem>
            <AuthProvider>
              {children}
              <Toaster
                position="top-right"
                visibleToasts={1}
                closeButton={false}
                className="osmo-toaster"
                toastOptions={{
                  classNames: {
                    toast: "osmo-toast",
                  },
                }}
                richColors
              />
            </AuthProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
