import { api } from "@/lib/api/client";
import type { AssistantAnswer, AssistantStatus, ChatTurn } from "@/types/assistant";

/** The AI Grocery Assistant. The Gemini key and all catalogue checks stay on the server. */
export const assistantService = {
  status: (signal?: AbortSignal) =>
    api.get<AssistantStatus>("/customer/assistant/status", { signal }),
  ask: (message: string, history: ChatTurn[], signal?: AbortSignal) =>
    api.post<AssistantAnswer>("/customer/assistant/chat", { message, history }, { signal }),
};
