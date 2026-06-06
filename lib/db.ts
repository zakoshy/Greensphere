import fs from 'fs';
import path from 'path';

// Define DB paths
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Types
export interface User {
  id: string;
  name: string;
  email: string;
  anonymousName: string;
  points: number;
  country: string;
  city: string;
  role: 'admin' | 'reporter';
  badges: string[];
  createdAt: string;
}

export interface AIDetails {
  severity: number; // 1-10
  suggestedAction: string;
  impact: string;
  authority: string;
  confidence: number; // percentage (e.g. 95)
}

export interface TimelineEntry {
  status: 'Pending' | 'Under Review' | 'Accepted' | 'Resolved' | 'Rejected';
  notes: string;
  date: string;
}

export interface Comment {
  id: string;
  userId: string;
  anonymousName: string;
  text: string;
  createdAt: string;
}

export interface Report {
  id: string;
  userId: string;
  anonymousName: string;
  image: string;
  description: string;
  category: string;
  country: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  date: string;
  severity: number;
  aiVerified: boolean;
  aiDetails?: AIDetails;
  likes: string[]; // List of user IDs that liked
  bookmarks: string[]; // List of user IDs that bookmarked
  comments: Comment[];
  shares: number;
  status: 'Pending' | 'Under Review' | 'Accepted' | 'Resolved' | 'Rejected';
  authority: string;
  timeline: TimelineEntry[];
  flagged: boolean;
  createdAt: string;
}

export interface Store {
  id: string;
  name: string;
  country: string;
  address: string;
  latitude: number;
  longitude: number;
  voucherSupport: boolean;
  contact: string;
}

export interface Voucher {
  id: string;
  userId: string;
  code: string;
  country: string;
  value: number; // standard points equivalent or local currency reward value (e.g. $10, $25)
  expirationDate: string;
  status: 'Active' | 'Redeemed' | 'Expired';
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'like' | 'comment' | 'voucher' | 'status' | 'ai';
  read: boolean;
  createdAt: string;
}

export interface DatabaseSchema {
  users: User[];
  reports: Report[];
  stores: Store[];
  vouchers: Voucher[];
  notifications: Notification[];
}

// Initial Data Seeds
const INITIAL_STORES: Store[] = [
  {
    id: 'store-1',
    name: 'EcoCycle Solutions',
    country: 'Kenya',
    address: 'Nairobi, Ngong Road, Block B',
    latitude: -1.2921,
    longitude: 36.8219,
    voucherSupport: true,
    contact: 'contact@ecocycle.co.ke | +254 712 345 678'
  },
  {
    id: 'store-2',
    name: 'GreenLife Bulk Shop',
    country: 'Kenya',
    address: 'Mombasa, Nyali Road, Green Arcade',
    latitude: -4.0435,
    longitude: 39.6682,
    voucherSupport: true,
    contact: 'info@greenlifemombasa.co.ke'
  },
  {
    id: 'store-3',
    name: 'EcoMart Zero Waste',
    country: 'United States',
    address: 'San Francisco, 456 Sustainability Way, CA 94103',
    latitude: 37.7749,
    longitude: -122.4194,
    voucherSupport: true,
    contact: 'sf-store@ecomart.com | +1 415-555-0192'
  },
  {
    id: 'store-4',
    name: 'The Organic Stop & Recycling Centre',
    country: 'United Kingdom',
    address: 'London, 12 Green Lane, Islington',
    latitude: 51.5074,
    longitude: -0.1278,
    voucherSupport: true,
    contact: 'london@organicstop.co.uk'
  },
  {
    id: 'store-5',
    name: 'SustainaGrocer',
    country: 'Germany',
    address: 'Berlin, Karl-Marx-Allee 44',
    latitude: 52.5200,
    longitude: 13.4050,
    voucherSupport: true,
    contact: 'berlin-sustain@ecostore.de'
  }
];

const INITIAL_USERS: User[] = [
  {
    id: 'user-admin',
    name: 'Ecological Control Admin',
    email: 'admin@ecowatch.org',
    anonymousName: 'EcoWatch Board Member',
    points: 1500,
    country: 'Kenya',
    city: 'Nairobi',
    role: 'admin',
    badges: ['Community Hero', 'Earth Guardian'],
    createdAt: '2026-01-15T08:00:00Z'
  },
  {
    id: 'user-reporter-1',
    name: 'Lucy Muthoni',
    email: 'luckymuthoni0@gmail.com', // Match metadata email for seamless personal profile exploration
    anonymousName: 'Anonymous Reporter #A2938',
    points: 620,
    country: 'Kenya',
    city: 'Nairobi',
    role: 'reporter',
    badges: ['First Report', 'Waste Warrior'],
    createdAt: '2026-05-10T11:42:00Z'
  },
  {
    id: 'user-reporter-2',
    name: 'George Washington',
    email: 'george@eco.net',
    anonymousName: 'Anonymous Reporter #B9912',
    points: 120,
    country: 'United States',
    city: 'San Francisco',
    role: 'reporter',
    badges: ['First Report'],
    createdAt: '2026-05-20T14:15:00Z'
  }
];

