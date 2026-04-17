const {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  AlignmentType, Table, TableRow, TableCell,
  WidthType, BorderStyle, ShadingType,
  convertInchesToTwip, UnderlineType,
} = require('docx');
const fs = require('fs');

const FONT = 'Calibri';

// ─── helpers ────────────────────────────────────────────────────────────────
const sp = (n = 1) => new Paragraph({ text: '', spacing: { after: 160 * n } });

const h1 = (text) => new Paragraph({
  children: [new TextRun({ text, bold: true, size: 40, font: FONT, color: '1e3a5f' })],
  spacing: { before: 500, after: 240 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '2563eb', space: 4 } },
});

const h2 = (text) => new Paragraph({
  children: [new TextRun({ text, bold: true, size: 30, font: FONT, color: '2563eb' })],
  spacing: { before: 360, after: 160 },
});

const h3 = (text) => new Paragraph({
  children: [new TextRun({ text, bold: true, size: 26, font: FONT, color: '0d9488' })],
  spacing: { before: 240, after: 120 },
});

const h4 = (text) => new Paragraph({
  children: [new TextRun({ text, bold: true, size: 24, font: FONT, color: '374151' })],
  spacing: { before: 180, after: 80 },
});

const p = (text) => new Paragraph({
  children: [new TextRun({ text, size: 22, font: FONT, color: '111827' })],
  spacing: { after: 160 },
  alignment: AlignmentType.JUSTIFIED,
});

const b = (text, level = 0) => new Paragraph({
  children: [new TextRun({ text: `• ${text}`, size: 22, font: FONT, color: '111827' })],
  spacing: { after: 80 },
  indent: { left: 360 + level * 360 },
});

const num = (n, text) => new Paragraph({
  children: [
    new TextRun({ text: `${n}. `, bold: true, size: 22, font: FONT, color: '2563eb' }),
    new TextRun({ text, size: 22, font: FONT, color: '111827' }),
  ],
  spacing: { after: 100 },
  indent: { left: 360 },
});

const bp = (label, value) => new Paragraph({
  children: [
    new TextRun({ text: `${label}: `, bold: true, size: 22, font: FONT, color: '1e3a5f' }),
    new TextRun({ text: value, size: 22, font: FONT, color: '111827' }),
  ],
  spacing: { after: 100 },
});

const centered = (text, size = 26, color = '1e3a5f', bold = false) => new Paragraph({
  children: [new TextRun({ text, size, font: FONT, color, bold })],
  alignment: AlignmentType.CENTER,
  spacing: { after: 160 },
});

const hr = () => new Paragraph({
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' } },
  spacing: { before: 120, after: 120 },
});

const pb = () => new Paragraph({
  children: [new TextRun({ text: '', break: 1 })],
  pageBreakBefore: true,
  spacing: { after: 0 },
});

const code = (lines) => new Paragraph({
  children: lines.map((l, i) => new TextRun({
    text: l,
    size: 18,
    font: 'Courier New',
    color: '0f172a',
    break: i === 0 ? 0 : 1,
  })),
  shading: { type: ShadingType.CLEAR, color: 'f1f5f9', fill: 'f1f5f9' },
  spacing: { before: 100, after: 100 },
  indent: { left: 300, right: 300 },
});

const placeholder = (caption) => new Paragraph({
  children: [new TextRun({
    text: `[ Screenshot Placeholder: ${caption} ]`,
    size: 20, font: FONT, color: 'aaaaaa', italics: true,
  })],
  alignment: AlignmentType.CENTER,
  spacing: { before: 160, after: 60 },
  border: {
    top:    { style: BorderStyle.DASHED, size: 4, color: 'cccccc', space: 4 },
    bottom: { style: BorderStyle.DASHED, size: 4, color: 'cccccc', space: 4 },
    left:   { style: BorderStyle.DASHED, size: 4, color: 'cccccc', space: 4 },
    right:  { style: BorderStyle.DASHED, size: 4, color: 'cccccc', space: 4 },
  },
});

const caption = (text) => new Paragraph({
  children: [new TextRun({ text: `Fig: ${text}`, size: 20, font: FONT, color: '6b7280', italics: true })],
  alignment: AlignmentType.CENTER,
  spacing: { after: 200 },
});

const img = (title, cap) => [
  placeholder(title),
  caption(cap || title),
];

// ─── table ──────────────────────────────────────────────────────────────────
const tbl = (headers, rows) => {
  const colW = Math.floor(8800 / headers.length);

  const hRow = new TableRow({
    children: headers.map(h => new TableCell({
      children: [new Paragraph({
        children: [new TextRun({ text: h, bold: true, size: 20, font: FONT, color: 'ffffff' })],
        alignment: AlignmentType.CENTER,
      })],
      shading: { type: ShadingType.CLEAR, color: '1e3a5f', fill: '1e3a5f' },
      width: { size: colW, type: WidthType.DXA },
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
    })),
    tableHeader: true,
  });

  const dRows = rows.map((row, ri) => new TableRow({
    children: row.map(cell => new TableCell({
      children: [new Paragraph({
        children: [new TextRun({ text: String(cell), size: 20, font: FONT, color: '111827' })],
      })],
      shading: {
        type: ShadingType.CLEAR,
        color: ri % 2 === 0 ? 'f8fafc' : 'ffffff',
        fill:  ri % 2 === 0 ? 'f8fafc' : 'ffffff',
      },
      width: { size: colW, type: WidthType.DXA },
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
    })),
  }));

  return new Table({
    rows: [hRow, ...dRows],
    width: { size: 8800, type: WidthType.DXA },
    borders: {
      top:           { style: BorderStyle.SINGLE, size: 4, color: 'e2e8f0' },
      bottom:        { style: BorderStyle.SINGLE, size: 4, color: 'e2e8f0' },
      left:          { style: BorderStyle.SINGLE, size: 4, color: 'e2e8f0' },
      right:         { style: BorderStyle.SINGLE, size: 4, color: 'e2e8f0' },
      insideH:       { style: BorderStyle.SINGLE, size: 2, color: 'e2e8f0' },
      insideV:       { style: BorderStyle.SINGLE, size: 2, color: 'e2e8f0' },
    },
  });
};

// ═══════════════ COVER PAGE ══════════════════════════════════════════════════
function cover() {
  return [
    sp(6),
    centered('FINAL YEAR PROJECT REPORT', 52, '1e3a5f', true),
    centered('Academic Year 2025 – 2026', 26, '6b7280'),
    sp(1),
    hr(),
    sp(1),
    centered('Submitted in Partial Fulfilment of the Requirements for the', 24, '374151'),
    centered('Award of the Degree of Bachelor of Technology', 24, '374151'),
    centered('Department of Computer Science & Engineering', 24, '374151'),
    sp(2),
    centered('Technology Stack', 26, '2563eb', true),
    centered('React.js  ·  Node.js  ·  Express.js  ·  MySQL', 24, '6b7280'),
    sp(3),
    hr(),
    sp(1),
    centered('THREE PROJECTS COVERED IN THIS REPORT', 28, '1e3a5f', true),
    sp(1),
    centered('Project 1 :  Book-Basket  —  Online Book Store', 28, '2563eb', true),
    centered('Project 2 :  Exam-Ease  —  Online Examination System', 28, '0d9488', true),
    centered('Project 3 :  Venue-Vault  —  Venue Booking Platform', 28, '15803d', true),
    sp(4),
    hr(),
    sp(1),
    centered('2026', 28, '1e3a5f', true),
    pb(),
  ];
}

// ═══════════════ DECLARATION ═════════════════════════════════════════════════
function declaration() {
  return [
    h1('DECLARATION'),
    p('We hereby declare that the project entitled "Final Year Project Report — Book-Basket, Exam-Ease, ' +
      'and Venue-Vault" submitted to the Department of Computer Science & Engineering is a record of original ' +
      'work done by our team under the guidance of our project guide. This work has not been submitted ' +
      'elsewhere for the award of any degree or diploma.'),
    sp(2),
    p('Place: _________________________'),
    p('Date:  _________________________'),
    sp(2),
    h3('Student Signatures'),
    sp(),
    p('1.  Name: ____________________________   Reg. No.: ____________   Signature: _____________'),
    p('2.  Name: ____________________________   Reg. No.: ____________   Signature: _____________'),
    p('3.  Name: ____________________________   Reg. No.: ____________   Signature: _____________'),
    p('4.  Name: ____________________________   Reg. No.: ____________   Signature: _____________'),
    sp(2),
    hr(),
    sp(),
    h3('Certified By'),
    p('Project Guide Signature:  _____________________'),
    p('Name & Designation:       _____________________'),
    p('Department:               _____________________'),
    sp(),
    p('Head of Department Signature:  ___________________'),
    p('Name & Designation:            ___________________'),
    pb(),
  ];
}

// ═══════════════ CERTIFICATE ═════════════════════════════════════════════════
function certificate() {
  return [
    sp(4),
    centered('CERTIFICATE', 48, '1e3a5f', true),
    sp(2),
    hr(),
    sp(2),
    p('This is to certify that the project report titled "Final Year Project Report — Book-Basket, Exam-Ease, ' +
      'and Venue-Vault" has been submitted to the Department of Computer Science & Engineering in partial ' +
      'fulfilment of the requirements for the award of the Degree of Bachelor of Technology.'),
    sp(),
    p('The project has been carried out under my supervision and is a bonafide record of the work done ' +
      'by the students mentioned in the declaration. The results have not been submitted to any other ' +
      'university or institute for the award of any degree or diploma.'),
    sp(4),
    p('Project Guide:        _____________________________'),
    p('Name:                 _____________________________'),
    p('Designation:          _____________________________'),
    p('Date:                 _____________________________'),
    sp(2),
    p('Internal Examiner:    _____________________________'),
    sp(),
    p('External Examiner:    _____________________________'),
    pb(),
  ];
}

// ═══════════════ ACKNOWLEDGEMENT ═════════════════════════════════════════════
function acknowledgement() {
  return [
    h1('ACKNOWLEDGEMENT'),
    p('We sincerely thank our project guide for invaluable guidance, constant encouragement, and insightful ' +
      'feedback throughout the development of these three web applications.'),
    p('We are grateful to the Head of Department for providing the necessary facilities and resources. ' +
      'We also thank the faculty members for their moral support and expertise.'),
    p('Special thanks to our institution for providing computing infrastructure, library resources, ' +
      'and an environment conducive to learning and innovation.'),
    p('Finally, heartfelt thanks to our families and friends for their unwavering support ' +
      'and encouragement throughout the academic year.'),
    sp(2),
    p('The Project Team'),
    pb(),
  ];
}

