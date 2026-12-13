import type { Brand, Category, Product } from "@/types";

const BASE_CATEGORIES: Omit<Category, "_count">[] = [
  {
    id: "cat-fashion",
    name: "Fashion & Clothing",
    slug: "fashion-clothing",
    description: "Apparel, denim, sneakers, and streetwear from global & Indian labels.",
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    isActive: true,
  },
  {
    id: "cat-electronics",
    name: "Electronics",
    slug: "electronics",
    description: "Smartphones, laptops, ANC headphones, and portable audio.",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    isActive: true,
  },
  {
    id: "cat-watches",
    name: "Watches & Accessories",
    slug: "watches-accessories",
    description: "Analog chronographs, smartwatches, and polarized eyewear.",
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    isActive: true,
  },
  {
    id: "cat-beauty",
    name: "Beauty & Personal Care",
    slug: "beauty-personal-care",
    description: "Dermatologist-backed serums, cosmetics, and daily skincare.",
    imageUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80",
    isActive: true,
  },
  {
    id: "cat-home",
    name: "Home & Lifestyle",
    slug: "home-lifestyle",
    description: "Furniture, kitchen appliances, insulated flasks, and home essentials.",
    imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    isActive: true,
  },
];

const IMG = {
  sneakers: [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=900&q=80",
  ],
  apparel: [
    "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=80",
  ],
  bags: [
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
  ],
  electronics: [
    "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
  ],
  audio: [
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1545127398-14699f92334b?auto=format&fit=crop&w=900&q=80",
  ],
  watches: [
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80",
  ],
  eyewear: [
    "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80",
  ],
  beauty: [
    "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80",
  ],
  home: [
    "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80",
  ],
};

interface BrandSpec {
  id: string;
  name: string;
  slug: string;
  categoryGroup: string;
  categorySlug: string;
  description: string;
  subcategories: string[];
  models: string[];
  series: string[];
  editions: string[];
  basePrice: number;
  priceStep: number;
  variantKind: string;
  variantOptions: string[][];
  colorSets: string[][];
  images: string[];
}

