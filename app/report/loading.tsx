import { CheckingLoader } from "@/components/CheckingLoader";

export default function Loading() {
  return (
    <CheckingLoader
      title="Reading the building's public record"
      lines={["Reading the listing", "Finding the building in city records", "HPD violations and complaints", "311 calls from the building", "DOB permits and complaints", "Checking each claim"]}
    />
  );
}
