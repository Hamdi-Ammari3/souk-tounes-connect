import catMode from "@/assets/cat-mode.jpg";
import catBeaute from "@/assets/cat-beaute.jpg";
import catBijoux from "@/assets/cat-bijoux.jpg";
import catPhones from "@/assets/cat-phones.jpg";
import catElectronique from "@/assets/cat-electronique.jpg";
import catGaming from "@/assets/cat-gaming.jpg";
import catMaison from "@/assets/cat-maison.jpg";
import catBebe from "@/assets/cat-bebe.jpg";
import catSport from "@/assets/cat-sport.jpg";
import catAuto from "@/assets/cat-auto.jpg";
import catLivres from "@/assets/cat-livres.jpg";
import catAnimaux from "@/assets/cat-animaux.jpg";

export type Category = {
  slug: string;
  name: string;
  title: string;
  cta: string;
  image: string;
  tagline: string;
};

export const categories: Category[] = [
  { slug: "mode", name: "Mode", title: "Craquez pour les tendances mode de la saison", cta: "Découvrir la Mode", image: catMode, tagline: "Les dernières tendances mode pour homme, femme et enfant." },
  { slug: "beaute", name: "Beauté & Bien-être", title: "Prenez soin de vous avec nos indispensables beauté", cta: "Voir la Beauté", image: catBeaute, tagline: "Cosmétiques, parfums et soins pour rayonner au quotidien." },
  { slug: "bijoux-montres", name: "Bijoux & Montres", title: "Des pièces qui font toute la différence", cta: "Explorer Bijoux & Montres", image: catBijoux, tagline: "Bijoux tendance et montres de caractère." },
  { slug: "telephones", name: "Téléphones & Accessoires", title: "Les smartphones et accessoires les plus recherchés", cta: "Voir les Téléphones", image: catPhones, tagline: "Smartphones, coques, chargeurs et accessoires." },
  { slug: "electronique", name: "Électronique", title: "La tech au meilleur prix, livrée en Tunisie", cta: "Explorer l'Électronique", image: catElectronique, tagline: "Ordinateurs, TV, audio et objets connectés." },
  { slug: "gaming", name: "Jeux & Gaming", title: "Tout pour les gamers, du casual au hardcore", cta: "Découvrir le Gaming", image: catGaming, tagline: "Consoles, jeux et accessoires gaming." },
  { slug: "maison-cuisine", name: "Maison & Cuisine", title: "Aménagez la maison de vos rêves", cta: "Voir Maison & Cuisine", image: catMaison, tagline: "Décoration, meubles et ustensiles de cuisine." },
  { slug: "bebe-enfants", name: "Bébé & Enfants", title: "Les essentiels pour vos petits bouts", cta: "Voir Bébé & Enfants", image: catBebe, tagline: "Puériculture, jouets et vêtements enfants." },
  { slug: "sport-fitness", name: "Sport & Fitness", title: "Passez au niveau supérieur, où que vous soyez", cta: "Découvrir Sport & Fitness", image: catSport, tagline: "Équipements sportifs et matériel de fitness." },
  { slug: "automobile", name: "Automobile", title: "Accessoires et entretien pour votre voiture", cta: "Explorer l'Automobile", image: catAuto, tagline: "Pièces, accessoires et entretien auto." },
  { slug: "livres-papeterie", name: "Livres & Papeterie", title: "L'indispensable pour la rentrée et vos lectures", cta: "Voir Livres & Papeterie", image: catLivres, tagline: "Livres, fournitures scolaires et papeterie." },
  { slug: "animalerie", name: "Animalerie", title: "Chouchoutez vos compagnons à quatre pattes", cta: "Découvrir l'Animalerie", image: catAnimaux, tagline: "Alimentation, jouets et accessoires pour animaux." },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

// Sample product names per category
const productNames: Record<string, string[]> = {
  mode: ["Veste en jean unisexe", "Robe d'été fleurie", "Sneakers blanches classiques", "T-shirt coton bio", "Sac à main en cuir", "Jean slim taille haute", "Chemise en lin homme", "Blouse élégante femme", "Ceinture en cuir véritable", "Blazer coupe droite", "Short en denim", "Pull en maille douce"],
  beaute: ["Sérum vitamine C 30ml", "Crème hydratante visage", "Palette maquillage 24 couleurs", "Parfum floral 100ml", "Masque cheveux nourrissant", "Rouge à lèvres mat", "Huile d'argan pure", "Brosse à cheveux ionique", "Kit manucure 12 pièces", "Gel douche naturel", "Fond de teint longue tenue", "Mascara volume XXL"],
  "bijoux-montres": ["Montre automatique acier", "Bracelet en argent 925", "Collier chaîne dorée", "Bagues empilables set de 3", "Boucles d'oreilles perles", "Montre connectée sport", "Pendentif cœur or rose", "Bracelet cuir tressé", "Chevalière homme", "Chaîne cheville argent", "Broche vintage", "Montre chronographe"],
  telephones: ["Coque silicone iPhone 15", "Chargeur rapide USB-C 65W", "Écouteurs sans fil Bluetooth", "Support voiture magnétique", "Batterie externe 20000mAh", "Verre trempé anti-choc", "Câble tressé USB-C 2m", "Perche à selfie trépied", "Écouteurs filaires HD", "Coque antichoc Samsung", "Anneau support téléphone", "Adaptateur secteur mural"],
  electronique: ["Écouteurs bluetooth ANC", "Enceinte portable étanche", "Ordinateur portable 15\"", "TV LED 43\" 4K", "Souris sans fil ergonomique", "Clavier mécanique RGB", "Casque audio Hi-Fi", "Webcam Full HD 1080p", "Disque SSD 1To", "Barre de son 2.1", "Tablette Android 10\"", "Projecteur mini portable"],
  gaming: ["Manette sans fil PS5", "Casque gaming RGB 7.1", "Clavier mécanique gamer", "Souris gaming 16000 DPI", "Chaise gaming ergonomique", "Tapis de souris XXL RGB", "Console portable rétro", "Volant + pédales PC", "Micro streaming USB", "Support casque LED", "Carte mémoire Switch 128Go", "Lunettes anti-lumière bleue"],
  "maison-cuisine": ["Set casseroles inox 5 pièces", "Machine à café expresso", "Aspirateur robot connecté", "Blender puissance 1500W", "Draps coton 2 personnes", "Lampe LED design salon", "Friteuse sans huile 5L", "Bouilloire électrique 1.7L", "Set couteaux céramique", "Tapis salon shaggy 160x230", "Rideaux occultants x2", "Micro-ondes 25L numérique"],
  "bebe-enfants": ["Poussette compacte 3 roues", "Biberon anti-colique 240ml", "Tapis d'éveil musical", "Chauffe-biberon rapide", "Body coton bio pack de 5", "Puzzle en bois éducatif", "Barrière sécurité escalier", "Chaise haute évolutive", "Doudou peluche lapin", "Veilleuse projecteur étoiles", "Sac à langer multifonction", "Vélo enfant 12 pouces"],
  "sport-fitness": ["Tapis de yoga antidérapant", "Haltères ajustables 20kg", "Corde à sauter pro", "Bande de résistance x5", "Vélo d'appartement pliable", "Gourde inox 750ml", "Ballon fitness 65cm", "Chaussures running homme", "Legging sport femme", "Sac de sport 40L", "Élastiques musculation set", "Montre GPS sport"],
  automobile: ["Aspirateur voiture 12V", "Housses siège universelles", "GPS auto écran 7\"", "Chargeur allume-cigare double USB", "Kit outils voiture 40 pièces", "Caméra de recul HD", "Support téléphone voiture", "Cire polish carrosserie", "Pack ampoules LED H7", "Compresseur air portable", "Câbles de démarrage 400A", "Tapis de sol universels"],
  "livres-papeterie": ["Roman best-seller 2026", "Cahier A4 spiralé x5", "Stylos gel colorés set 24", "Agenda 2026 semainier", "Trousse scolaire garnie", "Manuel scolaire 6ème", "Livre de développement personnel", "Calculatrice scientifique", "Classeur A4 4 anneaux", "Feutres coloriage 36", "Post-it multicolores pack", "Ruban adhésif décoratif"],
  animalerie: ["Croquettes chien 15kg premium", "Litière chat agglomérante 10L", "Arbre à chat 120cm", "Laisse rétractable 5m", "Jouet interactif chat", "Panier chien confort L", "Collier anti-puces", "Aquarium 60L équipé", "Gamelle inox double", "Cage transport chat", "Brosse démêlante chien", "Griffoir sisal design"],
};

const sellers = ["ElectroPro", "TunisMode", "MaisonPlus", "StoreTN", "MarketPro", "BestDeal TN", "TopVendeur", "PremiumStore"];

export type Product = {
  id: string;
  name: string;
  image: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  bought: number;
  seller: string;
  badge?: string;
};

// Deterministic PRNG so SSR/CSR match
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getProducts(slug: string): Product[] {
  const cat = getCategory(slug);
  if (!cat) return [];
  const names = productNames[slug] ?? [];
  const rand = mulberry32(hashSeed(slug));
  const tiles = ["0% 0%", "100% 0%", "0% 100%", "100% 100%"];
  return names.map((name, i) => {
    const price = Math.round((20 + rand() * 980) * 10) / 10;
    const hasDiscount = rand() > 0.55;
    const oldPrice = hasDiscount ? Math.round(price * (1.15 + rand() * 0.4) * 10) / 10 : undefined;
    const rating = Math.round((3.6 + rand() * 1.4) * 10) / 10;
    const reviews = Math.floor(20 + rand() * 4800);
    const bought = Math.floor(50 + rand() * 12000);
    return {
      id: `${slug}-${i}`,
      name,
      image: cat.image,
      price,
      oldPrice,
      rating,
      reviews,
      bought,
      seller: sellers[Math.floor(rand() * sellers.length)],
      badge: i === 0 ? "Meilleure vente" : rand() > 0.75 ? "Nouveau" : undefined,
      // tile position hint stored via id order (used by ProductCard)
      _tile: tiles[i % 4],
    } as Product & { _tile: string };
  });
}

export function getProduct(slug: string, id: string): { product: Product; category: Category } | undefined {
  const cat = getCategory(slug);
  if (!cat) return undefined;
  const products = getProducts(slug);
  const product = products.find((p) => p.id === id);
  if (!product) return undefined;
  return { product, category: cat };
}

export function getSimilarProducts(slug: string, excludeId: string, limit = 6): Product[] {
  return getProducts(slug).filter((p) => p.id !== excludeId).slice(0, limit);
}

// ============= Store helpers =============
export type Store = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  city: string;
  founded: number;
  rating: number;
  reviews: number;
  followers: number;
  responseRate: number;
  phone: string;
  whatsapp: string;
  productCount: number;
  products: Product[];
  categories: { slug: string; name: string; count: number }[];
};