const BRAND_SPECS: BrandSpec[] = [
  { id: "br-nike", name: "Nike", slug: "nike", categoryGroup: "Fashion & Clothing", categorySlug: "fashion-clothing", description: "Performance footwear, Air sneakers, Dri-FIT sportswear, and training bags.", subcategories: ["Running Shoes", "Lifestyle Sneakers", "Training Apparel", "Gym Bags", "Sport Caps"], models: ["Air Zoom Pegasus", "Air Max Pulse", "Vomero", "Metcon", "Invincible Run", "Dunk Low", "Tech Fleece Hoodie", "Dri-FIT Tee", "Brasilia Duffel", "Club Cap"], series: ["41", "SE", "Pro", "Flyknit", "ReactX", "Next%", "Essential", "Heritage", "Utility", "Apex"], editions: ["Road", "Trail", "Studio", "All-Weather", "Lightweight", "V2", "Aero", "Flex", "Core", "Elite"], basePrice: 2495, priceStep: 195, variantKind: "UK Size", variantOptions: [["UK 7", "UK 8", "UK 9", "UK 10"], ["S", "M", "L", "XL"]], colorSets: [["Black", "White", "Blue"], ["Red", "Black", "Grey"], ["Green", "Beige", "White"]], images: [...IMG.sneakers, ...IMG.apparel.slice(0, 2), ...IMG.bags.slice(0, 2)] },
  { id: "br-adidas", name: "Adidas", slug: "adidas", categoryGroup: "Fashion & Clothing", categorySlug: "fashion-clothing", description: "Originals streetwear, Ultraboost runners, 3-Stripes tracksuits, and athletic accessories.", subcategories: ["Running Shoes", "Originals Sneakers", "Tracksuits", "Training Shorts", "Backpacks"], models: ["Ultraboost Light", "Samba OG", "Gazelle", "Superstar", "Adizero Boston", "NMD R1", "3-Stripes Track Jacket", "Tiro Track Pant", "Aeroready Tee", "Classic Backpack"], series: ["OG", "1.0", "GTX", "Primeknit", "Climacool", "Originals", "Adicolor", "Pro", "Studio", "Core"], editions: ["Street", "Marathon", "Indoor", "All-Day", "Recycled", "V3", "Light", "Flex", "Urban", "Prime"], basePrice: 2299, priceStep: 180, variantKind: "UK Size", variantOptions: [["UK 7", "UK 8", "UK 9", "UK 10"], ["S", "M", "L", "XL"]], colorSets: [["White", "Black", "Blue"], ["Green", "White", "Beige"], ["Grey", "Black", "Red"]], images: [...IMG.sneakers, ...IMG.apparel.slice(1, 3), ...IMG.bags.slice(0, 2)] },
  { id: "br-puma", name: "Puma", slug: "puma", categoryGroup: "Fashion & Clothing", categorySlug: "fashion-clothing", description: "NITRO running footwear, motorsport sneakers, terrace classics, and training gear.", subcategories: ["Terrace Sneakers", "Running Shoes", "Motorsport Gear", "Hoodies", "Caps & Bags"], models: ["Palermo Suede", "Velocity NITRO", "RS-X", "Suede Classic", "Deviate NITRO", "Cali Dream", "BMW Motorsport Jacket", "Evostripe Hoodie", "DryCell Polo", "Phase Backpack"], series: ["3", "OG", "XL", "NITRO", "SoftFoam+", "Terrace", "RS", "Track", "Pro", "Core"], editions: ["Suede", "Mesh", "PUMAGRIP", "Street", "Pace", "V2", "Retro", "Active", "Lite", "Edition"], basePrice: 1999, priceStep: 165, variantKind: "UK Size", variantOptions: [["UK 7", "UK 8", "UK 9", "UK 10"], ["S", "M", "L", "XL"]], colorSets: [["Black", "White", "Red"], ["Blue", "Grey", "White"], ["Green", "Beige", "Brown"]], images: [...IMG.sneakers, ...IMG.apparel.slice(0, 3)] },
  { id: "br-levis", name: "Levi's", slug: "levis", categoryGroup: "Fashion & Clothing", categorySlug: "fashion-clothing", description: "Iconic 501 selvedge denim, 511 slim jeans, Trucker jackets, and Oxford shirts.", subcategories: ["Men's Jeans", "Women's Jeans", "Denim Jackets", "Casual Shirts", "Chinos"], models: ["501 Original Jeans", "511 Slim Fit Jeans", "512 Tapered Jeans", "505 Regular Jeans", "721 High Rise Skinny", "Iconic Trucker Jacket", "Sherpa Trucker", "Western Denim Shirt", "Classic Chino", "Graphic Crew Tee"], series: ["Selvedge", "Stretch", "Vintage", "WaterLess", "Flex", "Raw", "Stonewash", "Indigo", "Heritage", "Core"], editions: ["Straight", "Tapered", "Relaxed", "Slim", "Cropped", "Rinse", "Aged", "Clean", "Tailored", "Classic"], basePrice: 1899, priceStep: 120, variantKind: "Size", variantOptions: [["30", "32", "34", "36"], ["S", "M", "L", "XL"]], colorSets: [["Blue", "Black", "Grey"], ["Beige", "Brown", "Black"]], images: IMG.apparel },
  { id: "br-hm", name: "H&M", slug: "hm", categoryGroup: "Fashion & Clothing", categorySlug: "fashion-clothing", description: "Contemporary wardrobe staples, linen shirts, heavyweight tees, and merino knitwear.", subcategories: ["Men's Shirts", "Women's Tops", "Knitwear", "Oversized Tees", "Trousers"], models: ["Relaxed Linen Shirt", "Heavyweight Cotton Tee", "Merino Knit Cardigan", "Pleated Wide Trousers", "Poplin Resort Shirt", "Ribbed Tank Top", "Twill Overshirt", "Cotton Chino", "Cable Knit Sweater", "Modal Lounge Set"], series: ["Studio", "Relaxed", "Slim", "Premium", "Organic", "Essentials", "Modern", "Soft", "Clean", "Rib"], editions: ["Summer", "Everyday", "Tailored", "Boxy", "Draped", "Minimal", "Light", "Textured", "Classic", "Luxe"], basePrice: 999, priceStep: 95, variantKind: "Size", variantOptions: [["XS", "S", "M", "L", "XL"]], colorSets: [["White", "Black", "Beige"], ["Blue", "Green", "Grey"], ["Brown", "Purple", "White"]], images: IMG.apparel },
  { id: "br-zara", name: "Zara", slug: "zara", categoryGroup: "Fashion & Clothing", categorySlug: "fashion-clothing", description: "Tailored double-breasted blazers, wool overcoats, leather boots, and urban silhouettes.", subcategories: ["Blazers & Coats", "Tailored Trousers", "Dresses & Shirts", "Leather Footwear", "Knitwear"], models: ["Double-Breasted Blazer", "Wool-Blend Overcoat", "Leather Chelsea Boot", "Satin Midi Dress", "Structured Trench Coat", "Pleated Wool Pant", "Textured Boucle Jacket", "Poplin Asymmetric Shirt", "Suede Loafer", "Cashmere Blend Knit"], series: ["Atelier", "Studio", "Sartorial", "Origins", "Minimal", "Structured", "Fluid", "Noir", "Urban", "Reserve"], editions: ["Tailored", "Longline", "Cropped", "Relaxed", "Architectural", "Evening", "Crisp", "Matte", "Slim", "Edition"], basePrice: 2990, priceStep: 210, variantKind: "Size", variantOptions: [["S", "M", "L", "XL"], ["UK 7", "UK 8", "UK 9"]], colorSets: [["Black", "Beige", "Brown"], ["Grey", "White", "Blue"], ["Green", "Purple", "Black"]], images: [...IMG.apparel.slice(3), ...IMG.sneakers.slice(4)] },
  { id: "br-uspolo", name: "U.S. Polo Assn.", slug: "us-polo-assn", categoryGroup: "Fashion & Clothing", categorySlug: "fashion-clothing", description: "Classic honeycomb pique polos, Oxford button-downs, chinos, and deck sneakers.", subcategories: ["Polo Shirts", "Oxford Shirts", "Chinos", "Sweaters", "Casual Sneakers"], models: ["Classic Pique Polo", "Tailored Oxford Shirt", "Heritage Chino", "Canvas Deck Sneaker", "Tipped Collar Polo", "Linen Mandarin Shirt", "V-Neck Cotton Pullover", "Quilted Gilet", "Striped Rugby Tee", "Leather Belt Set"], series: ["Heritage", "1890", "Club", "Varsity", "Classic", "Tailored", "Polo", "Signature", "Sport", "Premier"], editions: ["Slim", "Regular", "Washed", "Mercerized", "Pique", "Twill", "Stretch", "Tipped", "Solid", "Crest"], basePrice: 1699, priceStep: 110, variantKind: "Size", variantOptions: [["S", "M", "L", "XL"], ["30", "32", "34"]], colorSets: [["Blue", "White", "Red"], ["Green", "Beige", "Black"], ["Grey", "Brown", "White"]], images: [...IMG.apparel.slice(2), ...IMG.sneakers.slice(3, 5)] },
  { id: "br-bewakoof", name: "Bewakoof", slug: "bewakoof", categoryGroup: "Fashion & Clothing", categorySlug: "fashion-clothing", description: "Youth-culture oversized graphic tees, heavy fleece hoodies, and cargo joggers.", subcategories: ["Oversized Tees", "Graphic Hoodies", "Cargo Joggers", "Co-ord Sets", "Backpacks"], models: ["Oversized Graphic Tee", "Heavy Fleece Hoodie", "Cargo Utility Jogger", "Airy Terry Shorts", "Boxy Varsity Jacket", "Tie-Dye Street Tee", "Boyfriend Fit Shirt", "Sweatshirt Pullover", "Parachute Track Pant", "Canvas Tote"], series: ["HeavyDuty", "Air", "Street", "Drop", "Campus", "Vibe", "Core", "Urban", "Flex", "Indie"], editions: ["Oversized", "Relaxed", "Boyfriend", "Acid-Wash", "Puff-Print", "Fleece", "Jersey", "Cargo", "Loose", "Plus"], basePrice: 699, priceStep: 75, variantKind: "Size", variantOptions: [["S", "M", "L", "XL", "XXL"]], colorSets: [["Black", "White", "Purple"], ["Blue", "Green", "Red"], ["Beige", "Grey", "Black"]], images: [...IMG.apparel.slice(0, 5), ...IMG.bags.slice(0, 2)] },

  { id: "br-apple", name: "Apple", slug: "apple", categoryGroup: "Electronics", categorySlug: "electronics", description: "MacBook laptops, iPhone, iPad tablets, AirPods, Apple Watch, and MagSafe accessories.", subcategories: ["Laptops", "Smartphones", "Tablets", "Audio & Earbuds", "Accessories"], models: ["MacBook Air M3", "MacBook Pro M4", "iPhone 16 Pro", "iPhone 16", "iPad Air M2", "iPad Pro OLED", "AirPods Pro", "AirPods Max", "Magic Keyboard", "MagSafe Charger"], series: ["13-inch", "14-inch", "15-inch", "16-inch", "Pro", "Air", "Max", "USB-C", "Gen 2", "Gen 4"], editions: ["256GB", "512GB", "1TB", "Wi-Fi", "Cellular", "ANC", "Titanium", "Liquid Retina", "Space", "Starlight"], basePrice: 19900, priceStep: 1450, variantKind: "Storage", variantOptions: [["128GB", "256GB", "512GB"], ["Standard", "Pro Bundle"]], colorSets: [["Black", "White", "Grey"], ["Blue", "Purple", "Beige"]], images: [...IMG.electronics.slice(0, 5), ...IMG.audio.slice(3, 5)] },
  { id: "br-samsung", name: "Samsung", slug: "samsung", categoryGroup: "Electronics", categorySlug: "electronics", description: "Galaxy smartphones, AMOLED tablets, Smart Monitors, QLED TVs, and Galaxy Buds.", subcategories: ["Smartphones", "Tablets", "Monitors & TVs", "Audio", "Storage"], models: ["Galaxy S24 Ultra", "Galaxy Z Fold6", "Galaxy A55 5G", "Galaxy Tab S9", "Smart Monitor M8", "Odyssey OLED G8", "Galaxy Buds3 Pro", "QLED 4K Smart TV", "T9 Portable SSD", "Galaxy Watch7"], series: ["5G", "Ultra", "FE", "OLED", "QLED", "Pro", "FE+", "AI", "Neo", "Active"], editions: ["256GB", "512GB", "32-inch", "43-inch", "55-inch", "Titanium", "AMOLED", "2TB", "44mm", "Wi-Fi"], basePrice: 14999, priceStep: 1250, variantKind: "Storage", variantOptions: [["128GB", "256GB", "512GB"], ["32-inch", "43-inch"]], colorSets: [["Black", "Grey", "Purple"], ["White", "Blue", "Green"]], images: [...IMG.electronics.slice(1, 7), ...IMG.audio.slice(2, 4)] },
  { id: "br-sony", name: "Sony", slug: "sony", categoryGroup: "Electronics", categorySlug: "electronics", description: "WH-1000XM noise-cancelling headphones, Alpha cameras, BRAVIA audio, and PlayStation gear.", subcategories: ["Headphones", "Earbuds", "Speakers", "Cameras", "Gaming"], models: ["WH-1000XM5 ANC", "WF-1000XM5 Earbuds", "ULT WEAR Bass", "Alpha ZV-E10", "Alpha 7 IV", "SRS-XB100 Speaker", "HT-S2000 Soundbar", "DualSense Controller", "INZONE H9 Headset", "LinkBuds S"], series: ["XM5", "ULT", "Alpha", "BRAVIA", "INZONE", "SRS", "LinkBuds", "Pro", "Studio", "Compact"], editions: ["Wireless", "4K", "Spatial", "ANC", "360-Audio", "Vlogging Kit", "Dual-Mic", "LDAC", "Hi-Res", "Waterproof"], basePrice: 4990, priceStep: 780, variantKind: "Size", variantOptions: [["Standard", "Creator Bundle"], ["Black", "White"]], colorSets: [["Black", "White", "Blue"], ["Grey", "Beige", "Red"]], images: [...IMG.audio, ...IMG.electronics.slice(0, 2)] },
  { id: "br-oneplus", name: "OnePlus", slug: "oneplus", categoryGroup: "Electronics", categorySlug: "electronics", description: "SUPERVOOC flagship smartphones, ReadFit tablets, mechanical keyboards, and Buds Pro.", subcategories: ["Smartphones", "Tablets", "Earbuds", "Smartwatches", "Accessories"], models: ["OnePlus 13", "OnePlus 12R", "OnePlus Nord 4", "OnePlus Pad 2", "OnePlus Buds Pro 3", "OnePlus Watch 2R", "Keyboard 81 Pro", "SUPERVOOC 100W Brick", "Bullets Wireless Z2", "Nord Buds 3"], series: ["5G", "Pro", "R", "CE", "Nord", "Pad", "Air", "Lite", "Max", "Gen 3"], editions: ["12GB/256GB", "16GB/512GB", "8GB/128GB", "ANC", "WearOS", "GaN", "Tactile", "Fast-Charge", "Matte", "Silk"], basePrice: 2299, priceStep: 680, variantKind: "Storage", variantOptions: [["128GB", "256GB", "512GB"], ["Standard"]], colorSets: [["Black", "Green", "Blue"], ["White", "Grey"]], images: [...IMG.electronics.slice(2, 8), ...IMG.audio.slice(2, 4)] },
  { id: "br-boat", name: "boAt", slug: "boat", categoryGroup: "Electronics", categorySlug: "electronics", description: "India's signature wireless earbuds, Rockerz neckbands, Aavante soundbars, and Stone speakers.", subcategories: ["TWS Earbuds", "Headphones", "Speakers", "Soundbars", "Smartwatches"], models: ["Nirvana Ion ANC", "Airdopes 141", "Rockerz 550", "Stone 1200", "Aavante Bar 1550", "Immortal 131", "Wave Call 2", "Lunar Vista", "BassHeads 900", "EnergyShroom Powerbank"], series: ["ANC", "Pro", "Max", "RGB", "ASAP", "BEAST", "Signature", "2.1ch", "IPX7", "120H"], editions: ["Wireless", "Gaming", "Studio", "Outdoor", "Dolby", "Fast-Charge", "Dual-EQ", "ENx", "Bass", "Lite"], basePrice: 1299, priceStep: 145, variantKind: "Capacity", variantOptions: [["Standard", "Pro Pack"], ["10000mAh", "20000mAh"]], colorSets: [["Black", "Blue", "Red"], ["White", "Grey", "Green"]], images: IMG.audio },
  { id: "br-jbl", name: "JBL", slug: "jbl", categoryGroup: "Electronics", categorySlug: "electronics", description: "Signature Pro Sound portable Bluetooth speakers, Tune ANC headphones, and Quantum gaming.", subcategories: ["Portable Speakers", "Headphones", "Earbuds", "Soundbars", "Gaming Audio"], models: ["Flip 6", "Charge 5", "Clip 4", "Go 4", "Tune 770NC", "Live 770NC", "Wave Beam", "Quantum 100", "Cinema SB270", "PartyBox Encore"], series: ["Pro", "NC", "Wi-Fi", "Squad", "Essential", "Live", "Quantum", "Cinema", "Bass", "Club"], editions: ["IP67", "PartyBoost", "Adaptive ANC", "Dolby", "Wireless", "Portable", "2.1ch", "Spatial", "Boom", "Mini"], basePrice: 2499, priceStep: 360, variantKind: "Size", variantOptions: [["Compact", "Standard", "Party"]], colorSets: [["Black", "Blue", "Red"], ["Green", "White", "Grey"]], images: IMG.audio },
  { id: "br-dell", name: "Dell", slug: "dell", categoryGroup: "Electronics", categorySlug: "electronics", description: "XPS OLED ultrabooks, Inspiron laptops, UltraSharp 4K displays, and Thunderbolt docks.", subcategories: ["Ultrabooks", "Gaming Laptops", "Monitors", "Docks", "Peripherals"], models: ["XPS 13 OLED", "XPS 15 Creator", "Inspiron 14", "Alienware m16", "UltraSharp 27 4K", "S2722QC USB-C Monitor", "WD19TBS Dock", "Premier Wireless Mouse", "KM7321W Combo", "Pro Backpack 15"], series: ["OLED", "Plus", "Pro", "UltraSharp", "Alienware", "Precision", "G15", "Latitude", "Evo", "V2"], editions: ["16GB/512GB", "32GB/1TB", "4K UHD", "QHD 165Hz", "90W PD", "Thunderbolt", "RTX", "Touch", "Matte", "Slim"], basePrice: 4499, priceStep: 1450, variantKind: "Storage", variantOptions: [["512GB", "1TB"], ["24-inch", "27-inch"]], colorSets: [["Grey", "Black"], ["White", "Blue"]], images: IMG.electronics },
  { id: "br-hp", name: "HP", slug: "hp", categoryGroup: "Electronics", categorySlug: "electronics", description: "Spectre x360 convertibles, Envy creator notebooks, Victus gaming, and Smart Tank printers.", subcategories: ["Laptops", "Convertibles", "Gaming", "Printers", "Accessories"], models: ["Spectre x360 14", "Envy x360 15", "Pavilion 15", "Victus 16 Gaming", "Omen 16", "Smart Tank 580", "M27fw FHD Monitor", "650 Wireless Combo", "930 Creator Mouse", "Travel USB-C Hub"], series: ["x360", "Evo", "Ryzen 7", "Core Ultra", "Omen", "Victus", "Smart", "Creator", "Plus", "Pro"], editions: ["512GB", "1TB", "2.8K OLED", "144Hz", "Wi-Fi", "All-in-One", "B&O Audio", "Touch", "Slim", "Compact"], basePrice: 3199, priceStep: 1380, variantKind: "Storage", variantOptions: [["512GB", "1TB"], ["Standard"]], colorSets: [["Black", "Grey", "Blue"], ["White", "Beige"]], images: IMG.electronics },

  { id: "br-casio", name: "Casio", slug: "casio", categoryGroup: "Watches & Accessories", categorySlug: "watches-accessories", description: "G-Shock 200M shock-resistant watches, Vintage stainless series, and Edifice chronographs.", subcategories: ["G-Shock", "Vintage Digital", "Edifice Chronographs", "Youth Analog", "Pro Trek"], models: ["G-Shock GA-2100", "G-Shock DW-5600", "G-Shock Mudmaster", "Vintage A168WA", "Vintage F-91W", "Edifice EFR-S108D", "Edifice ECB-900", "Enticer MTP-1302", "Sheen Ceramic", "Pro Trek Solar"], series: ["CasiOak", "Tough Solar", "Carbon Core", "Steel", "Sapphire", "Bluetooth", "Classic", "G-Steel", "200M", "Retro"], editions: ["Resin", "Stainless", "Octagonal", "Square", "Chrono", "Analog-Digital", "Stealth", "Solar", "Sport", "Slim"], basePrice: 1695, priceStep: 195, variantKind: "Case Size", variantOptions: [["38mm", "42mm", "45mm"]], colorSets: [["Black", "Grey", "Blue"], ["Green", "Beige", "Red"]], images: IMG.watches },
  { id: "br-fossil", name: "Fossil", slug: "fossil", categoryGroup: "Watches & Accessories", categorySlug: "watches-accessories", description: "Classic leather chronographs, automatic skeleton timepieces, and RFID leather wallets.", subcategories: ["Chronograph Watches", "Automatic Watches", "Women's Watches", "Leather Wallets", "Crossbody Bags"], models: ["Neutra Chronograph", "Townsman Automatic", "Grant Roman Chrono", "Bronson Twist", "Carlie Three-Hand", "Jacqueline Date", "Derrick RFID Bifold", "Ingram Traveler Wallet", "Haskell Briefcase", "Machine Stainless"], series: ["44mm", "42mm", "36mm", "Skeleton", "Heritage", "Minimal", "RFID", "Leather", "Steel", "Mesh"], editions: ["Luggage Brown", "Smoke", "Rose", "Two-Tone", "Chrono", "Automatic", "Slim", "Bifold", "Work", "Classic"], basePrice: 2995, priceStep: 210, variantKind: "Case Size", variantOptions: [["36mm", "42mm", "44mm"], ["Standard"]], colorSets: [["Brown", "Black", "Blue"], ["Beige", "Grey"]], images: [...IMG.watches, ...IMG.bags.slice(1, 3)] },
  { id: "br-titan", name: "Titan", slug: "titan", categoryGroup: "Watches & Accessories", categorySlug: "watches-accessories", description: "India's premier Edge ultra-slim ceramic watches, Maritime chronographs, and Raga series.", subcategories: ["Edge Ultra-Slim", "Maritime & Sport", "Raga Women's", "Mechanical", "Smartwatches"], models: ["Edge Ceramic", "Edge Squircle", "Maritime Multifunction", "Regalia Chronograph", "Raga Viva", "Raga Cocktails", "Grandmaster Mechanical", "Octane Hyper Lume", "Neo Workdays", "Evoke AMOLED"], series: ["Ceramic", "Sapphire", "Slim", "Automatic", "Chrono", "Pearl", "Lume", "Steel", "Leather", "Classic"], editions: ["4.4mm", "42mm", "34mm", "100M", "Bangle", "Skeleton", "Date", "Multifunction", "AMOLED", "Reserve"], basePrice: 3495, priceStep: 260, variantKind: "Case Size", variantOptions: [["34mm", "40mm", "42mm"]], colorSets: [["Black", "Blue", "Brown"], ["Beige", "Green", "Purple"]], images: IMG.watches },
  { id: "br-noise", name: "Noise", slug: "noise", categoryGroup: "Watches & Accessories", categorySlug: "watches-accessories", description: "AMOLED Bluetooth-calling smartwatches, Luna smart fitness rings, and rugged GPS wearables.", subcategories: ["AMOLED Smartwatches", "Rugged GPS Watches", "Smart Rings", "Fitness Bands", "Watch Straps"], models: ["ColorFit Pro 5 Max", "ColorFit Ultra 3", "Endeavour Rugged", "Vortex Plus", "Origin EN1", "Luna Smart Ring", "Diva Women's AMOLED", "Halo Metallic", "Fit Crew 2", "Magnetic Link Strap"], series: ["AMOLED", "Pro", "Max", "GPS", "EN1", "Titanium", "BT Calling", "Always-On", "60Hz", "Lite"], editions: ["Leather", "Silicone", "Metal", "1.96-inch", "1.46-inch", "Ring", "Rugged", "Slim", "Sport", "Classic"], basePrice: 1799, priceStep: 140, variantKind: "Case Size", variantOptions: [["42mm", "46mm"], ["Size 8", "Size 9", "Size 10"]], colorSets: [["Black", "Blue", "Brown"], ["Grey", "Green", "Purple"]], images: IMG.watches.slice(2) },
  { id: "br-fastrack", name: "Fastrack", slug: "fastrack", categoryGroup: "Watches & Accessories", categorySlug: "watches-accessories", description: "Youth-centric analog watches, Limitless smartwatches, polarized shades, and backpacks.", subcategories: ["Analog Watches", "Smartwatches", "Sunglasses", "Backpacks", "Wallets"], models: ["Stunners Analog", "Limitless FS1", "Vyb Maverick", "Bare Basics", "Trendies Digital", "Revoltt XR1", "Polarized Wrap Shades", "Wayfarer UV400", "Campus 28L Backpack", "Ruffian Sling"], series: ["FS1", "XR1", "Stunners", "Vyb", "Street", "Neon", "UV400", "Sport", "Urban", "Pulse"], editions: ["Analog", "AMOLED", "BT-Call", "Polarized", "Mirrored", "28L", "Water-Resistant", "Quartz", "Chrono", "Slim"], basePrice: 1195, priceStep: 85, variantKind: "Size", variantOptions: [["Standard", "Medium", "Large"]], colorSets: [["Black", "Blue", "Red"], ["Green", "White", "Purple"]], images: [...IMG.watches.slice(0, 4), ...IMG.eyewear, ...IMG.bags.slice(0, 2)] },
  { id: "br-rayban", name: "Ray-Ban", slug: "ray-ban", categoryGroup: "Watches & Accessories", categorySlug: "watches-accessories", description: "Iconic Aviator, Wayfarer, Clubmaster, and optical eyewear with polarized mineral lenses.", subcategories: ["Aviator", "Wayfarer", "Clubmaster", "Round Metal", "Optical Frames"], models: ["Aviator Classic", "Original Wayfarer", "Clubmaster Browline", "Round Metal", "Erika Velvet", "Justin Polarized", "Hexagonal Flat", "State Street", "Jack Titanium", "Nomad Square"], series: ["Polarized", "Chromance", "Classic", "Titanium", "Acetate", "Evolve", "Mirror", "G-15", "Liteforce", "Optical"], editions: ["55mm", "58mm", "50mm", "52mm", "Tortoise", "Matte", "Gradient", "Crystal", "Photochromic", "Reserve"], basePrice: 6990, priceStep: 115, variantKind: "Size", variantOptions: [["50mm", "54mm", "58mm"]], colorSets: [["Black", "Brown", "Green"], ["Blue", "Grey"]], images: IMG.eyewear },

  { id: "br-lakme", name: "Lakmé", slug: "lakme", categoryGroup: "Beauty & Personal Care", categorySlug: "beauty-personal-care", description: "9to5 Primer + Matte lipsticks, Absolute Radiance serums, Eyeconic kajal, and foundations.", subcategories: ["Lipsticks", "Face Serums", "Eye Makeup", "Foundations", "Sunscreen"], models: ["9to5 Primer Matte Lip", "Absolute Radiance Serum", "Eyeconic Curling Mascara", "Eyeconic Kajal", "Lumi Cream Moisturizer", "Absolute Blur Primer", "9to5 CC Cream", "Sun Expert SPF 50", "Cushion Matte Lip", "Absolute Argan Oil"], series: ["9to5", "Absolute", "Lumi", "Eyeconic", "Sun Expert", "Matte", "Creme", "Glow", "Pro", "Velvet"], editions: ["Rosy", "Nude", "Ruby", "Crimson", "Berry", "Mocha", "SPF 50", "Waterproof", "30ml", "50g"], basePrice: 299, priceStep: 45, variantKind: "Volume", variantOptions: [["3.6g", "30ml", "50g"]], colorSets: [["Red", "Brown", "Beige"], ["Purple", "Black"]], images: IMG.beauty },
  { id: "br-maybelline", name: "Maybelline", slug: "maybelline", categoryGroup: "Beauty & Personal Care", categorySlug: "beauty-personal-care", description: "Sky High mascara, Fit Me Matte + Poreless foundations, and SuperStay Vinyl Ink lipsticks.", subcategories: ["Mascara", "Foundations", "Lip Color", "Concealers", "Eyeliners"], models: ["Lash Sensational Sky High", "Fit Me Matte Foundation", "SuperStay Vinyl Ink", "Instant Age Rewind Concealer", "Colossal Kajal", "Lifter Gloss", "Fit Me Compact Powder", "Tattoo Studio Liner", "SuperStay Matte Ink", "Baby Lips Balm"], series: ["Sky High", "Fit Me", "SuperStay", "Colossal", "Lifter", "Tattoo", "Hyper", "Matte", "Vinyl", "Waterproof"], editions: ["Warm Nude", "Natural Beige", "Sun Beige", "Very Black", "Wicked", "Saucy", "Cheeky", "16H", "24H", "SPF 22"], basePrice: 279, priceStep: 40, variantKind: "Volume", variantOptions: [["4.2ml", "30ml", "8g"]], colorSets: [["Red", "Beige", "Brown"], ["Black", "Purple"]], images: IMG.beauty },
  { id: "br-nivea", name: "Nivea", slug: "nivea", categoryGroup: "Beauty & Personal Care", categorySlug: "beauty-personal-care", description: "Nivea Soft creams, Body Milk Shea Smooth lotions, SPF 50+ sunscreens, and gentle cleansers.", subcategories: ["Moisturizers", "Body Lotions", "Sunscreens", "Lip Care", "Deodorants"], models: ["Soft Light Cream", "Body Milk Shea Smooth", "Sun Protect SPF 50+", "Creme All-Purpose", "Aloe Hydration Lotion", "Pearl & Beauty Roll-On", "Men Fresh Active", "Original Care Lip Balm", "Milk Delights Facewash", "Micellar Rose Water"], series: ["Soft", "Shea Smooth", "SPF 50+", "Men", "Aloe", "Cocoa", "Hydra", "Fresh", "Sensitive", "Deep"], editions: ["100ml", "200ml", "400ml", "600ml", "75ml", "125ml", "50ml", "4.8g", "48H", "72H"], basePrice: 199, priceStep: 35, variantKind: "Volume", variantOptions: [["100ml", "200ml", "400ml"]], colorSets: [["White", "Blue", "Beige"]], images: IMG.beauty.slice(3) },
  { id: "br-loreal", name: "L'Oréal Paris", slug: "loreal-paris", categoryGroup: "Beauty & Personal Care", categorySlug: "beauty-personal-care", description: "Revitalift Hyaluronic serums, Glycolic Bright creams, and Extraordinary Oil haircare.", subcategories: ["Face Serums", "Day Creams", "Hair Serums", "Shampoos", "Cleansers"], models: ["Revitalift 1.5% Hyaluronic", "Extraordinary Oil Serum", "Glycolic Bright Day Cream", "Hyaluron Moisture Shampoo", "Total Repair 5 Mask", "UV Defender Matte SPF50", "Crystal Micro-Essence", "Infallible Matte Resistance", "Voluminous Panorama", "Elseve Dream Lengths"], series: ["Revitalift", "Glycolic", "Hyaluron", "Elseve", "UV Defender", "Infallible", "Crystal", "Pro", "1.5%", "72H"], editions: ["15ml", "30ml", "50ml", "100ml", "180ml", "340ml", "SPF 50+", "Matte", "Hydra", "Night"], basePrice: 399, priceStep: 55, variantKind: "Volume", variantOptions: [["30ml", "50ml", "180ml"]], colorSets: [["White", "Purple", "Red"], ["Beige", "Blue"]], images: IMG.beauty.slice(1) },
  { id: "br-minimalist", name: "Minimalist", slug: "minimalist", categoryGroup: "Beauty & Personal Care", categorySlug: "beauty-personal-care", description: "Science-backed active serums: 10% Niacinamide, 2% Salicylic Acid, Vitamin C, and SPF 50.", subcategories: ["Active Serums", "Cleansers", "Sunscreens", "Moisturizers", "Hair Actives"], models: ["10% Niacinamide + Zinc", "2% Salicylic Acid", "10% Vitamin C Serum", "SPF 50 Multi-Vitamin", "Marula Oil 5% Moisturizer", "AHA 25% + BHA 2% Peel", "2% Alpha Arbutin", "0.3% Retinol + Q10", "Maleic Bond Repair", "18% Hair Growth Serum"], series: ["10%", "2%", "5%", "SPF 50", "SPF 60", "B5", "PHA 3%", "Q10", "16%", "Bond"], editions: ["Fragrance-Free", "Oily Skin", "Dry Skin", "Sensitive", "AM", "PM", "30ml", "50g", "100ml", "Fluid"], basePrice: 299, priceStep: 35, variantKind: "Volume", variantOptions: [["30ml", "50g", "100ml"]], colorSets: [["White", "Black", "Beige"]], images: IMG.beauty.slice(1, 5) },
  { id: "br-mamaearth", name: "Mamaearth", slug: "mamaearth", categoryGroup: "Beauty & Personal Care", categorySlug: "beauty-personal-care", description: "Toxin-free Onion haircare, Vitamin C Glow facewash, Ubtan masks, and Rosemary oils.", subcategories: ["Hair Care", "Face Wash", "Face Masks", "Sunscreens", "Body Care"], models: ["Onion Hair Fall Shampoo", "Vitamin C Glow Facewash", "Ubtan Natural Face Mask", "Rosemary Hair Growth Oil", "Rice Water Dewy Cream", "Beetroot Hydraful Lip Balm", "Tea Tree Acne Gel", "Ultra Light Indian Sunscreen", "Charcoal Peel-Off Mask", "Aloe Vera Pure Gel"], series: ["Onion", "Vitamin C", "Ubtan", "Rosemary", "Rice Water", "Tea Tree", "Beetroot", "Charcoal", "Aloe", "Turmeric"], editions: ["100ml", "150ml", "250ml", "400ml", "100g", "50g", "SPF 50", "Toxin-Free", "Sulfate-Free", "Daily"], basePrice: 249, priceStep: 30, variantKind: "Volume", variantOptions: [["100ml", "250ml", "400ml"]], colorSets: [["White", "Green", "Beige"], ["Brown", "Red"]], images: IMG.beauty.slice(3) },

  { id: "br-ikea", name: "IKEA", slug: "ikea", categoryGroup: "Home & Lifestyle", categorySlug: "home-lifestyle", description: "Scandinavian task lighting, rolling utility carts, desk pegboards, and modular storage.", subcategories: ["Task Lighting", "Storage & Carts", "Desk Organization", "Home Decor", "Textiles"], models: ["TERTIAL Work Lamp", "RÅSKOG Utility Cart", "SKÅDIS Pegboard", "FADO Table Lamp", "ALEX Drawer Unit", "LACK Floating Shelf", "KALLAX 4-Cube Shelf", "FEJKA Monstera Plant", "KLOCKIS Digital Clock", "VARIERA Storage Box"], series: ["Steel", "Birch", "Opal Glass", "Modular", "Bamboo", "Matte", "Compact", "Wall", "3-Tier", "2-Tier"], editions: ["Desk", "Kitchen", "Studio", "Bedside", "56x56cm", "76x56cm", "LED", "Rolling", "Foldable", "Set"], basePrice: 790, priceStep: 140, variantKind: "Size", variantOptions: [["Small", "Medium", "Large"]], colorSets: [["White", "Black", "Beige"], ["Grey", "Green", "Blue"]], images: IMG.home },
  { id: "br-philips", name: "Philips", slug: "philips", categoryGroup: "Home & Lifestyle", categorySlug: "home-lifestyle", description: "Rapid Air digital air fryers, Hue smart lighting, garment steamers, and air purifiers.", subcategories: ["Kitchen Appliances", "Smart Lighting", "Garment Care", "Air Purifiers", "Personal Grooming"], models: ["Essential Digital Air Fryer", "Hue Play Smart Light Bar", "Garment Steamer 3000", "Air Purifier AC1715", "Daily Collection Toaster", "Viva Drip Coffee Maker", "OneBlade Hybrid Trimmer", "Hue White & Color Bulb", "Dry Iron Featherlight", "Sonicare Electric Brush"], series: ["Rapid Air", "Hue", "Series 3000", "HEPA", "OneBlade", "Sonicare", "Digital", "Smart", "Compact", "Pro"], editions: ["4.1L", "6.2L", "1000W", "2000W", "Wi-Fi", "Bluetooth", "2-Pack", "360-Filter", "USB-C", "Cordless"], basePrice: 1995, priceStep: 220, variantKind: "Capacity", variantOptions: [["4.1L", "6.2L"], ["Standard", "Pro Kit"]], colorSets: [["Black", "White", "Grey"], ["Blue"]], images: [...IMG.home.slice(0, 4)] },
  { id: "br-prestige", name: "Prestige", slug: "prestige", categoryGroup: "Home & Lifestyle", categorySlug: "home-lifestyle", description: "Indian kitchen induction cooktops, 750W mixer grinders, pressure cookers, and kettles.", subcategories: ["Mixer Grinders", "Induction Cooktops", "Electric Kettles", "Pressure Cookers", "Cookware"], models: ["Iris Eco 750W Mixer", "PIC 20.0 Induction Cooktop", "PKOSS 1.5L Kettle", "Svachh Pressure Cooker", "Omega Deluxe Granite Pan", "Atlas Cast Iron Tawa", "Endura 1000W Mixer", "Sandwich Maker Grill", "Rice Cooker Delight", "Hand Blender Eco"], series: ["Svachh", "Iris", "Deluxe", "Omega", "Granite", "Stainless", "Copper", "750W", "1600W", "2000W"], editions: ["3-Jar", "4-Jar", "1.5L", "3 Litre", "5 Litre", "24cm", "28cm", "Non-Stick", "Tri-Ply", "Auto-Off"], basePrice: 899, priceStep: 115, variantKind: "Capacity", variantOptions: [["1.5L", "3L", "5L"], ["3-Jar", "4-Jar"]], colorSets: [["Black", "Grey", "Red"], ["Brown"]], images: IMG.home.slice(2, 6) },
  { id: "br-milton", name: "Milton", slug: "milton", categoryGroup: "Home & Lifestyle", categorySlug: "home-lifestyle", description: "Thermosteel 24-hour vacuum flasks, electric lunch tiffins, and insulated casseroles.", subcategories: ["Thermosteel Flasks", "Lunch Boxes", "Casseroles", "Water Jugs", "Coffee Mugs"], models: ["Thermosteel Flip Lid Flask", "Pro Lunch Electric Tiffin", "Orchid Insulated Casserole", "Duo Deluxe Vacuum Bottle", "Executive 3-Container Tiffin", "Kool Rover Water Jug", "Aroma Coffee Travel Mug", "Pacific Pet Fridge Bottle", "Gourmet Glass Tiffin", "Aura Hot & Cold Carafe"], series: ["Thermosteel", "Copper-Coated", "Electric", "Orchid", "Deluxe", "Pro", "Duo", "304-Steel", "Vacuum", "Leakproof"], editions: ["500ml", "750ml", "1000ml", "1500ml", "3-Tier", "4-Tier", "3-Piece", "12-Hour", "24-Hour", "Gift Set"], basePrice: 599, priceStep: 75, variantKind: "Capacity", variantOptions: [["500ml", "750ml", "1000ml"], ["3-Tier", "4-Tier"]], colorSets: [["Grey", "Black", "Blue"], ["Red", "Green", "Beige"]], images: [...IMG.home.slice(3, 6), ...IMG.home.slice(1, 3)] },
  { id: "br-cello", name: "Cello", slug: "cello", categoryGroup: "Home & Lifestyle", categorySlug: "home-lifestyle", description: "Imperial opalware dinner sets, Swift Thermosteel bottles, and airtight pantry jars.", subcategories: ["Dinner Sets", "Vacuum Bottles", "Storage Jars", "Glassware", "Lunchware"], models: ["Imperial Opalware Dinner Set", "Swift Thermosteel Bottle", "Checkers Airtight Jars", "Borosilicate Bakeware Dish", "DuraSteel Travel Tumbler", "MaxFresh Glass Lunchbox", "Venice Melamine Serving Tray", "Puro Steel Insulated Jug", "Crysta Whiskey Glass Set", "Kleen Spice Rack 16pc"], series: ["Opalware", "DuraSteel", "Checkers", "Borosilicate", "MaxFresh", "Imperial", "Crysta", "Puro", "Swift", "Classic"], editions: ["19-Piece", "27-Piece", "12-Piece", "6-Piece", "750ml", "1000ml", "1.5L", "Microwave-Safe", "BPA-Free", "Gift Pack"], basePrice: 649, priceStep: 80, variantKind: "Capacity", variantOptions: [["750ml", "1000ml"], ["6-Piece", "12-Piece", "19-Piece"]], colorSets: [["White", "Black", "Blue"], ["Grey", "Green"]], images: [...IMG.home.slice(4, 6), ...IMG.home.slice(1, 3)] },
];

