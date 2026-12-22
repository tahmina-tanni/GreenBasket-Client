import type { Metadata } from "next";
import { AssistantView } from "@/components/assistant/AssistantView";

export const metadata: Metadata = {
  title: "Grocery Assistant | GreenBasket",
  description:
    "Ask about groceries, plan meals and build shopping lists with products from GreenBasket stores.",
};

export default function AssistantPage() {
  return <AssistantView />;
}
