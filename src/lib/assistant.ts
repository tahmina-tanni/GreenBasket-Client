import type { ChatTurn } from "@/types/assistant";

/** The API accepts this many earlier messages, each up to this many characters. */
const MAX_HISTORY = 10;
const MAX_HISTORY_CHARACTERS = 2000;

export const SUGGESTED_QUESTIONS = [
  "Make a weekly shopping list for a family of 4",
  "What do I need to cook chicken biryani?",
  "Suggest a healthy breakfast",
  "Which fruits are in stock today?",
  "How much rice do I need for 6 people?",
  "What can I use instead of milk?",
];

/** The most recent messages, cut to what the API accepts. */
export const toHistory = (turns: ChatTurn[]): ChatTurn[] =>
  turns
    .slice(-MAX_HISTORY)
    .map(({ role, content }) => ({ role, content: content.slice(0, MAX_HISTORY_CHARACTERS) }));

export type ChatProblem = { message: string; canRetry: boolean; limited: boolean };

/** What to tell the customer about a failed message, and whether sending it again can help. */
export const toChatProblem = (
  status: number | undefined,
  code: string | undefined,
  message: string,
): ChatProblem => ({
  message,
  limited: code === "RATE_LIMITED",
  canRetry: code !== "RATE_LIMITED" && status !== 400 && status !== 503,
});
