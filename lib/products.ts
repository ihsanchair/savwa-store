export type Category =
  | "reguler"
  | "mini"
  | "pouch"
  | "hampers"
  | "lainnya";

export type Product = {
  id: string;
  name: string;
  category: Category;
  price: number; // harga jual ke customer (Rp)
  size: string;
  color: string; // warna aksen kartu
  note?: string;
  soldOut?: boolean;
  bestSeller?: boolean;
};

export const CATEGORIES: { key: Category | "semua"; label: string }[] = [
  { key: "semua", label: "Semua" },
  { key: "reguler", label: "Toples Reguler" },
  { key: "mini", label: "Toples Mini" },
  { key: "pouch", label: "Pouch" },
  { key: "hampers", label: "Hampers" },
  { key: "lainnya", label: "Camilan Lain" },
];

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const make = (
  category: Category,
  size: string,
  items: [name: string, price: number, color: string, extra?: Partial<Product>][],
): Product[] =>
  items.map(([name, price, color, extra]) => ({
    id: `${category}-${slug(name)}`,
    name,
    category,
    price,
    size,
    color,
    ...extra,
  }));

const reguler = make("reguler", "Toples Reguler", [
  ["Original", 36000, "#E9B96E", { bestSeller: true }],
  ["Wijen", 41000, "#D9C4A3", { bestSeller: true }],
  ["Durian", 44000, "#E5C21B"],
  ["Cokelat", 44000, "#7A3B2E", { bestSeller: true }],
  ["Cokelat Kacang", 44000, "#C9772B"],
  ["Dark Chocolate", 44000, "#6B4A36", { bestSeller: true }],
  ["Cokelat Keju", 52000, "#9C2B20", { bestSeller: true }],
  ["Keju", 52000, "#E89B1E"],
  ["Kacang", 52000, "#2B8CC4"],
  ["Teh Hijau", 52000, "#8DB03F"],
  ["Cokelat Hazelnut", 52000, "#A0502B", { bestSeller: true }],
  ["Signature Coffee", 59000, "#4A2A22"],
  ["Gluten Free", 60000, "#C9302C", { note: "Bebas gluten" }],
  ["Gluten Free Dark Chocolate", 66000, "#5C3A30", { note: "Bebas gluten" }],
  ["Cokelat Renyah", 66000, "#D9602B"],
]);

const mini = make("mini", "Toples Mini", [
  ["Wijen", 28000, "#D9C4A3", { bestSeller: true }],
  ["Cokelat", 30000, "#7A3B2E", { bestSeller: true }],
  ["Cokelat Keju", 34000, "#9C2B20", { bestSeller: true }],
  ["Keju", 34000, "#E89B1E", { bestSeller: true }],
  ["Cokelat Hazelnut", 34000, "#A0502B", { bestSeller: true }],
  ["Gluten Free", 39000, "#C9302C", { note: "Bebas gluten" }],
  ["Gluten Free Dark Chocolate", 42000, "#5C3A30", { note: "Bebas gluten" }],
]);

const pouch = make("pouch", "Pouch", [
  ["Cokelat", 18000, "#7A3B2E"],
  ["Wijen", 18000, "#D9C4A3"],
  ["Keju", 21000, "#E89B1E"],
  ["Cokelat Hazelnut", 21000, "#A0502B"],
  ["Cokelat Keju", 21000, "#9C2B20"],
  ["Gluten Free", 23000, "#C9302C", { note: "Bebas gluten" }],
  ["Gluten Free Dark Chocolate", 25000, "#5C3A30", { note: "Bebas gluten" }],
]);

