import SearchClient from "../../components/SearchClient";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function fetchJson(path: string) {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams?.q || "";
  const data = q ? await fetchJson(`/search?q=${encodeURIComponent(q)}&page=1&per_page=24`) : null;
  return <SearchClient initialQuery={q} initialData={data} />;
}
