import { AVAILABILITY, EDUCATION, SOCIAL_PROFILES } from "./siteConfig";

export interface TechStackItem {
  name: string;
}

export interface TechSection {
  title: string;
  items: string[];
}

export interface TechStackIntro {
  headline: string;
  highlightedTools: string[];
  footer: string;
}

export interface ProjectItem {
  name: string;
  description: string;
  url: string;
  href: string;
}

export type CertificationCategory = "professional" | "course" | "workshop";

export interface CertificationItem {
  name: string;
  issuer: string;
  href: string;
  category: CertificationCategory;
  verifyUrl?: string;
  issuedAt?: string;
  code?: string;
  tag?: string;
  featured?: boolean;
  trackId?: string;
  parentTrackId?: string;
  parentTrackIds?: string[];
  trackLabel?: string;
  trackTopics?: string;
  summary?: string;
  skills?: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  year: string;
  isCurrent?: boolean;
  description?: string;
  yearNode?: string;
  details?: string[];
  technologies?: string[];
  projects?: { title: string; href: string }[];
}

export interface RecommendationItem {
  id?: string;
  quote: string;
  author: string;
  title?: string;
  role?: string;
  organization?: string;
  relationship?: string;
  profileUrl?: string;
  status?: "pending" | "approved" | "rejected";
  createdAt?: string;
}

export type ProjectStatus =
  | "live"
  | "active"
  | "wip"
  | "beta"
  | "school-project"
  | "archived";

export interface TechnicalDecision {
  title: string;
  description: string;
}

export interface ProjectLearning {
  title: string;
  description: string;
}

export interface CurrentBuild {
  title: string;
  description: string;
  projectSlug?: string;
  href?: string;
  status?: "building" | "improving" | "experimenting";
  updatedAt?: string;
  technologies?: string[];
}

export interface FullProjectItem {
  slug: string;
  title: string;
  category: string;
  year: string;
  image: string;
  previewVideo?: string;
  color?: string;
  role?: string;
  client?: string;
  tags: string[];
  overview: string;
  fullDescription?: string;
  designScreens?: string[];
  gallery?: string[];
  techStack: string[];
  features?: string[];
  status?: ProjectStatus;
  technicalDecisions?: TechnicalDecision[];
  learnings?: ProjectLearning[];
  highlights?: string[];
  buildNotes?: string;
  lessons?: string;
  live?: string;
  github?: string;
  featured?: boolean;
  focusHighlight?: string;
  focusDescription?: string;
}

export const projectStatusConfig: Record<
  ProjectStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  live: {
    label: "LIVE",
    dotClass: "bg-ink",
    badgeClass: "text-zinc-800 dark:text-zinc-200 bg-black/[0.02] dark:bg-white/[0.03] border-black/[0.08] dark:border-white/[0.10]",
  },
  active: {
    label: "ACTIVE",
    dotClass: "bg-ink",
    badgeClass: "text-zinc-800 dark:text-zinc-200 bg-black/[0.02] dark:bg-white/[0.03] border-black/[0.08] dark:border-white/[0.10]",
  },
  wip: {
    label: "WIP",
    dotClass: "text-amber-500 dark:text-amber-400",
    badgeClass: "text-zinc-800 dark:text-zinc-200 bg-black/[0.02] dark:bg-white/[0.03] border-black/[0.08] dark:border-white/[0.10]",
  },
  beta: {
    label: "BETA",
    dotClass: "text-amber-500 dark:text-amber-400",
    badgeClass: "text-zinc-800 dark:text-zinc-200 bg-black/[0.02] dark:bg-white/[0.03] border-black/[0.08] dark:border-white/[0.10]",
  },
  "school-project": {
    label: "SCHOOL PROJECT",
    dotClass: "text-indigo-500 dark:text-indigo-400",
    badgeClass: "text-zinc-800 dark:text-zinc-200 bg-black/[0.02] dark:bg-white/[0.03] border-black/[0.08] dark:border-white/[0.10]",
  },
  archived: {
    label: "ARCHIVED",
    dotClass: "text-zinc-400 dark:text-zinc-500",
    badgeClass: "text-zinc-800 dark:text-zinc-200 bg-black/[0.02] dark:bg-white/[0.03] border-black/[0.08] dark:border-white/[0.10]",
  },
};

