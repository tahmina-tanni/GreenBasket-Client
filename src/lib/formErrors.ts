import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "@/lib/api/client";

/** Shows the API's field errors next to the matching form fields. */
export const applyFieldErrors = <T extends FieldValues>(
  error: unknown,
  fields: readonly Path<T>[],
  setError: UseFormSetError<T>,
) => {
  if (!(error instanceof ApiError)) return;
  for (const { path, message } of error.details) {
    const field = fields.find((name) => name === path.split(".")[0]);
    if (field) setError(field, { message });
  }
};
