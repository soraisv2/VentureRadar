"use client";
import { useEffect, useState, useRef, createContext, useContext } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  Bookmark,
  Moon,
  Sun,
  X,
  ChevronRight,
  Check,
  CodeXml,
  LogOut,
} from "lucide-react";
import { db, day, Signal } from "./data";
import { Button } from "../components/ui/button";
export const State = createContext({
  saved: [] as number[],
  user: "",
  save: (id: number) => {},
  login: () => {},
});
export function track(kind: string) {
  void db
    .from("events")
    .insert({ kind })
    .then(() => {});
}
export function Shell({ children }: { children: React.ReactNode }) {
  const [dark, D] = useState(false),
    [user, U] = useState(""),
    [saved, B] = useState<number[]>([]),
    [signup, S] = useState(false),
    [busy, W] = useState(false),
    [msg, G] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (location.hash === "#dashboard") location.replace("/dashboard");
    D(document.documentElement.dataset.theme === "dark");
    let active = true,
      version = 0;
    const { data } = db.auth.onAuthStateChange((_, s) => {
      const v = ++version;
      U(s?.user.email || "");
      B([]);
      if (!s) {
        B(JSON.parse(localStorage.getItem("guest") || "[]"));
        return;
      }
      setTimeout(async () => {
        const { data } = await db.from("watchlist").select("signal");
        if (active && v === version) B(data?.map((x) => x.signal) || []);
      }, 0);
    });
    if (location.pathname === "/") track("visit");
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);
  function login(create = true) {
    S(create);
    G("");
    modal.current?.showModal();
  }
  async function save(id: number) {
    const has = saved.includes(id),
      list = has ? saved.filter((i) => i !== id) : [...saved, id];
    if (user) {
      const { error } = await (has
        ? db.from("watchlist").delete().eq("signal", id)
        : db.from("watchlist").insert({ signal: id }));
      if (error) return alert(error.message);
    } else localStorage.setItem("guest", JSON.stringify(list));
    B(list);
    if (!has) track("save");
  }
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
      return G("Check your email to confirm, then return to sign in.");
    modal.current?.close();
    if (location.pathname === "/pricing") location.reload();
    else location.assign("/dashboard");
  }
  return (
    <State.Provider value={{ saved, user, save, login }}>
      <header>
        <nav>
          <a className="brand" href="/">
            <img alt="" width={30} height={30} src="/icon.svg" />
            VentureRadar
          </a>
          <a className="desktop" href="/dashboard">
            Explore
          </a>
          <a href="/pricing">Pricing</a>
          <a className="desktop" href="/method">
            Methodology
          </a>
          <button
            className="icon"
            aria-label="Toggle theme"
            onClick={() => {
              const t = dark ? "light" : "dark";
              document.documentElement.dataset.theme = t;
              localStorage.theme = t;
              D(!dark);
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          {user ? (
            <button title={user} onClick={() => db.auth.signOut()}>
              <LogOut /> Sign out
            </button>
          ) : (
            <button className="outline" onClick={() => login(false)}>
              Sign in
            </button>
          )}
        </nav>
      </header>
      <main>{children}</main>
      <footer>
        <a href="/">© VentureRadar</a>
        <a href="/pricing">Pricing</a>
        <a href="/method">Methodology</a>
        <a href="/legal">Legal notice</a>
        <a href="/legal#privacy">Privacy</a>
        <a href="/legal#cookies">Cookies</a>
        <a href="/legal#terms">Terms</a>
      </footer>
      <dialog ref={modal}>
        <button
          className="close icon"
          aria-label="Close"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        <h2>{signup ? "Create a free account" : "Sign in"}</h2>
        <p>Save opportunities across devices.</p>
        <form onSubmit={auth}>
          <input
            required
            name="email"
            type="email"
            placeholder="Email"
            aria-label="Email"
          />
          <input
            required
            name="password"
            type="password"
            minLength={8}
            placeholder="Password · 8+ characters"
            aria-label="Password"
          />
          {signup && (
            <label>
              <input type="checkbox" required /> I accept the{" "}
              <a href="/legal#terms" target="_blank">
                terms
              </a>{" "}
              and have read the{" "}
              <a href="/legal#privacy" target="_blank">
                privacy notice
              </a>
              .
            </label>
          )}
          <Button className="primary" disabled={busy}>
            {signup ? "Create account" : "Sign in"}
          </Button>
          <span role="status">{msg}</span>
        </form>
        <button
          onClick={() => {
            G("");
            S(!signup);
          }}
        >
          {signup ? "Already registered? Sign in" : "Create account"}
        </button>
      </dialog>
    </State.Provider>
  );
}
export function Explore() {
  return (
    <a href="/dashboard" className="primary" onClick={() => track("explore")}>
      Explore opportunities <ArrowRight />
    </a>
  );
}
function Save({ id, big = false }: { id: number; big?: boolean }) {
  const { save, saved } = useContext(State),
    yes = saved.includes(id);
  return (
    <button
      aria-pressed={yes}
      aria-label={yes ? "Remove bookmark" : "Save opportunity"}
      className={big ? "primary" : "icon"}
      onClick={() => save(id)}
    >
      <Bookmark fill={yes ? "currentColor" : "none"} />
      {big && (yes ? "Saved" : "Save opportunity")}
    </button>
  );
}
export function Board({
  items,
  preview = false,
}: {
  items: Signal[];
  preview?: boolean;
}) {
  const [q, Q] = useState(""),
    [source, F] = useState("All sources"),
    [channel, T] = useState("All signals"),
    [sort, O] = useState("AI score"),
    [star, A] = useState(false);
  const { saved, user, login } = useContext(State);
  const list = items.filter(
    (x) =>
      (!star || saved.includes(x.id)) &&
      (source === "All sources" || x.source === source) &&
      (channel === "All signals" || x.channel === channel) &&
      [x.name, x.idea, x.title, x.url]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (sort === "Newest")
    list.sort((a, b) => b.created.localeCompare(a.created));
  if (sort === "Most discussed") list.sort((a, b) => b.comments - a.comments);
  return (
    <section className="board">
      {preview ? (
        <div className="sectionhead">
          <h2>Top opportunities</h2>
          <a href="/dashboard" onClick={() => track("explore")}>
            View all <ArrowRight />
          </a>
        </div>
      ) : (
        <>
          <div className="filters">
            <label>
              <Search />
              <input
                type="search"
                aria-label="Search"
                placeholder="Search opportunities"
                value={q}
                onChange={(e) => Q(e.target.value)}
              />
            </label>
            <select
              aria-label="Source"
              value={source}
              onChange={(e) => F(e.target.value)}
            >
              {["All sources", ...new Set(items.map((x) => x.source))].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
            <select
              aria-label="Signal"
              value={channel}
              onChange={(e) => T(e.target.value)}
            >
              {["All signals", ...new Set(items.map((x) => x.channel))].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(e) => O(e.target.value)}
            >
              {["AI score", "Newest", "Most discussed"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <button
              className="outline"
              aria-pressed={star}
              onClick={() => A(!star)}
            >
              <Bookmark />
              Saved {saved.length}
            </button>
          </div>
          <div className="meta">
            {list.length} results{" "}
            {!user && saved.length > 0 && (
              <button onClick={() => login()}>
                Guest saves are local. Create an account for future saves →
              </button>
            )}
          </div>
        </>
      )}
      <div className="table">
        <div className="line captions">
          <span>Opportunity</span>
          <span>Source</span>
          <span>Comments</span>
          <span>AI score</span>
        </div>
        {list.map((x) => (
          <div className="line" key={x.id}>
            <a href={"/ideas/" + x.id} onClick={() => track("detail")}>
              <b>{x.name}</b>
              <small>
                {x.channel} · {day(x.created)}
              </small>
            </a>
            <span className="source">
              {x.source === "Hacker News" ? <strong>Y</strong> : <CodeXml />}
              {x.source}
            </span>
            <span>{x.comments}</span>
            <span className="score">
              {x.score}
              <meter value={x.score} max="100" aria-label="AI score" />
            </span>
            {preview ? (
              <a aria-label={"Open " + x.name} href={"/ideas/" + x.id}>
                <ChevronRight />
              </a>
            ) : (
              <Save id={x.id} />
            )}
          </div>
        ))}
        {!list.length && (
          <p className="empty">
            No matches. Try another filter or save an idea first.
          </p>
        )}
      </div>
    </section>
  );
}
export function Actions({ x }: { x: Signal }) {
  const { saved, user, login } = useContext(State);
  return (
    <>
      <div className="actions">
        <Save id={x.id} big />
        <a
          href={x.url}
          target="_blank"
          rel="noreferrer"
          onClick={() => track("source")}
        >
          Read original discussion <ArrowUpRight />
        </a>
      </div>
      {!user && saved.includes(x.id) && (
        <p>
          Saved on this device.{" "}
          <button onClick={() => login()}>
            Create an account for future saves →
          </button>
        </p>
      )}
    </>
  );
}
