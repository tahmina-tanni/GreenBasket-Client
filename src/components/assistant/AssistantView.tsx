"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CircleAlert, ListChecks, RotateCcw, SendHorizontal, Sparkles } from "lucide-react";
import { AddToCartButton } from "@/components/product/AddToCartButton";
import { ProductImage } from "@/components/product/ProductImage";
import { AvailabilityBadge, PriceTag } from "@/components/product/ProductMeta";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/StateMessage";
import { useApiQuery } from "@/hooks/useApiQuery";
import { ApiError, getErrorMessage } from "@/lib/api/client";
import { SUGGESTED_QUESTIONS, toChatProblem, toHistory, type ChatProblem } from "@/lib/assistant";
import { loginPathWithRedirect } from "@/lib/auth/redirect";
import { formatUnit } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import { assistantService } from "@/services/assistant.service";
import type { AssistantStatus, ChatTurn, ShoppingListItem } from "@/types/assistant";
import type { Product } from "@/types/catalog";

interface Message extends ChatTurn {
  id: number;
  products?: Product[];
  shoppingList?: ShoppingListItem[];
}

function ProductSuggestion({ product }: { product: Product }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
      <Link
        href={`/products/${product.id}`}
        className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-brand-50"
        tabIndex={-1}
        aria-hidden
      >
        <ProductImage src={product.image} alt="" sizes="4rem" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          href={`/products/${product.id}`}
          className="line-clamp-2 text-sm font-bold leading-5 hover:text-brand-700"
        >
          {product.name}
        </Link>
        <p className="truncate text-xs text-muted">
          {formatUnit(product)}
          {product.store && ` · ${product.store.name}`}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <PriceTag product={product} />
          <AvailabilityBadge availability={product.availability} />
        </div>
      </div>
      <AddToCartButton product={product} compact />
    </li>
  );
}