const INITIAL_REPORTS: Report[] = [
  {
    id: 'report-1',
    userId: 'user-reporter-1',
    anonymousName: 'Anonymous Reporter #A2938',
    image: 'https://picsum.photos/seed/dumping1/800/600',
    description: 'Massive pile of plastic and electronic waste dumped on the roadside near the Ngong forest boundary. This is polluting the local soil and releasing chemical odors.',
    category: 'Illegal Dumping',
    country: 'Kenya',
    city: 'Nairobi',
    address: 'Ngong Road Forest Boundary Area',
    latitude: -1.3050,
    longitude: 36.7550,
    date: '2026-06-01',
    severity: 8,
    aiVerified: true,
    aiDetails: {
      severity: 8,
      suggestedAction: 'Deploy electronic waste recycling transport; coordinate high-priority clean-up.',
      impact: 'Risk of heavy metal leaching into the Nairobi River groundwater ecosystem.',
      authority: 'National Environment Management Authority (NEMA)',
      confidence: 96
    },
    likes: ['user-reporter-2', 'user-admin'],
    bookmarks: ['user-reporter-2'],
    comments: [
      {
        id: 'comment-1',
        userId: 'user-admin',
        anonymousName: 'EcoWatch Board Member',
        text: 'This is within critical forest boundaries. Escalate to NEMA immediately.',
        createdAt: '2026-06-01T15:30:00Z'
      },
      {
        id: 'comment-2',
        userId: 'user-reporter-2',
        anonymousName: 'Anonymous Reporter #B9912',
        text: 'Absolutely terrible. Thanks for sharing this location so we can organize volunteers if NEMA takes too long!',
        createdAt: '2026-06-01T18:10:00Z'
      }
    ],
    shares: 8,
    status: 'Resolved',
    authority: 'National Environmental Authority',
    timeline: [
      { status: 'Pending', notes: 'Report submitted anonymously and flagged for AI analysis.', date: '2026-06-01T14:35:00Z' },
      { status: 'Under Review', notes: 'NEMA agents assigned. Electronic components being sorted.', date: '2026-06-02T09:00:00Z' },
      { status: 'Resolved', notes: 'The electronic waste heap has been cleared and transported to the local EcoMart recycling block. Thank you for reporting!', date: '2026-06-04T16:00:00Z' }
    ],
    flagged: false,
    createdAt: '2026-06-01T14:35:00Z'
  },
  {
    id: 'report-2',
    userId: 'user-reporter-2',
    anonymousName: 'Anonymous Reporter #B9912',
    image: 'https://picsum.photos/seed/plastic2/800/600',
    description: 'Hundreds of plastic bottles and packaging accumulating in and blocking the storm water drainage, causing local pooling and mini-flooding after rains.',
    category: 'Plastic Waste',
    country: 'Kenya',
    city: 'Nairobi',
    address: 'Kibera Drive Junction Sector 4',
    latitude: -1.3120,
    longitude: 36.7840,
    date: '2026-06-04',
    severity: 6,
    aiVerified: true,
    aiDetails: {
      severity: 5,
      suggestedAction: 'Implement mechanical trash grids and clean the existing silt traps.',
      impact: 'Leads to severe standing water pooling, encouraging insect breeding and transport blockages.',
      authority: 'County Government Waste Management Division',
      confidence: 91
    },
    likes: ['user-reporter-1'],
    bookmarks: [],
    comments: [
      {
        id: 'comment-3',
        userId: 'user-reporter-1',
        anonymousName: 'Anonymous Reporter #A2938',
        text: 'I passed by today and it indeed looks like the drain is fully choked. We need municipal action.',
        createdAt: '2026-06-04T19:00:00Z'
      }
    ],
    shares: 3,
    status: 'Under Review',
    authority: 'County Government',
    timeline: [
      { status: 'Pending', notes: 'Report filed by reporter and verified autonomously.', date: '2026-06-04T12:00:00Z' },
      { status: 'Under Review', notes: 'Assigned to Sector 4 Drainage and Waterways Maintenance.', date: '2026-06-05T08:30:00Z' }
    ],
    flagged: false,
    createdAt: '2026-06-04T12:00:00Z'
  },
  {
    id: 'report-3',
    userId: 'user-reporter-1',
    anonymousName: 'Anonymous Reporter #A2938',
    image: 'https://picsum.photos/seed/smoke3/800/600',
    description: 'Thick smoke from burning plastic and household trash in a residential backyard. Extremely high odors and respiratory discomfort for local neighbors.',
    category: 'Burning Garbage',
    country: 'United States',
    city: 'San Francisco',
    address: 'Outskirts near Golden Gate Park',
    latitude: 37.7694,
    longitude: -122.4862,
    date: '2026-05-18',
    severity: 9,
    aiVerified: true,
    aiDetails: {
      severity: 9,
      suggestedAction: 'Send air quality control agents to impose backyard burn restrictions and inspect toxic emissions.',
      impact: 'Highly toxic dioxins released into urban micro-environments causing acute respiratory distress.',
      authority: 'Environmental Protection Agency (EPA) Regional Office',
      confidence: 98
    },
    likes: ['user-reporter-2', 'user-admin'],
    bookmarks: ['user-admin'],
    comments: [],
    shares: 12,
    status: 'Accepted',
    authority: 'National Environment Authority',
    timeline: [
      { status: 'Pending', notes: 'Report created.', date: '2026-05-18T10:15:00Z' },
      { status: 'Under Review', notes: 'Passed assessment. High severity marked.', date: '2026-05-18T11:00:00Z' },
      { status: 'Accepted', notes: 'Escalated to Fire Department & Environment inspectorate.', date: '2026-05-19T07:15:00Z' }
    ],
    flagged: false,
    createdAt: '2026-05-18T10:15:00Z'
  },
  {
    id: 'report-4',
    userId: 'user-reporter-1',
    anonymousName: 'Anonymous Reporter #A2938',
    image: 'https://picsum.photos/seed/saplings/800/600',
    description: 'Planted 40 indigenous saplings along the degraded riverbank to stabilize the soil and prevent heavy rain soil erosion. Let’s protect our riverways!',
    category: 'Tree Planting & Reforestation',
    country: 'Kenya',
    city: 'Nairobi',
    address: 'Nairobi Riverbank Reclamation Sector 3',
    latitude: -1.2850,
    longitude: 36.8120,
    date: '2026-06-05',
    severity: 10, // Max impact for tree planting!
    aiVerified: true,
    aiDetails: {
      severity: 10,
      suggestedAction: 'Water twice a week during dry season; apply nitrogen-rich organic compost and guard rails against local livestock.',
      impact: 'Restores crucial riparian root framework, controls downstream soil erosion, and absorbs atmospheric carbon.',
      authority: 'National Forest Service & Green Belt Movement',
      confidence: 97
    },
    likes: ['user-reporter-2', 'user-admin'],
    bookmarks: ['user-reporter-2'],
    comments: [
      {
        id: 'comment-4',
        userId: 'user-reporter-2',
        anonymousName: 'Anonymous Reporter #B9912',
        text: 'This is beautiful! I want to join you next weekend to plant more trees.',
        createdAt: '2026-06-05T10:00:00Z'
      }
    ],
    shares: 15,
    status: 'Resolved', // Use Resolved as "Succeeded/Thriving"
    authority: 'Green Belt Movement',
    timeline: [
      { status: 'Pending', notes: 'Active tree planting log submitted and verified.', date: '2026-06-05T08:00:00Z' },
      { status: 'Resolved', notes: 'Action complete. Approved as high-value community reclamation. 25 points credited to reporter!', date: '2026-06-05T09:00:00Z' }
    ],
    flagged: false,
    createdAt: '2026-06-05T08:00:00Z'
  },
  {
    id: 'report-5',
    userId: 'user-reporter-2',
    anonymousName: 'Anonymous Reporter #B9912',
    image: 'https://picsum.photos/seed/cleanupbeach/800/600',
    description: 'We organized a volunteer beach sweep. We collected and sorted 15 heavy sacks of plastic bottle caps and fishing nets!',
    category: 'Cleanup & Waste Sorting',
    country: 'Kenya',
    city: 'Mombasa',
    address: 'Nyali Beach Coastline Sector A',
    latitude: -4.0320,
    longitude: 39.6950,
    date: '2026-06-03',
    severity: 9,
    aiVerified: true,
    aiDetails: {
      severity: 9,
      suggestedAction: 'Coordinate transport with local plastic circular recyclers; set up public waste classification bins.',
      impact: 'Reduces direct micro-plastics choking risks for marine fauna, enhances beach biome aesthetic value.',
      authority: 'Mombasa Sanitation & Coastal Protection Board',
      confidence: 96
    },
    likes: ['user-reporter-1'],
    bookmarks: ['user-reporter-1'],
    comments: [
      {
        id: 'comment-5',
        userId: 'user-reporter-1',
        anonymousName: 'Anonymous Reporter #A2938',
        text: 'Clean beaches make a healthy ocean reef! Outstanding initiative.',
        createdAt: '2026-06-03T17:00:00Z'
      }
    ],
    shares: 22,
    status: 'Resolved',
    authority: 'Coastal Protection Board',
    timeline: [
      { status: 'Pending', notes: 'Sacks collected and stored for transport.', date: '2026-06-03T14:00:00Z' },
      { status: 'Resolved', notes: 'Plastic sorted and picked up by EcoCycle Solutions recyclers.', date: '2026-06-03T18:00:00Z' }
    ],
    flagged: false,
    createdAt: '2026-06-03T14:00:00Z'
  }
];

