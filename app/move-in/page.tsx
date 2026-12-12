import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Pidge } from "@/components/brand/Pidge";
import { getListing } from "@/lib/streeteasy";
import { BundlePicker } from "./BundlePicker";

export default async function MoveInPage({ searchParams }: PageProps<"/move-in">) {
  const sp = await searchParams;
  const url = typeof sp.url === "string" ? sp.url : null;
  if (!url) redirect("/search");
  const l = await getListing(url);
  const q = `?url=${encodeURIComponent(url)}`;
  return (
    <div className="flex min-h-dvh flex-col">
      <Header step="movein" hrefs={{ search: `/search${q}`, report: `/report${q}`, building: `/building${q}`, sign: `/before-sign${q}` }} />
      <main className="flex flex-1 flex-col gap-8 px-6 py-8 md:px-10">
        <div className="flex items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="rise font-heading text-4xl leading-[1.05] md:text-5xl">
              Moving into <em className="text-mint">{l.street.replace(/ Street$/, " St")}</em>, sorted.
            </h1>
            <p className="rise text-lg text-muted-foreground" style={{ animationDelay: "80ms" }}>
              Pick what you need. One checkout with Bilt.
            </p>
          </div>
          <div className="hidden items-end gap-2 md:flex">
            <span className="rounded-2xl rounded-br-sm bg-foreground px-3.5 py-2 font-hand text-lg leading-tight text-background">
              I&apos;ll carry
              <br />
              the light ones.
            </span>
            <Pidge pose="box" size={88} />
          </div>
        </div>
        <BundlePicker listingUrl={url} listingName={l.name} />
      </main>
    </div>
  );
}
