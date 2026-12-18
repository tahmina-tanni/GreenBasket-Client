"use client";

/**
 * Last-resort boundary for errors in the root layout itself. It replaces the root layout,
 * so it renders its own <html>/<body> and uses inline styles (global CSS may not be loaded).
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f7f9f3",
          color: "#10231a",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "2rem", margin: 0 }}>GreenBasket is having trouble</h1>
          <p style={{ color: "#536a5c", marginTop: "12px" }}>
            Something went wrong while loading the app. Please try again.
          </p>
          <div
            style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "24px" }}
          >
            <button
              type="button"
              onClick={() => retry()}
              style={{
                background: "#16653b",
                color: "#fff",
                border: 0,
                borderRadius: "999px",
                padding: "12px 24px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            {/* A full page load is intended here: the app shell itself failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                border: "1px solid #dfe8df",
                borderRadius: "999px",
                padding: "12px 24px",
                fontWeight: 600,
                color: "#10231a",
                textDecoration: "none",
              }}
            >
              Back to home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
