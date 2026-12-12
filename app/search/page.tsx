import { Header } from "@/components/Header";
import { scoredArea } from "@/lib/report";
import { NEIGHBORHOODS } from "@/lib/streeteasy";
import { Explore } from "./Explore";

export const maxDuration = 60;

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const slug = typeof sp.area === "string" && NEIGHBORHOODS[sp.area] ? sp.area : "east-village";
  const url = typeof sp.url === "string" && /^https:\/\/streeteasy\.com\//.test(sp.url) ? sp.url.split("?")[0] : null;
  const { area, listings } = await scoredArea(slug);
  return (
    <div className="flex h-dvh flex-col">
      <Header step="search" />
      <Explore key={slug} area={area} areas={Object.values(NEIGHBORHOODS)} listings={listings} initialUrl={url} />
    </div>
  );
}