// Single Source of Truth: All Featured & Side Projects
export const fullProjects: FullProjectItem[] = [
  {
    slug: "napime",
    title: "NAPIME",
    category: "Streaming & Community Platform",
    year: "2027",
    image: "/projects/napime.webp",
    previewVideo: "/projects/previews/napime.mp4",
    color: "bg-[#080808]",
    role: "Fullstack Developer & Creator",
    client: "Personal Project",
    tags: ["Next.js", "React 19", "TypeScript", "Tailwind CSS", "Supabase"],
    overview:
      "NAPIME is an OLED-dark anime streaming, airing schedule, and community platform built with Next.js 16, React 19, Tailwind CSS v4, and Supabase — featuring a persistent PiP mini-player, cloud-synced watchlists, and multi-provider metadata.",
    fullDescription:
      "NAPIME is a pure OLED-dark (#080808) anime streaming, airing schedule, and community platform engineered with Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, Framer Motion 12, TanStack Query, Zustand, and Supabase. It combines multi-server Sub/Dub playback with automatic failover and a draggable picture-in-picture mini-player that persists across routes, full-bleed spotlight discovery with official transparent logos and 27 cinematic genre backdrops, weekly airing schedules with next-episode countdowns and filler/recap filtering, cloud-synced watchlists with NAPIME JSON and MyAnimeList XML import/export, episode discussions and public profiles, and an installable PWA hardened with strict CSP and two-tier SWR caching.",
    gallery: ["/projects/napime-1.webp", "/projects/napime-2.webp"],
    designScreens: [
      "/projects/napime.webp",
      "/projects/napime-1.webp",
      "/projects/napime-2.webp",
    ],
    techStack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4.0",
      "Supabase",
      "Framer Motion",
      "TanStack Query",
      "Zustand",
      "Zod",
    ],
    features: [
      "Pure OLED-dark interface (#080808) with top-bar & collapsible side-rail layouts and 120Hz/240Hz GPU-composited motion",
      "Persistent multi-server Sub/Dub video player with automatic failover, lights-off theater mode, and draggable picture-in-picture mini-player",
      "Full-bleed spotlight hero with official transparent title logos, Top Airing / Upcoming / Top Rated rails, 27 cinematic genre backdrops, and Surprise Me picker",
      "Weekly airing schedules with live next-episode countdowns, multi-season franchise switching, and one-click Hide Filler episode filtering",
      "Cloud-synced watchlists, personal 1–10 ratings, watch history, and client-side NAPIME JSON / MyAnimeList XML import & export",
      "Episode discussions, categorized community feed, public profiles (/u/[username]) with Top 4 favorites, notification bell, and installable PWA",
    ],
    technicalDecisions: [
      {
        title: "Why a two-tier Stale-While-Revalidate cache with FNV-1a change detection?",
        description:
          "Aggregating live catalog metadata across AniList GraphQL, Jikan (MAL), Kitsu, AniZip, and Yuna can hit upstream rate limits quickly. Pairing an in-memory L1 cache with persistent L2 disk storage and FNV-1a hash checks keeps pages fast while eliminating redundant writes and API traffic.",
      },
      {
        title: "Why a persistent player host with zero-rerender translate3d PiP dragging?",
        description:
          "Mounting the player host above App Router transitions keeps playback uninterrupted while users browse schedules, search, or community threads, while GPU-composited transforms keep the draggable mini-player locked at 120Hz/240Hz.",
      },
      {
        title: "Why strict CSP, magic-byte upload checks, and exact postMessage origin verification?",
        description:
          "Combining third-party media embeds with user avatar uploads demands tight boundary security: exact origin/source checks prevent cross-frame spoofing, magic-byte inspection rejects forged uploads, and Supabase RLS isolates user library and profile records.",
      },
    ],
    learnings: [
      {
        title: "Controlling App Router prefetching dramatically reduces serverless invocations",
        description:
          "Disabling eager prefetch on high-cardinality catalog cards, deduplicating TanStack Query polling across mounted notification slots, and tightening middleware matchers kept free-tier compute usage minimal.",
      },
      {
        title: "Hydration-safe client stores prevent dark-mode SSR flicker",
        description:
          "Guarding Zustand watchlist and navigation preferences behind explicit hydration hooks kept server HTML deterministic while restoring watch history, ratings, and sidebar state cleanly on load.",
      },
    ],
    live: "https://napime.vercel.app/",
    status: "live",
    featured: true,
    focusHighlight: "OLED-dark anime streaming, schedules & community.",
    focusDescription:
      "Full-stack Next.js 16 & Supabase anime platform with persistent PiP playback, airing countdowns, cloud watchlists, and community threads.",
  },
  {
    slug: "bezell",
    title: "Bezell",
    category: "Desktop Application",
    year: "2026",
    image: "/projects/bezell.webp",
    previewVideo: "/projects/previews/bezell.mp4",
    color: "bg-[#f8f8f7]",
    role: "Creator & Systems Developer",
    client: "Open Source Project",
    tags: ["Rust", "Tauri v2", "TypeScript", "React", "SQLite"],
    overview:
      "Bezell is a free, source-available Dynamic Island for Windows 10 & 11 built natively in Rust and Tauri v2 with 12 local-first widgets, live hardware HUDs, and zero telemetry.",
    fullDescription:
      "Bezell is a calm, always-within-reach liquid island docked to any edge of your Windows 10 & 11 screen. Powered natively by Rust (Tauri v2, Win32, WinRT, WASAPI, and local SQLite) with a shared React + TypeScript island UI and interactive Next.js companion simulator, it brings 12 reorderable native widgets — including cross-source Now Playing with synced lyrics, Focus Timer & Zen Mode, per-app WASAPI Volume Mixer, Quick Controls & screen eyedropper, keyless Open-Meteo Weather, System Vitals, Clipboard History, Coding Agents detection, and bidirectional OLE drag-and-drop Files Shelf — plus transient Windows hardware HUDs on a click-through 60–360Hz+ transparent canvas with 0% idle CPU.",
    gallery: ["/projects/bezell-1.webp", "/projects/bezell-2.webp"],
    designScreens: [
      "/projects/bezell.webp",
      "/projects/bezell-1.webp",
      "/projects/bezell-2.webp",
    ],
    techStack: [
      "Rust",
      "Tauri v2",
      "TypeScript",
      "React",
      "SQLite",
      "Next.js",
      "Win32 / WinRT",
      "WASAPI",
    ],
    features: [
      "12 individually toggleable, reorderable local-first widgets: Now Playing (SMTC + synced lyrics), Quick Controls & eyedropper, Focus Timer & Zen Mode, Volume Mixer, Weather, System Vitals, Clipboard history, Notes, World Clock, Inbox, Coding Agents, and Files Shelf",
      "Live Windows hardware HUDs for Bluetooth headset connect & battery, AC charging, display brightness, Caps/Num Lock, and camera/microphone privacy alerts with browser call-site detection",
      "Fixed transparent click-through canvas at 60–360Hz+ with tiered Visible / Maximized / Fullscreen auto-hide per monitor and Windows Focus Assist / Do Not Disturb awareness",
      "Bidirectional native Windows OLE (CF_HDROP) Files Shelf drag-and-drop between Explorer, Discord, Chrome, and Slack, plus native Win32 RegisterHotKey global shortcut",
      "Fractional DPI sharpness (125%–200% DirectWrite sub-pixel demotion), live monitor re-anchoring, on-demand telemetry polling, and 0% idle CPU footprint",
      "100% local-first SQLite persistence in %LOCALAPPDATA%\\Bezell with zero accounts, zero cloud sync, and zero telemetry, paired with an interactive Next.js web simulator",
    ],
    technicalDecisions: [
      {
        title: "Why a native Rust (Win32 / WinRT / WASAPI) backend inside Tauri v2?",
        description:
          "Interacting directly with Windows SMTC media sessions, per-app WASAPI audio streams, OLE CF_HDROP drag-and-drop, global hotkeys, and per-monitor click-through window geometry requires low-level OS APIs with minimal memory and 0% idle CPU overhead.",
      },
      {
        title: "Why share island-core and island-ui across desktop and Next.js web?",
        description:
          "Splitting types, idle-pill policies, and all 12 widgets into shared monorepo packages backed by an IslandBackendAdapter lets the exact same UI run natively over Tauri IPC on Windows and interactively in the browser via a mock adapter.",
      },
    ],
    learnings: [
      {
        title: "Transparent desktop overlays demand strict click-through and DPI discipline",
        description:
          "Demoting settled CSS transforms (transform: none) keeps DirectWrite text sharp at 125%–200% Windows scaling, while precise hit-region management ensures browser tabs behind the canvas stay 100% clickable.",
      },
      {
        title: "Ambient desktop tools succeed by respecting focus states",
        description:
          "Distinguishing fullscreen apps, maximized windows, and Windows Focus Assist keeps hardware HUDs and notifications helpful without interrupting games, calls, or deep work.",
      },
    ],
    live: "https://bezell.vercel.app/",
    github: "https://github.com/naphiertech/Bezell",
    status: "live",
    featured: true,
    focusHighlight: "The liquid island for Windows — built in Rust.",
    focusDescription:
      "Calm, local-first Windows Dynamic Island with 12 native widgets, live hardware HUDs, synced lyrics, and 0% idle CPU.",
  },
  {
    slug: "phierdl",
    title: "PhierDL",
    category: "Desktop Application",
    year: "2026",
    image: "/projects/phierdl.webp",
    previewVideo: "/projects/previews/phierdl.mp4",
    color: "bg-[#f8f8f7]",
    role: "Creator & Systems Developer",
    client: "Open Source Project",
    tags: ["Rust", "Tauri v2", "TypeScript", "React 19", "SQLite"],
    overview:
      "PhierDL is a fast, local-first desktop download manager built in Rust with multi-segment HTTP transfers, a universal HLS/DASH stream sniffer, and a Manifest V3 Browser Companion.",
    fullDescription:
      "PhierDL is a free, open-source, 100% local desktop download manager powered by an async Rust (Tokio) engine inside a native Tauri v2 shell. It combines work-stealing 8-lane HTTP range transfers, SQLite persistence across restarts, streaming SHA-256/SHA-512/MD5/SHA-1 verification, one-click managed yt-dlp/ffmpeg/deno media tooling for unencrypted HLS and DASH streams with demuxed audio preservation, and a Manifest V3 Browser Companion communicating over a strictly local authenticated 127.0.0.1 loopback bridge with zero telemetry.",
    gallery: ["/projects/phierdl-1.webp", "/projects/phierdl-2.webp"],
    designScreens: [
      "/projects/phierdl.webp",
      "/projects/phierdl-1.webp",
      "/projects/phierdl-2.webp",
    ],
    techStack: [
      "Rust",
      "Tauri v2",
      "Tokio",
      "SQLite",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4.0",
      "Manifest V3",
    ],
    features: [
      "Multi-segment async Rust engine with work-stealing HTTP range transfers, pause/resume across restarts, expired-link refresh, and live speed limits",
      "Named download queues with scheduling, auto-categorization, and streaming SHA-256 / SHA-512 / MD5 / SHA-1 checksum verification",
      "Universal media and stream downloads with one-click managed yt-dlp, ffmpeg, and deno setup plus master HLS (.m3u8) and DASH (.mpd) demuxed audio preservation",
      "Manifest V3 Browser Companion for Chrome, Edge, Brave, and Firefox paired over a local authenticated 127.0.0.1 loopback bridge",
      "Native Windows desktop shell in Tauri v2 with system tray, toast notifications, monochrome light/dark themes, and signed in-app auto-updates",
      "Memory-safe Rust Edition 2024 codebase enforcing unsafe_code = forbid and denying unwrap/expect in production paths",
    ],
    technicalDecisions: [
      {
        title: "Why an async Rust (Tokio) engine behind a Tauri v2 shell?",
        description:
          "Splitting the core transfer scheduler, range downloader, and SQLite state machine into a dedicated Rust crate delivers low memory overhead and deterministic concurrency while keeping the UI fast in React 19 and TypeScript.",
      },
      {
        title: "Why a local 127.0.0.1 token-paired bridge for the Browser Companion?",
        description:
          "Handing off browser downloads and detected media streams over an authenticated loopback endpoint keeps every URL, pairing token, and transfer strictly on-device with zero cloud relay or telemetry.",
      },
    ],
    learnings: [
      {
        title: "Resilient range transfers need explicit restart and expiry recovery",
        description:
          "Persisting segment checkpoints in SQLite and supporting expired-link refresh lets long multi-gigabyte transfers pause, survive app restarts, and resume cleanly without corrupting partial files.",
      },
      {
        title: "Packaging media tooling removes end-user setup friction",
        description:
          "Providing one-click local provisioning for yt-dlp, ffmpeg, and deno inside settings makes complex HLS/DASH stream capture accessible without requiring users to configure PATH or developer tools.",
      },
    ],
    live: "https://phierdl.vercel.app/",
    github: "https://github.com/naphiertech/PhierDL",
    status: "live",
    featured: true,
    focusHighlight: "Downloads, built in Rust — 100% local.",
    focusDescription:
      "Fast multi-segment Rust download manager with a universal HLS/DASH stream sniffer and Manifest V3 browser companion.",
  },
  {
    slug: "audit-web",
    title: "AUDIT/WEB",
    category: "Developer Tools",
    year: "2026",
    image: "/projects/audit-web.png",
    previewVideo: "/projects/previews/audit-web.mp4",
    role: "Fullstack Developer & Creator",
    client: "Personal Project",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Playwright", "axe-core"],
    overview:
      "AUDIT/WEB is an evidence-based interface inspection workbench that measures accessibility, user experience, visual design, typography, colour, and metadata from rendered web pages.",
    fullDescription:
      "AUDIT/WEB turns website inspection into a readable ledger of measured findings. It evaluates rendered DOM geometry, computed styles, and accessibility signals across six inspection categories, then connects issues to visual markers, affected selectors, evidence, and recommended corrections. A Swiss editorial interface brings together a live specimen, category scores, and detailed findings, with report and coding-agent export formats for taking the next step.",
    gallery: ["/projects/audit-web-1.png", "/projects/audit-web-2.png"],
    designScreens: [
      "/projects/audit-web.png",
      "/projects/audit-web-1.png",
      "/projects/audit-web-2.png",
    ],
    techStack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4.0",
      "Playwright",
      "axe-core",
      "Lucide React",
    ],
    features: [
      "Six inspection categories covering accessibility, UX, visual design, typography, colour, and metadata",
      "36 implemented checks based on rendered page measurements",
      "Visual inspection markers linked to measured findings and affected elements",
      "Finding details with severity, CSS selectors, evidence, and recommended corrections",
      "HTML and JSON reports alongside coding-agent export formats",
      "Built-in specimens for exploring the inspection workflow without an account",
    ],
    technicalDecisions: [
      {
        title: "Measure the rendered interface",
        description:
          "DOM geometry and computed styles provide concrete evidence about layout, typography, and contrast that raw HTML alone cannot describe. The repository includes Playwright and axe-core for browser-based inspection.",
      },
      {
        title: "Keep findings traceable to their source",
        description:
          "Visual markers, CSS selectors, measured values, and recommended corrections connect each finding to the element being inspected, making the report actionable during implementation.",
      },
    ],
    live: "https://audit-web-eta.vercel.app/",
    github: "https://github.com/naphiertech/Audit-Web",
    status: "live",
    featured: true,
    focusHighlight: "Every interface leaves evidence.",
    focusDescription:
      "Inspect rendered websites across six categories and turn measured findings into actionable reports.",
  },
  {
    slug: "naphix-resume",
    title: "Naphix Résumé",
    category: "Web Application",
    year: "2026",
    image: "/projects/resumebuilder.webp",
    previewVideo: "/projects/previews/naphix-resume.mp4",
    color: "bg-[#0f172a]",
    role: "Fullstack Developer & Creator",
    client: "Personal Project",
    tags: ["React 18", "TypeScript", "Tailwind CSS", "Vite", "Zustand"],
    overview:
      "Naphix Résumé is a privacy-first résumé builder with a real-time split-screen editor and live A4 preview, drag-and-drop customization, and native PDF and Word export.",
    fullDescription:
      "Naphix Résumé is a modern, client-side résumé workspace created to eliminate the frustrations of clunky, template-restricted builders. Designed around a live split-screen interface, every edit updates an ISO 216 A4 preview in real time without lag. It features dynamic custom section schemas, smooth drag-and-drop reordering, and native dual export: selectable ATS-compliant vector PDF and fully editable Word .docx files. Everything runs 100% locally in the browser with zero server data collection.",
    gallery: [
      "/projects/resumebuilder-1.webp",
      "/projects/resumebuilder-2.png",
      "/projects/resumebuilder-3.webp",
    ],
    designScreens: [
      "/projects/resumebuilder.webp",
      "/projects/resumebuilder-1.webp",
      "/projects/resumebuilder-2.png",
      "/projects/resumebuilder-3.webp",
    ],
    techStack: [
      "React 18",
      "TypeScript",
      "Tailwind CSS 3.4",
      "Vite",
      "Zustand",
      "@dnd-kit",
      "docx",
      "@react-pdf/renderer",
      "Lucide React",
      "Zod",
    ],
    features: [
      "Real-time split-screen workspace with 1:1 ISO 216 A4 live preview mirror",
      "Smooth drag-and-drop section and entry reordering powered by @dnd-kit",
      "Universal custom section system with dynamic schema fields",
      "Dual native export: selectable ATS-compliant vector PDF and editable Word .docx",
      "Adaptive responsive layout for desktop, laptop, tablet, and mobile",
      "100% client-side local storage with zero server tracking",
      "Undo/redo history with keyboard shortcuts and debounced state management",
    ],
    technicalDecisions: [
      {
        title: "Why 100% client-side local storage?",
        description:
          "Résumé content stays entirely within the user's browser local storage. This preserves personal identity privacy by default and eliminates remote server accounts, login friction, and database latency.",
      },
      {
        title: "Why Zustand for centralized workspace state?",
        description:
          "A centralized immutable store coordinates real-time synchronization between the split-screen form inputs, dynamic section ordering, live ISO A4 preview, and undo/redo history without props drilling or unnecessary re-renders.",
      },
      {
        title: "Why dual export pipelines for PDF and Word (.docx)?",
        description:
          "Instead of rasterized HTML screen capture which degrades ATS compliance, @react-pdf/renderer produces sharp, selectable vector PDF documents, while the docx library compiles a structured, fully editable Microsoft Word document.",
      },
    ],
    learnings: [
      {
        title: "Document layout mathematics require strict CSS coordinate isolation",
        description:
          "Matching ISO 216 A4 aspect ratios across varying screen sizes required fixed print-coordinate scaling to ensure the split-screen browser preview remained 1:1 identical to the compiled PDF output.",
      },
      {
        title: "Managing complex drag-and-drop state transitions",
        description:
          "Handling nested dynamic sections with @dnd-kit required careful sensor tuning and stable ID generation so reordering never dropped active form focus or unsaved text.",
      },
    ],
    live: "https://naphix-resume.netlify.app/",
    github: `${SOCIAL_PROFILES.github}/resumebuilder`,
    status: "live",
    featured: true,
    focusHighlight: "Your data stays in your browser.",
    focusDescription:
      "Privacy-first résumé builder with real-time preview, drag-and-drop customization, and PDF export.",
  },
  {
    slug: "assetlink",
    title: "AssetLink",
    category: "Asset Management",
    year: "2026",
    image: "/projects/assetlink.png",
    previewVideo: "/projects/previews/assetlink.mp4",
    color: "bg-[#E6F0FF]",
    role: "Fullstack Developer",
    client: "School Project",
    tags: ["Next.js", "Supabase", "TypeScript", "Tailwind CSS", "QR Logic"],
    overview:
      "AssetLink is a school asset and repair tracking system. Leveraging QR code technology, it allows teachers and staff to report and track maintenance issues with a simple scan, streamlining communication between faculty and maintenance teams.",
    fullDescription:
      "AssetLink is a centralized hardware and facility tracking system designed for educational institutions. It connects physical school assets to a digital repair and inventory workflow using uniquely generated QR codes. Faculty members can scan an equipment badge to submit a repair ticket, while maintenance staff and administrators receive immediate real-time status updates through role-specific dashboards.",
    gallery: [
      "/projects/assetlink-1.webp",
      "/projects/assetlink-2.png",
    ],
    designScreens: ["/projects/assetlink-1.webp", "/projects/assetlink-2.png"],
    techStack: [
      "Next.js",
      "Supabase",
      "TypeScript",
      "Tailwind CSS",
      "Lucide React",
      "Framer Motion",
    ],
    features: [
      "QR-Code Asset Scanning for rapid equipment lookup and ticketing",
      "Real-time repair tracking and status progression",
      "Role-based dashboards (Teacher, Admin, Maintenance)",
      "Automated status updates and ticket notifications",
      "Comprehensive school asset inventory management",
      "Intuitive mobile-first reporting interface",
    ],
    technicalDecisions: [
      {
        title: "Why Supabase with Row-Level Security?",
        description:
          "PostgreSQL Row-Level Security (RLS) allowed granular permission modeling between teachers, maintenance staff, and administrators directly at the database layer, ensuring clean role separation with real-time ticket subscription updates.",
      },
      {
        title: "Why dynamic QR code asset tags?",
        description:
          "Equipping physical equipment with unique QR identifiers allows staff to scan and open maintenance tickets in seconds without typing serial numbers or navigating long inventory catalogs.",
      },
    ],
    learnings: [
      {
        title: "Role-based authorization is cleaner at the database boundary",
        description:
          "Leveraging PostgreSQL RLS policies in Supabase proved significantly more resilient against unauthorized state updates than relying solely on client-side routing guards.",
      },
      {
        title: "Physical-to-digital workflows demand fast mobile UX",
        description:
          "Testing asset scanning on mobile devices highlighted the need for instant camera initialization and high-contrast status feedback in variable classroom and workshop lighting.",
      },
    ],
    live: "https://assetlink-supabase-landing.vercel.app/",
    github: `${SOCIAL_PROFILES.github}/ASSETLINK-supabase`,
    status: "live",
    featured: true,
    focusHighlight: "Less manual work, more time for students.",
    focusDescription:
      "QR code-powered asset and repair tracking for schools, with real-time updates and simple scanning.",
  },
  {
    slug: "moviestream",
    title: "MovieStream",
    category: "Next-Gen Cinematic Experience",
    year: "2026",
    image: "/projects/moviestream.webp",
    previewVideo: "/projects/previews/moviestream.mp4",
    color: "bg-[#0A0A0A]",
    role: "Fullstack Developer",
    client: "Personal Project",
    tags: ["Next.js", "React", "Tailwind CSS", "Framer Motion", "TMDB API"],
    overview:
      "MovieStream is a high-fidelity, editorial-style movie discovery platform built for the modern web. It combines live TMDB data with a premium, cinematic user interface designed for enthusiasts who appreciate bold typography, smooth motion, and a distraction-free viewing experience.",
    fullDescription:
      "MovieStream is an editorial cinema portal focusing on atmospheric typography, deep contrast, and motion-first interactions. Integrating with TMDB's live catalog, it provides curated trending carousels, genre hubs, and instant search while maintaining high frame-rate transitions and fluid layout shifts.",
    gallery: [
      "/projects/moviestream-1.webp",
      "/projects/moviestream-2.webp",
    ],
    designScreens: [
      "/projects/moviestream.webp",
      "/projects/moviestream-1.webp",
      "/projects/moviestream-2.webp",
    ],
    techStack: [
      "Next.js 15",
      "React 19",
      "Tailwind CSS 4.0",
      "Motion 12",
      "Lucide React",
      "TMDB API",
    ],
    features: [
      "Live TMDB API integration with real-time movie & TV metadata",
      "Secure Edge middleware for request protection",
      "Dynamic Genre discovery hubs and filter matrices",
      "Persistent intelligent watch history in local storage",
      "Motion-first cinematic animations and smooth page transitions",
      "Instant debounced search across thousands of titles",
    ],
    technicalDecisions: [
      {
        title: "Why Edge API proxying for TMDB data?",
        description:
          "Proxying TMDB API requests through Next.js server routes protects upstream API credentials, applies response caching headers, and shapes movie payloads to reduce client payload sizes.",
      },
      {
        title: "Why Motion 12 with hardware-accelerated layouts?",
        description:
          "Cinematic media browsing requires buttery carousel scrolling and layout-preserving image expand transitions without causing frame drops or layout recalculation spikes.",
      },
    ],
    learnings: [
      {
        title: "Debouncing and caching high-frequency search requests",
        description:
          "Implementing debounced query handlers with in-memory request caching drastically reduced TMDB rate-limit pressure and eliminated UI stutter during fast typing.",
      },
      {
        title: "Progressive placeholders for heavy media grids",
        description:
          "Progressive poster placeholders and lazy poster image loading kept the initial viewport payload minimal even when browsing extensive genre catalogs.",
      },
    ],
    live: "https://phierplay.pages.dev/",
    status: "live",
    featured: true,
    focusHighlight: "Fast, beautiful, and built for movie lovers.",
    focusDescription:
      "A modern movie discovery platform with TMDB data, beautiful visuals, and a distraction-free viewing experience.",
  },
  {
    slug: "mkb-ridertrack",
    title: "MKBRiderTrack",
    category: "Workforce & Logistics Platform",
    year: "2026",
    image: "/projects/mkb.png",
    previewVideo: "/projects/previews/mkb-ridertrack.mp4",
    color: "bg-[#1a1410]",
    role: "Lead Fullstack Developer",
    client: "Capstone Project",
    tags: [
      "React 18",
      "Next.js",
      "Supabase",
      "TypeScript",
      "PostgreSQL",
      "Tailwind CSS",
      "Leaflet",
    ],
    overview:
      "MKBRiderTrack is an enterprise workforce operations and rider logistics system combining biometric face verification, GPS geofencing, parcel delivery auditing, role-based portals (Admin, HR, Payroll, Rider), and automated payroll snapshotting.",
    fullDescription:
      "MKBRiderTrack is a comprehensive full-stack workforce and fleet logistics management platform built for delivery rider operations. Backed by Supabase PostgreSQL with strict Row Level Security (RLS), it unifies role-based portals for Admins, HR managers, Payroll accountants, and Field Riders. Features include real-time biometric facial recognition and GPS geofence validation for shift attendance, offline-first sync with Dexie.js, interactive zone mapping with Leaflet, immutable payroll snapshots with automated formula audits, and a modern Next.js landing portal.",
    gallery: [
      "/projects/mkb-1.webp",
      "/projects/mkb-2.webp",
    ],
    designScreens: [
      "/projects/mkb.png",
      "/projects/mkb-1.webp",
      "/projects/mkb-2.webp",
    ],
    techStack: [
      "React 18",
      "Next.js 16",
      "Supabase",
      "TypeScript",
      "PostgreSQL",
      "Tailwind CSS",
      "Leaflet",
      "Dexie.js",
      "Framer Motion",
      "Recharts",
      "Vitest",
    ],
    features: [
      "Role-based portal architecture with isolated dashboards for Admin, HR, Payroll, and Riders",
      "Biometric facial verification & GPS geofencing validation for attendance clock-ins",
      "Real-time fleet monitoring, route history replay, and operational zone boundary tracking with Leaflet",
      "Offline-first synchronization with Dexie.js for uninterrupted field logging in low-connectivity areas",
      "Automated payroll calculations with immutable finalized snapshots and payslip generation",
      "Row-Level Security (RLS), real-time subscriptions, and private document storage on Supabase",
    ],
    technicalDecisions: [
      {
        title: "Why offline-first IndexedDB (Dexie.js) synchronization for riders?",
        description:
          "Delivery riders frequently operate in low-connectivity environments. Dexie.js stores attendance and GPS check-ins locally in an idempotent queue, automatically syncing and resolving conflicts with Supabase once network connectivity is restored.",
      },
      {
        title: "Why multi-role Row Level Security (RLS) over API-layer authorization?",
        description:
          "Enforcing security directly at the PostgreSQL layer via Supabase RLS ensures zero unauthorized cross-tenant data leakage between Riders, HR staff, and Payroll accountants regardless of client-side queries.",
      },
      {
        title: "Why immutable payroll snapshots?",
        description:
          "To maintain regulatory auditability and prevent retroactive calculation discrepancies, finalized payroll cycles store point-in-time rate matrices and immutable attendance data snapshots.",
      },
    ],
    learnings: [
      {
        title: "Real-time geospatial state requires strict throttle & boundary isolation",
        description:
          "Tracking dozens of active riders simultaneously required tuning Leaflet coordinate updates and spatial turf.js computations to maintain 60 FPS UI rendering without main-thread blocking.",
      },
      {
        title: "Designing enterprise-grade multi-role permission matrices",
        description:
          "Structuring clean boundary transitions across 4 distinct operational roles reinforced the importance of atomic permission sets and resilient database migrations.",
      },
    ],
    live: "https://mkbridertrack.vercel.app/",
    github: `${SOCIAL_PROFILES.github}/MKB-supabase`,
    status: "beta",
    featured: true,
    focusHighlight: "Streamlines field operations into one system.",
    focusDescription:
      "All-in-one operations platform for rider logistics, verification, GPS tracking, and automated payroll.",
  },
];