// ═══════════════ ABSTRACT ════════════════════════════════════════════════════
function abstract() {
  return [
    h1('ABSTRACT'),
    p('This report documents three full-stack web applications developed as part of the Final Year Project ' +
      'submission. Each application addresses a distinct real-world domain and is built using a modern ' +
      'stack comprising React.js (frontend), Node.js with Express.js (backend), and MySQL (database). ' +
      'All three projects implement JWT-based authentication, role-based access control, and RESTful API architecture.'),
    sp(),
    h3('Project 1 — Book-Basket (Online Bookstore)'),
    p('Book-Basket is a feature-rich e-commerce platform for books. It supports user registration/login, ' +
      'dynamic book catalogue with category and keyword search, wishlist management, shopping cart, ' +
      'order placement with stock management, a review system, and a comprehensive admin panel.'),
    sp(),
    h3('Project 2 — Exam-Ease (Online Examination System)'),
    p('Exam-Ease is a role-based online examination platform supporting three user types: Admin, Examiner, ' +
      'and Student. Examiners create timed exams with MCQ, True/False, and Short-Answer questions. ' +
      'Students take exams in a controlled environment with a countdown timer. The system auto-grades ' +
      'objective answers and stores detailed proctoring logs.'),
    sp(),
    h3('Project 3 — Venue-Vault (Venue Booking Platform)'),
    p('Venue-Vault is a marketplace for discovering and booking event venues. Owners list properties ' +
      'with photos, amenities, and pricing. An admin approval workflow ensures quality control. ' +
      'Customers browse, filter, and book venues with conflict-free real-time slot checking. ' +
      'Owners manage bookings and receive in-app notifications.'),
    sp(),
    h3('Keywords'),
    p('React.js, Node.js, Express.js, MySQL, REST API, JWT Authentication, Role-Based Access Control, ' +
      'E-Commerce, Online Examination, Venue Booking, Full-Stack Web Development.'),
    pb(),
  ];
}

// ═══════════════ TABLE OF CONTENTS ═══════════════════════════════════════════
function toc() {
  const entries = [
    ['Declaration',                              'i'],
    ['Certificate',                              'ii'],
    ['Acknowledgement',                          'iii'],
    ['Abstract',                                 'iv'],
    ['Table of Contents',                        'v'],
    ['List of Figures',                          'vi'],
    ['Chapter 1 — Introduction & Overview',      '1'],
    ['  1.1  Background & Motivation',           '1'],
    ['  1.2  Problem Statement',                 '2'],
    ['  1.3  Project Objectives',                '3'],
    ['  1.4  Scope',                             '3'],
    ['  1.5  Development Methodology',           '4'],
    ['  1.6  Repository Structure',              '4'],
    ['Chapter 2 — Technology Stack',             '5'],
    ['  2.1  React.js + Vite (Frontend)',        '5'],
    ['  2.2  Node.js + Express.js (Backend)',    '6'],
    ['  2.3  MySQL (Database)',                  '7'],
    ['  2.4  Authentication & Security',         '8'],
    ['Chapter 3 — Project 1: Book-Basket',       '9'],
    ['  3.1  Introduction & Objectives',         '9'],
    ['  3.2  System Architecture',               '10'],
    ['  3.3  Features & Modules',                '11'],
    ['  3.4  Database Design',                   '17'],
    ['  3.5  API Reference',                     '19'],
    ['  3.6  UI Walkthrough',                    '22'],
    ['  3.7  Data Flow',                         '24'],
    ['  3.8  Test Cases',                        '25'],
    ['Chapter 4 — Project 2: Exam-Ease',         '27'],
    ['  4.1  Introduction & Objectives',         '27'],
    ['  4.2  System Architecture',               '28'],
    ['  4.3  Features & Modules',                '29'],
    ['  4.4  Database Design',                   '37'],
    ['  4.5  API Reference',                     '39'],
    ['  4.6  UI Walkthrough',                    '41'],
    ['  4.7  Proctoring System',                 '43'],
    ['  4.8  Test Cases',                        '44'],
    ['Chapter 5 — Project 3: Venue-Vault',       '46'],
    ['  5.1  Introduction & Objectives',         '46'],
    ['  5.2  System Architecture',               '47'],
    ['  5.3  Features & Modules',                '48'],
    ['  5.4  Database Design',                   '55'],
    ['  5.5  API Reference',                     '57'],
    ['  5.6  UI Walkthrough',                    '59'],
    ['  5.7  Booking Conflict Algorithm',        '61'],
    ['  5.8  Notification System',               '62'],
    ['  5.9  Test Cases',                        '63'],
    ['Chapter 6 — Comparative Analysis',         '65'],
    ['Chapter 7 — Conclusion & Future Scope',    '68'],
    ['Chapter 8 — References',                   '72'],
    ['Appendix A — Installation Guide',          '74'],
    ['Appendix B — Environment Variables',       '76'],
  ];

  const rows = entries.map(([title, pg]) => new TableRow({
    children: [
      new TableCell({
        children: [new Paragraph({
          children: [new TextRun({ text: title, size: 20, font: FONT, color: '111827' })],
        })],
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
                   left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
      }),
      new TableCell({
        children: [new Paragraph({
          children: [new TextRun({ text: pg, size: 20, font: FONT, color: '6b7280' })],
          alignment: AlignmentType.RIGHT,
        })],
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
                   left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
        width: { size: 800, type: WidthType.DXA },
      }),
    ],
  }));

  return [
    h1('TABLE OF CONTENTS'),
    new Table({ rows, width: { size: 8800, type: WidthType.DXA } }),
    pb(),
  ];
}

// ═══════════════ LIST OF FIGURES ═════════════════════════════════════════════
function lof() {
  const figs = [
    'Fig 3.1 — Book-Basket Project Folder Structure',
    'Fig 3.2 — Book-Basket System Architecture',
    'Fig 3.3 — Book-Basket Home Page',
    'Fig 3.4 — Book Catalogue Page',
    'Fig 3.5 — Book Detail Page',
    'Fig 3.6 — Shopping Cart Page',
    'Fig 3.7 — Checkout Page',
    'Fig 3.8 — Orders History Page',
    'Fig 3.9 — Wishlist Page',
    'Fig 3.10 — Admin Dashboard',
    'Fig 3.11 — Admin Books Management',
    'Fig 3.12 — Admin Orders Management',
    'Fig 3.13 — Book-Basket ER Diagram',
    'Fig 3.14 — Book-Basket Data Flow Diagram',
    'Fig 4.1 — Exam-Ease Project Folder Structure',
    'Fig 4.2 — Exam-Ease System Architecture',
    'Fig 4.3 — Exam-Ease Home Page',
    'Fig 4.4 — Student Dashboard',
    'Fig 4.5 — Exam Room Interface',
    'Fig 4.6 — Results Page',
    'Fig 4.7 — Examiner Dashboard',
    'Fig 4.8 — Create Exam Form',
    'Fig 4.9 — Question Manager',
    'Fig 4.10 — Exam-Ease Admin Dashboard',
    'Fig 4.11 — Admin Manage Exams',
    'Fig 4.12 — Exam-Ease ER Diagram',
    'Fig 4.13 — Proctoring Log Table',
    'Fig 5.1 — Venue-Vault Project Folder Structure',
    'Fig 5.2 — Venue-Vault System Architecture',
    'Fig 5.3 — Venue-Vault Home Page',
    'Fig 5.4 — Venue Listing Page',
    'Fig 5.5 — Venue Detail Page',
    'Fig 5.6 — Booking Form',
    'Fig 5.7 — Customer Dashboard',
    'Fig 5.8 — Owner Dashboard',
    'Fig 5.9 — Add Venue Form',
    'Fig 5.10 — Venue-Vault Admin Dashboard',
    'Fig 5.11 — Venue-Vault ER Diagram',
    'Fig 5.12 — Notification System Flow',
  ];

  return [
    h1('LIST OF FIGURES'),
    ...figs.map(f => new Paragraph({
      children: [
        new TextRun({ text: f.split(' — ')[0] + '  —  ', bold: true, size: 20, font: FONT, color: '2563eb' }),
        new TextRun({ text: f.split(' — ')[1], size: 20, font: FONT, color: '374151' }),
      ],
      spacing: { after: 80 },
    })),
    pb(),
  ];
}

// ═══════════════ CHAPTER 1 ════════════════════════════════════════════════════
function ch1() {
  return [
    h1('CHAPTER 1 — INTRODUCTION & PROJECT OVERVIEW'),

    h2('1.1 Background & Motivation'),
    p('The rapid growth of internet penetration and smartphone usage has transformed traditional industries ' +
      'ranging from retail commerce to education and event management. Web applications have become the ' +
      'primary medium through which businesses deliver services to customers. Today, a well-designed, ' +
      'full-stack web application can serve thousands of users simultaneously while providing real-time ' +
      'data processing, secure transactions, and intuitive user experiences.'),
    p('This final-year project bundle addresses three such domains — book retail, online examination, and ' +
      'venue booking — each with a traditional workflow that benefits enormously from digitisation. The ' +
      'three projects collectively demonstrate the breadth of full-stack web development skills acquired ' +
      'during the undergraduate programme.'),

    h2('1.2 Problem Statement'),
    p('Despite technological advances, many small and medium bookstores still rely on physical catalogues ' +
      'and manual billing. Educational institutions continue to conduct paper-based examinations that are ' +
      'costly, time-consuming, and prone to malpractice. Similarly, venue booking often involves phone ' +
      'calls, emails, and manual record-keeping, leading to double bookings and poor customer experience.'),
    p('The three projects solve these problems:'),
    b('Book-Basket eliminates manual catalogues by providing a digital bookstore with smart search, personalised wishlists, and automated order management.'),
    b('Exam-Ease replaces paper exams with a secure, time-bound, role-based online examination platform with automated grading.'),
    b('Venue-Vault replaces phone-and-paper booking workflows with a real-time venue discovery and booking platform with conflict detection.'),

    h2('1.3 Project Objectives'),
    num(1, 'Develop a scalable, production-ready full-stack web application architecture using React.js, Node.js, Express.js, and MySQL.'),
    num(2, 'Implement secure authentication using JSON Web Tokens (JWT) with bcrypt password hashing.'),
    num(3, 'Design normalised relational database schemas for efficient data storage and retrieval.'),
    num(4, 'Build RESTful APIs following best practices for stateless communication.'),
    num(5, 'Implement role-based access control (RBAC) to ensure data security across multiple user types.'),
    num(6, 'Create responsive, accessible user interfaces that work on desktop and mobile browsers.'),
    num(7, 'Demonstrate full software development lifecycle: requirement → design → implementation → testing → documentation.'),

    h2('1.4 Scope'),
    tbl(
      ['Attribute', 'Book-Basket', 'Exam-Ease', 'Venue-Vault'],
      [
        ['Domain',       'E-Commerce (Books)', 'EdTech / Examination',   'Hospitality / Events'],
        ['User Roles',   'User, Admin',         'Student, Examiner, Admin','Customer, Owner, Admin'],
        ['Backend Port', '5001',                '5002',                   '5003'],
        ['Database',     'bookbasket',          'examease',               'venuevault'],
        ['Key Feature',  'Cart & Orders',       'Proctored Exam Room',    'Conflict-Free Booking'],
        ['Payment',      'COD / Online (mock)', 'N/A',                    'Per-day Pricing'],
      ]
    ),

    h2('1.5 Development Methodology'),
    p('An Agile-inspired iterative approach was followed. Each project was broken into vertical feature ' +
      'slices, built and tested one at a time. The projects are housed in a single monorepo directory ' +
      '(final-year-project/) with three separate project folders.'),
    p('Development phases:'),
    b('Phase 1: Requirement Analysis and System Design (ER Diagrams, Wireframes, API Specification)'),
    b('Phase 2: Backend Development (Express server, database schema, API routes, middleware)'),
    b('Phase 3: Frontend Development (React components, pages, context API, API integration)'),
    b('Phase 4: Integration Testing and Bug Fixing'),
    b('Phase 5: Documentation and Report Writing'),

    h2('1.6 Repository Structure'),
    code([
      'final-year-project/',
      '├── book-basket/',
      '│   ├── backend/          ← Express.js API (Port 5001)',
      '│   │   ├── controllers/  ← Business logic',
      '│   │   ├── routes/       ← API route definitions',
      '│   │   ├── middleware/   ← JWT auth middleware',
      '│   │   ├── config/       ← DB connection pool',
      '│   │   └── database/     ← schema.sql + seed data',
      '│   └── frontned/         ← React + Vite app',
      '│       └── src/',
      '│           ├── pages/    ← Route-level components',
      '│           ├── components/ ← Reusable UI',
      '│           ├── context/  ← AuthContext',
      '│           └── services/ ← Axios API service',
      '├── exam-ease/            ← Same structure, Port 5002',
      '└── venue-vault/          ← Same structure, Port 5003',
    ]),
    pb(),
  ];
}