export function sellerSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const sellerTaglines: Record<string, string> = {
  ElectroPro: "Spécialiste high-tech & électronique",
  TunisMode: "Boutique mode tendance en Tunisie",
  MaisonPlus: "Tout pour la maison et la cuisine",
  StoreTN: "Vendeur multi-catégories de confiance",
  MarketPro: "Sélection premium au meilleur prix",
  "BestDeal TN": "Les meilleures offres, chaque jour",
  TopVendeur: "Vendeur top classé T-Shop",
  PremiumStore: "Produits premium et service haut de gamme",
};

const cities = ["Tunis", "Sfax", "Sousse", "Ariana", "Nabeul", "Bizerte", "Monastir", "Gabès"];

export function getStore(slug: string): Store | undefined {
  const sellerName = sellers.find((s) => sellerSlug(s) === slug);
  if (!sellerName) return undefined;

  // Aggregate all products by this seller across categories
  const all: Product[] = [];
  const catCounts = new Map<string, { name: string; count: number }>();
  for (const cat of categories) {
    const prods = getProducts(cat.slug);
    for (const p of prods) {
      if (p.seller === sellerName) {
        all.push(p);
        const cur = catCounts.get(cat.slug);
        if (cur) cur.count += 1;
        else catCounts.set(cat.slug, { name: cat.name, count: 1 });
      }
    }
  }

  const rand = mulberry32(hashSeed(sellerName));
  const rating = Math.round((4.3 + rand() * 0.6) * 10) / 10;
  const reviews = Math.floor(500 + rand() * 8500);
  const followers = Math.floor(300 + rand() * 15000);
  const responseRate = Math.floor(88 + rand() * 12);
  const founded = 2015 + Math.floor(rand() * 9);
  const city = cities[Math.floor(rand() * cities.length)];
  const phoneNum = `${20 + Math.floor(rand() * 80)} ${100 + Math.floor(rand() * 900)} ${100 + Math.floor(rand() * 900)}`;
  const phone = `+216 ${phoneNum}`;
  const whatsapp = `216${phoneNum.replace(/\s/g, "")}`;

  return {
    slug,
    name: sellerName,
    tagline: sellerTaglines[sellerName] ?? "Vendeur T-Shop",
    description: `${sellerName} est un vendeur de confiance sur T-Shop, basé à ${city}. Depuis ${founded}, nous proposons une large sélection de produits soigneusement choisis, avec un service client réactif et une livraison rapide dans toute la Tunisie. Nous privilégions la qualité, le juste prix et la satisfaction de nos clients.`,
    city,
    founded,
    rating,
    reviews,
    followers,
    responseRate,
    phone,
    whatsapp,
    productCount: all.length,
    products: all,
    categories: Array.from(catCounts.entries()).map(([slug, v]) => ({ slug, name: v.name, count: v.count })),
  };
}


