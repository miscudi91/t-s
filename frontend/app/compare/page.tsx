import CompareClient from "../../components/CompareClient";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function fetchJson(path: string) {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export default async function ComparePage({ searchParams }: { searchParams: { id?: string; ids?: string } }) {
  const ids = searchParams?.id || searchParams?.ids || "";
  const data = ids ? await fetchJson(`/compare?ids=${encodeURIComponent(ids)}`) : null;
  return <CompareClient ids={ids} data={data} />;
}