// ═══════════════ CHAPTER 2 ════════════════════════════════════════════════════
function ch2() {
  return [
    h1('CHAPTER 2 — TECHNOLOGY STACK'),

    h2('2.1 Frontend — React.js + Vite'),
    p('All three projects use React.js (v18+) as the frontend framework, bundled with Vite for near-instant ' +
      'hot module replacement (HMR) during development and optimised production builds. React\'s component-based ' +
      'architecture promotes code reusability, and its virtual DOM ensures efficient UI re-renders.'),
    sp(),
    tbl(
      ['Library / Tool', 'Version', 'Purpose'],
      [
        ['React',             '18+',     'UI Component Framework'],
        ['Vite',              '5+',      'Build Tool & Dev Server'],
        ['React Router DOM',  '6+',      'Client-Side Routing (SPA)'],
        ['Axios',             'Latest',  'HTTP client for API calls'],
        ['React Hot Toast',   'Latest',  'Toast notifications'],
        ['React Icons',       'Latest',  'Icon library (Feather Icons)'],
        ['CSS Modules',       'Native',  'Scoped, component-level CSS'],
      ]
    ),
    sp(),
    p('Key patterns used across all three frontends:'),
    b('AuthContext: A React Context providing global authentication state (user object, login/logout functions) without prop-drilling.'),
    b('Protected Routes: A ProtectedRoute HOC checks JWT and user role before rendering; unauthenticated users redirect to /login.'),
    b('API Service: A centralised Axios instance auto-attaches the Bearer token from localStorage to every outgoing request.'),
    b('Skeleton Loaders: Placeholder cards are shown during API calls to improve perceived performance.'),

    h2('2.2 Backend — Node.js + Express.js'),
    p('Each project runs its own independent Node.js (v22) process with an Express.js (v5) HTTP server. ' +
      'This microservice-like separation allows each project to be run independently on a different port.'),
    sp(),
    tbl(
      ['Package', 'Version', 'Role'],
      [
        ['express',           '5.2.1',  'HTTP server & middleware framework'],
        ['bcryptjs',          '3.0.3',  'Password hashing (10 salt rounds)'],
        ['jsonwebtoken',      '9.0.3',  'JWT creation and verification'],
        ['mysql2',            '3.22.0', 'MySQL driver with Promise API'],
        ['cors',              '2.8.6',  'Cross-Origin Resource Sharing headers'],
        ['dotenv',            '17.4.2', 'Environment variable management'],
        ['multer',            '2.1.1',  'File/image upload middleware'],
        ['express-validator', '7.3.2',  'Request body validation'],
        ['nodemon',           '3.1.14', 'Dev server auto-restart on file change'],
      ]
    ),
    sp(),
    p('Backend Architecture Pattern:'),
    b('MVC-like separation: Routes → Controllers → Database (no ORM; raw SQL via mysql2 promises).'),
    b('Each route file registers endpoints and delegates to controller functions.'),
    b('Controllers contain all business logic and interact directly with MySQL through the shared DB connection pool.'),
    b('auth middleware verifies the JWT, decodes user id/email/role, and attaches to req.user.'),

    h2('2.3 Database — MySQL'),
    p('MySQL 8.0 is used as the relational database. Each project has its own separate MySQL database ' +
      '(bookbasket, examease, venuevault) with well-normalised schemas. The mysql2 package provides a ' +
      'promise-based API enabling async/await query patterns throughout the controllers.'),
    p('Database design principles applied:'),
    b('Third Normal Form (3NF) normalisation to eliminate data redundancy.'),
    b('Foreign key constraints with ON DELETE CASCADE to maintain referential integrity.'),
    b('UNIQUE KEY constraints to prevent duplicate records (no duplicate cart entries, no double exam attempts).'),
    b('ENUM columns for status fields to validate data at the database level.'),
    b('DECIMAL types for monetary and percentage values to avoid floating-point precision errors.'),
    b('Timestamps (created_at, updated_at) on all major tables for audit trails.'),
    b('Seed data included in each schema.sql for immediate demo readiness.'),

    h2('2.4 Authentication & Security'),
    p('All three projects share a common, robust authentication pattern:'),
    sp(),
    tbl(
      ['Layer', 'Mechanism', 'Detail'],
      [
        ['Password Storage',  'bcryptjs hash',         '10 salt rounds, adaptive hashing'],
        ['Token Issuance',    'JWT (HMAC SHA-256)',     'Signed with JWT_SECRET from .env, expires in 7d'],
        ['Token Transport',   'Authorization header',  'Bearer <token> on every authenticated request'],
        ['Server Validation', 'auth middleware',        'Decodes token, injects req.user, rejects on error'],
        ['Role Enforcement',  'Controller checks',      'req.user.role compared against allowed roles'],
        ['CORS',             'cors() middleware',       'Allows frontend dev server (localhost:5173)'],
      ]
    ),
    pb(),
  ];
}

