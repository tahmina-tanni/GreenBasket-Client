import type { Metadata } from "next";
import { RoleGate } from "@/components/dashboard/RoleGate";
import { MyStorePage } from "@/components/dashboard/manager/MyStorePage";

export const metadata: Metadata = { title: "My Store" };

export default function Page() {
  return (
    <RoleGate role="manager">
      <MyStorePage />
    </RoleGate>
  );
}
