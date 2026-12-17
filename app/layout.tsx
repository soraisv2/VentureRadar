import "@fontsource-variable/inter";
import "./style.css";
export const metadata = {
  title: "VentureRadar — Discover software opportunities",
  description:
    "Explore real developer frustrations, requests and abandoned projects. Trace every opportunity back to its source.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
