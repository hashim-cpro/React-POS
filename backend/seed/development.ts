import { GST_TAX_ID, PIECE_UNIT_ID, SET_UNIT_ID } from "./foundation.ts";
import { rupees, seedTable, type SeedRow } from "./rows.ts";

const brands = seedTable("brands");
const categories = seedTable("categories");
const parties = seedTable("parties");
const items = seedTable("items");
const itemCodes = seedTable("item_codes");
const itemFitments = seedTable("item_fitments");
const itemSuppliers = seedTable("item_suppliers");

const supplier = (id: string, name: string, nameUrdu: string, phone: string, city: string, termsDays: number) =>
  parties(id, { name, nameUrdu, phone, whatsapp: phone, city, isCustomer: false, isSupplier: true, termsDays });

const customer = (id: string, name: string, nameUrdu: string, phone: string, area: string, creditLimit: number) =>
  parties(id, { name, nameUrdu, phone, whatsapp: phone, area, city: "Lahore", isCustomer: true, isSupplier: false, creditLimit: rupees(creditLimit), termsDays: 30 });

interface Part {
  id: string;
  name: string;
  nameUrdu: string;
  partNumber: string;
  brandId: string;
  categoryId: string;
  unitId: string;
  salePrice: number;
  purchasePrice: number;
  oem: string;
  supplierId: string;
  fitments: { make: string; model: string; yearFrom: number; yearTo: number; engine?: string }[];
}

const PARTS: Part[] = [
  {
    id: "item-oil-filter-corolla",
    name: "Oil filter Corolla",
    nameUrdu: "آئل فلٹر کرولا",
    partNumber: "OF-1012",
    brandId: "brand-toyota-genuine",
    categoryId: "category-filters",
    unitId: PIECE_UNIT_ID,
    salePrice: 1250,
    purchasePrice: 950,
    oem: "90915-YZZE1",
    supplierId: "party-supplier-al-madina",
    fitments: [
      { make: "Toyota", model: "Corolla", yearFrom: 2014, yearTo: 2024, engine: "1.8L 2ZR" },
      { make: "Toyota", model: "Yaris", yearFrom: 2020, yearTo: 2024 },
    ],
  },
  {
    id: "item-brake-pads-city",
    name: "Front brake pads City",
    nameUrdu: "اگلے بریک پیڈ سٹی",
    partNumber: "BP-2240",
    brandId: "brand-honda-genuine",
    categoryId: "category-brakes",
    unitId: SET_UNIT_ID,
    salePrice: 6800,
    purchasePrice: 5400,
    oem: "45022-T9A-T00",
    supplierId: "party-supplier-chaudhry",
    fitments: [{ make: "Honda", model: "City", yearFrom: 2009, yearTo: 2021 }],
  },
  {
    id: "item-spark-plug-mehran",
    name: "Spark plug Mehran",
    nameUrdu: "سپارک پلگ مہران",
    partNumber: "SP-0811",
    brandId: "brand-ngk",
    categoryId: "category-ignition",
    unitId: PIECE_UNIT_ID,
    salePrice: 450,
    purchasePrice: 320,
    oem: "BPR6ES",
    supplierId: "party-supplier-al-madina",
    fitments: [
      { make: "Suzuki", model: "Mehran", yearFrom: 1989, yearTo: 2019, engine: "800cc F8B" },
      { make: "Suzuki", model: "Alto", yearFrom: 2000, yearTo: 2012 },
    ],
  },
  {
    id: "item-engine-oil-4l",
    name: "Engine oil 10W-40 4L",
    nameUrdu: "انجن آئل 4 لیٹر",
    partNumber: "EO-1040-4",
    brandId: "brand-shell",
    categoryId: "category-lubricants",
    unitId: PIECE_UNIT_ID,
    salePrice: 7200,
    purchasePrice: 6300,
    oem: "550046358",
    supplierId: "party-supplier-chaudhry",
    fitments: [],
  },
];

const BRANDS: [string, string][] = [
  ["brand-toyota-genuine", "Toyota Genuine"],
  ["brand-honda-genuine", "Honda Genuine"],
  ["brand-ngk", "NGK"],
  ["brand-shell", "Shell"],
];

const CATEGORIES: [string, string, string][] = [
  ["category-filters", "Filters", "فلٹر"],
  ["category-brakes", "Brakes", "بریک"],
  ["category-ignition", "Ignition", "اگنیشن"],
  ["category-lubricants", "Lubricants", "لبریکنٹس"],
];

const partRows = (part: Part): SeedRow[] => [
  items(part.id, {
    name: part.name,
    nameUrdu: part.nameUrdu,
    partNumber: part.partNumber,
    brandId: part.brandId,
    categoryId: part.categoryId,
    baseUnitId: part.unitId,
    salePrice: rupees(part.salePrice),
    purchasePrice: rupees(part.purchasePrice),
    taxRateId: GST_TAX_ID,
    shelf: "A-1",
  }),
  itemCodes(`${part.id}-oem`, { itemId: part.id, code: part.oem, kind: "oem" }),
  itemSuppliers(`${part.id}-supplier`, { itemId: part.id, partyId: part.supplierId, supplierCode: part.partNumber, preferred: true }),
  ...part.fitments.map((fitment, position) =>
    itemFitments(`${part.id}-fit-${position + 1}`, {
      itemId: part.id,
      make: fitment.make,
      model: fitment.model,
      yearFrom: fitment.yearFrom,
      yearTo: fitment.yearTo,
      engine: fitment.engine ?? null,
    }),
  ),
];

export const developmentRows = (): SeedRow[] => [
  ...BRANDS.map(([id, name]) => brands(id, { name })),
  ...CATEGORIES.map(([id, name, nameUrdu]) => categories(id, { name, nameUrdu })),
  supplier("party-supplier-al-madina", "Al-Madina Auto Traders", "المدینہ آٹو ٹریڈرز", "+92 300 4123456", "Lahore", 180),
  supplier("party-supplier-chaudhry", "Chaudhry Parts House", "چوہدری پارٹس ہاؤس", "+92 321 7654321", "Gujranwala", 90),
  customer("party-customer-imran", "Imran Butt Motors", "عمران بٹ موٹرز", "+92 333 1112233", "Shadman", 150000),
  customer("party-customer-bilal", "Bilal Ahmed", "بلال احمد", "+92 345 9988776", "Gulberg", 25000),
  customer("party-customer-ayesha", "Ayesha Siddiqui", "عائشہ صدیقی", "+92 301 5566778", "Model Town", 0),
  ...PARTS.flatMap(partRows),
];
