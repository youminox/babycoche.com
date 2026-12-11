import type { Metadata } from "next";
import AuthorArchiveView from "@/components/AuthorArchiveView";
import { getCategories, getIndexableArticles } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: "Equipo editorial BabyCoche: metodología y guías publicadas",
  },
  description:
    "Conoce al equipo editorial de BabyCoche, nuestros criterios de seguridad infantil EN 1888 y ECE R129, y explora todas las guías publicadas.",
  alternates: { canonical: `${SITE_URL}/author/babycoche-com/` },
};

export default function AuthorPage() {
  return (
    <AuthorArchiveView
      articles={getIndexableArticles()}
      categories={getCategories()}
      page={1}
    />
  );
}
