/**
 * Root layout (Server Component): document shell, fonts, global styles,
 * default metadata and the client-side providers shared by all four portals.
 */
import "./globalStyles.js";
import { fontVariables } from "@/app/fonts.js";
import AppProviders from "@/app/providers/AppProviders.jsx";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/app/siteMetadata.js";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: { icon: { url: "/favicon.svg", type: "image/svg+xml" } },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/customer",
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#241719",
};

// Apply the saved theme before first paint, as main.jsx did before mounting.
const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem("dinebook-theme")==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={fontVariables}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div id="root">
          <AppProviders>{children}</AppProviders>
        </div>
      </body>
    </html>
  );
}