const currentBuildProject = getProjectBySlug("mkb-ridertrack")!;

export const currentBuild: CurrentBuild = {
  title: currentBuildProject.title,
  description:
    "Building a full-stack workforce operations and rider logistics platform with biometric attendance, GPS geofencing, parcel auditing, and automated payroll snapshots.",
  projectSlug: currentBuildProject.slug,
  status: "building",
  updatedAt: "Aug 2026",
  // The progress card shows the first six technologies from the project.
  technologies: currentBuildProject.techStack.slice(0, 6),
};

export function normalizeTechName(name: string): string {
  if (!name) return "";
  const clean = name.trim().toLowerCase().replace(/[\s._-]+/g, "");
  if (clean === "next" || clean === "nextjs" || clean === "nextjs15" || clean === "next15" || clean === "nextjs16" || clean === "next16") return "next.js";
  if (clean === "react" || clean === "react18" || clean === "react19" || clean === "reactjs") return "react";
  if (clean === "tailwind" || clean === "tailwindcss" || clean === "tailwindcss34" || clean === "tailwind40" || clean === "tailwindcss40") return "tailwind css";
  if (clean === "postgres" || clean === "postgresql") return "postgresql";
  if (clean === "node" || clean === "nodejs") return "node.js";
  if (clean === "express" || clean === "expressjs") return "express.js";
  if (clean === "vue" || clean === "vuejs") return "vue.js";
  if (clean === "motion" || clean === "motion12" || clean === "framermotion") return "framer motion";
  if (clean === "dndkit" || clean === "@dndkit") return "@dnd-kit";
  if (clean === "tmdb" || clean === "tmdbapi") return "tmdb api";
  if (clean === "typescript" || clean === "ts") return "typescript";
  if (clean === "javascript" || clean === "js") return "javascript";
  return clean;
}

