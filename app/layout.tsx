import { ClerkProvider } from '@clerk/nextjs';
import "./globals.css";
import type { Metadata } from "next";
import Provider from "./provider";
export const metadata: Metadata = {
  title: "AI Test Automation Agent",
  description: "Connect your GitHub repo, generate AI-powered test cases, and run them in the cloud with Browserbase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider publishableKey="pk_test_cHJlc2VudC11cmNoaW4tODMuY2xlcmsuYWNjb3VudHMuZGV2JA">
      <html lang="en">
        <body>
          <Provider>
            <div className="container">
              <main className="min-h-screen">
                {children}
              </main>
            </div>
          </Provider>
        </body>
      </html>
    </ClerkProvider>
  );
}
