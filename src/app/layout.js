import { Inter } from "next/font/google";
import "./globals.css";
import SessionProviderWrapper from "./SessionProviderWrapper";
import Navigation from "@/components/Navigation";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "HealthSpark Tracker",
  description: "Track your food, water, and activities.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProviderWrapper>
          <Navigation />
          <main className="container">
            {children}
          </main>
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
