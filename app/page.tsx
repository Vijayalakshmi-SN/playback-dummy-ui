import Link from "next/link";

export default function HomePage() {
  return (
    <div style={{ textAlign: "center", padding: "50px" }}>
      <h1>🏠 Welcome to Playback Dummy UI</h1>
      <p>This is your main page. You can go to the playback section below.</p>
      <Link
        href="/playback"
        style={{
          display: "inline-block",
          marginTop: "20px",
          padding: "10px 20px",
          backgroundColor: "#2563eb",
          color: "white",
          borderRadius: "8px",
          textDecoration: "none",
        }}
      >
        Go to Playback Page 🎥
      </Link>
    </div>
  );
}

