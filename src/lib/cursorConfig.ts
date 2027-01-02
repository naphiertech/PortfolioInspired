/**
 * Contextual Cursor Tooltip Configuration
 *
 * Centralized mapping of contextual labels for key navigation items,
 * projects, profile areas, and social contact channels.
 */

export const NAV_CURSOR_LABELS: Record<string, string> = {
  Home: "Back to the beginning.",
  Experience: "My work history, tech stack, and credentials.",
  Work: "My experience and work.",
  Projects: "Things I've built.",
  Tech: "Tools I work with.",
  Certifications: "Certificates and credentials.",
  Notes: "Field notes and technical thoughts.",
  Components: "Public interactive UI & pixel artifacts.",
};

export const PROJECT_CURSOR_LABELS: Record<string, string> = {
  "napime": "OLED-dark anime streaming, airing schedules, and community platform.",
  "bezell": "Calm, local-first liquid island for Windows built in Rust & Tauri v2.",
  "phierdl": "Fast multi-segment Rust download manager and stream sniffer.",
  "audit-web": "Evidence-based website inspection and actionable findings.",
  "mkb-ridertrack": "Fleet logistics and offline-first mobile app.",
  "naphix-résumé": "AI résumé builder and ATS optimization suite.",
  "assetlink": "Enterprise RFID and QR asset tracking system.",
  "moviestream": "Streaming platform and recommendation engine.",
};

export const ABOUT_CURSOR_LABELS = {
  profile: "A little context about me.",
  avatar: "That's me.",
  introParagraph: "A little context before the projects.",
} as const;

export const SOCIAL_CURSOR_LABELS = {
  github: "My code and projects.",
  linkedin: "My professional profile.",
  email: "Send me an email.",
  call: "Let's talk.",
  instagram: "Follow on Instagram.",
  twitter: "Follow on X.",
} as const;