export function getProjectsUsingTech(tech: string): FullProjectItem[] {
  if (!tech) return [];
  const target = normalizeTechName(tech);
  return fullProjects.filter((p) => {
    const allTech = [...(p.techStack || []), ...(p.tags || [])];
    return allTech.some((t) => normalizeTechName(t) === target);
  });
}

export function getAllTechItems(): string[] {
  const set = new Set<string>();
  techSections.forEach((sec) => {
    sec.items.forEach((item) => set.add(item));
  });
  fullProjects.forEach((p) => {
    (p.techStack || []).forEach((t) => set.add(t));
    (p.tags || []).forEach((t) => set.add(t));
  });
  return Array.from(set);
}

export function getCanonicalTechName(query: string): string | null {
  if (!query) return null;
  const target = normalizeTechName(query);
  const all = getAllTechItems();
  const exact = all.find((item) => normalizeTechName(item) === target);
  return exact || null;
}

export function getProjectBySlug(slug: string): FullProjectItem | undefined {
  return fullProjects.find((p) => p.slug === slug);
}

// Dynamically derived summary projects list for backward compatibility
export const projects: ProjectItem[] = fullProjects
  .filter((p) => p.featured !== false)
  .map((p) => ({
    name: p.title,
    description: p.overview,
    url: (p.live || p.github || "").replace(/^https?:\/\//, ""),
    href: p.live || p.github || "#",
  }));

// Single Source of Truth: Tech Stack Categories
export const techSections: TechSection[] = [
  {
    title: "Frontend",
    items: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "Vue.js",
      "Tailwind CSS",
      "Flutter",
      "Dart",
      "Capacitor",
      "Tauri v2",
      "Manifest V3",
    ],
  },
  {
    title: "Backend",
    items: [
      "Node.js",
      "Express.js",
      "PHP",
      "Laravel",
      "Python",
      "FastAPI",
      "GraphQL",
      "Prisma",
      "Rust",
      "Tokio",
      "Deno",
    ],
  },
  {
    title: "Databases & Cloud",
    items: [
      "Supabase",
      "MySQL",
      "PostgreSQL",
      "SQLite",
      "MongoDB",
      "Firebase",
    ],
  },
  {
    title: "AI & Machine Learning",
    items: [
      "TensorFlow",
      "PyTorch",
      "Codex",
      "Gemini",
      "Claude",
      "Ollama",
    ],
  },
  {
    title: "Animation & Design",
    items: [
      "Figma",
      "GSAP",
      "Framer Motion",
      "Lottie",
    ],
  },
  {
    title: "DevOps & Tools",
    items: [
      "Docker",
      "Jenkins",
      "GitHub Actions",
      "Git",
      "GitHub",
      "VS Code",
      "Postman",
      "Vercel",
      "FFmpeg",
      "yt-dlp",
    ],
  },
];