const catMap = Object.fromEntries(BASE_CATEGORIES.map((c) => [c.slug, c]));

let cachedProducts: Product[] | null = null;

export function getFallbackProducts(): Product[] {
  if (cachedProducts) return cachedProducts;

  const list: Product[] = [];
  const usedNames = new Set<string>();
  let globalIdx = 1;

  for (const brand of BRAND_SPECS) {
    for (let mIdx = 0; mIdx < brand.models.length; mIdx++) {
      for (let sIdx = 0; sIdx < brand.series.length; sIdx++) {
        const idx = mIdx * 10 + sIdx;
        const model = brand.models[mIdx];
        const ser = brand.series[sIdx];
        const ed = brand.editions[(mIdx + sIdx) % brand.editions.length];
        const subcat = brand.subcategories[(mIdx + Math.floor(sIdx / 2)) % brand.subcategories.length];

        let name = `${brand.name} ${model} ${ser}`;
        if (usedNames.has(name)) name = `${brand.name} ${model} ${ser} ${ed}`;
        usedNames.add(name);

        const brandCode = brand.slug.replace(/[^a-z0-9]/g, "").slice(0, 4).toUpperCase().padEnd(4, "X");
        const sku = `NXR-${brandCode}-${String(idx + 1).padStart(3, "0")}`;
        const slug = `${brand.slug}-${model}-${ser}-${idx + 1}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");

        const price = brand.basePrice + idx * brand.priceStep;
        const hasDiscount = idx % 3 !== 2;
        const discountPct = 0.8 + ((idx % 4) * 0.04);
        const discountPrice = hasDiscount ? Math.round((price * discountPct) / 10) * 10 : null;
        const colors = brand.colorSets[idx % brand.colorSets.length];
        const sizeOpts = brand.variantOptions[idx % brand.variantOptions.length];
        const cat = catMap[brand.categorySlug];

        list.push({
          id: `prod-${globalIdx}`,
          name,
          slug,
          brand: brand.name,
          brandId: brand.id,
          brandRef: {
            id: brand.id,
            name: brand.name,
            slug: brand.slug,
            categoryGroup: brand.categoryGroup,
            description: brand.description,
            isActive: true,
          },
          subcategory: subcat,
          description: `${name} from ${brand.name}'s ${subcat} line (${ed} ${ser} edition). Crafted for ${brand.categoryGroup.toLowerCase()} with verified materials.`,
          specifications: {
            Brand: brand.name,
            Collection: subcat,
            Series: `${ser} · ${ed}`,
            SKU: sku,
            Warranty: brand.categoryGroup === "Electronics" ? "1 Year Manufacturer" : "30-Day Replacement",
          },
          price,
          discountPrice,
          sku,
          categoryId: cat.id,
          category: { id: cat.id, name: cat.name, slug: cat.slug },
          variants: [
            { name: "Color", options: colors },
            { name: brand.variantKind, options: sizeOpts },
          ],
          images: [{ id: `img-${globalIdx}`, url: brand.images[idx % brand.images.length], sortOrder: 0, isPrimary: true }],
          inventory: { quantity: 8 + ((idx * 7 + mIdx * 3) % 45), reserved: 0 },
          isFeatured: idx < 2,
          isTrending: idx % 7 === 1,
          isBestSeller: idx % 8 === 2,
          isNewArrival: idx % 5 === 0,
          isActive: true,
          avgRating: Number((4.1 + ((idx % 9) * 0.1)).toFixed(1)),
          reviewCount: 4 + ((idx * 3) % 48),
          soldCount: 15 + ((idx * 17 + mIdx * 11) % 320),
        });
        globalIdx++;
      }
    }
  }

  cachedProducts = list;
  return list;
}

