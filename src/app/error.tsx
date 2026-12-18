"use client";

import { useEffect } from "react";
import { StatusScreen } from "@/components/layout/StatusScreen";
import { Button, ButtonLink } from "@/components/ui/Button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Logged to the browser console only; no user data is sent anywhere.
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      code="Oops"
      title="Something went wrong"
      description="An unexpected error occurred while loading this page. Please try again."
      actions={
        <>
          <Button size="lg" onClick={() => retry()}>
            Try again
          </Button>
          <ButtonLink href="/" size="lg" variant="outline">
            Back to home
          </ButtonLink>
        </>
      }
    />
  );
}
