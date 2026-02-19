import CategoriesClient from "../../components/CategoriesClient";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function fetchJson(path: string) {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export default async function CategoriesPage() {
  const categories = await fetchJson("/categories");
  return <CategoriesClient categories={categories || []} />;
}
