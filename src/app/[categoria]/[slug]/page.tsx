import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getAllArticlesIndex,
  getArticleDoc,
  getCategories,
  getCategory,
  getRelatedArticles,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllArticlesIndex().map((a) => ({
    categoria: a.category,
    slug: a.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}): Promise<Metadata> {
  const { categoria, slug } = await params;
  const doc = getArticleDoc(categoria, slug);
  if (!doc) return {};

  const url = `${SITE_URL}${doc.path}`;
  const isIndexable = doc.indexable !== false;

  return {
    title: {
      absolute: doc.seoTitle || doc.title,
    },
    description: doc.metaDescription,
    alternates: { canonical: url },
    robots: isIndexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      type: "article",
      url,
      title: doc.seoTitle || doc.title,
      description: doc.metaDescription,
      publishedTime: doc.datePublished,
      modifiedTime: doc.dateModified || doc.datePublished,
      ...(doc.image
        ? {
            images: [
              {
                url: `${SITE_URL}${doc.image.src}`,
                width: doc.image.width,
                height: doc.image.height,
                alt: doc.image.alt || doc.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: doc.image ? "summary_large_image" : "summary",
      title: doc.seoTitle || doc.title,
      description: doc.metaDescription,
      ...(doc.image ? { images: [`${SITE_URL}${doc.image.src}`] } : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}) {
  const { categoria, slug } = await params;
  const doc = getArticleDoc(categoria, slug);
  if (!doc) notFound();

  const categories = getCategories();
  const categoryMap = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const category = getCategory(doc.category);
  const related = getRelatedArticles(doc.path, doc.category, 4);

  return (
    <ArticleLayout
      doc={doc}
      category={category}
      categoryMap={categoryMap}
      related={related}
    />
  );
}