export const techStackIntro: TechStackIntro = {
  headline:
    "I work across frontend, backend, mobile, databases, and deployment — JavaScript is part of what I use, not the only thing I do.",
  highlightedTools: [
    "Next.js",
    "React",
    "Python",
    "Flutter",
    "PHP",
    "PostgreSQL",
    "MySQL",
    "Supabase",
  ],
  footer:
    "These are technologies I’m familiar with and have used while building different projects.",
};

// Curated order for the Work page; display names come from the shared catalog.
export const coreTechStack = [
  "React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js", "Supabase", "PostgreSQL",
].map(getCanonicalTechName).filter((tech): tech is string => tech !== null);

// Full-page capability copy is distinct from the compact profileInfo summaries.
export const workCapabilities = [
  "Responsive web applications",
  "Clean user interfaces",
  "Dashboards & internal systems",
  "High-converting landing pages",
  "Interactive web experiences",
  "AI-assisted development & UI animation",
];

export const CERTIFICATION_CATEGORIES: {
  id: CertificationCategory;
  label: string;
  shortLabel: string;
  syntaxLabel: string;
}[] = [
  {
    id: "professional",
    label: "Professional Certifications",
    shortLabel: "Professional",
    syntaxLabel: "<professional/>",
  },
  {
    id: "course",
    label: "Technical Courses",
    shortLabel: "Career Paths",
    syntaxLabel: "<technical-courses/>",
  },
  {
    id: "workshop",
    label: "Workshops & Events",
    shortLabel: "Workshops",
    syntaxLabel: "<workshops-events/>",
  },
];

