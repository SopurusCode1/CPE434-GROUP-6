import type {
  OrderResponse,
  ProductResponse,
  StoreResponse,
  UserResponse,
} from '../types';

function makeProductArt(
  label: string,
  bgFrom: string,
  bgTo: string,
  accent: string,
  glyph: string,
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgFrom}"/>
        <stop offset="100%" stop-color="${bgTo}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="440" fill="url(#g)"/>
    <circle cx="520" cy="95" r="110" fill="${accent}" opacity="0.14"/>
    <circle cx="110" cy="360" r="130" fill="${accent}" opacity="0.1"/>
    <rect x="210" y="105" width="220" height="170" rx="28" fill="#ffffff" opacity="0.92"/>
    <text x="320" y="206" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="68" font-weight="700" fill="${accent}">${glyph}</text>
    <text x="320" y="330" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="22" font-weight="600" fill="#0f172a">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const now = '2026-11-27T08:00:00Z';

export const INITIAL_MOCK_USERS: UserResponse[] = [
  {
    id: 1,
    fullName: 'Toluwanimi Adeyemi',
    email: 'tolu.adeyemi@stu.hebron.edu.ng',
    role: 'STUDENT',
    matricNumber: '22CG031408',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 2,
    fullName: 'Chidinma Okafor',
    email: 'chidinma.okafor@stu.hebron.edu.ng',
    role: 'STUDENT',
    matricNumber: '23CH032119',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 3,
    fullName: 'Dr. Femi Babatunde',
    email: 'admin@hebronmall.edu.ng',
    role: 'ADMINISTRATOR',
    matricNumber: null,
    createdAt: now,
    updatedAt: now,
  },
];

export const INITIAL_MOCK_STORES: StoreResponse[] = [
  {
    id: 1,
    name: 'Hebron Tech & Bookshop',
    slug: 'hebron-tech-bookshop',
    description:
      'Academic textbooks, scientific calculators, USB-C hubs, and study gear right beside the Senate Building.',
    address: 'Block A, Student Arcade, Canaanland',
    city: 'Ota',
    phoneNumber: '+2348035550101',
    active: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 2,
    name: 'Daniel Hall Provisions',
    slug: 'daniel-hall-provisions',
    description:
      'Everyday hostel essentials, instant meals, bottled water packs, and toiletries delivered straight to your hall.',
    address: 'Ground Floor, Daniel Hall Wing B',
    city: 'Ota',
    phoneNumber: '+2348035550202',
    active: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 3,
    name: 'Chapel Road Roasters',
    slug: 'chapel-road-roasters',
    description:
      'Freshly brewed cold-brew bottles, protein wraps, and late-night exam study snacks.',
    address: 'Shop 4, Chapel Road Plaza',
    city: 'Ota',
    phoneNumber: '+2348035550303',
    active: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 4,
    name: 'Eagle Crest Apparel',
    slug: 'eagle-crest-apparel',
    description:
      'Campus hoodies, departmental polos, tote bags, and lab coats tailored for students.',
    address: 'Suite 12, Hebron Shopping Complex',
    city: 'Ota',
    phoneNumber: '+2348035550404',
    active: true,
    createdAt: now,
    updatedAt: now,
  },
];

export const INITIAL_MOCK_PRODUCTS: ProductResponse[] = [
  {
    id: 101,
    name: 'Casio fx-991EX ClassWiz Calculator',
    description:
      'High-resolution scientific calculator approved for Engineering, Computer Science, and Natural Science exams.',
    price: 18500.0,
    stockQuantity: 14,
    imageUrl: makeProductArt('ClassWiz Scientific', '#eef2ff', '#dbeafe', '#4f46e5', 'fx'),
    storeId: 1,
    storeName: 'Hebron Tech & Bookshop',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 102,
    name: '6-in-1 Aluminum USB-C Hub',
    description:
      '4K HDMI, 100W Power Delivery, 2x USB 3.0, and SD/TF card reader compatible with MacBooks and Windows laptops.',
    price: 24900.0,
    stockQuantity: 9,
    imageUrl: makeProductArt('USB-C Multiport Hub', '#f0f9ff', '#e0f2fe', '#0284c7', 'USB'),
    storeId: 1,
    storeName: 'Hebron Tech & Bookshop',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 103,
    name: 'Engineering Hardcover Lab Notebook',
    description:
      '200-page grid-ruled hardcover notebook with numbered pages and waterproof matte cover.',
    price: 3800.0,
    stockQuantity: 42,
    imageUrl: makeProductArt('Lab Grid Notebook', '#ecfeff', '#cffafe', '#0f766e', 'NB'),
    storeId: 1,
    storeName: 'Hebron Tech & Bookshop',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 104,
    name: 'Indomie Chicken Carton (40 Packs)',
    description:
      'Full 40-pack carton of 70g noodles for hostel stocking, delivered straight to your hall.',
    price: 11200.0,
    stockQuantity: 22,
    imageUrl: makeProductArt('Noodles 40-Pack', '#fffbeb', '#fef3c7', '#d97706', '40x'),
    storeId: 2,
    storeName: 'Daniel Hall Provisions',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 105,
    name: 'Rechargeable Clip-On Reading Lamp',
    description:
      '3-level touch dimmer LED study lamp with 12-hour USB rechargeable battery for night reading.',
    price: 7500.0,
    stockQuantity: 6,
    imageUrl: makeProductArt('Study Clip Lamp', '#fefce8', '#fef9c3', '#ca8a04', 'LED'),
    storeId: 2,
    storeName: 'Daniel Hall Provisions',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 106,
    name: 'Iced Caramel Cold Brew (500ml)',
    description:
      'Smooth 18-hour steeped Arabica cold brew lightly sweetened with salted caramel.',
    price: 2800.0,
    stockQuantity: 18,
    imageUrl: makeProductArt('Iced Cold Brew', '#fff7ed', '#ffedd5', '#c2410c', 'CB'),
    storeId: 3,
    storeName: 'Chapel Road Roasters',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 107,
    name: 'Grilled Chicken Shawarma & Chips Box',
    description:
      'Hot spiced grilled chicken wrap served with seasoned fries and garlic herb dip.',
    price: 4500.0,
    stockQuantity: 0,
    imageUrl: makeProductArt('Shawarma Box', '#fef2f2', '#fee2e2', '#dc2626', 'BOX'),
    storeId: 3,
    storeName: 'Chapel Road Roasters',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 108,
    name: 'Hebron Varsity Fleece Hoodie',
    description:
      'Heavyweight 380gsm brushed cotton campus hoodie with embroidered crest — Navy Blue.',
    price: 22000.0,
    stockQuantity: 11,
    imageUrl: makeProductArt('Varsity Hoodie', '#f5f3ff', '#ede9fe', '#6d28d9', 'HM'),
    storeId: 4,
    storeName: 'Eagle Crest Apparel',
    createdAt: now,
    updatedAt: now,
  },
];

export const INITIAL_MOCK_ORDERS: OrderResponse[] = [
  {
    orderId: 4012,
    studentName: 'Toluwanimi Adeyemi',
    matricNumber: '22CG031408',
    deliveryAddress: 'Daniel Hall, Room B204',
    status: 'PROCESSING',
    totalAmount: 22300.0,
    items: [
      {
        productId: 101,
        productName: 'Casio fx-991EX ClassWiz Calculator',
        storeName: 'Hebron Tech & Bookshop',
        quantity: 1,
        unitPrice: 18500.0,
        subtotal: 18500.0,
      },
      {
        productId: 103,
        productName: 'Engineering Hardcover Lab Notebook',
        storeName: 'Hebron Tech & Bookshop',
        quantity: 1,
        unitPrice: 3800.0,
        subtotal: 3800.0,
      },
    ],
    createdAt: '2026-11-26T16:40:00Z',
  },
  {
    orderId: 3988,
    studentName: 'Toluwanimi Adeyemi',
    matricNumber: '22CG031408',
    deliveryAddress: 'Daniel Hall, Room B204',
    status: 'DELIVERED',
    totalAmount: 5600.0,
    items: [
      {
        productId: 106,
        productName: 'Iced Caramel Cold Brew (500ml)',
        storeName: 'Chapel Road Roasters',
        quantity: 2,
        unitPrice: 2800.0,
        subtotal: 5600.0,
      },
    ],
    createdAt: '2026-11-24T11:15:00Z',
  },
];
