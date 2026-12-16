export type PropertyCategoryId =
  | "agricultural"
  | "land_plot"
  | "residential"
  | "commercial"
  | "industrial"
  | "special";

export type TransactionType = "For Sale" | "For Rent" | "For Lease";

export interface Property {
  id: string;
  title: string;
  category: PropertyCategoryId;
  subcategory: string;
  transactionType: TransactionType;
  priceINR: number;
  areaValue: number;
  areaUnit: string;
  state: string;
  district: string;
  tehsil: string;
  locality: string;
  postedBy: string;
  sellerName: string;
  sellerPhone: string;
  sellerEmail?: string;
  verified: boolean;
  status: string;
  views: number;
  createdAt: string;
  lat: number;
  lng: number;
  gradient: string;
  description: string;
  images?: string[];
  specificDetails: Record<string, string>;
}

export interface BuyerRequirement {
  id: string;
  buyerName: string;
  district: string;
  tehsil: string;
  category: PropertyCategoryId;
  subcategory: string;
  transactionType: TransactionType;
  areaNeeded: string;
  budgetINR: number;
  notes: string;
  postedDate: string;
  status: string;
  pitchesCount: number;
}

export interface Enquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  buyerName: string;
  buyerPhone: string;
  sellerName: string;
  channel: string;
  commissionAgreed: boolean;
  status: string;
  date: string;
}

export interface CommissionDeal {
  id: string;
  propertyId: string;
  propertyTitle: string;
  buyerName: string;
  sellerName: string;
  dealAmountINR: number;
  commissionRate: number;
  commissionINR: number;
  agreementSigned: boolean;
  bypassProtectionActive: boolean;
  paymentStatus: string;
  date: string;
}

export interface PropertyReport {
  id: string;
  propertyId: string;
  reason: string;
  reportedBy: string;
  status: string;
}

export const LOCATION_HIERARCHY: Record<
  string,
  Record<string, { tehsils: string[]; localities: string[] }>
> = {
  Rajasthan: {
    Nagaur: {
      tehsils: [
        "Merta",
        "Makrana",
        "Didwana",
        "Nagaur",
        "Kuchaman City",
        "Degana",
        "Jayal",
        "Parbatsar",
      ],
      localities: [
        "Merta Road",
        "Ren",
        "Borawar",
        "Bassi",
        "Basni",
        "Gogelao",
        "Riyan Bari",
        "Station Road",
      ],
    },
    Jodhpur: {
      tehsils: [
        "Jodhpur",
        "Osian",
        "Bilara",
        "Phalodi",
        "Shergarh",
        "Luni",
        "Bhopalgarh",
        "Pipar City",
      ],
      localities: [
        "Sardarpura",
        "Shastri Nagar",
        "Pal Road",
        "Paota",
        "Ratanada",
        "Mandore",
        "Boranada RIICO",
        "Jhalamand",
      ],
    },
    Jaipur: {
      tehsils: [
        "Jaipur",
        "Sanganer",
        "Amer",
        "Chomu",
        "Kotputli",
        "Shahpura",
        "Bassi",
        "Phulera",
      ],
      localities: [
        "Vaishali Nagar",
        "Mansarovar",
        "Malviya Nagar",
        "Jagatpura",
        "Tonk Road",
        "Ajmer Road",
        "Sitapura RIICO",
        "C-Scheme",
      ],
    },
    Ajmer: {
      tehsils: ["Ajmer", "Kishangarh", "Beawar", "Pushkar", "Nasirabad"],
      localities: [
        "Vaishali Nagar Ajmer",
        "Madanganj",
        "Pushkar Road",
        "Makhupura RIICO",
      ],
    },
    Udaipur: {
      tehsils: ["Girwa", "Mavli", "Vallabhnagar", "Salumbar"],
      localities: ["Hiran Magri", "Fatehpura", "Sukher", "Bedla"],
    },
  },
  Gujarat: {
    Ahmedabad: {
      tehsils: ["City", "Daskroi", "Sanand", "Bavla"],
      localities: ["SG Highway", "Bopal", "Sanand GIDC", "Prahlad Nagar"],
    },
  },
};

export const PROPERTY_CATEGORIES: Record<
  PropertyCategoryId,
  {
    id: PropertyCategoryId;
    label: string;
    hindi: string;
    subcategories: string[];
    defaultUnit: string;
  }
> = {
  agricultural: {
    id: "agricultural",
    label: "Agricultural Land",
    hindi: "कृषि भूमि",
    subcategories: [
      "Irrigated Land (सिंचित भूमि)",
      "Non-Irrigated Land (असिंचित भूमि)",
      "Barren Land (बंजर भूमि)",
      "Farmhouse Land",
      "Orchard / Garden Land",
      "Dairy Farm Land",
    ],
    defaultUnit: "Bigha",
  },
  land_plot: {
    id: "land_plot",
    label: "Land & Plots",
    hindi: "जमीन और प्लॉट",
    subcategories: [
      "Residential Plot",
      "Commercial Plot",
      "Industrial Plot",
      "Corner Plot",
      "Township Plot",
      "Institutional Land",
      "Open Land",
    ],
    defaultUnit: "Gaj",
  },
  residential: {
    id: "residential",
    label: "Residential Property",
    hindi: "रहने के लिए प्रॉपर्टी",
    subcategories: [
      "Independent House",
      "Villa / Bungalow",
      "Duplex House",
      "Flat / Apartment",
      "Builder Floor",
      "Row House",
      "Kothi",
      "Old House",
    ],
    defaultUnit: "Sq.ft.",
  },
  commercial: {
    id: "commercial",
    label: "Commercial Property",
    hindi: "व्यावसायिक प्रॉपर्टी",
    subcategories: [
      "Shop",
      "Showroom",
      "Office Space",
      "Commercial Building",
      "Shopping Complex",
      "Shopping Mall",
      "Commercial Hall",
      "Business Space",
    ],
    defaultUnit: "Sq.ft.",
  },
  industrial: {
    id: "industrial",
    label: "Industrial Property",
    hindi: "औद्योगिक प्रॉपर्टी",
    subcategories: [
      "Factory",
      "Warehouse / Godown",
      "Industrial Land",
      "Industrial Shed",
      "Manufacturing Unit",
      "Workshop",
    ],
    defaultUnit: "Sq.ft.",
  },
  special: {
    id: "special",
    label: "Special Properties",
    hindi: "विशेष प्रॉपर्टी",
    subcategories: [
      "Hotel",
      "Resort",
      "Restaurant",
      "Marriage Garden",
      "Banquet Hall",
      "Hospital Building",
      "School / College Building",
      "Petrol Pump Property",
    ],
    defaultUnit: "Sq.ft.",
  },
};

export const AREA_UNITS = ["Bigha", "Acre", "Hectare", "Gaj", "Sq.ft."];

export const ADMIN_CONTACT_PHONE = "+919829000000";

export function formatINR(amount: number | string | undefined | null): string {
  if (!amount || isNaN(Number(amount))) return "₹ 0";
  const num = Number(amount);
  if (num >= 10000000) {
    return `₹ ${(num / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (num >= 100000) {
    return `₹ ${(num / 100000).toFixed(2).replace(/\.00$/, "")} Lakh`;
  }
  return `₹ ${num.toLocaleString("en-IN")}`;
}