export const certifications: CertificationItem[] = [
  {
    name: "Neo4j & Generative AI Certification",
    issuer: "Neo4j GraphAcademy",
    href: "/certificates/Neo4j-Generative-AI-Certification.png",
    verifyUrl: "https://graphacademy.neo4j.com/c/ffc1f4c3-7cf9-430a-8f83-90c440e70984",
    category: "professional",
    issuedAt: "Nov 2026",
    code: "ffc1f4c3-7cf9-430a-8f83-90c440e70984",
    tag: "NEO4J",
    featured: true,
    summary:
      "Official timed certification exam validating GraphRAG architectures, vector similarity search, Knowledge Graph modeling for LLMs, neo4j-graphrag workflows, and MCP integration.",
    skills: ["GraphRAG", "Vector Search", "Knowledge Graphs", "neo4j-graphrag", "MCP"],
  },
  {
    name: "Junior Cybersecurity Analyst Career Path",
    issuer: "Cisco Networking Academy",
    href: "/certificates/JuniorCybersecurityAnalystUpdate20261123-20.pdf",
    verifyUrl: "https://www.credly.com/badges/689e052e-5d0e-4b1f-af89-595c357475c2/public_url",
    category: "course",
    issuedAt: "Nov 2026",
    tag: "CISCO",
    featured: true,
    trackId: "cisco-junior-cybersecurity-analyst",
    trackLabel: "Career Path · 6 Courses",
    trackTopics: "Intro · Basics · Devices · Endpoint · Network Defense · Threat Mgmt",
    summary:
      "Career path credential covering cybersecurity fundamentals, networking and device hardening, endpoint security, network defense, and cyber threat management.",
  },
  {
    name: "Network Technician Career Path",
    issuer: "Cisco Networking Academy",
    href: "/certificates/NetworkTechnicianCareerPathUpdate20261120-20.pdf",
    verifyUrl: "https://www.credly.com/badges/6ba4efa4-b193-462e-a29b-757aebb33c72/public_url",
    category: "course",
    issuedAt: "Nov 2026",
    tag: "CISCO",
    featured: true,
    trackId: "cisco-network-technician",
    trackLabel: "Career Path · 4 Courses",
    trackTopics: "Basics · Devices · Addressing · Support & Security",
    summary:
      "Student-level career path credential spanning network fundamentals, Cisco IOS configuration, IPv4/IPv6 addressing, troubleshooting, and endpoint security.",
  },
  {
    name: "Introduction to Cybersecurity",
    issuer: "Cisco Networking Academy",
    href: "/certificates/I2CSUpdate20261115-21.pdf",
    verifyUrl: "https://www.credly.com/badges/14ec44af-fcc0-4c26-8269-a84d8c29667b/public_url",
    category: "course",
    issuedAt: "Nov 2026",
    tag: "CISCO",
    parentTrackId: "cisco-junior-cybersecurity-analyst",
  },
  {
    name: "Networking Basics",
    issuer: "Cisco Networking Academy",
    href: "/certificates/NetworkingBasicsUpdate20261115-20.pdf",
    verifyUrl: "https://www.credly.com/badges/a3dfb8b0-4f1a-45a2-8ba1-b1fb8a804674",
    category: "course",
    issuedAt: "Apr 2026",
    tag: "CISCO",
    parentTrackIds: ["cisco-junior-cybersecurity-analyst", "cisco-network-technician"],
  },
  {
    name: "Networking Devices and Initial Configuration",
    issuer: "Cisco Networking Academy",
    href: "/certificates/NetworkingDevicesandBasicConfigUpdate20261120-20.pdf",
    verifyUrl: "https://www.credly.com/badges/ac43011b-c837-44fe-bcc2-e9207ab83f25/public_url",
    category: "course",
    issuedAt: "Nov 2026",
    tag: "CISCO",
    parentTrackIds: ["cisco-junior-cybersecurity-analyst", "cisco-network-technician"],
  },
  {
    name: "Endpoint Security",
    issuer: "Cisco Networking Academy",
    href: "/certificates/EndpointSecurityUpdate20261123-20.pdf",
    verifyUrl: "https://www.credly.com/badges/b8c10469-02f1-4e44-809e-f9672110b719/public_url",
    category: "course",
    issuedAt: "Nov 2026",
    tag: "CISCO",
    parentTrackId: "cisco-junior-cybersecurity-analyst",
  },
  {
    name: "Network Defense",
    issuer: "Cisco Networking Academy",
    href: "/certificates/NetworkDefenseUpdate20261123-20.pdf",
    verifyUrl: "https://www.credly.com/badges/625dbddf-1315-4469-acda-bd3616769db9/public_url",
    category: "course",
    issuedAt: "Nov 2026",
    tag: "CISCO",
    parentTrackId: "cisco-junior-cybersecurity-analyst",
  },
  {
    name: "Cyber Threat Management",
    issuer: "Cisco Networking Academy",
    href: "/certificates/CyberThreatManagementUpdate20261123-20.pdf",
    verifyUrl: "https://www.credly.com/badges/d242498c-3715-4c40-be35-8b515d3ffc4e/public_url",
    category: "course",
    issuedAt: "Nov 2026",
    tag: "CISCO",
    parentTrackId: "cisco-junior-cybersecurity-analyst",
  },
  {
    name: "Network Addressing and Basic Troubleshooting",
    issuer: "Cisco Networking Academy",
    href: "/certificates/NetworkAddressingandBasicTroubleshootingUpdate20261120-20.pdf",
    verifyUrl: "https://www.credly.com/badges/0b71857d-ecf2-4709-be1d-0d7ab2975130/public_url",
    category: "course",
    issuedAt: "Nov 2026",
    tag: "CISCO",
    parentTrackId: "cisco-network-technician",
  },
  {
    name: "Network Support and Security",
    issuer: "Cisco Networking Academy",
    href: "/certificates/NetworkSupportandSecurityUpdate20261120-20.pdf",
    verifyUrl: "https://www.credly.com/badges/03b21762-6e68-4a88-a127-0d09d61b8764/public_url",
    category: "course",
    issuedAt: "Nov 2026",
    tag: "CISCO",
    parentTrackId: "cisco-network-technician",
  },
  {
    name: "Build with AI 2026",
    issuer: "Google Developer Groups Zamboanga",
    href: "/certificates/BuildWithAI_2026.png",
    category: "workshop",
    code: "440727A3",
    tag: "GOOGLE",
    featured: true,
  },
  {
    name: "Artificial Intelligence for Education: Unlocking the Power of NotebookLM",
    issuer: "Department of Information and Communications Technology (DICT)",
    href: "/certificates/DICT-NotebookLM.png",
    category: "workshop",
    code: "AAR-TOD-2026-ZAM-010-193",
    tag: "DICT",
    featured: true,
  },
  {
    name: "Build with AI Hackathon 2026",
    issuer: "Google Developers Group Zamboanga",
    href: "#",
    category: "workshop",
    issuedAt: "2026",
    tag: "HACKATHON",
  },
  {
    name: "Google I/O Extended Zamboanga Peninsula",
    issuer: "Google Developer Groups Zamboanga",
    href: "/certificates/GoogleIOExtended.jpg",
    category: "workshop",
    code: "BD9B3110",
    tag: "GOOGLE",
  },
  {
    name: "Build with AI | Zamboanga Peninsula",
    issuer: "Google Developer Groups Zamboanga",
    href: "/certificates/BuildWithAIZampen.jpg",
    category: "workshop",
    code: "6D72DF79",
    tag: "GOOGLE",
  },
];

