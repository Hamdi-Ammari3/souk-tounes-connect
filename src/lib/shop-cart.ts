import { useEffect, useState } from "react";
import {
  getStoreProducts,
  getStoreSession,
  getStoreOrders,
  updateStoreSession,
  type StoreProduct,
  type StoreSession,
  type StoreOrder,
} from "@/lib/store-session";

const SHOP_CART_KEY = "tshop_shopfront_cart_v1";
const EVENT = "tshop:shop-cart-changed";
const STORE_EVENT = "tshop:store-changed";
const ORDERS_KEY = "tshop_store_orders_v1";

export type ShopCartItem = {
  key: string; // productId + option
  productId: string;
  name: string;
  option?: string; // variant / lot label
  unitPrice: number;
  qty: number;
  maxQty: number;
};

function read(): ShopCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SHOP_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as ShopCartItem[]) : [];
  } catch {
    return [];
  }
}

function write(items: ShopCartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SHOP_CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function addToShopCart(item: Omit<ShopCartItem, "key">) {
  const key = `${item.productId}::${item.option ?? ""}`;
  const items = read();
  const existing = items.find((i) => i.key === key);
  if (existing) {
    existing.qty = Math.min(existing.maxQty || 99, existing.qty + item.qty);
  } else {
    items.push({ ...item, key });
  }
  write(items);
}

export function setShopCartQty(key: string, qty: number) {
  write(
    read()
      .map((i) => (i.key === key ? { ...i, qty: Math.min(i.maxQty || 99, Math.max(1, qty)) } : i))
      .filter((i) => i.qty > 0),
  );
}

export function removeFromShopCart(key: string) {
  write(read().filter((i) => i.key !== key));
}

export function clearShopCart() {
  write([]);
}

export function useShopCart() {
  const [items, setItems] = useState<ShopCartItem[]>([]);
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
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);
  return { items, hydrated, subtotal, count };
}

export const SHOP_SHIPPING_FEE = 7;

/** Mock: place an order from the storefront — it shows up in the seller dashboard. */
export function placeShopOrder(input: {
  customer: string;
  phone: string;
  city: string;
  items: ShopCartItem[];
  total: number;
}): StoreOrder {
  const orders = getStoreOrders();
  const first = input.items[0];
  const extra = input.items.length - 1;
  const order: StoreOrder = {
    id: `#TS-${2000 + orders.length}`,
    customer: input.customer,
    city: input.city,
    phone: input.phone,
    productName: extra > 0 ? `${first?.name ?? "Produit"} +${extra} autre(s)` : first?.name ?? "Produit",
    qty: input.items.reduce((s, i) => s + i.qty, 0),
    total: input.total,
    status: "en-attente",
    createdAt: Date.now(),
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...orders]));
    const session = getStoreSession();
    if (session) {
      updateStoreSession({ quotaUsed: Math.min(session.quotaTotal, session.quotaUsed + 1) });
    }
    window.dispatchEvent(new CustomEvent(STORE_EVENT));
  }
  clearShopCart();
  return order;
}

/** Demo storefront data used when no local store session matches the slug. */
const demoProducts: StoreProduct[] = [
  { id: "d-1", name: "T-shirt coton premium", price: 39, stock: 24, category: "Mode", status: "actif", sales: 12, createdAt: Date.now() },
  { id: "d-2", name: "Casque bluetooth pro", price: 149, stock: 12, category: "Électronique", status: "actif", sales: 8, createdAt: Date.now() },
  { id: "d-3", name: "Sac à main cuir", price: 189, stock: 7, category: "Mode", status: "actif", sales: 5, createdAt: Date.now() },
  { id: "d-4", name: "Lampe LED design", price: 79, stock: 30, category: "Maison & Cuisine", status: "actif", sales: 3, createdAt: Date.now() },
  { id: "d-5", name: "Coque de téléphone", price: 29, stock: 45, category: "Téléphones", status: "actif", sales: 15, createdAt: Date.now() },
  { id: "d-6", name: "Montre connectée", price: 249, stock: 5, category: "Électronique", status: "actif", sales: 6, createdAt: Date.now() },
];

export function resolveShopfront(slug: string): { store: StoreSession; products: StoreProduct[]; isOwner: boolean } {
  const session = getStoreSession();
  if (session && session.slug === slug) {
    return { store: session, products: getStoreProducts(), isOwner: true };
  }
  const name = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return {
    store: {
      name: name || "Ma Boutique",
      slug,
      logo: null,
      phone: "+216 55 123 456",
      hasWhatsapp: true,
      description:
        "Boutique en ligne tunisienne : produits sélectionnés, livraison partout en Tunisie et paiement à la livraison.",
      createdAt: Date.now(),
      quotaTotal: 20,
      quotaUsed: 0,
    },
    products: demoProducts,
    isOwner: false,
  };
}
