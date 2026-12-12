import { CheckingLoader } from "@/components/CheckingLoader";

export default function Loading() {
  return <CheckingLoader title="Fact-checking the neighborhood" lines={["Reading StreetEasy listings", "Matching each one to its building", "Pulling HPD, 311 and DOB records", "Scoring every building"]} />;
}
