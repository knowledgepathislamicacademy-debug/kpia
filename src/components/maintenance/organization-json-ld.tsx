import { ACADEMY_CONFIG } from "@/config/academy";
import { absoluteUrl, getSiteUrl, SITE_SEO } from "@/lib/seo";

export function OrganizationJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: SITE_SEO.name,
    alternateName: SITE_SEO.shortName,
    url: getSiteUrl(),
    logo: absoluteUrl("/images/logo-kpia.webp"),
    description: SITE_SEO.description,
    email: ACADEMY_CONFIG.contact.email,
    telephone: ACADEMY_CONFIG.contact.whatsappNumber,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
      }}
    />
  );
}
