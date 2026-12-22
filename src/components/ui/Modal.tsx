"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/cn";

/**
 * A modal built on the native `<dialog>`, which traps focus, closes on Escape and returns
 * focus to the opener. Mount it to open it; `busy` blocks closing while a request runs.
 */
export function Modal({
  title,
  description,
  onClose,
  busy = false,
  size = "md",
  children,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  busy?: boolean;
  size?: "sm" | "md";
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className={cn(
        "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl bg-white p-0 text-ink shadow-2xl backdrop:bg-brand-950/50",
        size === "sm" ? "max-w-md" : "max-w-2xl",
      )}
    >
      <div className="flex items-start justify-between gap-4 px-6 pt-6 sm:px-8 sm:pt-8">
        <div>
          <h2 id={titleId} className="text-2xl font-semibold">
            {title}
          </h2>
          {description && <p className="mt-1 text-sm leading-6 text-muted">{description}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Close"
          className="flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-brand-50 disabled:opacity-50"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <div className="px-6 pb-6 pt-5 sm:px-8 sm:pb-8">{children}</div>
    </dialog>
  );
}

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  busy,
  onConfirm,
  onClose,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} description={description} onClose={onClose} busy={busy} size="sm">
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={busy}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
