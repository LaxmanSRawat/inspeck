import { AppHeader } from "@/components/AppHeader";
import { scoredArea } from "@/lib/report";
import { NEIGHBORHOODS } from "@/lib/streeteasy";
import { SearchView } from "./SearchView";

export const maxDuration = 60;

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const slug = typeof sp.area === "string" && NEIGHBORHOODS[sp.area] ? sp.area : "east-village";
  const { area, listings } = await scoredArea(slug);
  return (
    <div className="flex h-dvh flex-col">
      <AppHeader step="search" />
      <SearchView area={area} areas={Object.values(NEIGHBORHOODS)} listings={listings} />
    </div>
  );
}
