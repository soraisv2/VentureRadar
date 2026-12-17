import { data, db, day } from "../data";
import { Board } from "../ui";
export const revalidate = 900;
export const metadata = {
  title: "Explore SaaS opportunities",
  alternates: { canonical: "/dashboard" },
};
export default async function Dashboard() {
  const items = await data();
  const { data: scan } = await db
    .from("scans")
    .select("*")
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (
    <section className="dash">
      <h1>Opportunity explorer</h1>
      <p>
        {items.length} opportunities{" "}
        {scan && " · Last scan " + day(scan.finished)}{" "}
        {scan &&
          Object.values(scan.stats).includes("error") &&
          " · Partial scan"}
      </p>
      <Board items={items} />
    </section>
  );
}