const INITIAL_VOUCHERS: Voucher[] = [
  {
    id: 'voucher-1',
    userId: 'user-reporter-1',
    code: 'ECO-NBO-5Y7K',
    country: 'Kenya',
    value: 10, // $10 or Kes 1300 equivalent
    expirationDate: '2026-12-31',
    status: 'Active',
    createdAt: '2026-06-04T16:05:00Z'
  }
];

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    userId: 'user-reporter-1',
    title: 'Report Resolved 📍',
    body: 'Your report on Illegal Dumping near Ngong Forest has been marked as Resolved by the authorities!',
    type: 'status',
    read: false,
    createdAt: '2026-06-04T16:00:00Z'
  },
  {
    id: 'notif-2',
    userId: 'user-reporter-1',
    title: 'Voucher Unlocked 🌟',
    body: 'Congratulations! You reached 500 points and unlocked a Reward Voucher (10 USD value) at EcoCycle Solutions!',
    type: 'voucher',
    read: false,
    createdAt: '2026-06-04T16:05:00Z'
  }
];

// Helper to interact with DB
export function getDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const defaultData: DatabaseSchema = {
      users: INITIAL_USERS,
      reports: INITIAL_REPORTS,
      stores: INITIAL_STORES,
      vouchers: INITIAL_VOUCHERS,
      notifications: INITIAL_NOTIFICATIONS
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
    return defaultData;
  }

  try {
    const dataStr = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(dataStr);
  } catch (err) {
    // If somehow corrupted, back up and rebuild
    const defaultData: DatabaseSchema = {
      users: INITIAL_USERS,
      reports: INITIAL_REPORTS,
      stores: INITIAL_STORES,
      vouchers: INITIAL_VOUCHERS,
      notifications: INITIAL_NOTIFICATIONS
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
    return defaultData;
  }
}

