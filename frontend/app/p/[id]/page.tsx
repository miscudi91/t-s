import ProductClient from "../../../components/ProductClient";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function fetchJson(path: string) {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await fetchJson(`/products/${params.id}`);
  const offers = await fetchJson(`/products/${params.id}/offers`);
  let similar: any[] = [];
  if (product?.category_id) {
    const list = await fetchJson(`/products/list?category_id=${product.category_id}&per_page=6`);
    similar = (list?.items || []).filter((item: any) => item.id !== Number(params.id)).slice(0, 4);
  }

  return <ProductClient product={product} offers={offers || []} similar={similar} />;
}