export const FALLBACK_CATEGORIES: Category[] = BASE_CATEGORIES.map((c) => ({
  ...c,
  _count: {
    products: BRAND_SPECS.filter((b) => b.categorySlug === c.slug).length * 100,
  },
}));

export const FALLBACK_BRANDS: Brand[] = BRAND_SPECS.map((b) => ({
  id: b.id,
  name: b.name,
  slug: b.slug,
  categoryGroup: b.categoryGroup,
  description: b.description,
  logoUrl: b.images[0],
  isActive: true,
  _count: { products: b.models.length * b.series.length },
}));

export function queryFallbackProducts(params: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  subcategory?: string;
  brand?: string;
  color?: string;
  size?: string;
  minRating?: number;
  minPrice?: number;
  maxPrice?: number;
  discounted?: string;
  sort?: string;
  featured?: string;
  trending?: string;
  bestSeller?: string;
  newArrival?: string;
}) {
  let items = getFallbackProducts();

  if (params.search) {
    const q = params.search.toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.subcategory || "").toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }
  if (params.category) items = items.filter((p) => p.category?.slug === params.category);
  if (params.subcategory) {
    items = items.filter((p) => (p.subcategory || "").toLowerCase() === params.subcategory!.toLowerCase());
  }
  if (params.brand) {
    const bq = params.brand.toLowerCase();
    items = items.filter((p) => p.brand.toLowerCase() === bq || p.brandRef?.slug === bq);
  }
  if (params.color) {
    const cq = params.color.toLowerCase();
    items = items.filter((p) =>
      p.variants?.some((v) => v.name === "Color" && v.options.some((o) => o.toLowerCase().includes(cq)))
    );
  }
  if (params.size) {
    const sq = params.size.toLowerCase();
    items = items.filter((p) =>
      p.variants?.some((v) => v.name !== "Color" && v.options.some((o) => o.toLowerCase().includes(sq)))
    );
  }
  if (params.minRating) items = items.filter((p) => p.avgRating >= params.minRating!);
  if (params.minPrice !== undefined) items = items.filter((p) => (p.discountPrice ?? p.price) >= params.minPrice!);
  if (params.maxPrice !== undefined) items = items.filter((p) => (p.discountPrice ?? p.price) <= params.maxPrice!);
  if (params.discounted === "true") items = items.filter((p) => Boolean(p.discountPrice));
  if (params.featured === "true") items = items.filter((p) => p.isFeatured);
  if (params.trending === "true") items = items.filter((p) => p.isTrending);
  if (params.bestSeller === "true") items = items.filter((p) => p.isBestSeller);
  if (params.newArrival === "true") items = items.filter((p) => p.isNewArrival);

  const sorted = [...items];
  switch (params.sort) {
    case "price_asc":
      sorted.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
      break;
    case "price_desc":
      sorted.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
      break;
    case "popular":
      sorted.sort((a, b) => b.soldCount - a.soldCount);
      break;
    case "rating":
      sorted.sort((a, b) => b.avgRating - a.avgRating);
      break;
    case "discount":
      sorted.sort((a, b) => {
        const da = a.discountPrice ? (a.price - a.discountPrice) / a.price : 0;
        const db = b.discountPrice ? (b.price - b.discountPrice) / b.price : 0;
        return db - da;
      });
      break;
  }

  const limit = params.limit ?? 12;
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(Math.max(1, params.page ?? 1), totalPages);
  const pageItems = sorted.slice((page - 1) * limit, page * limit);

  return {
    items: pageItems,
    brands: FALLBACK_BRANDS.map((b) => b.name),
    subcategories: Array.from(new Set(items.map((p) => p.subcategory).filter(Boolean) as string[])).sort(),
    pagination: { page, limit, total, totalPages },
  };
}
