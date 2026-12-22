import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, JetBrains_Mono, Plus_Jakarta_Sans, Vazirmatn } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/Shell";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
const disp = Cinzel({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-disp", display: "swap" });
const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-mono", display: "swap" });
const fa = Vazirmatn({ subsets: ["arabic"], weight: ["400", "600", "800"], variable: "--font-fa", display: "swap" });

export const metadata: Metadata = {
  title: "فروشگاه کتاب کیمود · KEYMODE",
  description: "Curated books for the self-making life.",
  appleWebApp: { capable: true, title: "KEYMODE", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050102",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${disp.variable} ${sans.variable} ${mono.variable} ${fa.variable}`}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
