import { useEffect, useState } from "react";

export type StoreSession = {
  name: string;
  slug: string; // subdomain
  logo: string | null;
  phone: string;
  hasWhatsapp: boolean;
  description: string;
  createdAt: number;
  quotaTotal: number;
  quotaUsed: number;
};

export type StoreVariant = {
  id: string;
  label: string; // ex: "Couleur : Noir / Taille : M"
  price: number;
  stock: number;
};

export type StoreLot = {
  id: string;
  label: string; // ex: "Lot de 3"
  qty: number;
  price: number;
  stock: number;
};

export type StoreProduct = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  status: "actif" | "brouillon" | "rupture";
  sales: number;
  createdAt: number;
  variants?: StoreVariant[];
  lots?: StoreLot[];
};

export type StoreOrder = {
  id: string;
  customer: string;
  city: string;
  phone: string;
  productName: string;
  qty: number;
  total: number;
  status: "en-attente" | "confirmee" | "expediee" | "livree" | "annulee";
  createdAt: number;
  carrierId?: string;
  carrierName?: string;
  tracking?: string;
  shippedAt?: number;
};

export type CarrierAuthType = "credentials" | "apikey";

export type ShippingCarrier = {
  id: string;
  providerId: string;
  name: string;
  authType: CarrierAuthType;
  username?: string;
  maskedSecret: string;
  fee: number;
  delay: string;
  connectedAt: number;
  active: boolean;
};

export const carrierProviders: {
  id: string;
  name: string;
  authType: CarrierAuthType;
  fee: number;
  delay: string;
  color: string;
  desc: string;
}[] = [
  { id: "aramex", name: "Aramex Tunisie", authType: "credentials", fee: 8, delay: "24–48 h", color: "#c8102e", desc: "Couverture nationale, retour gratuit" },
  { id: "first-delivery", name: "First Delivery", authType: "credentials", fee: 7, delay: "24–72 h", color: "#005bfd", desc: "Paiement à la livraison (COD)" },
  { id: "fparcel", name: "FParcel", authType: "apikey", fee: 6.5, delay: "48 h", color: "#f59e0b", desc: "API moderne, suivi temps réel" },
  { id: "rapid-poste", name: "Rapid-Poste", authType: "credentials", fee: 6, delay: "48–72 h", color: "#0f766e", desc: "Réseau La Poste Tunisienne" },
  { id: "beecolis", name: "Beecolis", authType: "apikey", fee: 7.5, delay: "24 h", color: "#7c3aed", desc: "Livraison express Grand Tunis" },
  { id: "colissimo-tn", name: "Colis Express TN", authType: "apikey", fee: 9, delay: "24 h", color: "#111827", desc: "Express premium avec assurance" },
];

const STORAGE_KEY = "tshop_store_v1";
const PRODUCTS_KEY = "tshop_store_products_v1";
const ORDERS_KEY = "tshop_store_orders_v1";
const CARRIERS_KEY = "tshop_store_carriers_v1";
const EVENT = "tshop:store-changed";

function readJSON<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJSON(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(EVENT));
}

function emit() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT));
  }
}

export function getStoreSession(): StoreSession | null {
  return readJSON<StoreSession>(STORAGE_KEY);
}

export function getStoreProducts(): StoreProduct[] {
  return readJSON<StoreProduct[]>(PRODUCTS_KEY) ?? [];
}

export function getStoreOrders(): StoreOrder[] {
  return readJSON<StoreOrder[]>(ORDERS_KEY) ?? [];
}

type SeedProduct = {
  n: string;
  c: string;
  p: number;
  variants?: { label: string; price: number; stock: number }[];
  lots?: { label: string; qty: number; price: number; stock: number }[];
};

