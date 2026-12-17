"use client";
import { useContext, useEffect, useState } from "react";
import {
  Check,
  Download,
  Layers,
  Compass,
  Orbit,
  Monitor,
  ArrowRight,
} from "lucide-react";
import { State, track } from "../ui";
import { db } from "../data";
const cards = [
  {
    type: "monthly",
    name: "Pro",
    price: 49,
    Icon: Orbit,
    summary: "For teams testing several markets in parallel.",
    features: [
      "Unlimited research queries",
      "2,000 credits each month",
      "Custom AI workflows and alerts",
      "Revenue and funding research",
      "Company and acquisition indexes",
      "Hosted MCP research connector",
      "Desktop included",
    ],
  },
  {
    type: "lifetime",
    name: "Lite",
    price: 49,
    Icon: Compass,
    summary: "For a first round of customer discovery.",
    features: [
      "20 research queries per day",
      "Historical search and filters",
      "Small business listings",
      "Marketplace and app review analysis",
      "Source links and AI ranking",
    ],
  },
  {
    type: "lifetime",
    name: "Basic",
    price: 199,
    Icon: Layers,
    summary: "For founders moving from idea to prototype.",
    features: [
      "Everything in Lite",
      "20 research queries per day",
      "Desktop and browser clipper",
      "SaaS starter project",
      "Build guides and AI skill packs",
      "Community research via MCP",
    ],
  },
  {
    type: "lifetime",
    name: "Pro",
    price: 399,
    Icon: Orbit,
    summary: "For repeat founders comparing multiple markets.",
    features: [
      "Everything in Basic",
      "6,000 credits once",
      "Custom AI workflows and alerts",
      "Unlimited research queries",
      "Revenue and funding research",
      "Acquisition and company indexes",
      "Hosted MCP and CSV / JSON exports",
    ],
  },
  {
    type: "desktop",
    name: "Desktop",
    price: 26,
    Icon: Monitor,
    summary: "A private workspace for your own research.",
    features: [
      "Mac and Windows · up to 3 devices",
      "Connect your own AI assistant",
      "App reviews and community research",
      "Trend and autocomplete analysis",
      "Group complaints and clip evidence",
      "Updates included",
    ],
  },
];
export default function Plans({ initial }: { initial: string }) {
  const { user, login } = useContext(State);
  const [tab, T] = useState(initial),
    [picked, P] = useState(""),
    [message, M] = useState(""),
    [busy, B] = useState(false);
  useEffect(() => {
    track("pricing");
    const back = () =>
      T(new URLSearchParams(location.search).get("tab") || "lifetime");
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    let alive = true;
    P("");
    if (user)
      db.auth.getUser().then(({ data }) => {
        if (alive) P(data.user?.user_metadata?.plan_vote || "");
      });
    return () => {
      alive = false;
    };
  }, [user]);
  async function vote(id: string) {
    if (!user) {
      track("interest");
      login();
      return;
    }
    B(true);
    M("");
    try {
      const value = id === picked ? "" : id;
      const { error } = await db.auth.updateUser({
        data: { plan_vote: value || null },
      });
      if (error) throw error;
      P(value);
      M(value ? "Vote saved. You have not been charged." : "Vote removed.");
      if (value) track("interest");
    } catch {
      M("We couldn’t save this change. Please try again.");
    } finally {
      B(false);
    }
  }
  return (
    <>
      <div className="switch" aria-label="Plan type" role="group">
        {["monthly", "lifetime", "desktop"].map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => {
              T(t);
              M("");
              history.pushState(null, "", "/pricing?tab=" + t);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <p className="proposal">
        Planned features and prices in USD · No payments or preorders
      </p>
      <div className={"offers " + tab}>
        {cards
          .filter((x) => x.type === tab)
          .map(({ name, type, price, Icon, summary, features }) => {
            const id = type + " " + name,
              chosen = id === picked;
            return (
              <article
                className={
                  "offer " +
                  (name === "Basic" || type !== "lifetime" ? "highlight" : "")
                }
                key={id}
              >
                <div className="title">
                  <Icon />
                  {name}
                  {name === "Basic" && <small>Desktop included</small>}
                </div>
                <p>{summary}</p>
                <div className="amount">
                  ${price}
                  <span>{type === "monthly" ? "/ month" : "one time"}</span>
                </div>
                <button
                  disabled={busy}
                  className={
                    name === "Basic" || type !== "lifetime"
                      ? "primary"
                      : "outline"
                  }
                  onClick={() => vote(id)}
                >
                  {chosen
                    ? "Remove my vote"
                    : (user ? "Vote for " : "Sign up to vote for ") + name}
                  <ArrowRight />
                </button>
                <ul>
                  {features.map((f) => (
                    <li key={f}>
                      <Check />
                      {f}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        {tab !== "lifetime" && (
          <div className="feature">
            {tab === "desktop" ? (
              <>
                <small>AVAILABLE NOW · FREE PREVIEW</small>
                <h2>Research notebook</h2>
                <div className="mock">
                  <b>Billing friction</b>
                  <small>2 notes · Example</small>
                  <p>“I spend Friday afternoons matching invoices.”</p>
                  <p>“We still reconcile transfers in a spreadsheet.”</p>
                </div>
                <a className="primary" href="/venture-notebook.html" download>
                  <Download />
                  Download notebook
                </a>
                <small>
                  Open the HTML file in your browser. No install required.
                </small>
              </>
            ) : (
              <Comparison />
            )}
          </div>
        )}
      </div>
      <div className="voteInfo" aria-live="polite">
        {message ||
          "One optional vote per account. Your choice is stored until you change or remove it."}{" "}
        {picked && (
          <button onClick={() => vote(picked)} disabled={busy}>
            Clear {picked} vote
          </button>
        )}{" "}
        <a href="/legal#privacy">Privacy</a>
      </div>
    </>
  );
}
function Comparison() {
  const [months, set] = useState(9);
  return (
    <>
      <small>PRICE COMPARISON</small>
      <h2>How long will you need Pro?</h2>
      <label>
        {months} months
        <input
          type="range"
          aria-label="Months"
          min="1"
          max="24"
          value={months}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      {["Monthly", "Lifetime"].map((s, i) => {
        const v = i ? 399 : 49 * months;
        return (
          <div key={s}>
            {s} · ${v}
            <div
              className="bar"
              style={{ width: (v / Math.max(399, 49 * months)) * 100 + "%" }}
            />
          </div>
        );
      })}
      <p>
        {months >= 9 ? "Lifetime" : "Monthly"} would cost $
        {Math.abs(399 - 49 * months)} less over this period.
      </p>
    </>
  );
}
