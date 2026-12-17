import { site, data } from "./data";
export const revalidate = 3600;
export default async function sitemap() {
  return [
    "",
    "/dashboard",
    "/method",
    ...(await data()).filter((x) => x.id < 1000).map((x) => "/ideas/" + x.id),
  ].map((path) => ({ url: site + path }));
}