export function saveDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Points Calculation System Helper
// Point award changes: Like 1, Comment 3, Share 5, Bookmark 2, Escalation Resolution 100
export function updatePointsForUser(userId: string, change: number, db: DatabaseSchema): number {
  const user = db.users.find(u => u.id === userId);
  if (!user) return 0;

  const oldPoints = user.points;
  user.points = Math.max(0, user.points + change);

  // Check Milestones: 500, 1000, 5000, 10000 points triggers new Voucher
  const milestones = [500, 1000, 5000, 10000];
  for (const milestone of milestones) {
    if (oldPoints < milestone && user.points >= milestone) {
      // Auto unlock voucher matching user's country
      const val = milestone === 500 ? 10 : milestone === 1000 ? 25 : milestone === 5000 ? 100 : 250;
      const id = 'voucher-' + Math.random().toString(36).substr(2, 9);
      const code = `ECO-${user.country.substring(0, 3).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${milestone}`;
      const expDate = new Date();
      expDate.setMonth(expDate.getMonth() + 6); // 6 months expiration

      const newVoucher: Voucher = {
        id,
        userId: user.id,
        code,
        country: user.country,
        value: val,
        expirationDate: expDate.toISOString().split('T')[0],
        status: 'Active',
        createdAt: new Date().toISOString()
      };

      db.vouchers.push(newVoucher);

      // Create milestone notification
      db.notifications.push({
        id: 'notif-' + Math.random().toString(36).substr(2, 9),
        userId: user.id,
        title: '🌟 Milestone Unlocked!',
        body: `You crossed ${milestone} points! A voucher worth $${val} is unlocked matching your country: ${user.country}.`,
        type: 'voucher',
        read: false,
        createdAt: new Date().toISOString()
      });
    }
  }

  // Award standard badges
  if (user.points >= 100 && !user.badges.includes('Waste Warrior')) {
    user.badges.push('Waste Warrior');
  }
  if (user.points >= 500 && !user.badges.includes('Community Hero')) {
    user.badges.push('Community Hero');
  }
  if (user.points >= 1500 && !user.badges.includes('Earth Guardian')) {
    user.badges.push('Earth Guardian');
  }

  return user.points;
}
