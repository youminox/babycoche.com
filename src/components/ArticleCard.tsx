import Image from "next/image";
import Link from "next/link";
import type { ArticleIndexEntry, Category } from "@/lib/content";
import { ArrowRightIcon, CategoryIcon } from "./Icons";

const BADGE_BG: Record<string, string> = {
  sky: "bg-bc-sky-soft text-bc-sky-deep",
  mint: "bg-[#e7f8f2] text-[#17684f]",
  coral: "bg-[#fff1ec] text-[#b44324]",
};

export default function ArticleCard({
  article,
  category,
  priority = false,
}: {
  article: ArticleIndexEntry;
  category?: Category;
  priority?: boolean;
}) {
  const catName = category?.name || article.category;
  const badgeCls = BADGE_BG[category?.color || "sky"] || BADGE_BG.sky;

  return (
    <Link
      href={article.path}
      className="card spot group flex flex-col overflow-hidden"
    >
      {article.image ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-bc-sky-soft">
          <Image
            src={article.image.src}
            alt={article.image.alt || article.title}
            width={article.image.width}
            height={article.image.height}
            sizes="(max-width: 768px) 100vw, 33vw"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            priority={priority}
          />
          <span
            className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-xs ${badgeCls}`}
          >
            {catName}
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] bg-gradient-to-r from-bc-sky-soft via-white to-bc-cream/60 px-5 py-3.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${badgeCls}`}
          >
            {category?.icon && <CategoryIcon name={category.icon} className="h-3.5 w-3.5" />}
            <span>{catName}</span>
          </span>
          <span className="text-xs font-medium text-[var(--muted)]">
            {article.readingMinutes || 5} min
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug text-bc-ink group-hover:text-bc-sky-deep">
          {article.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--muted)]">
          {article.excerpt}
        </p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-bc-sky-deep">
          <span>Leer guía</span>
          <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