function ShoppingList({ items }: { items: ShoppingListItem[] }) {
  return (
    <section aria-label="Shopping list" className="rounded-2xl border border-line bg-white p-4">
      <h3 className="flex items-center gap-2 font-sans text-sm font-bold">
        <ListChecks aria-hidden className="size-4 text-brand-600" /> Shopping list
      </h3>
      <ul className="mt-2 divide-y divide-line text-sm">
        {items.map((entry, index) => (
          <li
            key={`${entry.item}-${index}`}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2"
          >
            <span>
              <span className="font-semibold">{entry.item}</span>
              {entry.quantity && <span className="text-muted"> · {entry.quantity}</span>}
            </span>
            {entry.product ? (
              <span className="flex items-center gap-2">
                <Link
                  href={`/products/${entry.product.id}`}
                  className="font-semibold text-brand-700 hover:underline"
                >
                  {entry.product.name.toLowerCase() === entry.item.toLowerCase()
                    ? "View product"
                    : entry.product.name}
                </Link>
                <AvailabilityBadge availability={entry.product.availability} />
              </span>
            ) : (
              <span className="text-xs text-muted">Not in the shop right now</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function AssistantIcon() {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-citrus-300">
      <Sparkles aria-hidden className="size-4" />
    </span>
  );
}

function MessageBubble({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <li className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-br-lg bg-brand-700 px-4 py-3 text-sm leading-6 text-white [overflow-wrap:anywhere]">
          <span className="sr-only">You: </span>
          {message.content}
        </p>
      </li>
    );
  }
  return (
    <li className="flex gap-3">
      <AssistantIcon />
      <div className="min-w-0 max-w-full flex-1 space-y-3">
        <p className="w-fit max-w-full whitespace-pre-wrap rounded-3xl rounded-tl-lg bg-brand-50 px-4 py-3 text-sm leading-6 [overflow-wrap:anywhere]">
          <span className="sr-only">Assistant: </span>
          {message.content}
        </p>
        {message.products && message.products.length > 0 && (
          <ul aria-label="Suggested products" className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {message.products.map((product) => (
              <ProductSuggestion key={product.id} product={product} />
            ))}
          </ul>
        )}
        {message.shoppingList && message.shoppingList.length > 0 && (
          <ShoppingList items={message.shoppingList} />
        )}
      </div>
    </li>
  );
}

function Chat({ status }: { status: AssistantStatus }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<(ChatProblem & { question: string }) | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const request = useRef<AbortController | null>(null);
  const nextId = useRef(0);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    // Scrolls the conversation only, never the page around it.
    const list = end.current?.parentElement;
    if (messages.length > 0) list?.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages, pending, problem]);

  /** `earlier` is the conversation before this question; a retry asks the same question again. */
  const ask = async (question: string, earlier: Message[]) => {
    const text = question.trim();
    if (!text || pending) return;
    setMessages([...earlier, { id: nextId.current++, role: "user", content: text }]);
    setDraft("");
    setProblem(null);
    setPending(true);
    const controller = new AbortController();
    request.current = controller;
    try {
      const { data } = await assistantService.ask(text, toHistory(earlier), controller.signal);
      setMessages((current) => [
        ...current,
        {
          id: nextId.current++,
          role: "assistant",
          content: data.reply,
          products: data.products,
          shoppingList: data.shoppingList,
        },
      ]);
      setRemaining(data.remainingMessages);
    } catch (error) {
      if (controller.signal.aborted) return;
      const failure = error instanceof ApiError ? error : undefined;
      setProblem({
        ...toChatProblem(failure?.status, failure?.code, getErrorMessage(error)),
        question: text,
      });
    } finally {
      if (!controller.signal.aborted) setPending(false);
    }
  };

  const restart = () => {
    request.current?.abort();
    setMessages([]);
    setProblem(null);
    setPending(false);
    input.current?.focus();
  };

  return (
    <div className="flex h-[calc(100dvh-13rem)] min-h-[30rem] flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      <div
        role="log"
        aria-label="Conversation"
        aria-busy={pending}
        className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6"
      >
        {messages.length === 0 ? (
          <div className="flex min-h-full flex-col items-center justify-center py-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-700 text-citrus-300">
              <Sparkles aria-hidden className="size-7" />
            </span>
            <h2 className="mt-5 text-2xl font-semibold">What are you shopping for?</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted">
              Ask about products, meals, quantities or a shopping list. Suggestions come from
              products GreenBasket stores sell right now.
            </p>
            <ul className="mt-6 flex max-w-2xl flex-wrap justify-center gap-2">
              {SUGGESTED_QUESTIONS.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => void ask(question, [])}
                    className="rounded-full border border-brand-200 bg-brand-50 px-4 py-2 text-left text-sm font-semibold text-brand-800 transition hover:border-brand-400 hover:bg-brand-100"
                  >
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="space-y-5">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {pending && (
              <li role="status" className="flex items-center gap-3">
                <AssistantIcon />
                <span className="flex items-center gap-1.5 rounded-3xl rounded-tl-lg bg-brand-50 px-4 py-4">
                  <span className="sr-only">The assistant is writing an answer</span>
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      aria-hidden
                      className="size-2 animate-bounce rounded-full bg-brand-500"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </span>
              </li>
            )}
          </ol>
        )}
        {problem && (
          <div
            role="alert"
            className={`mt-5 flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
              problem.limited
                ? "border-citrus-300 bg-citrus-100 text-citrus-700"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            <div>
              <p>{problem.message}</p>
              {problem.canRetry && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  // The failed question is the last message; it is replaced, not repeated.
                  onClick={() => void ask(problem.question, messages.slice(0, -1))}
                >
                  <RotateCcw aria-hidden className="size-3.5" /> Try again
                </Button>
              )}
            </div>
          </div>
        )}
        <div ref={end} />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void ask(draft, messages);
        }}
        className="border-t border-line bg-cream p-3 sm:p-4"
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={input}
            rows={2}
            value={draft}
            maxLength={status.maxMessageLength}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              // Enter sends, Shift+Enter starts a new line; IME confirmations do not send.
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                void ask(draft, messages);
              }
            }}
            placeholder="Ask about groceries, meals or quantities…"
            aria-label="Your message"
            className="min-w-0 flex-1 resize-none rounded-2xl border border-line bg-white px-4 py-3 text-[15px] leading-6 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
          />
          <Button
            type="submit"
            size="lg"
            className="size-12 shrink-0 px-0!"
            disabled={!draft.trim()}
            loading={pending}
            loadingText=" "
            aria-label="Send message"
          >
            <SendHorizontal aria-hidden className="size-5" />
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted">
          <p>AI answers can be wrong. Prices and stock on the product cards are live.</p>
          <p className="flex items-center gap-3 tabular-nums">
            {remaining !== null && remaining <= 5 && (
              <span>
                {remaining} message{remaining === 1 ? "" : "s"} left for now
              </span>
            )}
            <span>
              {draft.length}/{status.maxMessageLength}
            </span>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={restart}
                className="font-semibold text-brand-700 hover:underline"
              >
                New chat
              </button>
            )}
          </p>
        </div>
      </form>
    </div>
  );
}

function CustomerAssistant() {
  const query = useApiQuery("assistant:status", (signal) => assistantService.status(signal));
  if (query.loading) {
    return (
      <div
        role="status"
        aria-label="Loading the assistant"
        className="h-[30rem] animate-pulse rounded-3xl bg-brand-100/50"
      />
    );
  }
  if (!query.data) {
    return <ErrorState message={query.error ?? "Please try again."} onRetry={query.retry} />;
  }
  if (!query.data.data.available) {
    return (
      <EmptyState
        icon={Sparkles}
        title="The assistant is not available yet"
        description="It has not been set up on this server. You can still search and filter every product in the shop."
        action={<ButtonLink href="/shop">Browse the shop</ButtonLink>}
      />
    );
  }
  return <Chat status={query.data.data} />;
}

export function AssistantView() {
  const { user, status } = useAuth();
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <h1 className="mb-5 text-3xl font-semibold text-brand-950 sm:text-4xl">Grocery Assistant</h1>
      {status === "loading" ? (
        <div className="h-[30rem] animate-pulse rounded-3xl bg-brand-100/50" aria-hidden />
      ) : user?.role === "customer" ? (
        <CustomerAssistant />
      ) : user ? (
        <EmptyState
          icon={Sparkles}
          title="The assistant is for customers"
          description="Sign in with a customer account to ask for products, meals and shopping lists."
          action={<ButtonLink href="/dashboard">Go to your dashboard</ButtonLink>}
        />
      ) : (
        <EmptyState
          icon={Sparkles}
          title="Plan your groceries with AI"
          description="Sign in to get product suggestions, meal ideas and weekly shopping lists from products our stores sell right now."
          action={
            <>
              <ButtonLink href={loginPathWithRedirect("/assistant")}>Sign in</ButtonLink>
              <ButtonLink href="/register" variant="outline">
                Create an account
              </ButtonLink>
            </>
          }
        />
      )}
    </div>
  );
}