// ═══════════════ CHAPTER 3 — BOOK-BASKET ════════════════════════════════════
function ch3() {
  return [
    h1('CHAPTER 3 — PROJECT 1: BOOK-BASKET (ONLINE BOOKSTORE)'),

    new Paragraph({
      children: [new TextRun({ text: '[ Project Banner: Book-Basket — Online Book Store ]',
        size: 32, bold: true, font: FONT, color: '2563eb' })],
      alignment: AlignmentType.CENTER,
      shading: { type: ShadingType.CLEAR, color: 'eff6ff', fill: 'eff6ff' },
      spacing: { before: 100, after: 200 },
      border: {
        left: { style: BorderStyle.THICK, size: 16, color: '2563eb', space: 4 },
      },
    }),

    h2('3.1 Introduction & Objectives'),
    p('Book-Basket is a fully functional online bookstore providing readers with a modern e-commerce ' +
      'experience tailored to books. Inspired by platforms such as Amazon Books and Flipkart Books, ' +
      'Book-Basket delivers a personalised shopping experience with curated "Featured Books" and ' +
      '"Bestsellers" sections, per-user wishlists, and community-driven star ratings.'),
    p('Key objectives:'),
    b('Design a clean, dark-themed UI that makes book discovery enjoyable and friction-free.'),
    b('Build a scalable backend API supporting thousands of book records with full-text search.'),
    b('Implement a complete purchase workflow: Browse → Cart → Checkout → Order Tracking.'),
    b('Provide an admin control panel for complete inventory and order management.'),
    b('Enable community reviews and ratings to assist readers in purchase decisions.'),

    h2('3.2 System Architecture'),
    p('Book-Basket follows a three-tier architecture: Presentation Layer (React frontend), Business Logic ' +
      'Layer (Node/Express backend), and Data Layer (MySQL database). The frontend and backend communicate ' +
      'exclusively through RESTful HTTP APIs.'),
    sp(),
    ...img('Book-Basket — Project Folder Structure (Fig 3.1)', 'Fig 3.1 — Book-Basket Project Folder'),
    sp(),
    tbl(
      ['Component', 'Technology', 'Detail'],
      [
        ['Frontend',  'React 18 + Vite',     'Port 5173, communicates via Axios'],
        ['Backend',   'Node.js + Express',   'Port 5001, 4 route groups'],
        ['Database',  'MySQL (bookbasket)',   '9 tables with full FK constraints'],
        ['Auth',      'JWT + bcryptjs',       'Stateless, token in localStorage'],
      ]
    ),
    sp(),
    ...img('Book-Basket — System Architecture Diagram (Fig 3.2)', 'Fig 3.2 — Architecture Diagram'),

    h2('3.3 Features & Modules'),

    h3('3.3.1 User Authentication'),
    p('The authentication module handles registration and login for users and administrators with a ' +
      'stateless JWT-based approach where the server never stores sessions.'),
    p('Registration Flow:'),
    b('User submits name, email, and password via the Register page.'),
    b('Backend validates: all fields present, email not already registered.'),
    b('Password is hashed with bcrypt (10 salt rounds) before storage.'),
    b('JWT token issued immediately upon successful registration.'),
    b('User redirected to home in authenticated state.'),
    sp(),
    p('Login Flow:'),
    b('User submits email and password.'),
    b('Backend fetches the user record and uses bcrypt.compare() to validate the password.'),
    b('On success, JWT issued containing {id, email, role}.'),
    b('Token stored in localStorage and attached to all subsequent API requests.'),

    h3('3.3.2 Book Catalogue'),
    p('The Catalogue is the core discovery module. It supports dynamic server-side filtering, sorting, and pagination.'),
    b('Category filter — users can filter books by genre (Fiction, Non-Fiction, Science, etc.)'),
    b('Keyword search — searches across book title AND author name simultaneously.'),
    b('Sort: Newest, Price Low to High, Price High to Low, Top Rated.'),
    b('Featured and Bestseller filters via query parameters.'),
    b('Pagination — results paginated (default 12 per page) using SQL LIMIT + OFFSET.'),
    b('Each book card shows: cover image, title, author, price, discount, star rating.'),
    sp(),
    ...img('Book Catalogue Page (Fig 3.4)', 'Fig 3.4 — Book Catalogue with filters and search'),

    h3('3.3.3 Book Detail Page'),
    p('The Book Detail page (/books/:id) provides comprehensive book information and acts as the conversion point.'),
    b('Full metadata: title, author with bio, category, publisher, year, page count, language, ISBN.'),
    b('Current price with original price and percentage discount.'),
    b('Stock availability indicator (In Stock / Limited / Out of Stock).'),
    b('"Add to Cart" button with quantity selector.'),
    b('"Add to Wishlist" / "Remove from Wishlist" toggle (heart icon).'),
    b('Community Reviews with star rating, comment, date, user name.'),
    b('Review submission form for authenticated users (one review per user per book).'),
    sp(),
    ...img('Book Detail Page (Fig 3.5)', 'Fig 3.5 — Book Detail with description and reviews'),

    h3('3.3.4 Shopping Cart'),
    p('The cart is user-specific and persisted in MySQL. The UNIQUE KEY (user_id, book_id) ensures ' +
      'no duplicate items — quantity is incremented via ON DUPLICATE KEY UPDATE.'),
    b('View all items with cover, title, current price, and quantity.'),
    b('Increase / Decrease quantity buttons (setting quantity to 0 auto-removes the item).'),
    b('Remove item button.'),
    b('Live total amount calculation.'),
    b('"Proceed to Checkout" button.'),
    sp(),
    ...img('Shopping Cart Page (Fig 3.6)', 'Fig 3.6 — Cart with items and total'),

    h3('3.3.5 Checkout & Order Placement'),
    p('The checkout module collects a shipping address and payment method, then converts the cart into a confirmed order.'),
    b('User fills in shipping address (full address text field).'),
    b('Selects payment method: Cash on Delivery (COD) or Online (mock).'),
    b('Backend reads cart items, calculates total, creates orders record, inserts order_items, decrements book stock, clears cart.'),
    b('User receives a success toast with order confirmation.'),
    sp(),
    ...img('Checkout Page (Fig 3.7)', 'Fig 3.7 — Checkout with address and payment form'),

    h3('3.3.6 Order History'),
    p('The Orders page (/orders) lists all past orders for the authenticated user with status, date, total, and book titles.'),
    p('Order Status Lifecycle: pending → confirmed → shipped → delivered → cancelled'),
    b('Each order shows: Order ID, Date, Items summary, Total, Status badge (colour-coded).'),
    b('Admins can update order status from the admin panel.'),
    sp(),
    ...img('Orders History Page (Fig 3.8)', 'Fig 3.8 — Orders list with status badges'),

    h3('3.3.7 Wishlist'),
    p('The Wishlist (/wishlist) is a "save for later" feature. Users toggle books into/out of wishlist from the Book Detail page.'),
    b('Displays all wishlisted books with cover, title, price (with discount), and rating.'),
    b('"Add to Cart" button on each wishlist item.'),
    b('"Remove" button to remove from wishlist.'),
    sp(),
    ...img('Wishlist Page (Fig 3.9)', 'Fig 3.9 — Wishlist page'),

    h3('3.3.8 Admin Panel'),
    p('The admin panel (role = "admin") provides complete control over inventory and orders.'),
    sp(),
    h4('Admin Dashboard (/admin)'),
    b('Stat cards: Total Books, Total Users, Total Orders, Total Revenue (excluding cancelled).'),
    b('Recent Orders table: last 5 orders with user name, total, and status.'),
    ...img('Admin Dashboard (Fig 3.10)', 'Fig 3.10 — Admin Dashboard with stats'),
    sp(),
    h4('Admin Books Management (/admin/books)'),
    b('Full CRUD: Add/Edit/Delete books.'),
    b('Add form: title, author, category, description, price, original price, stock, featured, bestseller flags.'),
    b('Table view of all books with key details.'),
    ...img('Admin Books (Fig 3.11)', 'Fig 3.11 — Admin Books Management'),
    sp(),
    h4('Admin Orders Management (/admin/orders)'),
    b('View all orders from all users.'),
    b('Update order status via dropdown (pending/confirmed/shipped/delivered/cancelled).'),
    ...img('Admin Orders (Fig 3.12)', 'Fig 3.12 — Admin Orders Management'),

    h2('3.4 Database Design'),
    p('The bookbasket database consists of 9 tables designed in Third Normal Form (3NF). Defined in book-basket/backend/database/schema.sql.'),
    sp(),
    tbl(
      ['Table', 'Description', 'Key Columns'],
      [
        ['users',       'Registered users and admins',     'id, name, email, password(hashed), role(user/admin), avatar'],
        ['categories',  'Book genre/category master',      'id, name, description, image'],
        ['authors',     'Author master with bio',          'id, name, bio, image'],
        ['books',       'Book catalogue',                  'id, title, author_id, category_id, price, original_price, stock, rating, is_featured, is_bestseller'],
        ['cart',        'Per-user shopping cart',          'id, user_id, book_id, quantity — UNIQUE(user_id, book_id)'],
        ['wishlist',    'Per-user saved books',            'id, user_id, book_id — UNIQUE(user_id, book_id)'],
        ['orders',      'Placed orders',                   'id, user_id, total_amount, status, shipping_address, payment_method'],
        ['order_items', 'Line items for each order',       'id, order_id, book_id, quantity, price (snapshot)'],
        ['reviews',     'User reviews for books',          'id, user_id, book_id, rating(1-5), comment — UNIQUE(user_id, book_id)'],
      ]
    ),
    sp(),
    ...img('Book-Basket ER Diagram (Fig 3.13)', 'Fig 3.13 — Entity Relationship Diagram'),
    sp(),
    p('Key Database Design Decisions:'),
    b('Price Snapshot: The price at time of order is stored in order_items.price separately from books.price to ensure historical order accuracy.'),
    b('ON DUPLICATE KEY UPDATE: A single SQL statement handles both "add new item" and "increase quantity" in the cart atomically.'),
    b('Rating Auto-Update: After every review, the average rating is computed and written back to books.rating for fast retrieval.'),
    b('Stock Decrement: On order placement, book stock is decremented for each item purchased.'),

    h2('3.5 API Reference'),
    h3('Authentication — /api/auth'),
    tbl(
      ['Method', 'Endpoint', 'Auth', 'Description'],
      [
        ['POST', '/api/auth/register', 'No',  'Register new user, returns JWT'],
        ['POST', '/api/auth/login',    'No',  'Login, returns JWT + user object'],
        ['GET',  '/api/auth/profile',  'Yes', 'Get current user profile'],
        ['PUT',  '/api/auth/profile',  'Yes', 'Update user name'],
      ]
    ),
    sp(),
    h3('Books — /api/books'),
    tbl(
      ['Method', 'Endpoint', 'Auth', 'Description'],
      [
        ['GET',    '/api/books',           'No',         'List all books (filter/sort/paginate via query params)'],
        ['GET',    '/api/books/featured',  'No',         'Get featured books (up to 8)'],
        ['GET',    '/api/books/categories','No',         'Get all categories'],
        ['GET',    '/api/books/:id',       'No',         'Get book detail with reviews'],
        ['POST',   '/api/books',           'Admin only', 'Create a new book'],
        ['PUT',    '/api/books/:id',       'Admin only', 'Update book details'],
        ['DELETE', '/api/books/:id',       'Admin only', 'Delete a book'],
      ]
    ),
    sp(),
    h3('Cart & Wishlist — /api/cart'),
    tbl(
      ['Method', 'Endpoint', 'Auth', 'Description'],
      [
        ['GET',    '/api/cart',                  'User', 'Fetch current user cart items'],
        ['POST',   '/api/cart',                  'User', 'Add book to cart (or increment qty)'],
        ['PUT',    '/api/cart/:id',              'User', 'Update cart item quantity'],
        ['DELETE', '/api/cart/:id',              'User', 'Remove item from cart'],
        ['GET',    '/api/cart/wishlist',         'User', 'Fetch wishlist'],
        ['POST',   '/api/cart/wishlist/toggle',  'User', 'Toggle book in wishlist'],
      ]
    ),
    sp(),
    h3('Orders — /api/orders'),
    tbl(
      ['Method', 'Endpoint', 'Auth', 'Description'],
      [
        ['POST', '/api/orders',                   'User',  'Place order from cart'],
        ['GET',  '/api/orders/my',                'User',  'Get all orders of logged-in user'],
        ['GET',  '/api/orders/my/:id',            'User',  'Get specific order detail'],
        ['GET',  '/api/orders/admin/all',         'Admin', 'Get all orders (all users)'],
        ['PUT',  '/api/orders/admin/:id/status',  'Admin', 'Update order status'],
        ['GET',  '/api/orders/admin/stats',       'Admin', 'Dashboard statistics'],
        ['GET',  '/api/orders/admin/users',       'Admin', 'List all users'],
        ['POST', '/api/orders/review/:bookId',    'User',  'Submit or update book review'],
      ]
    ),

    h2('3.6 UI Walkthrough'),
    p('The Book-Basket frontend uses a dark, premium theme with navy and indigo primary colours, CSS Module scoped styles, and Feather icon set throughout. The design is responsive across desktop and mobile.'),
    h3('Home Page (/)'),
    b('Hero Section — Tagline "Discover Your Next Favourite Book", CTA buttons, animated book emojis, platform stats: 10,000+ Books, 5,000+ Happy Readers, 50+ Genres.'),
    b('Browse by Category — Grid of clickable category cards navigating to /books?category=<id>.'),
    b('Featured Books — Grid of featured book cards with skeleton loaders during data fetch.'),
    b('Membership Banner — CTA encouraging users to register for exclusive deals.'),
    sp(),
    ...img('Book-Basket Home Page (Fig 3.3)', 'Fig 3.3 — Home Page with hero and featured books'),

    h2('3.7 Data Flow'),
    ...img('Data Flow Diagram (Fig 3.14)', 'Fig 3.14 — DFD: User → Browser → API → DB → Response'),
    p('Typical Request-Response Cycle (Add to Cart):'),
    num(1, 'User clicks "Add to Cart" on Book Detail page.'),
    num(2, 'React calls API.post("/cart", { book_id, quantity: 1 }).'),
    num(3, 'Axios interceptor attaches Authorization: Bearer <token> header.'),
    num(4, 'Express receives POST /api/cart; auth middleware decodes JWT.'),
    num(5, 'cartController runs INSERT INTO cart ... ON DUPLICATE KEY UPDATE.'),
    num(6, 'MySQL executes and returns affectedRows.'),
    num(7, 'Controller sends { message: "Added to cart" } response.'),
    num(8, 'React shows success toast and updates cart badge count.'),

    h2('3.8 Test Cases'),
    tbl(
      ['Test Case', 'Input', 'Expected Output', 'Result'],
      [
        ['Register new user',        'Valid name/email/password',        'JWT returned, user created',           'Pass'],
        ['Duplicate email register', 'Existing email',                   '400 Email already registered',         'Pass'],
        ['Login valid credentials',  'Correct email & password',        'JWT + user object returned',            'Pass'],
        ['Login wrong password',     'Wrong password',                   '400 Invalid credentials',              'Pass'],
        ['Browse books',             'GET /api/books',                   'Array of 12 books (paginated)',        'Pass'],
        ['Search books',             '?search=harry',                    'Books matching title/author',          'Pass'],
        ['Add to cart (auth)',        'Valid book_id, logged in',         'Cart item created/incremented',        'Pass'],
        ['Add to cart (no auth)',     'No token',                         '401 Unauthorized',                     'Pass'],
        ['Place order',              'Cart has items, address set',      'Order created, stock decremented',     'Pass'],
        ['Place order (empty cart)', 'Empty cart',                        '400 Cart is empty',                    'Pass'],
        ['Admin update status',      'PUT status=shipped (admin token)', 'Order status updated in DB',           'Pass'],
        ['User access admin route',  'user role token',                  '403 Forbidden',                        'Pass'],
      ]
    ),
    pb(),
  ];
}

