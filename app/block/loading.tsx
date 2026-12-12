import { CheckingLoader } from "@/components/CheckingLoader";

export default function Loading() {
  return <CheckingLoader title="Walking around the block" lines={["Confirming your Bilt Checkout", "Finding Bilt Dining spots nearby", "Pinning them on the map"]} />;
}
