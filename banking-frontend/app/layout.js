import "./globals.css";
import { Fraunces, Outfit } from "next/font/google";
import { Providers } from "../components/Providers";
import { Shell } from "../components/Shell";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const sans = Outfit({ subsets: ["latin"], variable: "--font-sans" });

export const metadata = {
  title: "Retail Banking",
  description: "Branch console for the retail banking API",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
