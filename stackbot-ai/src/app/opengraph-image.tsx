import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "StackBot AI — Verified AI tools & real free-tier limits";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 85% 15%, rgba(16, 185, 129, 0.22), transparent 42%), radial-gradient(circle at 12% 85%, rgba(99, 102, 241, 0.25), transparent 48%), linear-gradient(135deg, #09090b 0%, #111318 55%, #0c0f14 100%)",
          color: "#f8fafc",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                gap: "6px",
                width: "56px",
                height: "56px",
                borderRadius: "14px",
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(255, 255, 255, 0.14)",
                padding: "12px",
              }}
            >
              <div style={{ width: "32px", height: "6px", borderRadius: "999px", background: "#f8fafc" }} />
              <div style={{ width: "24px", height: "6px", borderRadius: "999px", background: "rgba(248, 250, 252, 0.72)" }} />
              <div style={{ width: "18px", height: "6px", borderRadius: "999px", background: "#34d399" }} />
            </div>
            <span style={{ fontSize: "30px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              StackBot AI
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 18px",
              borderRadius: "999px",
              background: "rgba(16, 185, 129, 0.14)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
              color: "#6ee7b7",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "999px",
                background: "#34d399",
              }}
            />
            Updated Daily
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "22px", maxWidth: "940px" }}>
          <h1
            style={{
              fontSize: "68px",
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              margin: 0,
            }}
          >
            StackBot AI
          </h1>
          <p
            style={{
              fontSize: "34px",
              lineHeight: 1.28,
              color: "#cbd5e1",
              margin: 0,
              fontWeight: 400,
            }}
          >
            Verified AI tools &amp; real free-tier limits — updated automatically every day
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            paddingTop: "26px",
          }}
        >
          <div style={{ display: "flex", gap: "14px" }}>
            {["90+ AI Tools", "Real Free-Tier Tracking", "Daily Auto-Sync"].map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  padding: "10px 18px",
                  borderRadius: "10px",
                  background: "rgba(255, 255, 255, 0.06)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  color: "#e2e8f0",
                  fontSize: "19px",
                  fontWeight: 500,
                }}
              >
                {label}
              </div>
            ))}
          </div>
          <span style={{ fontSize: "20px", color: "#94a3b8", fontWeight: 500 }}>
            stackbot-zeta.vercel.app
          </span>
        </div>
      </div>
    ),
    size
  );
}
