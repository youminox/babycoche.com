import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AuthorArchiveView from "@/components/AuthorArchiveView";
import { getCategories, getIndexableArticles } from "@/lib/content";
import { PER_PAGE, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  const totalPages = Math.ceil(getIndexableArticles().length / PER_PAGE);
  const params: { n: string }[] = [];
  for (let p = 2; p <= totalPages; p++) {
    params.push({ n: String(p) });
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ n: string }>;
}): Promise<Metadata> {
  const { n } = await params;
  const pageNum = Number(n);
  if (!Number.isInteger(pageNum) || pageNum < 2) return {};

  const url = `${SITE_URL}/author/babycoche-com/page/${pageNum}/`;
  return {
    title: {
      absolute: `Equipo editorial BabyCoche — Página ${pageNum}`,
    },
    description: `Archivo completo de guías de BabyCoche redactadas por nuestro equipo editorial (página ${pageNum}).`,
    alternates: { canonical: url },
  };
}

export default async function AuthorPaginatedPage({
  params,
}: {
  params: Promise<{ n: string }>;
}) {
  const { n } = await params;
  const pageNum = Number(n);
  const articles = getIndexableArticles();
  const totalPages = Math.ceil(articles.length / PER_PAGE);
  if (!Number.isInteger(pageNum) || pageNum < 2 || pageNum > totalPages) {
    notFound();
  }

  return (
    <AuthorArchiveView
      articles={articles}
      categories={getCategories()}
      page={pageNum}
    />
  );
}
