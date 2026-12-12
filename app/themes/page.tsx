import type { Metadata } from "next";
import { Compare } from "./Compare";

export const metadata: Metadata = { title: "Compare the looks" };

export default function ThemesPage() {
  return <Compare />;
}