// ═══════════════ CHAPTER 4 — EXAM-EASE ══════════════════════════════════════
function ch4() {
  return [
    h1('CHAPTER 4 — PROJECT 2: EXAM-EASE (ONLINE EXAMINATION SYSTEM)'),

    new Paragraph({
      children: [new TextRun({ text: '[ Project Banner: Exam-Ease — Online Examination & Proctoring System ]',
        size: 32, bold: true, font: FONT, color: '0d9488' })],
      alignment: AlignmentType.CENTER,
      shading: { type: ShadingType.CLEAR, color: 'f0fdfa', fill: 'f0fdfa' },
      spacing: { before: 100, after: 200 },
      border: { left: { style: BorderStyle.THICK, size: 16, color: '0d9488', space: 4 } },
    }),

    h2('4.1 Introduction & Objectives'),
    p('Exam-Ease is a comprehensive online examination management system that digitises the entire ' +
      'examination lifecycle — from exam creation and scheduling to student attempt, auto-grading, ' +
      'result announcement, and proctoring event logging.'),
    p('Key Objectives:'),
    b('Provide a secure, timed online examination environment for students.'),
    b('Empower examiners to create rich, multi-type question papers with customisable settings.'),
    b('Auto-grade MCQ and True/False questions instantly upon submission.'),
    b('Log behavioural proctoring events (tab switches, fullscreen exits, copy attempts) for academic integrity.'),
    b('Support three distinct user roles (Student, Examiner, Admin) with separate dashboards.'),

    ...img('Exam-Ease Project Folder (Fig 4.1)', 'Fig 4.1 — Exam-Ease Project Folder Structure'),

    h2('4.2 System Architecture'),
    tbl(
      ['Component', 'Technology', 'Detail'],
      [
        ['Frontend', 'React 18 + Vite',    'Port 5173, role-based routing (/ → /<role>)'],
        ['Backend',  'Node.js + Express',  'Port 5002, routes: /api/auth, /api/exams'],
        ['Database', 'MySQL (examease)',    '8 tables: exams, questions, options, attempts, answers, proctoring_logs'],
        ['Auth',     'JWT + bcryptjs',      '3 roles: student, examiner, admin'],
      ]
    ),
    sp(),
    ...img('Exam-Ease Architecture Diagram (Fig 4.2)', 'Fig 4.2 — System Architecture'),

    h3('Role-Based Routing'),
    tbl(
      ['Role', 'Default Route', 'Accessible Sections'],
      [
        ['student',  '/student',  'Student Dashboard, Exam Room (/exam/:id), Results'],
        ['examiner', '/examiner', 'Examiner Dashboard, Create Exam, Exam Detail'],
        ['admin',    '/admin',    'Admin Dashboard, Manage Exams'],
      ]
    ),

    h2('4.3 Features & Modules'),

    h3('4.3.1 Authentication (Role-Based)'),
    p('Exam-Ease extends the standard auth pattern with role selection at registration. Users register as student or examiner. Admin accounts are seeded in the database.'),
    b('Registration accepts "role" field: student or examiner. Any other value defaults to student.'),
    b('JWT payload includes { id, email, role } used for both frontend routing and backend permission checks.'),
    ...img('Exam-Ease Home / Landing Page (Fig 4.3)', 'Fig 4.3 — Home Page'),

    h3('4.3.2 Examiner Module — Exam Creation'),
    p('The exam creation form (CreateExam.jsx) allows examiners to configure every aspect of an exam.'),
    p('Exam Configuration Fields:'),
    b('Title — Display name of the exam.'),
    b('Description — Instructions and topic information for students.'),
    b('Duration (minutes) — Countdown timer duration.'),
    b('Total Marks — Maximum marks for the paper.'),
    b('Pass Marks — Minimum marks required to pass.'),
    b('Start Time & End Time — DATETIME fields. Backend converts "YYYY-MM-DDTHH:mm" to MySQL format "YYYY-MM-DD HH:mm:00".'),
    b('Status: draft / scheduled / active / completed.'),
    b('Proctoring Enabled (toggle) — When enabled, tab/fullscreen events are logged.'),
    b('Randomise Questions (toggle) — Shuffles question order per student.'),
    b('Show Result Immediately (toggle) — Whether students see score right after submission.'),
    sp(),
    ...img('Create Exam Form (Fig 4.8)', 'Fig 4.8 — Create Exam Form'),

    h3('4.3.3 Question Management'),
    p('After creating an exam, the examiner adds questions on the Exam Detail page (ExamDetail.jsx). Three question types are supported:'),
    tbl(
      ['Type', 'Description', 'Auto-Graded?'],
      [
        ['MCQ',          'One correct answer from 4 options',  'Yes — checks selected option against is_correct'],
        ['True / False', 'Two options: True or False',          'Yes — same mechanism as MCQ'],
        ['Short Answer', 'Free-text response from student',     'No — requires manual evaluation'],
      ]
    ),
    sp(),
    b('Examiner enters question text, selects type, assigns marks and order number.'),
    b('For MCQ/True-False: adds option texts and marks one as correct (is_correct = TRUE).'),
    b('Backend stores question in "questions" table and options in "options" table.'),
    sp(),
    ...img('Question Manager (Fig 4.9)', 'Fig 4.9 — Exam Detail with Question Manager'),

    h3('4.3.4 Examiner Dashboard'),
    b('All exams created by this examiner (filtered: WHERE created_by = req.user.id).'),
    b('Status badge: Draft, Scheduled, Active, Completed.'),
    b('Quick actions: View Questions, Edit, Delete, Create New Exam.'),
    ...img('Examiner Dashboard (Fig 4.7)', 'Fig 4.7 — Examiner Dashboard'),

    h3('4.3.5 Student Dashboard'),
    b('Available exams with status = "scheduled" or "active".'),
    b('Remaining time indicator if exam has a start_time set.'),
    b('"Start Exam" button navigating to /exam/:id.'),
    b('Completed exams count and personal best score.'),
    ...img('Student Dashboard (Fig 4.4)', 'Fig 4.4 — Student Dashboard'),

    h3('4.3.6 Exam Room (ExamRoom.jsx)'),
    p('The most complex component — creates a controlled, focused examination environment.'),
    b('Countdown Timer — Counts down from duration_minutes. Auto-submits when time reaches 0.'),
    b('Question Navigation — Students navigate freely via a sidebar question number grid.'),
    b('Answer Selection — Click options for MCQ/True-False; textarea for Short Answer.'),
    b('Question Progress — Visual indication of answered vs unanswered questions.'),
    b('Randomise Support — If randomize_questions is true, question array is shuffled client-side.'),
    b('Submit Button — Manual early submission available any time.'),
    b('Proctoring Events (when proctoring_enabled = TRUE):'),
    b('  - tab_switch: detected via document visibilitychange event', 1),
    b('  - fullscreen_exit: detected via document fullscreenchange event', 1),
    b('  - copy_detected: detected via document copy event (blocked and logged)', 1),
    b('  - blur: detected via window blur event', 1),
    sp(),
    ...img('Exam Room (Fig 4.5)', 'Fig 4.5 — Exam Room Interface with timer and questions'),

    h3('4.3.7 Exam Submission & Auto-Grading'),
    num(1, 'Student\'s answers array is POSTed to /api/exams/:id/attempts/:attemptId/submit.'),
    num(2, 'Backend fetches each question type; for MCQ/TF, fetches the correct option ID.'),
    num(3, 'Compares selected_option_id with correct ID; sets is_correct and marks_obtained.'),
    num(4, 'Accumulates totalScore across all answers.'),
    num(5, 'Calculates: percentage = (score / total_marks) × 100.'),
    num(6, 'Updates exam_attempts with score, percentage, status="submitted", end_time=NOW().'),
    num(7, 'If show_result_immediately=true, result shown on screen instantly.'),
    sp(),
    ...img('Results Page (Fig 4.6)', 'Fig 4.6 — Results Page with scores'),

    h3('4.3.8 Admin Module'),
    b('Statistics: Total Exams, Total Users, Total Submitted Attempts, Average Score %.'),
    b('Recent Attempts: last 5 submissions with student name, exam, score, percentage.'),
    b('Manage Exams: view all exams from all examiners, change status, delete.'),
    ...img('Admin Dashboard (Fig 4.10)', 'Fig 4.10 — Exam-Ease Admin Dashboard'),
    ...img('Admin Manage Exams (Fig 4.11)', 'Fig 4.11 — Admin Manage Exams'),

    h2('4.4 Database Design'),
    tbl(
      ['Table', 'Description', 'Key Columns'],
      [
        ['users',           'All users (student/examiner/admin)', 'id, name, email, password, role'],
        ['exams',           'Exam definitions',                   'id, title, duration_minutes, total_marks, pass_marks, start_time, end_time, status, proctoring_enabled, randomize_questions, created_by'],
        ['questions',       'Questions for each exam',            'id, exam_id, question_text, question_type (mcq/true_false/short), marks, order_no'],
        ['options',         'Answer options',                     'id, question_id, option_text, is_correct'],
        ['exam_attempts',   'Student attempt records',            'id, exam_id, user_id, score, percentage, status — UNIQUE(exam_id, user_id)'],
        ['answers',         'Per-question answers',               'id, attempt_id, question_id, selected_option_id, text_answer, is_correct, marks_obtained'],
        ['proctoring_logs', 'Security event log per attempt',     'id, attempt_id, event_type (tab_switch/fullscreen_exit/copy_detected/blur), details'],
        ['exam_enrollments','Enrollment records',                 'id, exam_id, user_id — UNIQUE(exam_id, user_id)'],
      ]
    ),
    sp(),
    ...img('Exam-Ease ER Diagram (Fig 4.12)', 'Fig 4.12 — Entity Relationship Diagram'),
    sp(),
    p('Key Design Decisions:'),
    b('UNIQUE(exam_id, user_id) on exam_attempts: each student can only attempt each exam once.'),
    b('Proctoring ENUM type ensures only valid event categories (tab_switch/fullscreen_exit/copy_detected/face_not_detected/multiple_faces/blur) are stored.'),
    b('Short Answer questions: is_correct defaults to false, marks_obtained = 0 (for future manual grading).'),

    h2('4.5 API Reference'),
    h3('Auth Routes — /api/auth'),
    tbl(
      ['Method', 'Endpoint', 'Auth', 'Description'],
      [
        ['POST', '/api/auth/register', 'No',       'Register student/examiner, returns JWT'],
        ['POST', '/api/auth/login',    'No',       'Login, returns JWT + role'],
        ['GET',  '/api/auth/profile',  'Any role', 'Get current user profile'],
      ]
    ),
    sp(),
    h3('Exam Routes — /api/exams'),
    tbl(
      ['Method', 'Endpoint', 'Auth', 'Description'],
      [
        ['GET',    '/api/exams',                              'Any',              'List exams (role-filtered)'],
        ['POST',   '/api/exams',                              'Examiner/Admin',   'Create new exam'],
        ['GET',    '/api/exams/:id',                          'Any',              'Get exam with questions & options'],
        ['PUT',    '/api/exams/:id',                          'Examiner/Admin',   'Update exam settings'],
        ['DELETE', '/api/exams/:id',                          'Examiner/Admin',   'Delete exam'],
        ['POST',   '/api/exams/:id/questions',                'Examiner/Admin',   'Add question + options'],
        ['DELETE', '/api/exams/:id/questions/:qId',           'Examiner/Admin',   'Delete a question'],
        ['POST',   '/api/exams/:id/start',                    'Student',          'Start or resume an attempt'],
        ['POST',   '/api/exams/attempts/:attemptId/submit',   'Student',          'Submit answers, auto-grade MCQ/TF'],
        ['POST',   '/api/exams/attempts/:aId/proctor',        'Student',          'Log a proctoring event'],
        ['GET',    '/api/exams/results/my',                   'Student',          'Get student\'s past results'],
        ['GET',    '/api/exams/admin/stats',                  'Admin',            'Platform-wide statistics'],
      ]
    ),

    h2('4.7 Proctoring System'),
    p('The proctoring system is a lightweight, browser-based monitoring solution using DOM event listeners. It does NOT use webcam; it relies on behavioural signals.'),
    tbl(
      ['Event', 'Browser Trigger', 'Action Taken'],
      [
        ['tab_switch',      'visibilitychange event',    'Logged when student switches tab/window'],
        ['fullscreen_exit', 'fullscreenchange event',    'Logged when student exits fullscreen mode'],
        ['copy_detected',   'copy event on document',    'Logged when student tries to copy text'],
        ['blur',            'window blur event',          'Logged when browser window loses focus'],
      ]
    ),
    sp(),
    ...img('Proctoring Log Table (Fig 4.13)', 'Fig 4.13 — Proctoring Events logged for an attempt'),

    h2('4.8 Test Cases'),
    tbl(
      ['Test Case', 'Input', 'Expected Output', 'Result'],
      [
        ['Create exam (examiner)',    'Valid data + examiner token',   'Exam created, ID returned',           'Pass'],
        ['Create exam (student)',     'Valid data + student token',    '403 Forbidden',                      'Pass'],
        ['Add MCQ question',         '4 options, 1 marked correct',   'Question and options saved in DB',   'Pass'],
        ['Start exam',               'Valid exam_id, student token',  'Attempt created, attemptId returned', 'Pass'],
        ['Resume exam',              'Already in-progress attempt',   'Returns existing attemptId',          'Pass'],
        ['Submit attempt',           'Answers with option IDs',       'Score calculated, attempt closed',    'Pass'],
        ['Auto-grade correct MCQ',   'Correct option selected',       'marks_obtained = question.marks',     'Pass'],
        ['Auto-grade wrong MCQ',     'Wrong option selected',         'marks_obtained = 0',                  'Pass'],
        ['Log proctoring event',     'event_type = tab_switch',       'Event stored in proctoring_logs',     'Pass'],
        ['Double attempt blocked',   'Already submitted attempt',     '400 Already attempted this exam',     'Pass'],
        ['Admin stats',              'Admin token',                   'Stats object with counts & avg %',    'Pass'],
      ]
    ),
    pb(),
  ];
}

