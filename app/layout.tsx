import type { Metadata } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "./tokens.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevOps Practice Site",
  description:
    "A small static landing page used for DevOps and AWS deployment practice.",
};

// Sets the saved theme before the page paints, so there is no flash.
// White (light) is the default; dark only if the visitor chose it before.
const themeScript = `(function(){var t="light";try{if(localStorage.getItem("theme")==="dark")t="dark"}catch(e){}document.documentElement.dataset.theme=t})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
