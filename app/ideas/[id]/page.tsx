import { cache } from "react";
import { notFound } from "next/navigation";
import { data, factors, max, day } from "../../data";
import { Actions } from "../../ui";
type Props = { params: Promise<{ id: string }> };
const find = cache(async (id: string) => {
  if (!/^[1-9]\d{0,8}$/.test(id)) notFound();
  const [x] = await data(+id);
  if (!x) notFound();
  return x;
});
export const revalidate = 1800;
export async function generateMetadata({ params }: Props) {
  const x = await find((await params).id);
  return {
    title: x.name,
    description: x.idea,
    alternates: { canonical: "/ideas/" + x.id },
    robots: { index: x.id < 1000 },
  };
}
export default async function Idea({ params }: Props) {
  const x = await find((await params).id);
  return (
    <section className="copy">
      <a href="/dashboard">← All opportunities</a>
      <p>
        {x.source} · {day(x.created)} · {x.channel}
      </p>
      <h1>{x.name}</h1>
      <p>{x.idea}</p>
      <Actions x={x} />
      <h2>Opportunity score · {x.score}/100</h2>
      {x.parts?.map((n, i) => (
        <div key={i} className="factor">
          {factors[i]}
          <meter value={n} max={max[i]} />
          <span>
            {n}/{max[i]}
          </span>
        </div>
      ))}
      <p>
        Scored {day(x.observed)}. This is a research priority, not a revenue
        forecast. <a href="/method">Methodology</a>
      </p>
      <h2>Source evidence</h2>
      <p>{x.title}</p>
      <p>
        {x.votes} {x.source === "Hacker News" ? "points" : "upvotes"} ·{" "}
        {x.comments} comments. Counts are snapshots. Verify current availability
        and pricing before building.
      </p>
    </section>
  );
}
