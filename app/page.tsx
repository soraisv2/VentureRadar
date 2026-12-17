import { data } from "./data";
import { Board, Explore } from "./ui";
export const revalidate = 1800;
export const metadata = { alternates: { canonical: "/" } };
export default async function Landing() {
  const items = await data();
  return (
    <>
      <section className="hero">
        <div className="waves" aria-hidden="true">
          {[-1, 1].map((n) => (
            <svg viewBox="0 0 360 360" key={n}>
              {Array.from({ length: 25 }, (_, i) => (
                <path
                  key={i}
                  d={
                    "M -5 " +
                    (60 + i * 10) +
                    " C 145 " +
                    (450 - i * 11) +
                    " 210 " +
                    (10 + i * 13) +
                    " 365 " +
                    (188 + i * 8)
                  }
                />
              ))}
            </svg>
          ))}
        </div>
        <div className="eyebrow">
          <i /> Daily opportunity research
        </div>
        <h1>
          Find SaaS ideas
          <br />
          <em>worth building.</em>
        </h1>
        <p>
          See what people struggle with on GitHub and Hacker News. Compare AI
          scores and check the evidence before you build.
        </p>
        <Explore />
        <small>Free access · No sign-up required</small>
      </section>
      <Board items={items.slice(0, 5)} preview />
      <section className="copy">
        <h2>What makes an idea worth testing?</h2>
        <p>
          A specific buyer, a costly problem and a solution you can ship. Each
          score weighs those signals alongside engagement and freshness. Open a
          brief to see the breakdown and read the original discussion.
        </p>
        <a href="/method">How the ranking works →</a>
      </section>
    </>
  );
}
