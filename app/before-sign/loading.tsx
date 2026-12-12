import { CheckingLoader } from "@/components/CheckingLoader";

export default function Loading() {
  return <CheckingLoader title="Drafting your questions" lines={["Reading the building's record", "Writing questions the broker can't dodge", "Comparing the rent"]} />;
}
