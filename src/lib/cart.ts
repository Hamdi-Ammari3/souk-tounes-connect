import { useEffect, useState, useCallback } from "react";
import { getProduct, type Product } from "@/lib/categories";

export type CartItem = {
  id: string; // `${slug}-${index}`
  slug: string; // category slug
  qty: number;
};

export type CartLine = CartItem & {
  product: Product;
  category: { slug: string; name: string };
};

const STORAGE_KEY = "tshop_cart_v1";
const EVENT = "tshop:cart-changed";

function read(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is CartItem =>
        x && typeof x.id === "string" && typeof x.slug === "string" && typeof x.qty === "number",
    );
  } catch {
    return [];
  }
}

function write(items: CartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function addToCart(slug: string, id: string, qty = 1) {
  const items = read();
  const existing = items.find((i) => i.id === id);
  if (existing) existing.qty = Math.min(99, existing.qty + qty);
  else items.push({ id, slug, qty: Math.min(99, Math.max(1, qty)) });
  write(items);
}

export function updateQty(id: string, qty: number) {
  const items = read()
    .map((i) => (i.id === id ? { ...i, qty: Math.min(99, Math.max(1, qty)) } : i))
    .filter((i) => i.qty > 0);
  write(items);
}

export function removeFromCart(id: string) {
  write(read().filter((i) => i.id !== id));
}

export function clearCart() {
  write([]);
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(read());
    setHydrated(true);
    const onChange = () => setItems(read());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  return { items, hydrated };
}

export function useCartCount() {
  const { items, hydrated } = useCart();
  return { count: items.reduce((sum, i) => sum + i.qty, 0), hydrated };
}

export function useCartLines(): { lines: CartLine[]; hydrated: boolean } {
  const { items, hydrated } = useCart();
  const lines: CartLine[] = [];
  for (const item of items) {
    const res = getProduct(item.slug, item.id);
    if (res) {
      lines.push({
        ...item,
        product: res.product,
        category: { slug: res.category.slug, name: res.category.name },
      });
    }
  }
  return { lines, hydrated };
}

export function useAvailableStock(product: Product) {
  // Same formula as product page: 20 + (bought % 80)
  return 20 + (product.bought % 80);
}
