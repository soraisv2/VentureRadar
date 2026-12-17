"use client";
import { useState as state, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Radar,
  ArrowUpRight,
  ArrowRight,
  Bookmark,
  Search,
  MessageSquare,
  ThumbsUp,
  X,
  LoaderCircle,
  UserRound,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { Button } from "../components/ui/button";
import BlurText from "../components/BlurText";
import RadarArt, { channels, icons } from "./radar";
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);
type Signal = {
  id: number;
  name: string;
  channel: string;
  idea: string;
  title: string;
  url: string;
  votes: number;
  comments: number;
  created: string;
};
function track(kind: string) {
  void db
    .from("events")
    .insert({ kind })
    .then(() => {});
}
function Badge({ s }: { s: Signal }) {
  let i = channels.indexOf(s.channel),
    Icon = icons[i];
  return (
    <span className={"badge c" + i}>
      <Icon size={14} />
      {s.channel}
    </span>
  );
}
export default function Home() {
  const [all, set] = state<Signal[]>([]),
    [dash, D] = state(false),
    [tab, T] = state("All signals"),
    [q, Q] = state(""),
    [sort, S] = state("Most discussed"),
    [saved, B] = state<number[]>([]),
    [user, U] = state(""),
    [modal, M] = state(""),
    [detail, A] = state<Signal>(),
    [msg, G] = state(""),
    [err, E] = state(""),
    [busy, W] = state(false),
    dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function route() {
      D(location.hash === "#dashboard");
      M("");
      if (location.hash === "#dashboard" || !location.hash) scrollTo(0, 0);
    }
    route();
    window.addEventListener("hashchange", route);
    db.from("signals")
      .select("*")
      .order("id")
      .then(({ data, error }) =>
        error ? E("Could not load signals. Please refresh.") : set(data!),
      );
    db.from("todos")
      .select("title")
      .limit(1)
      .then(() => {});
    track("visit");
    const { data } = db.auth.onAuthStateChange((_, s) => {
      U(s?.user.email || "");
      if (s)
        setTimeout(() => {
          db.from("watchlist")
            .select("signal")
            .then(({ data }) => B(data?.map((x) => x.signal) || []));
        }, 0);
      else B(JSON.parse(localStorage.getItem("guest") || "[]"));
    });
    return () => {
      window.removeEventListener("hashchange", route);
      data.subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    G("");
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  function explore(t = "All signals") {
    T(t);
    Q("");
    location.hash = "dashboard";
    track("explore");
    scrollTo(0, 0);
  }
  async function save(id: number) {
    const has = saved.includes(id),
      list = has ? saved.filter((i) => i !== id) : [...saved, id];
    if (user) {
      const { error } = await (has
        ? db.from("watchlist").delete().eq("signal", id)
        : db.from("watchlist").insert({ signal: id }));
      if (error) {
        alert(error.message);
        return;
      }
    } else localStorage.setItem("guest", JSON.stringify(list));
    B(list);
    if (!has) track("save");
  }
  const signup = modal === "Create account";
  async function auth(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    W(true);
    const f = new FormData(e.currentTarget),
      v = {
        email: String(f.get("email")),
        password: String(f.get("password")),
      };
    const { data, error } = await (signup
      ? db.auth.signUp({ ...v, options: { emailRedirectTo: location.origin } })
      : db.auth.signInWithPassword(v));
    W(false);
    if (error) return G(error.message);
    if (signup) track("signup");
    if (!data.session)
      return G(
        "Check your email to confirm your account, then return here to sign in.",
      );
    M("");
    explore();
  }
  const list = all
    .filter(
      (s) =>
        (tab === "All signals" ||
          s.channel === tab ||
          (tab === "Saved" && saved.includes(s.id))) &&
        [s.name, s.title, s.idea, s.url]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Most discussed"
        ? b.comments - a.comments
        : sort === "Most upvoted"
          ? b.votes - a.votes
          : b.created.localeCompare(a.created),
    );
  function open(s: Signal) {
    A(s);
    M("detail");
    track("detail");
  }
  function card(s: Signal) {
    return (
      <article key={s.id} onClick={() => open(s)}>
        <div className="row">
          <Badge s={s} />
          <button
            aria-label={
              saved.includes(s.id) ? "Remove bookmark" : "Save opportunity"
            }
            onClick={(e) => {
              e.stopPropagation();
              save(s.id);
            }}
          >
            <Bookmark
              size={18}
              fill={saved.includes(s.id) ? "currentColor" : "none"}
            />
          </button>
        </div>
        <h3>
          <button
            onClick={(e) => {
              e.stopPropagation();
              open(s);
            }}
          >
            {s.name}
          </button>
        </h3>
        <p>{s.idea}</p>
        <div className="foot">
          <ThumbsUp size={15} />
          {s.votes}
          <MessageSquare size={15} />
          {s.comments}
          <small>{s.url.split("/")[4]}</small>
          <ArrowUpRight size={17} />
        </div>
      </article>
    );
  }
  const cta = (
    <Button onClick={() => explore()}>
      Explore opportunities <ArrowRight />
    </Button>
  );
  return (
    <>
      <header>
        <nav>
          <a className="brand" href="#">
            <Radar />
            VentureRadar
          </a>
          {!dash && (
            <div className="links">
              <a href="#signals">Opportunities</a>
              <a href="#method">How it works</a>
              <a href="#pricing" onClick={() => track("pricing")}>
                Pricing
              </a>
            </div>
          )}
          {user ? (
            <button title={user} onClick={() => db.auth.signOut()}>
              <LogOut size={16} /> Sign out
            </button>
          ) : (
            <button onClick={() => M("Sign in")}>Sign in</button>
          )}
          <Button
            onClick={() =>
              dash && !user
                ? M("Create account")
                : explore(dash ? "Saved" : "All signals")
            }
          >
            {dash ? (user ? "Saved" : "Sign up") : "Open dashboard"}
            <ArrowUpRight />
          </Button>
        </nav>
      </header>
      <main>
        {!dash ? (
          <>
            <section className="hero">
              <div>
                <label>
                  <i /> GITHUB RESEARCH • ISSUE 01
                </label>
                <h1>
                  Find your next
                  <br />
                  <BlurText text="SaaS idea." delay={85} />
                </h1>
                <p>
                  Discover software people are asking for. Explore real
                  frustrations, switching signals and offers to pay, straight
                  from GitHub.
                </p>
                <div className="actions">
                  {cta}
                  <a href="#method">
                    How it works <ChevronRight size={16} />
                  </a>
                </div>
              </div>
              <RadarArt />
            </section>
            <section id="signals">
              <div className="row">
                <h2>Featured opportunities</h2>
                <button onClick={() => explore()}>
                  View all {all.length || ""} <ArrowRight size={16} />
                </button>
              </div>
              <div className="grid3">
                {[58, 114, 1]
                  .map((i) => all.find((s) => s.id === i))
                  .map((s) => s && card(s))}
              </div>
            </section>
            <section id="method">
              <label>HOW IT WORKS</label>
              <h2>Follow the evidence.</h2>
              <div className="grid3">
                {["Pick a signal", "Read the source", "Build a shortlist"].map(
                  (s, i) => (
                    <div key={s}>
                      <label>0{i + 1}</label>
                      <h3>{s}</h3>
                      <p>
                        {
                          [
                            "Filter by buying intent, recurring friction, potential switching or archived projects.",
                            "Open the original issue. Check what changed since publication and whether the problem still exists.",
                            "Save promising ideas and test the proposed solution with potential customers before building.",
                          ][i]
                        }
                      </p>
                    </div>
                  ),
                )}
              </div>
            </section>
            <section id="pricing">
              <label>PRICING</label>
              <h2>Start exploring for free.</h2>
              <div className="grid3">
                {["Explorer", "Founder", "Pro"].map((p, i) => (
                  <article key={p}>
                    <label>{p}</label>
                    <h2>
                      €{[0, 19, 49][i]} <small>/ month</small>
                    </h2>
                    <p>
                      {
                        [
                          "Full pilot catalog, source links and saved opportunities.",
                          "Planned • Weekly discoveries tailored to your niche.",
                          "Planned • Competitor tracking and custom alerts.",
                        ][i]
                      }
                    </p>
                    {i ? (
                      <Button
                        onClick={() => {
                          track("interest");
                          M(p);
                        }}
                      >
                        Preview plan
                      </Button>
                    ) : (
                      cta
                    )}
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : (
          <>
            <section className="dash">
              <label>
                <i /> DISCOVERY DASHBOARD
              </label>
              <h2>Opportunity explorer</h2>
              <p>
                GitHub snapshot · 17 Dec 2026 · {all.length} curated issues.
                Votes and comments show engagement, not market size.
              </p>
              <div className="filters">
                {["All signals", ...channels, "Saved"].map((t) => (
                  <button
                    className={tab === t ? "active" : ""}
                    key={t}
                    onClick={() => T(t)}
                  >
                    {t} {t === "Saved" ? saved.length : ""}
                  </button>
                ))}
              </div>
              <div className="row tools">
                <div>
                  <Search size={18} />
                  <input
                    placeholder="Search ideas or repositories"
                    value={q}
                    onChange={(e) => Q(e.target.value)}
                  />
                </div>
                <select
                  aria-label="Sort"
                  value={sort}
                  onChange={(e) => S(e.target.value)}
                >
                  {["Most discussed", "Most upvoted", "Newest issue"].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    ),
                  )}
                </select>
              </div>
              <p>
                {list.length} results ·{" "}
                {user
                  ? "Bookmarks synced to your account"
                  : "Guest bookmarks stay in this browser"}
              </p>
              <div className="grid3">{list.map(card)}</div>
              {all.length > 0 && !list.length && (
                <button onClick={() => explore()}>
                  No matches. Show all signals →
                </button>
              )}
            </section>
          </>
        )}
        {err}
        <footer>
          VentureRadar · Research snapshot, December 2026{" "}
          <a
            href="#privacy"
            onClick={(e) => {
              e.preventDefault();
              M("Privacy");
            }}
          >
            Privacy & methodology
          </a>
        </footer>
      </main>
      <dialog
        ref={dialog}
        onCancel={() => M("")}
        onClick={(e) => {
          if (e.target === dialog.current) M("");
        }}
      >
        <div>
          <button className="close" aria-label="Close" onClick={() => M("")}>
            <X />
          </button>
          {modal === "detail" && detail ? (
            <>
              <Badge s={detail} />
              <h2>{detail.name}</h2>
              <label>PRODUCT HYPOTHESIS</label>
              <p>{detail.idea}</p>
              <label>ORIGINAL GITHUB ISSUE · {detail.created}</label>
              <h3>{detail.title}</h3>
              <p>
                {detail.votes} upvotes · {detail.comments} comments · Snapshot
                only
              </p>
              <div className="actions">
                <a
                  href={detail.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track("source")}
                >
                  View on GitHub <ArrowUpRight size={16} />
                </a>
                <Button onClick={() => save(detail.id)}>
                  {saved.includes(detail.id)
                    ? "Remove from saved"
                    : "Save opportunity"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <h2>{modal}</h2>
              {signup || modal === "Sign in" ? (
                <form onSubmit={auth}>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="Email address"
                  />
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={8}
                    placeholder="Password · 8+ characters"
                  />
                  <Button disabled={busy}>
                    {busy ? <LoaderCircle /> : modal}
                  </Button>
                  <button
                    type="button"
                    onClick={() => M(signup ? "Sign in" : "Create account")}
                  >
                    {signup ? "Already registered? Sign in" : "Create account"}
                  </button>
                  <p>{msg}</p>
                </form>
              ) : modal === "Privacy" ? (
                <p>
                  We manually reviewed public GitHub issues. Categories and
                  product ideas are editorial interpretations. Counts reflect
                  the collection date. We record anonymous action counts and
                  timestamps in Supabase. Guest bookmarks stay on your device.
                  Accounts store your email and saved issue IDs in Supabase.
                  Sign out to clear your local session.
                </p>
              ) : (
                <>
                  <p>
                    {modal === "Founder"
                      ? "Choose topics and receive a weekly digest of matching issues."
                      : "Track competing tools and get notified when users mention switching."}{" "}
                    This plan is still in development. No payment is taken.
                  </p>
                  <Button
                    onClick={() => {
                      M("");
                      explore();
                    }}
                  >
                    Explore free catalog
                  </Button>
                </>
              )}
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
