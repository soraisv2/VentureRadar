import { Explore } from "../ui";
export const metadata = {
  title: "How we score SaaS opportunities",
  alternates: { canonical: "/method" },
  description:
    "Review the six scoring factors, collection schedule and limits of VentureRadar’s AI-assisted ranking.",
};
export default function Method() {
  return (
    <section className="copy">
      <h1>How the score works</h1>
      <p>
        We look for costly workarounds, reasons to switch and offers to pay. The
        number is a research priority out of 100. A 75 does not mean a 75%
        chance of profit.
      </p>
      <h2>Where ideas come from</h2>
      <p>
        A daily job scheduled for 05:17 UTC searches recent public GitHub issues
        and Ask HN threads. Up to seven matches per source pass selection each
        run. Repeat URLs refresh existing records. Older entries retain their
        last observation. The initial 14 briefs were curated manually. Reddit
        ingestion is off.
      </p>
      <h2>Six signals, 100 points</h2>
      <p>
        MiniLM compares English text against pairs of example sentences. Budget
        contributes up to 30 points, with a rule for explicit offers to pay.
        Recurring pain and a business buyer contribute 20 each. Apparent build
        simplicity contributes 15. Reactions and replies add up to 10 on a
        logarithmic scale, and recency up to 5 at collection.
      </p>
      <h2>How to challenge a high score</h2>
      <p>
        Check the linked thread for a fix. Ask three buyers what the problem
        cost last month. Compare a concrete paid pilot with delivery costs,
        support, sales effort and competing products. These costs and verified
        sales are absent from the model. Irony, templates, duplicates and
        popular debates can inflate scores.
      </p>
      <Explore />
    </section>
  );
}