// ═══════════════ CHAPTER 5 — VENUE-VAULT ════════════════════════════════════
function ch5() {
  return [
    h1('CHAPTER 5 — PROJECT 3: VENUE-VAULT (VENUE BOOKING PLATFORM)'),

    new Paragraph({
      children: [new TextRun({ text: '[ Project Banner: Venue-Vault — Venue Discovery & Booking Platform ]',
        size: 32, bold: true, font: FONT, color: '15803d' })],
      alignment: AlignmentType.CENTER,
      shading: { type: ShadingType.CLEAR, color: 'f0fdf4', fill: 'f0fdf4' },
      spacing: { before: 100, after: 200 },
      border: { left: { style: BorderStyle.THICK, size: 16, color: '15803d', space: 4 } },
    }),

    h2('5.1 Introduction & Objectives'),
    p('Venue-Vault is a two-sided marketplace connecting event organisers (customers) with venue owners. ' +
      'Whether planning a wedding, corporate conference, birthday party, or sports event, Venue-Vault ' +
      'provides a one-stop destination to discover, evaluate, and book venues with real-time availability checking.'),
    p('Key Objectives:'),
    b('Build a marketplace with three stakeholder roles: Customer, Owner, and Admin.'),
    b('Implement an admin approval workflow to ensure venue quality control.'),
    b('Develop a conflict-free booking system that prevents double bookings using time-slot overlap detection.'),
    b('Enable multi-image venue galleries, amenity lists, and owner contact details.'),
    b('Deliver in-app notifications when bookings are made or status changes.'),
    b('Provide a star rating system to guide customers in selecting reputable venues.'),

    ...img('Venue-Vault Project Folder (Fig 5.1)', 'Fig 5.1 — Venue-Vault Project Folder Structure'),

    h2('5.2 System Architecture'),
    tbl(
      ['Component', 'Technology', 'Detail'],
      [
        ['Frontend', 'React 18 + Vite',    'Port 5173. Public routes: /, /venues, /venues/:id'],
        ['Backend',  'Node.js + Express',  'Port 5003. Routes: /api/auth, /api/venues, /api/bookings'],
        ['Database', 'MySQL (venuevault)', '7 tables: users, venues, venue_images, amenities, bookings, reviews, notifications'],
        ['Auth',     'JWT + bcryptjs',      '3 roles: customer, owner, admin'],
      ]
    ),
    sp(),
    ...img('Venue-Vault Architecture Diagram (Fig 5.2)', 'Fig 5.2 — System Architecture'),

    h3('Three-Role Model'),
    tbl(
      ['Role', 'Registration', 'Key Capabilities'],
      [
        ['Customer', 'Self-register (role=customer)', 'Browse venues, make bookings, cancel, leave reviews, view notifications'],
        ['Owner',    'Self-register (role=owner)',    'List venues (pending approval), manage venues, view bookings, confirm/reject'],
        ['Admin',    'DB seed only',                  'Approve/reject venues, view all bookings & users, platform statistics'],
      ]
    ),

    h2('5.3 Features & Modules'),

    h3('5.3.1 Authentication'),
    p('Venue-Vault auth extends the base pattern with a phone number field, enabling customers to contact venue owners.'),
    b('Phone number stored in users.phone (VARCHAR 20), displayed on venue detail page.'),
    b('Admin seeded directly: admin@venuevault.com / Admin@123.'),

    h3('5.3.2 Venue Listing (Public)'),
    p('The Venue Listing page (/venues) allows anyone to discover venues with powerful filtering.'),
    p('Filter & Search Options:'),
    b('Type: hall, conference, wedding, outdoor, sports, coworking, party, other.'),
    b('City search: partial string match (LIKE).'),
    b('Keyword search: matches venue name OR description.'),
    b('Price range: min_price and max_price filters.'),
    b('Capacity filter: venues with capacity >= specified number.'),
    b('Sort: Newest, Price Low to High, Price High to Low, Top Rated.'),
    b('Pagination: 12 per page, SQL LIMIT + OFFSET.'),
    b('Only approved (is_approved = TRUE) and available (is_available = TRUE) venues appear publicly.'),
    sp(),
    ...img('Venue Listing Page (Fig 5.4)', 'Fig 5.4 — Venue Listing with filters'),

    h3('5.3.3 Venue Detail Page'),
    p('The Venue Detail page (/venues/:id) is the venue\'s full product page and conversion point for bookings.'),
    b('Gallery — Cover image + additional images from venue_images table.'),
    b('Venue Info — Name, type, address, city, state, pincode, capacity, price per hour and per day.'),
    b('Owner Info — Owner name and phone number.'),
    b('Amenities — List as badges (parking, AC, catering, WiFi, etc.).'),
    b('Rating — Average star rating with total review count.'),
    b('Booking Form — Date picker, start/end time, event name, event type, guest count, special requests.'),
    b('Reviews — All user reviews with rating and comment.'),
    b('Review Form — Authenticated customers can submit one review per venue.'),
    sp(),
    ...img('Venue Detail Page (Fig 5.5)', 'Fig 5.5 — Venue Detail Page'),
    ...img('Booking Form (Fig 5.6)', 'Fig 5.6 — Booking Form section'),

    h3('5.3.4 Owner Module — Add Venue'),
    p('The Add Venue form (AddVenue.jsx) allows owners to list new properties.'),
    b('Fields: Venue Name, Description, Type, Address, City, State, Pincode.'),
    b('Capacity (max guests), Price per Hour (optional), Price per Day (required).'),
    b('Amenities (multi-tag input: parking, AC, projector, catering, WiFi, generator, etc.).'),
    b('On submit: venue saved with is_approved = FALSE. Appears in admin panel for review.'),
    ...img('Add Venue Form (Fig 5.9)', 'Fig 5.9 — Add Venue Form'),

    h3('5.3.5 Owner Dashboard'),
    b('All My Venues with approval status and availability toggle.'),
    b('All incoming booking requests for all owned venues.'),
    b('Confirm / Reject buttons for each pending booking.'),
    b('On status update: customer receives in-app notification.'),
    b('Revenue summary (total confirmed booking amount).'),
    ...img('Owner Dashboard (Fig 5.8)', 'Fig 5.8 — Owner Dashboard'),

    h3('5.3.6 Customer Dashboard'),
    b('My Bookings — All booking requests with current status.'),
    b('Status badges: Pending, Confirmed, Rejected, Cancelled, Completed.'),
    b('"Cancel" button for pending bookings.'),
    b('Notifications panel showing owner responses.'),
    ...img('Customer Dashboard (Fig 5.7)', 'Fig 5.7 — Customer Dashboard'),

    h3('5.3.7 Admin Module'),
    b('Statistics: Total Approved Venues, Total Users, Total Bookings, Revenue (confirmed bookings).'),
    b('Recent Bookings table: venue name, customer, date, total, status.'),
    b('Venue Management: All venues from all owners with Approve / Reject toggle.'),
    ...img('Admin Dashboard (Fig 5.10)', 'Fig 5.10 — Venue-Vault Admin Dashboard'),

    h2('5.4 Database Design'),
    tbl(
      ['Table', 'Description', 'Key Columns'],
      [
        ['users',        'All users (customer/owner/admin)', 'id, name, email, password, phone, role'],
        ['venues',       'Venue listings',                   'id, owner_id, name, type, address, city, state, capacity, price_per_hour, price_per_day, is_approved, is_available, rating'],
        ['venue_images', 'Additional venue photos',          'id, venue_id, image_url'],
        ['amenities',    'Per-venue amenity list',           'id, venue_id, name'],
        ['bookings',     'Customer booking requests',        'id, venue_id, user_id, event_name, event_type, guests_count, booking_date, start_time, end_time, total_amount, status'],
        ['reviews',      'Customer reviews',                 'id, venue_id, user_id, rating, comment — UNIQUE(venue_id, user_id)'],
        ['notifications','In-app notifications',             'id, user_id, title, message, is_read'],
      ]
    ),
    sp(),
    ...img('Venue-Vault ER Diagram (Fig 5.11)', 'Fig 5.11 — Entity Relationship Diagram'),
    sp(),
    p('Key Design Decisions:'),
    b('is_approved = FALSE by default: New venues require explicit admin approval before appearing on public listings.'),
    b('is_available flag: Owners can temporarily hide a venue without deleting it.'),
    b('total_amount captured at booking creation time: Protects against future price changes.'),
    b('venue_images and amenities: Separate normalised tables allow any number of images/amenities per venue.'),

    h2('5.5 API Reference'),
    h3('Venue Routes — /api/venues'),
    tbl(
      ['Method', 'Endpoint', 'Auth', 'Description'],
      [
        ['GET',  '/api/venues',               'Public',  'List approved venues with filters'],
        ['GET',  '/api/venues/:id',           'Public',  'Venue detail with images, amenities, reviews'],
        ['POST', '/api/venues',               'Owner',   'Create venue (starts as unapproved)'],
        ['PUT',  '/api/venues/:id',           'Owner',   'Update venue details or availability'],
        ['GET',  '/api/venues/owner/mine',    'Owner',   'Get all venues of logged-in owner'],
        ['PUT',  '/api/venues/admin/:id/approve', 'Admin', 'Approve or reject a venue'],
        ['GET',  '/api/venues/admin/all',     'Admin',   'Get all venues (approved and pending)'],
      ]
    ),
    sp(),
    h3('Booking Routes — /api/bookings'),
    tbl(
      ['Method', 'Endpoint', 'Auth', 'Description'],
      [
        ['POST', '/api/bookings',                   'Customer', 'Create new booking request (conflict-checked)'],
        ['GET',  '/api/bookings/my',                'Customer', 'Get all bookings by this customer'],
        ['GET',  '/api/bookings/owner',             'Owner',    'Get all bookings for owner\'s venues'],
        ['PUT',  '/api/bookings/:id/status',        'Owner/Admin','Update status (confirm/reject)'],
        ['PUT',  '/api/bookings/:id/cancel',        'Customer', 'Cancel own booking'],
        ['POST', '/api/bookings/review/:venueId',   'Customer', 'Submit or update venue review'],
        ['GET',  '/api/bookings/admin/stats',       'Admin',    'Platform statistics'],
        ['GET',  '/api/bookings/notifications',     'Any',      'Get user\'s notifications'],
      ]
    ),

    h2('5.7 Booking Conflict Detection Algorithm'),
    p('This is one of the critical features — ensuring no two bookings overlap for the same venue on same date.'),
    code([
      'SELECT id FROM bookings',
      'WHERE venue_id = ?              -- Same venue',
      '  AND booking_date = ?          -- Same date',
      '  AND status NOT IN             -- Ignore cancelled slots',
      "        ('rejected', 'cancelled')",
      '  AND (start_time < ? AND end_time > ?)   -- Overlap check',
    ]),
    sp(),
    p('The interval overlap condition (start_time < new_end AND end_time > new_start) is the standard algorithm. This ensures:'),
    b('A booking from 10:00–14:00 blocks any new booking starting before 14:00 and ending after 10:00.'),
    b('Non-overlapping bookings on the same date/venue are permitted (e.g., 14:00–18:00 is valid).'),
    b('Rejected and cancelled bookings are excluded from checks, freeing those time slots.'),

    h2('5.8 Notification System'),
    tbl(
      ['Trigger Event', 'Recipient', 'Notification Content'],
      [
        ['Customer creates booking', 'Venue Owner',  '"New Booking Request — booking for <venue_name> on <date>"'],
        ['Owner confirms/rejects',   'Customer',     '"Booking Update — Your booking status updated to: <status>"'],
      ]
    ),
    sp(),
    p('Notifications stored in the notifications table, fetched via GET /api/bookings/notifications. is_read flag (default FALSE) supports future "mark as read" functionality.'),
    ...img('Notification System Flow (Fig 5.12)', 'Fig 5.12 — Notification Flow Diagram'),

    h2('5.9 Test Cases'),
    tbl(
      ['Test Case', 'Input', 'Expected Output', 'Result'],
      [
        ['Register as owner',          'role=owner + phone',          'Owner account created',               'Pass'],
        ['Add venue (owner)',           'Complete venue form',         'Venue saved, is_approved=FALSE',      'Pass'],
        ['Browse venues (public)',      'GET /api/venues',             'Only approved venues returned',       'Pass'],
        ['Filter by city',             '?city=Mumbai',                'Venues in Mumbai only',               'Pass'],
        ['Admin approve venue',        'approve=true',                'Venue is_approved=TRUE, visible',     'Pass'],
        ['Book (no conflict)',          'New date/time slot',          'Booking created, owner notified',     'Pass'],
        ['Book (time conflict)',        'Same date, overlapping time', '400 Venue already booked for slot',   'Pass'],
        ['Owner confirm booking',       'status=confirmed',            'Booking confirmed, customer notified','Pass'],
        ['Customer cancel booking',     'cancel request',              'Booking status = cancelled',          'Pass'],
        ['Submit venue review',         'rating=5, comment=Great!',   'Review saved, venue rating updated',  'Pass'],
        ['Get notifications',           'GET /notifications',          'Notifications for user returned',     'Pass'],
      ]
    ),
    pb(),
  ];
}

