import "@fontsource-variable/inter";
import "./style.css";
import { Shell } from "./ui";
import { site } from "./data";
export const metadata = {
  metadataBase: new URL(site),
  title: {
    default: "SaaS ideas ranked by buying signals | VentureRadar",
    template: "%s | VentureRadar",
  },
  description:
    "Discover SaaS opportunities from GitHub and Hacker News. Compare buying signals, inspect source discussions and decide which idea to validate next.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.theme==='dark')document.documentElement.dataset.theme='dark'}catch{}",
          }}
        />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
