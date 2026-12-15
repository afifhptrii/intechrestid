/* ==========================================================================
   Intechrest Indonesia — storage.js
   Data layer: localStorage persistence + demo seed data.
   NOTE: localStorage is browser-local and for DEMO purposes only.
   It is NOT suitable for production (no multi-user sync, no backup).
   ========================================================================== */
(function () {
  'use strict';

  var PREFIX = 'intechrest_';
  var DATA_VERSION = 1;

  var KEYS = {
    services: PREFIX + 'services',
    portfolio: PREFIX + 'portfolio',
    microblog: PREFIX + 'microblog',
    bookings: PREFIX + 'bookings',
    customers: PREFIX + 'customers',
    session: PREFIX + 'session',
    meta: PREFIX + 'meta'
  };

  /* ------------------------------------------------------------------ */
  /* Booking status catalogue (8 states)                                 */
  /* ------------------------------------------------------------------ */
  var BOOKING_STATUSES = [
    { value: 'new_request',    label: 'New Request',   color: '#4A7BA6' },
    { value: 'under_review',  label: 'Under Review',  color: '#B5893A' },
    { value: 'discussion',    label: 'Discussion',    color: '#4E9B8F' },
    { value: 'quotation_sent',label: 'Quotation Sent', color: '#7B6BA8' },
    { value: 'approved',      label: 'Approved',      color: '#4E8B57' },
    { value: 'in_development',label: 'In Development',color: '#C97B3D' },
    { value: 'completed',     label: 'Completed',     color: '#3A7D6E' },
    { value: 'rejected',      label: 'Rejected',      color: '#B5494A' }
  ];

  var BUDGET_OPTIONS = [
    'Under IDR 5 million',
    'IDR 5 - 15 million',
    'IDR 15 - 50 million',
    'IDR 50 - 150 million',
    'Above IDR 150 million',
    'Not sure yet - need advice'
  ];

  /* ------------------------------------------------------------------ */
  /* Low-level read / write                                               */
  /* ------------------------------------------------------------------ */
  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null || raw === undefined) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      console.warn('[Store] read failed for', key, e);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn('[Store] write failed for', key, e);
      if (window.Components && Components.toast) {
        Components.toast('Storage write failed — browser storage may be full or blocked.', 'error');
      }
      return false;
    }
  }

  function remove(key) {
    try { window.localStorage.removeItem(key); } catch (e) { /* noop */ }
  }

  /* ------------------------------------------------------------------ */
  /* Seed data — services (6 categories)                                  */
  /* ------------------------------------------------------------------ */
  function seedServices() {
    return [
      {
        id: 'website-development',
        name: 'Website Development',
        icon: 'globe',
        tagline: 'Fast, elegant, conversion-focused websites built on clean code.',
        description: 'From polished company profiles to fully custom web platforms. We plan, design, build and launch websites that load fast, rank well and turn visitors into customers — with analytics and SEO baked in from day one.',
        featured: true,
        order: 1,
        subServices: [
          { name: 'Company Profile Website', description: 'A polished 5-10 page website that builds trust and converts visitors.', price: 'From IDR 7.5 jt' },
          { name: 'Custom E-Commerce Platform', description: 'Tailored storefronts with payments, shipping and inventory built in.', price: 'From IDR 25 jt' },
          { name: 'High-Converting Landing Page', description: 'Focused single-page experiences for campaigns and launches.', price: 'From IDR 4 jt' },
          { name: 'Web App & Dashboard Development', description: 'Internal tools, client portals and data dashboards.', price: 'From IDR 30 jt' },
          { name: 'Website Maintenance & Redesign', description: 'Refresh an outdated site or keep a live one healthy.', price: 'From IDR 2 jt / month' }
        ]
      },
      {
        id: 'mobile-development',
        name: 'Mobile App Development',
        icon: 'smartphone',
        tagline: 'Native-feel apps for Android and iOS, shipped to the stores.',
        description: 'We design and build mobile products that feel effortless: smooth onboarding, offline-tolerant data, push notifications and store-ready releases — plus guidance through the publishing process.',
        featured: false,
        order: 2,
        subServices: [
          { name: 'Android App Development', description: 'Kotlin-native apps built for performance and long-term maintenance.', price: 'From IDR 60 jt' },
          { name: 'iOS App Development', description: 'Swift apps designed to pass App Store review the first time.', price: 'From IDR 60 jt' },
          { name: 'Cross-Platform Apps', description: 'Flutter / React Native — one codebase, both stores.', price: 'From IDR 55 jt' },
          { name: 'App Publishing & Store Optimization', description: 'Listings, screenshots and rollout strategy for both stores.', price: 'From IDR 3 jt' }
        ]
      },
      {
        id: 'desktop-development',
        name: 'Desktop Application Development',
        icon: 'monitor',
        tagline: 'Reliable desktop tools for operations that can not live in a browser.',
        description: 'POS systems, inventory, reporting and workflow software for Windows, macOS and cross-platform runtimes — engineered for stability, offline use and years of low-maintenance service.',
        featured: false,
        order: 3,
        subServices: [
          { name: 'Windows Desktop Applications', description: '.NET / WPF business tools with reporting and export.', price: 'From IDR 35 jt' },
          { name: 'Cross-Platform Desktop Apps', description: 'Electron / Tauri apps that run on Windows and macOS.', price: 'From IDR 40 jt' },
          { name: 'POS & Inventory Systems', description: 'Cashier, stock and supplier modules for retail operations.', price: 'From IDR 45 jt' }
        ]
      },
      {
        id: 'ui-ux-design',
        name: 'UI / UX Design',
        icon: 'pen',
        tagline: 'Interfaces people understand in the first five seconds.',
        description: 'Research-driven design: we map user journeys, prototype early, test the flows that matter and hand developers a pixel-accurate, token-based design system instead of loose mockups.',
        featured: false,
        order: 4,
        subServices: [
          { name: 'User Research & Personas', description: 'Interviews and field notes turned into design decisions.', price: 'From IDR 12 jt' },
          { name: 'Wireframing & Interactive Prototypes', description: 'Clickable flows validated before a line of code is written.', price: 'From IDR 10 jt' },
          { name: 'Design Systems & UI Kits', description: 'Tokens, components and docs that scale with your product.', price: 'From IDR 20 jt' },
          { name: 'UX Audit & Redesign', description: 'Find the friction in your existing product, then fix it.', price: 'From IDR 8 jt' }
        ]
      },
      {
        id: 'it-consulting',
        name: 'IT Consulting & Cybersecurity',
        icon: 'shield',
        tagline: 'Straight answers on infrastructure, risk and security.',
        description: 'Practical guidance for growing businesses: audits, hardening and incident-ready policies. We speak both business and engineering — no FUD, just prioritized fixes you can actually afford.',
        featured: false,
        order: 5,
        subServices: [
          { name: 'IT Infrastructure Audit', description: 'Map what you own, find single points of failure, plan fixes.', price: 'From IDR 10 jt' },
          { name: 'Network Setup & Hardening', description: 'Office networks, VLANs, Wi-Fi and remote access done right.', price: 'From IDR 15 jt' },
          { name: 'Penetration Testing (Scoped)', description: 'Web app / network testing with a prioritized report.', price: 'From IDR 25 jt' },
          { name: 'Security Policy & Compliance Advisory', description: 'Policies, access control and ISO 27001 readiness.', price: 'From IDR 18 jt' },
          { name: 'Managed IT Support', description: 'Ongoing support retainer with response SLAs.', price: 'From IDR 5 jt / month' }
        ]
      },
      {
        id: 'iot-development',
        name: 'IoT Development',
        icon: 'chip',
        tagline: 'From sensor to dashboard — connected systems that just work.',
        description: 'Hardware prototyping, firmware, connectivity and the dashboards on top. Whether it is a smart factory pilot or a 40-vehicle tracker network, we build the whole chain so the data is trustworthy.',
        featured: false,
        order: 6,
        subServices: [
          { name: 'Hardware Prototyping & Firmware', description: 'ESP32 / Arduino prototyping with production-ready firmware.', price: 'From IDR 20 jt' },
          { name: 'Smart Home & Factory Dashboards', description: 'Real-time monitoring, alerts and historical reports.', price: 'From IDR 30 jt' },
          { name: 'Sensor Network Deployment', description: 'Multi-node sensor networks for environment or machinery.', price: 'From IDR 25 jt' },
          { name: 'IoT Gateway & Cloud Integration', description: 'MQTT, gateways and cloud pipelines that scale.', price: 'From IDR 28 jt' }
        ]
      }
    ];
  }

  /* ------------------------------------------------------------------ */
  /* Seed data — portfolio                                                */
  /* ------------------------------------------------------------------ */
  function seedPortfolio() {
    return [
      {
        id: 'pf-001',
        title: 'Kopi Kita — Digital Ordering Platform',
        category: 'website-development',
        year: 2026,
        client: 'Kopi Kita Coffee House',
        summary: 'Online ordering and membership for a 9-outlet coffee chain.',
        description: 'A custom ordering platform with outlet picker, loyalty tiers and kitchen display integration. Order volume grew 38% within four months of launch, and the membership base doubled without a single discount campaign.',
        stack: ['Vanilla JS', 'Node.js', 'PostgreSQL'],
        image: 'assets/images/project-kopi.svg',
        featured: true,
        status: 'published'
      },
      {
        id: 'pf-002',
        title: 'Sagara Logistics — Fleet IoT Tracker',
        category: 'iot-development',
        year: 2025,
        client: 'Sagara Trans Logistik',
        summary: 'Real-time vehicle telemetry for a 40-truck fleet.',
        description: 'ESP32 telemetry units stream GPS, fuel and engine data over MQTT to a live dashboard with geofencing alerts and daily reports. Dispatch response time dropped from hours to minutes.',
        stack: ['ESP32', 'MQTT', 'Vue.js'],
        image: 'assets/images/project-sagara.svg',
        featured: true,
        status: 'published'
      },
      {
        id: 'pf-003',
        title: 'Bumi Makmur — Agri POS & Inventory',
        category: 'desktop-development',
        year: 2025,
        client: 'Bumi Makmur Agri',
        summary: 'Offline-first cashier and stock system for 12 branches.',
        description: 'A .NET desktop system that keeps selling when the internet drops, syncs stock nightly and exports accountant-ready reports. Stock discrepancies fell by 81% in the first quarter.',
        stack: ['C# .NET', 'SQLite', 'REST API'],
        image: 'assets/images/project-bumimakmur.svg',
        featured: false,
        status: 'published'
      },
      {
        id: 'pf-004',
        title: 'SehatQu — Telehealth Mobile App',
        category: 'mobile-development',
        year: 2025,
        client: 'SehatQu Clinics',
        summary: 'Video consultations and e-prescriptions for a clinic network.',
        description: 'A Flutter app with WebRTC video consultations, digital prescriptions and medicine delivery tracking. Built HIPAA-minded privacy defaults and a clinician-side scheduling web view.',
        stack: ['Flutter', 'Firebase', 'WebRTC'],
        image: 'assets/images/project-sehatqu.svg',
        featured: true,
        status: 'published'
      },
      {
        id: 'pf-005',
        title: 'Arka Studio — Design System',
        category: 'ui-ux-design',
        year: 2026,
        client: 'Arka Studio',
        summary: 'A token-based design system for a growing creative studio.',
        description: 'Research, wireframes and a full token-based UI kit with component documentation. The studio now ships client sites 30% faster because every screen starts from the same system.',
        stack: ['Figma', 'Design Tokens', 'Storybook'],
        image: 'assets/images/project-arka.svg',
        featured: false,
        status: 'published'
      },
      {
        id: 'pf-006',
        title: 'Danara Capital — Security Hardening',
        category: 'it-consulting',
        year: 2024,
        client: 'Danara Capital',
        summary: 'Scoped penetration test and 90-day hardening roadmap.',
        description: 'A scoped penetration test across their web apps and office network, followed by a prioritized 90-day hardening roadmap. All critical findings closed within 6 weeks, verified by re-test.',
        stack: ['Kali Linux', 'Nmap', 'ISO 27001 Mapping'],
        image: 'assets/images/project-danara.svg',
        featured: false,
        status: 'published'
      }
    ];
  }

  /* ------------------------------------------------------------------ */
  /* Seed data — microblog                                                 */
  /* ------------------------------------------------------------------ */
  function seedMicroblog() {
    return [
      {
        id: 'mb-01',
        title: 'Why we prototype before we code',
        tag: 'Process',
        date: '2026-11-28',
        readMinutes: 4,
        author: 'Rendi Anwar, Principal Engineer',
        excerpt: 'A clickable prototype costs a fraction of a sprint — and saves weeks. Here is how we decide when prototyping is worth it.',
        content: 'Every change made in code costs more than the same change made in a prototype. That is the whole argument, but in practice it changes how projects run.\n\nBefore we write production code for anything with a new interaction pattern, we build a clickable prototype — even a rough one. We watch three things: where users hesitate, where they invent their own workaround, and where they succeed without our help. Those three signals decide what the first sprint actually builds.\n\nThe rule of thumb we use: if a screen is new to the team OR new to the user, prototype it. If both have seen it a hundred times, code it straight away.',
        status: 'published'
      },
      {
        id: 'mb-02',
        title: '5 signs your business needs a custom dashboard',
        tag: 'Product',
        date: '2026-11-14',
        readMinutes: 5,
        author: 'Sinta Kurnia, Product Lead',
        excerpt: 'Spreadsheets are great — until they quietly become the product. Five signals we look for before recommending a build.',
        content: 'We are usually the last people to recommend a custom build when a spreadsheet would do. But there are signals that the spreadsheet era of a business is ending.\n\n(1) The same numbers are re-typed in more than one place. (2) Somebody has a job title that is basically "updates the sheet". (3) Decisions wait for a person, not a number. (4) Nobody trusts the total anymore. (5) You are exporting more than importing.\n\nIf three of those sound familiar, a lightweight internal dashboard usually pays for itself within a quarter.',
        status: 'published'
      },
      {
        id: 'mb-03',
        title: 'Design tokens: how small decisions scale design',
        tag: 'Design',
        date: '2026-10-30',
        readMinutes: 3,
        author: 'Sinta Kurnia, Product Lead',
        excerpt: 'One place for color, spacing and type decisions — and your whole product stops drifting apart.',
        content: 'A design token is a named decision: "color-action-primary is terracotta" instead of "that orange-ish button color". Nothing more magical than that.\n\nThe value shows up over time. When the action color changes, it changes everywhere — the app, the marketing site, the email templates. When a new developer joins, the answer to "which spacing?" is a lookup, not a Slack thread.\n\nThis site itself runs on a small token set. Start with 15-20 tokens: color, spacing, radius, type scale. Resist the urge to tokenize everything in week one.',
        status: 'published'
      },
      {
        id: 'mb-04',
        title: 'IoT in F&B: from sensors to savings',
        tag: 'IoT',
        date: '2026-10-12',
        readMinutes: 4,
        author: 'Bagas Pratama, IoT Engineer',
        excerpt: 'Cold-chain monitoring sounds like enterprise overkill — until you quantify one night of failed freezers.',
        content: 'For a restaurant group we instrumented 14 cold storage units with temperature sensors and a simple alert rules engine. The hardware bill was smaller than one lost Saturday of stock.\n\nThe interesting part was not the sensors — it was the report after a month. Temperature drift patterns revealed two units aging toward failure, and maintenance was scheduled before anything spoiled. Predictive savings from boring, well-placed sensors.\n\nLesson: start with the alert you would pay money to receive, then add sensing around it.',
        status: 'published'
      },
      {
        id: 'mb-05',
        title: 'The security checklist every new website gets',
        tag: 'Security',
        date: '2026-09-25',
        readMinutes: 3,
        author: 'Rendi Anwar, Principal Engineer',
        excerpt: 'HTTPS, updates, backups, admin hygiene. The boring four that prevent almost all of the incidents we get called into.',
        content: 'When we are called into a post-incident cleanup, the cause is almost never exotic. It is one of the boring four being skipped.\n\n1. HTTPS with an auto-renewing certificate. 2. A real update routine for CMS / dependencies — calendarized, not "when we remember". 3. Backups that are tested by actually restoring one. 4. Admin hygiene: no shared passwords, 2FA on hosting and registrar accounts.\n\nEvery site we launch ships with this checklist ticked. It is the cheapest insurance in software.',
        status: 'published'
      }
    ];
  }

  /* ------------------------------------------------------------------ */
  /* Seed data — bookings                                                  */
  /* ------------------------------------------------------------------ */
  function seedBookings() {
    return [
      {
        id: 'INT-2026-K4M2P',
        createdAt: '2026-09-12T09:24:00',
        updatedAt: '2026-11-30T10:00:00',
        fullName: 'Rina Pratiwi',
        email: 'rina@kopikita.id',
        whatsapp: '+62 812-8000-4521',
        company: 'Kopi Kita Coffee House',
        categories: ['website-development', 'ui-ux-design'],
        projectName: 'Kopi Kita Online Store v2',
        description: 'Revamp our ordering platform with membership tiers, outlet picker and a kitchen display view.',
        budget: 'IDR 15 - 50 million',
        deadline: '2027-02-28',
        notes: 'Prefer a staging demo before the Ramadan peak season.',
        status: 'completed',
        internalNotes: 'Delivered ahead of schedule. Client renewed the maintenance retainer.'
      },
      {
        id: 'INT-2026-Q8VX3',
        createdAt: '2026-10-05T14:12:00',
        updatedAt: '2026-12-01T09:30:00',
        fullName: 'Bagus Wicaksono',
        email: 'bagus@sagaralogistics.co.id',
        whatsapp: '+62 813-2200-9917',
        company: 'Sagara Trans Logistik',
        categories: ['iot-development'],
        projectName: 'Fleet GPS Dashboard — Phase 1',
        description: 'Phase 1 of a live fleet dashboard: 40 trucks, geofencing alerts and daily trip reports.',
        budget: 'IDR 50 - 150 million',
        deadline: '2027-03-15',
        notes: 'Data should stay in our own AWS account.',
        status: 'in_development',
        internalNotes: 'Firmware rev C being flashed this week. Sprint 3 demo on Friday.'
      },
      {
        id: 'INT-2026-T2LN9',
        createdAt: '2026-11-02T11:05:00',
        updatedAt: '2026-11-20T16:40:00',
        fullName: 'Sari Dewi',
        email: 'sari.dewi@sehatqu.clinic',
        whatsapp: '+62 878-4512-0033',
        company: 'SehatQu Clinics',
        categories: ['mobile-development'],
        projectName: 'SehatQu v2 — Video Consult Improvements',
        description: 'Improve video consultation stability on weak networks and add medicine delivery tracking.',
        budget: 'IDR 15 - 50 million',
        deadline: '2027-02-10',
        notes: 'Needs compliance review for prescription features.',
        status: 'approved',
        internalNotes: 'Contract signed. Kickoff scheduled next Monday; compliance docs requested.'
      },
      {
        id: 'INT-2026-B7RC5',
        createdAt: '2026-11-18T08:41:00',
        updatedAt: '2026-12-05T13:15:00',
        fullName: 'Andi Nugraha',
        email: 'andi.nugraha@bumimakmur.co.id',
        whatsapp: '+62 856-7788-1240',
        company: 'Bumi Makmur Agri',
        categories: ['desktop-development'],
        projectName: 'Agri POS & Inventory Rollout',
        description: 'Roll out the POS and inventory system to 12 branches with migration from the legacy sheet.',
        budget: 'IDR 50 - 150 million',
        deadline: '2027-04-01',
        notes: 'Staff training on-site for 3 major branches.',
        status: 'quotation_sent',
        internalNotes: 'Quotation #Q-2026-118 sent 5 Dec. Follow up next week.'
      },
      {
        id: 'INT-2026-J5WQ8',
        createdAt: '2026-11-24T10:22:00',
        updatedAt: '2026-12-02T09:00:00',
        fullName: 'Maya Lestari',
        email: 'maya.lestari@arkastudio.design',
        whatsapp: '+62 811-2345-8890',
        company: '',
        categories: ['website-development'],
        projectName: 'Portfolio & Booking Site for Studio',
        description: 'A portfolio site with a project inquiry form similar to this one, for an interior studio.',
        budget: 'IDR 5 - 15 million',
        deadline: '2027-01-20',
        notes: 'Reference sites will be shared via WhatsApp.',
        status: 'discussion',
        internalNotes: 'Discovery call done. Sending 2 layout directions by Friday.'
      },
      {
        id: 'INT-2026-H3PD4',
        createdAt: '2026-11-28T15:33:00',
        updatedAt: '2026-11-29T11:10:00',
        fullName: 'Fajar Ramadhan',
        email: 'fajar.ramadhan@danara.co.id',
        whatsapp: '+62 812-9900-1122',
        company: 'Danara Capital',
        categories: ['it-consulting'],
        projectName: 'MVP Tech Stack & Security Consulting',
        description: 'Advise on tech stack and baseline security for a client-facing fintech MVP.',
        budget: 'IDR 15 - 50 million',
        deadline: '2027-01-31',
        notes: 'Board wants a written recommendation memo.',
        status: 'under_review',
        internalNotes: 'Checking team capacity for a 3-week advisory engagement.'
      },
      {
        id: 'INT-2026-Z9XF2',
        createdAt: '2026-12-08T09:58:00',
        updatedAt: '2026-12-08T09:58:00',
        fullName: 'Dewi Anggraini',
        email: 'dewi.anggraini@nusantaradigital.io',
        whatsapp: '+62 859-3344-7781',
        company: 'PT Nusantara Digital',
        categories: ['website-development'],
        projectName: 'Internal HR Portal (Employee Self-Service)',
        description: 'A web portal for leave requests, payslips and company announcements, with SSO login.',
        budget: 'IDR 50 - 150 million',
        deadline: '2027-05-01',
        notes: 'Must integrate with our existing SSO provider.',
        status: 'new_request',
        internalNotes: ''
      },
      {
        id: 'INT-2026-N2KS7',
        createdAt: '2026-10-15T13:07:00',
        updatedAt: '2026-10-16T10:45:00',
        fullName: 'Rudi Hartono',
        email: 'rudi.hartono@gmail.com',
        whatsapp: '+62 819-7766-5544',
        company: '',
        categories: ['mobile-development'],
        projectName: 'Ride-Hailing Clone App',
        description: 'An app like Gojek but for our town, with driver side and rider side.',
        budget: 'Under IDR 5 million',
        deadline: '2027-01-05',
        notes: 'Hoping to launch before New Year.',
        status: 'rejected',
        internalNotes: 'Out of scope for the current team and budget; suggested a phased MVP instead.'
      }
    ];
  }

  /* ------------------------------------------------------------------ */
  /* Customers (derived from bookings)                                     */
  /* ------------------------------------------------------------------ */
  function rebuildCustomersFrom(bookings) {
    var map = {};
    var list = [];
    bookings.forEach(function (b) {
      var key = (b.email || '').toLowerCase();
      if (!key) return;
      if (map[key]) {
        var c = map[key];
        c.requests += 1;
        c.lastActivity = b.createdAt > c.lastActivity ? b.createdAt : c.lastActivity;
        if (!c.company && b.company) c.company = b.company;
        if (!c.whatsapp && b.whatsapp) c.whatsapp = b.whatsapp;
      } else {
        var cust = {
          id: 'cu-' + (list.length + 1).toString().padStart(3, '0'),
          name: b.fullName,
          email: b.email,
          whatsapp: b.whatsapp || '',
          company: b.company || '',
          requests: 1,
          firstSeen: b.createdAt,
          lastActivity: b.createdAt
        };
        map[key] = cust;
        list.push(cust);
      }
    });
    return list;
  }

  /* ------------------------------------------------------------------ */
  /* Collection helpers                                                    */
  /* ------------------------------------------------------------------ */
  var COLLECTIONS = ['services', 'portfolio', 'microblog', 'bookings', 'customers'];

  function get(collection) {
    if (KEYS[collection] === undefined) throw new Error('Unknown collection: ' + collection);
    return read(KEYS[collection], []);
  }

  function save(collection, items) {
    write(KEYS[collection], items);
  }

  function find(collection, id) {
    return get(collection).filter(function (x) { return x.id === id; })[0] || null;
  }

  function upsert(collection, item) {
    var items = get(collection);
    if (!item.id) item.id = generateId(collection);
    var idx = items.findIndex(function (x) { return x.id === item.id; });
    if (idx >= 0) items[idx] = item; else items.push(item);
    save(collection, items);
    return item;
  }

  function removeItem(collection, id) {
    var items = get(collection);
    var next = items.filter(function (x) { return x.id !== id; });
    save(collection, next);
    return next.length !== items.length;
  }

  function generateId(collection) {
    var prefix = { services: 'svc', portfolio: 'pf', microblog: 'mb', bookings: 'INT', customers: 'cu' }[collection] || 'id';
    var rnd = Math.random().toString(36).slice(2, 7).toUpperCase();
    return prefix + '-' + Date.now().toString(36).toUpperCase() + '-' + rnd;
  }

  /* ------------------------------------------------------------------ */
  /* Booking-specific API                                                 */
  /* ------------------------------------------------------------------ */
  function generateBookingId() {
    var year = new Date().getFullYear();
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var rnd = '';
    for (var i = 0; i < 5; i++) rnd += alphabet[Math.floor(Math.random() * alphabet.length)];
    var id = 'INT-' + year + '-' + rnd;
    var taken = get('bookings').some(function (b) { return b.id === id; });
    return taken ? generateBookingId() : id;
  }

  function addBooking(data) {
    var booking = Object.assign({
      id: generateBookingId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'new_request',
      internalNotes: ''
    }, data);
    upsert('bookings', booking);
    upsertCustomerFromBooking(booking);
    return booking;
  }

  function updateBooking(id, patch) {
    var bookings = get('bookings');
    var idx = bookings.findIndex(function (b) { return b.id === id; });
    if (idx < 0) return null;
    bookings[idx] = Object.assign({}, bookings[idx], patch, { updatedAt: new Date().toISOString() });
    save('bookings', bookings);
    return bookings[idx];
  }

  function deleteBooking(id) {
    var removed = removeItem('bookings', id);
    if (removed) rebuildCustomers();
    return removed;
  }

  function upsertCustomerFromBooking(b) {
    if (!b.email) return;
    var customers = get('customers');
    var key = b.email.toLowerCase();
    var idx = customers.findIndex(function (c) { return (c.email || '').toLowerCase() === key; });
    if (idx >= 0) {
      customers[idx].name = b.fullName || customers[idx].name;
      customers[idx].whatsapp = b.whatsapp || customers[idx].whatsapp;
      customers[idx].company = b.company || customers[idx].company;
      customers[idx].requests = (customers[idx].requests || 0) + 1;
      customers[idx].lastActivity = new Date().toISOString();
    } else {
      customers.push({
        id: 'cu-' + (customers.length + 1).toString().padStart(3, '0'),
        name: b.fullName || 'Unknown',
        email: b.email,
        whatsapp: b.whatsapp || '',
        company: b.company || '',
        requests: 1,
        firstSeen: new Date().toISOString(),
        lastActivity: new Date().toISOString()
      });
    }
    save('customers', customers);
  }

  function rebuildCustomers() {
    save('customers', rebuildCustomersFrom(get('bookings')));
  }

  /* ------------------------------------------------------------------ */
  /* Session (demo auth — client-side only, NOT secure)                    */
  /* ------------------------------------------------------------------ */
  var DEMO_CREDENTIALS = { email: 'admin@intechrest.id', password: 'demo123' };

  var session = {
    get: function () { return read(KEYS.session, null); },
    set: function (v) { write(KEYS.session, v); },
    login: function (email, password) {
      return email.trim().toLowerCase() === DEMO_CREDENTIALS.email &&
             password === DEMO_CREDENTIALS.password;
    },
    logout: function () { remove(KEYS.session); },
    isAuthed: function () {
      var s = session.get();
      return !!(s && s.authenticated === true);
    }
  };

  /* ------------------------------------------------------------------ */
  /* Seed / reset / export / import                                        */
  /* ------------------------------------------------------------------ */
  function seed() {
    if (read(KEYS.services, null) === null) write(KEYS.services, seedServices());
    if (read(KEYS.portfolio, null) === null) write(KEYS.portfolio, seedPortfolio());
    if (read(KEYS.microblog, null) === null) write(KEYS.microblog, seedMicroblog());
    if (read(KEYS.bookings, null) === null) write(KEYS.bookings, seedBookings());
    if (read(KEYS.customers, null) === null) rebuildCustomers();
    write(KEYS.meta, { version: DATA_VERSION, seededAt: new Date().toISOString() });
  }

  function resetDemoData() {
    [KEYS.services, KEYS.portfolio, KEYS.microblog, KEYS.bookings, KEYS.customers].forEach(remove);
    seed();
  }

  function clearAllData() {
    Object.keys(KEYS).forEach(function (k) { remove(KEYS[k]); });
  }

  function exportData() {
    return {
      exportedAt: new Date().toISOString(),
      meta: read(KEYS.meta, null),
      services: get('services'),
      portfolio: get('portfolio'),
      microblog: get('microblog'),
      bookings: get('bookings'),
      customers: get('customers')
    };
  }

  function importData(json, opts) {
    if (!json || typeof json !== 'object') return { ok: false, error: 'Invalid file — not a JSON object.' };
    var applied = [];
    COLLECTIONS.forEach(function (c) {
      if (Array.isArray(json[c])) {
        save(c, json[c]);
        applied.push(c);
      }
    });
    if (!applied.length) return { ok: false, error: 'No valid collections (services, portfolio, microblog, bookings, customers) found.' };
    if (!read(KEYS.customers, null)) rebuildCustomers();
    return { ok: true, applied: applied };
  }

  function storageUsage() {
    var total = 0;
    var perKey = {};
    Object.keys(KEYS).forEach(function (name) {
      try {
        var raw = window.localStorage.getItem(KEYS[name]);
        var size = raw ? raw.length : 0;
        perKey[name] = size;
        total += size;
      } catch (e) { perKey[name] = 0; }
    });
    return { total: total, perKey: perKey, kb: (total / 1024).toFixed(1) + ' KB' };
  }

  /* ------------------------------------------------------------------ */
  /* Lookups                                                              */
  /* ------------------------------------------------------------------ */
  function statusMeta(value) {
    return BOOKING_STATUSES.filter(function (s) { return s.value === value; })[0] ||
      { value: value, label: value, color: '#8B865C' };
  }

  function categoryName(slug) {
    var s = find('services', slug);
    if (s) return s.name;
    var known = {
      'website-development': 'Website Development',
      'mobile-development': 'Mobile App Development',
      'desktop-development': 'Desktop Application Development',
      'ui-ux-design': 'UI / UX Design',
      'it-consulting': 'IT Consulting & Cybersecurity',
      'iot-development': 'IoT Development'
    };
    return known[slug] || slug;
  }

  function slugify(text) {
    return String(text || '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'item';
  }

  /* ------------------------------------------------------------------ */
  /* Public API                                                          */
  /* ------------------------------------------------------------------ */
  window.Store = {
    KEYS: KEYS,
    BOOKING_STATUSES: BOOKING_STATUSES,
    BUDGET_OPTIONS: BUDGET_OPTIONS,
    DEMO_CREDENTIALS: DEMO_CREDENTIALS,
    init: seed,
    get: get,
    save: save,
    find: find,
    upsert: upsert,
    remove: removeItem,
    generateId: generateId,
    slugify: slugify,
    addBooking: addBooking,
    updateBooking: updateBooking,
    deleteBooking: deleteBooking,
    rebuildCustomers: rebuildCustomers,
    session: session,
    statusMeta: statusMeta,
    categoryName: categoryName,
    exportData: exportData,
    importData: importData,
    resetDemoData: resetDemoData,
    clearAllData: clearAllData,
    storageUsage: storageUsage
  };
})();
