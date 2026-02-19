import CategoryClient from "../../../components/CategoryClient";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function fetchJson(path: string) {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const categories = await fetchJson("/categories");
  const category = (categories || []).find((c: any) => c.slug === params.slug);

  let brands = [];
  let initialProducts = [];
  let total = 0;
  if (category) {
    const [brandsRes, listRes] = await Promise.all([
      fetchJson(`/brands?category_id=${category.id}`),
      fetchJson(`/products/list?category_id=${category.id}&page=1&per_page=24`),
    ]);
    brands = brandsRes?.brands || [];
    initialProducts = listRes?.items || [];
    total = listRes?.total || 0;
  }

  return (
    <CategoryClient
      slug={params.slug}
      initialCategories={categories || []}
      initialBrands={brands}
      initialProducts={initialProducts}
      initialTotal={total}
    />
  );
}
