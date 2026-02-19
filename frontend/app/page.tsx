import HomeClient from "../components/HomeClient";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function fetchJson(path: string) {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export default async function HomePage() {
  const [home, categories] = await Promise.all([
    fetchJson("/home"),
    fetchJson("/categories"),
  ]);

  return <HomeClient home={home} categories={categories || []} />;
}
