import Plans from "./plans";
import { data } from "../data";
export const metadata = {
  title: "Pricing and desktop research notebook",
  description:
    "Try VentureRadar free. Compare proposed monthly, lifetime and desktop plans, and download an offline research notebook.",
  alternates: { canonical: "/pricing" },
};
export default async function Pricing({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const items = await data();
  return (
    <div className="pricing">
      <div className="intro">
        <div className="eyebrow">
          <i /> Free public beta
        </div>
        <h1>
          Research at <em>your pace.</em>
        </h1>
        <p>
          Explore {items.length} opportunities for free. Help us decide what to
          build next.
        </p>
        <a href="/dashboard">Browse the free catalog →</a>
      </div>
      <Plans
        initial={["monthly", "desktop"].includes(tab || "") ? tab! : "lifetime"}
      />
      <section className="questions">
        <h2>Before you choose</h2>
        {[
          [
            "Can I use VentureRadar today?",
            "Yes. Search GitHub and Hacker News signals, review the six scoring factors and save ideas. Create a free account to sync new bookmarks. The web beta has no daily search limit.",
          ],
          [
            "Does voting start a subscription?",
            "No. Voting records one preference on your account. It does not reserve a price or start a trial. You can remove or change it here at any time.",
          ],
          [
            "When would lifetime Pro cost less?",
            "At the proposed prices, eight monthly payments total $392. Nine total $441, compared with $399 once. Lifetime would mean access while the service operates. No paid terms are active.",
          ],
          [
            "What does the notebook do today?",
            "The free HTML download runs in a modern browser on your computer. Organize your own notes by topic, search them, back them up and copy a research prompt. Native apps, automatic imports and AI integrations are proposed features.",
          ],
          [
            "Are the scores proof of demand?",
            "No. Each score is a way to prioritize conversations to investigate. Read the primary source, check whether the issue still exists and test a price with prospective buyers.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
