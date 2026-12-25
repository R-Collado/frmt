import type { Metadata } from "next";
import localFont from "next/font/local";
import { Navigation } from "../components/Navigation";
import { Framing } from "../components/Framing";
import "lenis/dist/lenis.css";
import "./effects.css";
import "./globals.css";

const jost = localFont({ src: "../../public/frmt/fonts/jost.ttf", weight: "400", variable: "--body" });
const mono = localFont({ src: "../../public/frmt/fonts/dm-mono.ttf", weight: "400", variable: "--technical" });

export const metadata: Metadata = {
  title: { default: "Everyday objects | frmt", template: "%s | frmt" },
  description: "Explore frmt’s collection of tableware, living objects, organisation and accessories for everyday use.",
  icons: { icon: "/images/brand/logo.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={jost.variable + " " + mono.variable}>
      <body>
        <Navigation />
        {children}
        <div className="frmt-grain" aria-hidden="true" />
        <Framing />
      </body>
    </html>
  );
}
