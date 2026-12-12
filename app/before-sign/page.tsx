import { redirect } from "next/navigation";
import { areaFor } from "@/lib/report";

// Report, Building and Before you sign now live in the one-page explore view.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const url = typeof sp.url === "string" ? sp.url.split("?")[0] : null;
  if (!url) redirect("/search");
  const area = await areaFor(url);
  redirect(`/search?${area ? `area=${area}&` : ""}url=${encodeURIComponent(url)}`);
}
