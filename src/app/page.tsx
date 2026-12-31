import React from "react";
import { PresentationModeRoot } from "@/features/presentation-modes/components/PresentationModeRoot";
import {
  SITE_URL,
  SITE_NAME,
  SITE_DEFAULT_TITLE,
  SITE_DEFAULT_DESCRIPTION,
  AUTHOR_INFO,
  SOCIAL_PROFILES,
} from "@/lib/siteConfig";

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: AUTHOR_INFO.shortName,
        description: SITE_DEFAULT_DESCRIPTION,
        publisher: {
          "@id": `${SITE_URL}/#person`,
        },
        inLanguage: "en-US",
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: AUTHOR_INFO.name,
        url: SITE_URL,
        image: `${SITE_URL}/web-app-manifest-512x512.png`,
        jobTitle: AUTHOR_INFO.jobTitle,
        description: SITE_DEFAULT_DESCRIPTION,
        alumniOf: {
          "@type": "EducationalOrganization",
          name: AUTHOR_INFO.affiliation,
        },
        sameAs: [
          SOCIAL_PROFILES.github,
          SOCIAL_PROFILES.linkedin,
          SOCIAL_PROFILES.twitter,
          SOCIAL_PROFILES.instagram,
        ],
        knowsAbout: [
          "Web Development",
          "Full-Stack Engineering",
          "TypeScript",
          "React",
          "Next.js",
          "Tailwind CSS",
          "Supabase",
          "PostgreSQL",
          "UI/UX Design",
        ],
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: SITE_URL,
        name: SITE_DEFAULT_TITLE,
        description: SITE_DEFAULT_DESCRIPTION,
        isPartOf: {
          "@id": `${SITE_URL}/#website`,
        },
        mainEntity: {
          "@id": `${SITE_URL}/#person`,
        },
        inLanguage: "en-US",
      },
    ],
  };

  return (
    <>
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Presentation Mode Root Dispatcher */}
      <PresentationModeRoot />
    </>
  );
}
