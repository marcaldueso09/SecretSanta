import { ImageResponse } from "next/og";

export const alt = "Secret Santa, sorted in 60 seconds";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#FBF7F0", color: "#1F4D3A" }}>
        <div style={{ display: "flex", width: 120, height: 14, background: "#C8374B", borderRadius: 7, marginBottom: 40 }} />
        <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.05, display: "flex" }}>Secret Santa, sorted in 60 seconds.</div>
        <div style={{ fontSize: 38, marginTop: 36, display: "flex", color: "#1D2B24" }}>No signup for your friends. Free up to 6 people.</div>
        <div style={{ display: "flex", marginTop: 56 }}>
          <div style={{ display: "flex", background: "#E9B44C", color: "#1F4D3A", fontSize: 32, fontWeight: 700, padding: "16px 36px", borderRadius: 999 }}>Private links for everyone</div>
        </div>
      </div>
    ),
    size,
  );
}