// ═══════════════ CHAPTER 6 ════════════════════════════════════════════════════
function ch6() {
  return [
    h1('CHAPTER 6 — COMPARATIVE ANALYSIS'),

    h2('6.1 Feature Comparison Matrix'),
    tbl(
      ['Feature', 'Book-Basket', 'Exam-Ease', 'Venue-Vault'],
      [
        ['Domain',                'E-Commerce',        'EdTech',                    'Hospitality'],
        ['User Roles',            '2',                 '3',                         '3'],
        ['DB Tables',             '9',                 '8',                         '7'],
        ['Backend Port',          '5001',              '5002',                      '5003'],
        ['Public Browse',         'Yes (books)',        'No (login required)',        'Yes (venues)'],
        ['Search & Filter',       'Full-text + cat',   'N/A (role-based)',           'Multi-field'],
        ['Payment',               'COD / Mock Online', 'None',                      'None (booking)'],
        ['Admin Approval',        'No',                'Exam status control',        'Yes (venues)'],
        ['Conflict Check',        'Stock decrement',   'One attempt per exam',       'Time-slot SQL'],
        ['Auto-Grading',          'N/A',               'MCQ & True/False',           'N/A'],
        ['Proctoring',            'No',                'Browser-based events',       'No'],
        ['Notifications',         'Toast only',        'Toast only',                 'In-app DB'],
        ['Review System',         'Per book (1/user)', 'No',                         'Per venue (1/user)'],
        ['Wishlist',              'Yes',               'No',                         'No'],
        ['Pagination',            'Yes',               'No',                         'Yes'],
        ['Approx. Backend LOC',   '~750',              '~600',                       '~650'],
        ['Approx. Frontend LOC',  '~1,100',            '~900',                       '~950'],
      ]
    ),

    h2('6.2 Shared Architecture Strengths'),
    b('Stateless Backend — JWT-based auth means no session state; all three apps are horizontally scalable.'),
    b('Separation of Concerns — Strict Routes → Controllers → Data layer in all three projects.'),
    b('Environment Configuration — Secrets managed via .env files, never in source code.'),
    b('CSS Modules — Component-scoped CSS eliminates style conflicts across the large component trees.'),
    b('Context API — Global state (auth) without external libraries like Redux.'),
    b('Centralised API Service — Single Axios instance with interceptor for token attachment.'),

    h2('6.3 Unique Technical Highlight Per Project'),
    bp('Book-Basket',  'The ON DUPLICATE KEY UPDATE cart trick handles both "add new" and "increment quantity" atomically in a single SQL statement.'),
    bp('Exam-Ease',    'The browser-based proctoring system uses DOM events (visibilitychange, fullscreenchange, copy) to monitor integrity without plugins.'),
    bp('Venue-Vault',  'The time-slot conflict SQL (AND start_time < ? AND end_time > ?) is an elegant application of interval overlap theory directly in the database.'),

    h2('6.4 Summary Statistics'),
    tbl(
      ['Project', 'Backend JS Files', 'Frontend JSX Files', 'DB Tables', 'API Endpoints', 'User Roles'],
      [
        ['Book-Basket', '8',  '17', '9', '18', '2'],
        ['Exam-Ease',   '6',  '14', '8', '12', '3'],
        ['Venue-Vault', '7',  '14', '7', '15', '3'],
      ]
    ),
    pb(),
  ];
}

