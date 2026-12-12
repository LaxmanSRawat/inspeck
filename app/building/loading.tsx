import { CheckingLoader } from "@/components/CheckingLoader";

export default function Loading() {
  return <CheckingLoader title="Stacking the floors" lines={["Finding the building footprint", "Placing complaints on each floor", "Lighting up the floors"]} />;
}