/** Returns non-empty certification groups ordered from highest-tier credentials to workshops. */
export function getCertificationGroups(items: CertificationItem[] = certifications) {
  return CERTIFICATION_CATEGORIES.map((meta) => ({
    ...meta,
    items: items.filter((cert) => cert.category === meta.id),
  })).filter((group) => group.items.length > 0);
}

/** Returns non-empty top-level credential groups matching rendered box counts 1:1. */
export function getTopLevelCertificationGroups(items: CertificationItem[] = certifications) {
  return getCertificationGroups(getTopLevelCertifications(items));
}

function getCertParentTrackIds(cert: CertificationItem): string[] {
  const ids: string[] = [];
  if (cert.parentTrackId) ids.push(cert.parentTrackId);
  if (cert.parentTrackIds) ids.push(...cert.parentTrackIds);
  return ids;
}

/** Returns component courses belonging to a parent career path/track credential. */
export function getTrackCourses(
  trackId: string,
  items: CertificationItem[] = certifications
): CertificationItem[] {
  return items.filter((cert) => getCertParentTrackIds(cert).includes(trackId));
}

/** Returns top-level credentials excluding sub-courses nested under a parent career path. */
export function getTopLevelCertifications(
  items: CertificationItem[] = certifications
): CertificationItem[] {
  const activeTrackIds = new Set(items.map((c) => c.trackId).filter(Boolean));
  return items.filter((cert) => {
    const parents = getCertParentTrackIds(cert);
    return parents.length === 0 || !parents.some((id) => activeTrackIds.has(id));
  });
}

/** Returns prioritized featured certifications up to `limit`, falling back cleanly to remaining entries. */
export function getFeaturedCertifications(limit = 3): CertificationItem[] {
  const featured = certifications.filter((c) => c.featured);
  if (featured.length >= limit) return featured.slice(0, limit);
  const rest = certifications.filter((c) => !c.featured);
  return [...featured, ...rest].slice(0, limit);
}

export function isPdfCertificate(cert: CertificationItem): boolean {
  return Boolean(cert.href && cert.href.toLowerCase().endsWith(".pdf"));
}

export function hasPreviewableDocument(cert: CertificationItem): boolean {
  if (!cert.href || cert.href === "#") return false;
  const lower = cert.href.toLowerCase();
  return (
    lower.endsWith(".png") ||
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg") ||
    lower.endsWith(".webp") ||
    lower.endsWith(".pdf")
  );
}

/** Prefers live online verification (e.g., GraphAcademy, Credly) when present, falling back to the local certificate file. */
export function getVerifyHref(cert: CertificationItem): string | null {
  if (cert.verifyUrl) return cert.verifyUrl;
  if (cert.href && cert.href !== "#") return cert.href;
  return null;
}