const seedProductNames: SeedProduct[] = [
  {
    n: "T-shirt coton premium",
    c: "Mode",
    p: 39,
    variants: [
      { label: "Couleur : Noir / Taille : M", price: 39, stock: 8 },
      { label: "Couleur : Noir / Taille : L", price: 39, stock: 5 },
      { label: "Couleur : Blanc / Taille : M", price: 42, stock: 0 },
    ],
    lots: [
      { label: "Lot de 3", qty: 3, price: 105, stock: 6 },
      { label: "Lot de 5", qty: 5, price: 165, stock: 3 },
    ],
  },
  {
    n: "Casque bluetooth pro",
    c: "Électronique",
    p: 149,
    variants: [
      { label: "Couleur : Noir", price: 149, stock: 9 },
      { label: "Couleur : Bleu", price: 155, stock: 4 },
    ],
  },
  { n: "Sac à main cuir", c: "Mode", p: 189, variants: [
      { label: "Couleur : Camel", price: 189, stock: 6 },
      { label: "Couleur : Noir", price: 189, stock: 10 },
    ] },
  { n: "Lampe LED design", c: "Maison & Cuisine", p: 79 },
  {
    n: "Coque iPhone 15",
    c: "Téléphones",
    p: 29,
    lots: [
      { label: "Lot de 2", qty: 2, price: 52, stock: 14 },
      { label: "Lot de 4", qty: 4, price: 96, stock: 7 },
    ],
  },
  { n: "Montre connectée", c: "Électronique", p: 249 },
];

const seedOrders = [
  { c: "Ahmed Ben Ali", city: "Tunis", p: "Casque bluetooth pro", q: 1, t: 149, s: "en-attente" as const, ago: 1 },
  { c: "Sarra Trabelsi", city: "Sfax", p: "Sac à main cuir", q: 1, t: 189, s: "confirmee" as const, ago: 3 },
  { c: "Mohamed Khalil", city: "Sousse", p: "T-shirt coton premium", q: 2, t: 78, s: "expediee" as const, ago: 6 },
  { c: "Nadia Jelassi", city: "Ariana", p: "Montre connectée", q: 1, t: 249, s: "livree" as const, ago: 12 },
  { c: "Yassine Ouertani", city: "Nabeul", p: "Lampe LED design", q: 2, t: 158, s: "livree" as const, ago: 18 },
  { c: "Fatma Bouzid", city: "Bizerte", p: "Coque iPhone 15", q: 3, t: 87, s: "livree" as const, ago: 25 },
  { c: "Karim Salhi", city: "Monastir", p: "Casque bluetooth pro", q: 1, t: 149, s: "annulee" as const, ago: 32 },
];

export function createStoreSession(input: Omit<StoreSession, "createdAt" | "quotaTotal" | "quotaUsed">) {
  const session: StoreSession = {
    ...input,
    createdAt: Date.now(),
    quotaTotal: 20,
    quotaUsed: 3, // 3 orders already used (from seed livree/expediee/confirmee excluding en-attente/annulee)
  };
  writeJSON(STORAGE_KEY, session);

  // Seed products
  const products: StoreProduct[] = seedProductNames.map((sp, i) => ({
    id: `p-${i + 1}`,
    name: sp.n,
    price: sp.p,
    stock: 10 + i * 3,
    category: sp.c,
    status: i === 5 ? "brouillon" : "actif",
    sales: [12, 8, 5, 3, 15, 0][i],
    createdAt: Date.now() - (i + 1) * 86400000,
    variants: sp.variants?.map((v, j) => ({ id: `p-${i + 1}-v${j + 1}`, ...v })),
    lots: sp.lots?.map((l, j) => ({ id: `p-${i + 1}-l${j + 1}`, ...l })),
  }));
  writeJSON(PRODUCTS_KEY, products);

  // Seed orders
  const orders: StoreOrder[] = seedOrders.map((o, i) => ({
    id: `#TS-${1000 + i}`,
    customer: o.c,
    city: o.city,
    phone: `+216 2${i} ${100 + i} ${200 + i}`,
    productName: o.p,
    qty: o.q,
    total: o.t,
    status: o.s,
    createdAt: Date.now() - o.ago * 3600000,
  }));
  writeJSON(ORDERS_KEY, orders);

  emit();
  return session;
}

