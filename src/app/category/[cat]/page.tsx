import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryArchiveView from "@/components/CategoryArchiveView";
import {
  getArticlesByCategory,
  getCategories,
  getCategory,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCategories().map((c) => ({ cat: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cat: string }>;
}): Promise<Metadata> {
  const { cat } = await params;
  const category = getCategory(cat);
  if (!category) return {};

  const articles = getArticlesByCategory(cat);
  const url = `${SITE_URL}/category/${category.slug}/`;
  const hasContent = articles.length > 0;

  return {
    title: {
      absolute: `${category.name}: guías y comparativas | BabyCoche`,
    },
    description: category.short,
    alternates: { canonical: url },
    robots: hasContent
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      type: "website",
      url,
      title: `${category.name} | BabyCoche`,
      description: category.short,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ cat: string }>;
}) {
  const { cat } = await params;
  const category = getCategory(cat);
  if (!category) notFound();

  const allCategories = getCategories();
  const articles = getArticlesByCategory(cat);

  return (
    <CategoryArchiveView
      category={category}
      allCategories={allCategories}
      articles={articles}
      page={1}
    />
  );
}