const hampers = make("hampers", "Hampers", [
  [
    "Daily Hampers: Cokelat Hazelnut + Wijen",
    108000,
    "#8A5A3C",
    { note: "2 toples reguler" },
  ],
  // Hampers Natal 2026
  [
    "The Jingle Hampers A: Cokelat Hazelnut",
    69000,
    "#C0392B",
    { note: "Natal 2026" },
  ],
  [
    "The Jingle Hampers B: Dark Chocolate",
    63000,
    "#C0392B",
    { note: "Natal 2026" },
  ],
  [
    "Mini Jingle Hampers 2 A: Mini Wijen + Mini Cokelat Hazelnut",
    78000,
    "#C0392B",
    { note: "Natal 2026" },
  ],
  [
    "Mini Jingle Hampers 2 B: Mini Wijen + Mini Cokelat",
    72000,
    "#C0392B",
    { note: "Natal 2026", soldOut: true },
  ],
  [
    "Mini Jingle Hampers 3 A: Mini Wijen, Mini Cokelat Hazelnut, Mini Cokelat Keju",
    115000,
    "#1E7B4F",
    { note: "Natal 2026" },
  ],
  [
    "Mini Jingle Hampers 3 B: Mini Wijen, Mini Cokelat, Mini Keju",
    108000,
    "#1E7B4F",
    { note: "Natal 2026", soldOut: true },
  ],
  [
    "The Merry Hampers A: Original + Cokelat Hazelnut",
    117000,
    "#1E7B4F",
    { note: "Natal 2026" },
  ],
  [
    "The Merry Hampers B: Original + Dark Chocolate",
    109000,
    "#1E7B4F",
    { note: "Natal 2026" },
  ],
  [
    "Jingle Hampers 2 A: Original + Cokelat Keju",
    106000,
    "#C0392B",
    { note: "Natal 2026" },
  ],
  [
    "Jingle Hampers 2 B: Original + Cokelat",
    99000,
    "#C0392B",
    { note: "Natal 2026", soldOut: true },
  ],
  [
    "Jingle Parcel: Original, Cokelat Keju, Dark Chocolate",
    143000,
    "#B8312F",
    { note: "Natal 2026" },
  ],
  [
    "Jingle Hampers 3 A: Original, Cokelat Hazelnut, Cokelat Keju",
    168000,
    "#1E7B4F",
    { note: "Natal 2026" },
  ],
  [
    "Jingle Hampers 3 B: Original, Keju, Dark Chocolate",
    161000,
    "#1E7B4F",
    { note: "Natal 2026" },
  ],
  [
    "Jingle Hampers 4 A: Original, Cokelat Hazelnut, Mini Cokelat Keju, Mini Keju",
    179000,
    "#B8312F",
    { note: "Natal 2026" },
  ],
  [
    "Jingle Hampers 4 B: Original, Dark Chocolate, Mini Wijen, Mini Cokelat Hazelnut",
    165000,
    "#B8312F",
    { note: "Natal 2026" },
  ],
  [
    "Jingle Santa Hampers: Original, Cokelat Hazelnut, Cokelat Keju, Keju",
    375000,
    "#B8312F",
    { note: "Natal 2026", soldOut: true },
  ],
]);

const lainnya = make("lainnya", "Camilan", [
  [
    "Kassaba Chib Keripik Singkong Pedas Manis",
    23000,
    "#C0392B",
    { note: "Pouch" },
  ],
  [
    "Semprong Abon Sapi",
    52000,
    "#C98A4B",
    { note: "Periode 25 Nov 2026 - 31 Mar 2027" },
  ],
  [
    "Lidah Kucing Classic Butter",
    87000,
    "#E0A93A",
    { note: "200 g · PO 2-3 hari" },
  ],
  [
    "Lidah Kucing Hazel Cacao",
    102000,
    "#8A5A3C",
    { note: "250 g · PO 2-3 hari" },
  ],
  [
    "Lidah Kucing Edam Noir",
    110000,
    "#5C3A30",
    { note: "250 g · PO 2-3 hari" },
  ],
]);

export const PRODUCTS: Product[] = [
  ...reguler,
  ...mini,
  ...pouch,
  ...hampers,
  ...lainnya,
];

export const rupiah = (n: number) =>
  "Rp" + n.toLocaleString("id-ID", { maximumFractionDigits: 0 });