// ═══════════════ CHAPTER 7 ════════════════════════════════════════════════════
function ch7() {
  return [
    h1('CHAPTER 7 — CONCLUSION & FUTURE SCOPE'),

    h2('7.1 Conclusion'),
    p('This final-year project successfully demonstrates the design, development, and documentation of ' +
      'three full-stack web applications — Book-Basket, Exam-Ease, and Venue-Vault — using a modern, ' +
      'production-grade technology stack of React.js, Node.js, Express.js, and MySQL.'),
    p('Each project independently addresses a real-world operational challenge:'),
    b('Book-Basket automates the complete online book retail workflow, from discovery to delivery tracking, with a comprehensive admin inventory management system.'),
    b('Exam-Ease digitises examinations, reducing paper usage, human grading effort, and risk of question leaks, while adding proctoring capabilities impossible in paper exams.'),
    b('Venue-Vault brings transparency to venue booking by eliminating double bookings via algorithmic conflict detection and streamlining owner-customer communication through in-app notifications.'),
    sp(),
    p('The consistent technology stack across all three projects demonstrates proficiency in a cohesive set of tools, while the different domain logic showcases adaptability to varied requirements. The projects uphold software engineering best practices including RESTful API design, database normalisation, role-based security, and clean code organisation.'),
    p('All three projects are deployment-ready on cloud platforms such as AWS, Railway, Render, or Vercel with minor configuration changes.'),

    h2('7.2 Future Enhancements'),

    h3('Book-Basket — Future Features'),
    b('Payment Gateway — Integrate Razorpay or Stripe for real online payments.'),
    b('Email Notifications — Order confirmation and shipping updates via Nodemailer.'),
    b('Cover Image Upload — Admin uploads via Multer to AWS S3 / Cloudinary.'),
    b('Recommendation Engine — "You may also like" using collaborative filtering.'),
    b('Coupon & Discount System — Admin-generated coupon codes at checkout.'),
    b('Progressive Web App (PWA) — Service worker for offline catalogue browsing.'),

    h3('Exam-Ease — Future Features'),
    b('Webcam Proctoring — WebRTC + face-api.js for real camera-based monitoring.'),
    b('Manual Grading Interface — UI for examiners to grade short-answer responses.'),
    b('Exam Analytics — Per-exam question-level analytics (score distribution, most missed questions).'),
    b('Bulk Question Import — CSV/Excel import for large question banks.'),
    b('Certificate Generation — PDF certificates for passing students using PDFKit.'),
    b('Live Supervision — WebSocket-based real-time monitoring by examiners.'),

    h3('Venue-Vault — Future Features'),
    b('Secure Payment — Razorpay/Stripe for advance booking deposits.'),
    b('Virtual Tour — 360° venue photos or embedded YouTube tour videos.'),
    b('Calendar Availability View — Visual calendar of booked and available dates.'),
    b('Mobile App — React Native companion app for owners to manage bookings.'),
    b('Geolocation Search — "Find venues near me" using Google Maps / Geolocation API.'),
    b('Dynamic Pricing — Owners set weekend/peak-season pricing rules.'),

    h2('7.3 Lessons Learned'),
    b('Designing normalised schemas upfront saves significant refactoring effort later.'),
    b('JWT stateless authentication simplifies scaling but requires careful secret management.'),
    b('CSS Modules effectively prevent style pollution without CSS-in-JS libraries.'),
    b('Centralising API calls in a single Axios service file drastically reduces code duplication.'),
    b('SQL UNIQUE KEY constraints enforce business rules (no duplicate carts, one review per user) at the database layer rather than application layer.'),
    b('The datetime format mismatch between HTML inputs ("YYYY-MM-DDTHH:mm") and MySQL DATETIME ("YYYY-MM-DD HH:mm:00") requires explicit transformation — a common integration gotcha.'),
    pb(),
  ];
}

// ═══════════════ CHAPTER 8 ════════════════════════════════════════════════════
function ch8() {
  return [
    h1('CHAPTER 8 — REFERENCES'),

    h2('8.1 Official Documentation'),
    b('React.js Official Docs — https://react.dev/'),
    b('Vite Build Tool Docs — https://vitejs.dev/'),
    b('React Router v6 Docs — https://reactrouter.com/'),
    b('Node.js Official Docs — https://nodejs.org/docs/'),
    b('Express.js v5 Docs — https://expressjs.com/'),
    b('MySQL 8.0 Reference Manual — https://dev.mysql.com/doc/refman/8.0/en/'),
    b('mysql2 npm Package — https://github.com/sidorares/node-mysql2'),
    b('jsonwebtoken npm Package — https://github.com/auth0/node-jsonwebtoken'),
    b('bcryptjs npm Package — https://www.npmjs.com/package/bcryptjs'),
    b('Axios HTTP Client — https://axios-http.com/docs/intro'),
    b('React Hot Toast — https://react-hot-toast.com/'),

    h2('8.2 Books & Learning Resources'),
    b('Flanagan, D. (2020). JavaScript: The Definitive Guide, 7th Ed. O\'Reilly Media.'),
    b('Wieruch, R. (2021). The Road to React. Independently Published.'),
    b('Elmasri, R. & Navathe, S. (2016). Fundamentals of Database Systems, 7th Ed. Pearson.'),
    b('MDN Web Docs — REST API, Fetch API, and Web Security. https://developer.mozilla.org/'),

    h2('8.3 Research Papers & Standards'),
    b('Jones, M. & Bradley, J. (2015). JSON Web Token (JWT). IETF RFC 7519. https://datatracker.ietf.org/doc/html/rfc7519'),
    b('Codd, E.F. (1970). A Relational Model of Data for Large Shared Data Banks. Communications of the ACM, 13(6), 377-387.'),
    b('Fielding, R.T. (2000). Architectural Styles and the Design of Network-based Software Architectures. PhD Thesis, UC Irvine. (REST principles)'),

    h2('8.4 Online Resources'),
    b('Stack Overflow — Community debugging and best practices. https://stackoverflow.com/'),
    b('Auth0 Blog — JWT authentication best practices. https://auth0.com/blog/'),
    b('DigitalOcean Tutorials — Node.js, Express, MySQL guides. https://www.digitalocean.com/community/tutorials'),
    b('CSS-Tricks — CSS techniques and layout strategies. https://css-tricks.com/'),
    pb(),
  ];
}

// ═══════════════ APPENDIX ════════════════════════════════════════════════════
function appendix() {
  return [
    h1('APPENDIX A — INSTALLATION & SETUP GUIDE'),

    h2('A.1 Prerequisites'),
    b('Node.js v18 or higher — https://nodejs.org/'),
    b('MySQL 8.0 server running locally'),
    b('npm package manager (bundled with Node.js)'),
    b('Git (optional, for cloning)'),

    h2('A.2 Project 1 — Book-Basket Setup'),
    code([
      '# Step 1: Create MySQL database and seed data',
      'mysql -u root -p < book-basket/backend/database/schema.sql',
      '',
      '# Step 2: Configure environment variables',
      'cd book-basket/backend',
      '# Create/edit .env file with:',
      '# DB_HOST=localhost',
      '# DB_USER=root',
      '# DB_PASSWORD=your_mysql_password',
      '# DB_NAME=bookbasket',
      '# JWT_SECRET=any_strong_random_string',
      '# JWT_EXPIRES_IN=7d',
      '# PORT=5001',
      '',
      '# Step 3: Install dependencies and start backend',
      'npm install',
      'npm run dev',
      '# Backend runs at: http://localhost:5001',
      '',
      '# Step 4: Start frontend (open new terminal)',
      'cd book-basket/frontned',
      'npm install',
      'npm run dev',
      '# Frontend runs at: http://localhost:5173',
    ]),

    h2('A.3 Project 2 — Exam-Ease Setup'),
    code([
      '# Step 1: Create database (includes seeded demo users)',
      'mysql -u root -p < exam-ease/backend/database/schema.sql',
      '',
      '# Step 2: Backend .env → PORT=5002, DB_NAME=examease',
      'cd exam-ease/backend && npm install && npm run dev',
      '',
      '# Step 3: Frontend',
      'cd exam-ease/frontned && npm install && npm run dev',
      '',
      '# Demo Credentials (password: Admin@123)',
      '# admin@examease.com     →  Admin role',
      '# examiner@examease.com  →  Examiner role',
      '# student@examease.com   →  Student role',
    ]),

    h2('A.4 Project 3 — Venue-Vault Setup'),
    code([
      '# Step 1: Create database (includes seeded demo users)',
      'mysql -u root -p < venue-vault/backend/database/schema.sql',
      '',
      '# Step 2: Backend .env → PORT=5003, DB_NAME=venuevault',
      'cd venue-vault/backend && npm install && npm run dev',
      '',
      '# Step 3: Frontend',
      'cd venue-vault/frontned && npm install && npm run dev',
      '',
      '# Demo Credentials (password: Admin@123)',
      '# admin@venuevault.com    →  Admin role',
      '# owner@venuevault.com    →  Owner role',
      '# customer@venuevault.com →  Customer role',
    ]),

    h1('APPENDIX B — ENVIRONMENT VARIABLES REFERENCE'),
    tbl(
      ['Variable', 'Description', 'Book-Basket', 'Exam-Ease', 'Venue-Vault'],
      [
        ['DB_HOST',       'MySQL server host',      'localhost', 'localhost', 'localhost'],
        ['DB_USER',       'MySQL username',         'root',      'root',      'root'],
        ['DB_PASSWORD',   'MySQL password',         '(yours)',   '(yours)',   '(yours)'],
        ['DB_NAME',       'MySQL database name',    'bookbasket','examease',  'venuevault'],
        ['JWT_SECRET',    'JWT signing secret',     '(any key)', '(any key)', '(any key)'],
        ['JWT_EXPIRES_IN','Token expiry',           '7d',        '7d',        '7d'],
        ['PORT',          'Backend port',           '5001',      '5002',      '5003'],
      ]
    ),
    sp(),
    h2('B.1 Screenshot Locations'),
    p('All screenshots should be taken from the running applications. Insert them at the clearly marked placeholder boxes in each chapter.'),
    sp(),
    tbl(
      ['Figure', 'How to Capture'],
      [
        ['Fig 3.1 / 4.1 / 5.1', 'Screenshot of the project folder in File Explorer or VS Code'],
        ['Fig 3.3',             'Navigate to http://localhost:5173 after starting Book-Basket frontend'],
        ['Fig 3.4',             'Navigate to http://localhost:5173/books'],
        ['Fig 3.10',            'Login as admin@bookbasket.com, go to /admin'],
        ['Fig 4.3',             'Navigate to http://localhost:5173 after starting Exam-Ease frontend'],
        ['Fig 4.5',             'Login as student, start an exam'],
        ['Fig 4.8',             'Login as examiner, go to /examiner/create'],
        ['Fig 5.3',             'Navigate to http://localhost:5173 after starting Venue-Vault frontend'],
        ['Fig 5.4',             'Navigate to http://localhost:5173/venues'],
        ['Fig 5.8',             'Login as owner@venuevault.com, go to /owner'],
      ]
    ),
  ];
}

// ═══════════════ BUILD DOCUMENT ═══════════════════════════════════════════════
async function main() {
  const allChildren = [
    ...cover(),
    ...declaration(),
    ...certificate(),
    ...acknowledgement(),
    ...abstract(),
    ...toc(),
    ...lof(),
    ...ch1(),
    ...ch2(),
    ...ch3(),
    ...ch4(),
    ...ch5(),
    ...ch6(),
    ...ch7(),
    ...ch8(),
    ...appendix(),
  ];

  const doc = new Document({
    creator: 'Final Year Project Team',
    title: 'Final Year Project Report',
    description: 'Book-Basket, Exam-Ease, Venue-Vault — Full Stack Web Applications',
    sections: [{
      properties: {
        page: {
          margin: {
            top:    convertInchesToTwip(1),
            bottom: convertInchesToTwip(1),
            left:   convertInchesToTwip(1.25),
            right:  convertInchesToTwip(1),
          },
        },
      },
      children: allChildren,
    }],
  });

  const buffer = await Packer.toBuffer(doc);
  const out = 'C:\\Users\\home\\Desktop\\final-year-project\\Final_Year_Project_Report.docx';
  fs.writeFileSync(out, buffer);
  const kb = (buffer.length / 1024).toFixed(1);
  console.log(`\n✅  Report generated successfully!`);
  console.log(`📄  File: ${out}`);
  console.log(`📦  Size: ${kb} KB`);
}

main().catch(console.error);