export function updateStoreSession(patch: Partial<StoreSession>) {
  const cur = getStoreSession();
  if (!cur) return;
  writeJSON(STORAGE_KEY, { ...cur, ...patch });
}

export function updateStoreProduct(id: string, patch: Partial<StoreProduct>) {
  const products = getStoreProducts().map((p) => (p.id === id ? { ...p, ...patch } : p));
  writeJSON(PRODUCTS_KEY, products);
}

export function deleteStoreProduct(id: string) {
  writeJSON(
    PRODUCTS_KEY,
    getStoreProducts().filter((p) => p.id !== id),
  );
}

export function getShippingCarriers(): ShippingCarrier[] {
  return readJSON<ShippingCarrier[]>(CARRIERS_KEY) ?? [];
}

export function connectShippingCarrier(input: {
  providerId: string;
  username?: string;
  secret: string;
}): ShippingCarrier | null {
  const provider = carrierProviders.find((p) => p.id === input.providerId);
  if (!provider) return null;
  const secret = input.secret.trim();
  const carrier: ShippingCarrier = {
    id: `c-${provider.id}-${Date.now()}`,
    providerId: provider.id,
    name: provider.name,
    authType: provider.authType,
    username: input.username?.trim() || undefined,
    maskedSecret: secret.length > 4 ? `${"•".repeat(Math.min(10, secret.length - 4))}${secret.slice(-4)}` : "••••",
    fee: provider.fee,
    delay: provider.delay,
    connectedAt: Date.now(),
    active: true,
  };
  writeJSON(CARRIERS_KEY, [...getShippingCarriers(), carrier]);
  return carrier;
}

export function updateShippingCarrier(id: string, patch: Partial<ShippingCarrier>) {
  writeJSON(
    CARRIERS_KEY,
    getShippingCarriers().map((c) => (c.id === id ? { ...c, ...patch } : c)),
  );
}

export function disconnectShippingCarrier(id: string) {
  writeJSON(
    CARRIERS_KEY,
    getShippingCarriers().filter((c) => c.id !== id),
  );
}

export function updateStoreOrder(id: string, patch: Partial<StoreOrder>) {
  writeJSON(
    ORDERS_KEY,
    getStoreOrders().map((o) => (o.id === id ? { ...o, ...patch } : o)),
  );
}

export function setOrderStatus(id: string, status: StoreOrder["status"]) {
  updateStoreOrder(id, { status });
}

/** Mock: hand an order over to a connected carrier. */
export function dispatchOrderToCarrier(orderIds: string[], carrierId: string) {
  const carrier = getShippingCarriers().find((c) => c.id === carrierId);
  if (!carrier) return;
  const set = new Set(orderIds);
  const orders = getStoreOrders().map((o) =>
    set.has(o.id)
      ? {
          ...o,
          status: "expediee" as const,
          carrierId: carrier.id,
          carrierName: carrier.name,
          tracking: `${carrier.providerId.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`,
          shippedAt: Date.now(),
        }
      : o,
  );
  writeJSON(ORDERS_KEY, orders);
}

export function signOutStore() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(PRODUCTS_KEY);
  window.localStorage.removeItem(ORDERS_KEY);
  window.localStorage.removeItem(CARRIERS_KEY);
  emit();
}

export function useShippingCarriers() {
  const [carriers, setCarriers] = useState<ShippingCarrier[]>([]);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setCarriers(getShippingCarriers());
    setHydrated(true);
    const onChange = () => setCarriers(getShippingCarriers());
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  return { carriers, hydrated };
}

export function useStoreSession() {
  const [session, setSession] = useState<StoreSession | null>(null);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setSession(getStoreSession());
    setHydrated(true);
    const onChange = () => setSession(getStoreSession());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);
  return { session, hydrated };
}

export function useStoreProducts() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setProducts(getStoreProducts());
    setHydrated(true);
    const onChange = () => setProducts(getStoreProducts());
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  return { products, hydrated };
}

export function useStoreOrders() {
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setOrders(getStoreOrders());
    setHydrated(true);
    const onChange = () => setOrders(getStoreOrders());
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  return { orders, hydrated };
}
