import type { Metadata } from "next";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";

export const metadata: Metadata = { title: "Overview" };

export default function DashboardPage() {
  return <DashboardOverview />;
}
