import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryArchiveView from "@/components/CategoryArchiveView";
import {
  getArticlesByCategory,
  getCategories,
  getCategory,
} from "@/lib/content";
import { PER_PAGE, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  const params: { cat: string; n: string }[] = [];
  for (const cat of getCategories()) {
    const count = getArticlesByCategory(cat.slug).length;
    const totalPages = Math.ceil(count / PER_PAGE);
    for (let p = 2; p <= totalPages; p++) {
      params.push({ cat: cat.slug, n: String(p) });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cat: string; n: string }>;
}): Promise<Metadata> {
  const { cat, n } = await params;
  const category = getCategory(cat);
  const pageNum = Number(n);
  if (!category || !Number.isInteger(pageNum) || pageNum < 2) return {};

  const url = `${SITE_URL}/category/${category.slug}/page/${pageNum}/`;
  return {
    title: {
      absolute: `${category.name} — Página ${pageNum} | BabyCoche`,
    },
    description: `${category.short} Archivo de artículos (página ${pageNum}).`,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
  };
}

export default async function CategoryPaginatedPage({
  params,
}: {
  params: Promise<{ cat: string; n: string }>;
}) {
  const { cat, n } = await params;
  const category = getCategory(cat);
  const pageNum = Number(n);
  if (!category || !Number.isInteger(pageNum) || pageNum < 2) notFound();

  const articles = getArticlesByCategory(cat);
  const totalPages = Math.ceil(articles.length / PER_PAGE);
  if (pageNum > totalPages) notFound();

  return (
    <CategoryArchiveView
      category={category}
      allCategories={getCategories()}
      articles={articles}
      page={pageNum}
    />
  );
}
