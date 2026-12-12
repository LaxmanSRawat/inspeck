import { CheckingLoader } from "@/components/CheckingLoader";

export default function Loading() {
  return <CheckingLoader title="Getting your move ready" lines={["Pulling the listing", "Lining up movers and cleaners"]} />;
}