/** Returns the human-readable verification platform name for a credential URL. */
export function getVerifyPlatformLabel(cert: CertificationItem): string {
  if (!cert.verifyUrl) return "Open";
  const url = cert.verifyUrl.toLowerCase();
  if (url.includes("graphacademy.neo4j.com") || url.includes("neo4j.com")) {
    return "GraphAcademy";
  }
  if (url.includes("credly.com")) {
    return "Credly";
  }
  return "Verify";
}

export const experiences: ExperienceItem[] = [
  {
    role: "Software Developer",
    company: "Student Developer · Independent & Capstone Projects",
    year: "2025 - Present",
    yearNode: "PRESENT",
    isCurrent: true,
    description:
      "Building full-stack web apps, desktop software, and developer tooling independently and for capstone work.",
    details: [
      "Building end-to-end software across web, desktop, and developer tooling using Next.js, TypeScript, Supabase, and Rust.",
      "Built MKBRiderTrack (capstone workforce attendance & logistics platform with biometric verification).",
      "Built PhierDL (Rust/Tauri v2 desktop download manager), AUDIT/WEB (Playwright & axe-core inspection workbench), and Naphix Résumé.",
      "Designing responsive UI systems, role-based access control, local-first storage, and REST/Edge API pipelines.",
    ],
    technologies: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Rust", "Tauri v2", "Tailwind CSS"],
    projects: [
      { title: "MKBRiderTrack", href: "/projects/mkb-ridertrack" },
      { title: "PhierDL", href: "/projects/phierdl" },
      { title: "AUDIT/WEB", href: "/projects/audit-web" },
      { title: "Naphix Résumé", href: "/projects/naphix-resume" },
    ],
  },
  {
    role: "Backend Developer",
    company: "Academic & School Projects",
    year: "2024 - 2025",
    yearNode: "2025",
    description:
      "Built backend logic, relational databases, and APIs across 3 academic backend systems.",
    details: [
      "Designed relational schemas and database migrations with PostgreSQL, Supabase, and Prisma ORM across 3 school backend systems.",
      "Architected backend and data flows for AssetLink, a QR-based school asset tracking and maintenance platform.",
      "Implemented Row-Level Security (RLS) policies, token-based authentication, and transaction safety.",
      "Built modular RESTful endpoints with Node.js, Express, and Python FastAPI.",
    ],
    technologies: ["Node.js", "Express.js", "PostgreSQL", "Supabase", "Prisma", "REST APIs"],
    projects: [
      { title: "AssetLink", href: "/projects/assetlink" },
    ],
  },
  {
    role: "Front-End Developer",
    company: "Self-Directed & UI Practice",
    year: "2023 - 2024",
    yearNode: "2024",
    description:
      "Turned ideas into interactive and accessible web experiences.",
    details: [
      "Engineered responsive, accessible single-page applications using modern React, JavaScript (ES6+), and Tailwind CSS.",
      "Created MovieStream, an editorial movie discovery application with fluid animations and live TMDB integration.",
      "Focused on mobile-first layouts, semantic HTML, WCAG accessibility guidelines, and component reusability.",
      "Implemented client-side caching, debounced search filters, and smooth micro-interactions.",
    ],
    technologies: ["React", "JavaScript (ES6+)", "Tailwind CSS", "HTML5 / CSS3", "Framer Motion"],
    projects: [
      { title: "MovieStream", href: "/projects/moviestream" },
    ],
  },
  {
    role: EDUCATION.degree,
    company: `Academic Experience · ${EDUCATION.abbreviation}`,
    year: EDUCATION.period,
    yearNode: "2023",
    description:
      "Formal education that strengthened my technical and problem-solving foundation.",
    details: [
      "Rigorous coursework in Data Structures, Database Management Systems, Computer Networks, and System Analysis.",
      "Collaborated on student team capstones, software requirement specifications, and technical presentations.",
      "Participated in campus tech workshops and developer community events with Google Developer Groups (GDG) Zamboanga.",
    ],
    technologies: ["Networking", "Databases", "System Analysis", "Cybersecurity", "OOP"],
  },
  {
    role: "Hello World! 👋🏻",
    company: "Learning Milestone",
    year: "2022",
    yearNode: "2022",
    description: "The beginning of a journey I'm still excited about.",
    details: [
      "Wrote my first lines of code, exploring HTML structure, CSS layouts, and basic JavaScript programming logic.",
      "Discovered developer tooling, Git version control, GitHub workflows, and local terminal environments.",
      "Built initial static web pages and algorithmic exercises that sparked a deep interest in software engineering.",
    ],
    technologies: ["HTML5", "CSS3", "JavaScript", "Git", "VS Code"],
  },
];

export const recommendations: RecommendationItem[] = [];

export const galleryImages: string[] = [
  "/gallery/capstone.webp",
  "/gallery/capstone_mock.jpg",
  "/gallery/capstone_mock2.jpg",
  "/gallery/hacakthon2026.jpg",
  "/gallery/hackathon-team.jpg",
  "/gallery/me.webp",
  "/gallery/networking.webp",
  "/gallery/pagasa.jpg",
  "/gallery/recursia.jpg",
  "/gallery/rivanIT.jpg",
  "/gallery/tour1.jpg",
  "/gallery/worldtech.jpg",
];

export const memberOf = [
  {
    name: `${EDUCATION.abbreviation} - ${EDUCATION.department}`,
    href: EDUCATION.website,
  },
  {
    name: "Google Developer Groups (GDG) Zamboanga Region",
    href: "https://developers.google.com/community/gdg",
  },
];

export interface CapabilityGroup {
  id: string;
  items: string[];
}

export interface ProfileInfoData {
  currentFocus: {
    description: string;
    terminalLine: string;
  };
  whatIBuild: {
    groups: CapabilityGroup[];
  };
  howIWork: {
    principles: string[];
  };
  quickFacts: {
    label: string;
    value: string;
  }[];
}

export const profileInfo: ProfileInfoData = {
  currentFocus: {
    description:
      "Building accessible, performant, and polished digital experiences while strengthening real-world full-stack skills.",
    terminalLine: "> learn · build · iterate · ship",
  },
  whatIBuild: {
    groups: [
      {
        id: "01",
        items: ["Full-Stack Web Apps", "Responsive Interfaces"],
      },
      {
        id: "02",
        items: ["Dashboards & Portals", "APIs & Integrations"],
      },
      {
        id: "03",
        items: ["UI Systems & Tooling", "Database Tools"],
      },
    ],
  },
  howIWork: {
    principles: [
      "Clean architecture & modularity",
      "Thoughtful, accessible interfaces",
      "Fast iteration & continuous learning",
    ],
  },
  quickFacts: [
    { label: "OPEN TO", value: AVAILABILITY.openTo },
    { label: "WORK SETUP", value: AVAILABILITY.workSetup },
    { label: "PROJECT STYLE", value: "Product-focused web applications" },
    { label: "CORE FOCUS", value: "UI Engineering + Full-Stack Architecture" },
    { label: "INTERESTS", value: "SaaS · Dashboards · Developer Tools" },
  ],
};

export {
  fieldNotes,
  getFieldNotes,
  getFieldNoteBySlug,
  getNextPrevFieldNotes,
  type FieldNote,
  type FieldNoteContentSection,
} from "./fieldNotes";
