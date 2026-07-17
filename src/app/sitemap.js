const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vozcx.com.br";

export default function sitemap() {
  const routes = [
    "",
    "/conheca-vozcx",
    "/contato",
    "/faq",
    "/planos",
    "/politica-de-privacidade",
    "/termos-de-uso",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
