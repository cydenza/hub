import { ImageResponse } from "next/og";
import { getBoard } from "@/lib/board";
import { OWNER } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "cyden — projects";

/**
 * Latin and digits only. The built-in font has no Hangul, so Korean copy
 * would render as empty boxes here even though the page itself is fine.
 */
export default async function Image() {
  const board = await getBoard();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0c11",
          color: "#e8eaef",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 26 }}>
          <span>{OWNER}</span>
          <span style={{ width: 8, height: 8, background: "#7183ff" }} />
        </div>

        {/* satori needs an explicit display on any div with more than one
            child, so each line is its own flex row. */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div
            style={{
              display: "flex",
              fontSize: 84,
              fontWeight: 700,
              letterSpacing: -2,
              lineHeight: 1.05,
            }}
          >
            Everything I build
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 84,
              fontWeight: 700,
              letterSpacing: -2,
              lineHeight: 1.05,
            }}
          >
            <span style={{ color: "#7183ff" }}>and ship</span>
            <span>, in one place</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 40,
            fontSize: 22,
            color: "#98a0b0",
            borderTop: "1px solid #222735",
            paddingTop: 24,
          }}
        >
          <span>{board.listed.length} listed</span>
          <span>{board.lab.length} in the lab</span>
          <span style={{ marginLeft: "auto" }}>read from the Vercel API</span>
        </div>
      </div>
    ),
    size,
  );
}
