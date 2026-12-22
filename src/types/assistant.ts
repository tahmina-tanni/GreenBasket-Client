import type { Product } from "./catalog";

export interface ShoppingListItem {
  item: string;
  quantity: string;
  /** The matching catalogue product, or null when GreenBasket does not sell it right now. */
  product: Product | null;
}

export interface AssistantAnswer {
  reply: string;
  products: Product[];
  shoppingList: ShoppingListItem[];
  remainingMessages: number | null;
}

export interface AssistantStatus {
  available: boolean;
  maxMessageLength: number;
  messageLimit: number;
  windowMinutes: number;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}
