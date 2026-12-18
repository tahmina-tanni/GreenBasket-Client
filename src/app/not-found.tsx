import type { Metadata } from "next";
import { StatusScreen } from "@/components/layout/StatusScreen";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      title="This aisle is empty"
      description="We couldn't find the page you were looking for. It may have moved or no longer exists."
      actions={
        <>
          <ButtonLink href="/" size="lg">
            Back to home
          </ButtonLink>
          <ButtonLink href="/dashboard" size="lg" variant="outline">
            Go to dashboard
          </ButtonLink>
        </>
      }
    />
  );
}
