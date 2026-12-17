import { createClient } from "@supabase/supabase-js";
export const site = "https://ventureradar.vercel.app";
export type Signal = {
  id: number;
  name: string;
  source: string;
  created: string;
  url: string;
  title: string;
  idea: string;
  score: number;
  parts: number[];
  channel: string;
  votes: number;
  comments: number;
  observed: string;
};
export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);
export async function data(id?: number) {
  let query = db
    .from("signals")
    .select("*")
    .order("score", { ascending: false, nullsFirst: false })
    .order("created", { ascending: false })
    .order("id");
  const { data, error } = await (id ? query.eq("id", id) : query.limit(500));
  if (error) throw Error("Catalog connection failed");
  return data as Signal[];
}
export const day = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export const factors = [
  "Budget signal",
  "Recurring pain",
  "Business buyer",
  "Build simplicity",
  "Engagement",
  "Freshness at scan",
];
export const max = [30, 20, 20, 15, 10, 5];
