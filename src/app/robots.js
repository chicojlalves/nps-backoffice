const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vozcx.com.br";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/empresas",
        "/lojas",
        "/usuarios",
        "/auditoria",
        "/perfil",
        "/onboarding",
        "/qrcode",
        "/pesquisa",
        "/api/",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
