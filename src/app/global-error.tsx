"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          margin: 0,
        }}
      >
        <div style={{ textAlign: "center", padding: "24px" }}>
          <h1 style={{ fontSize: "20px", color: "#1a1a1a" }}>Something went wrong</h1>
          <p style={{ color: "#5c5f6e", fontSize: "14px" }}>
            Please reload the page to try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "16px",
              borderRadius: "999px",
              background: "#5A31F4",
              color: "white",
              border: "none",
              padding: "10px 24px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
