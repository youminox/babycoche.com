"use client";

import { useEffect, useState } from "react";
import {
  AmazonStoreRegion,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import { ExternalIcon } from "./Icons";

export default function AmazonButton({
  queryES,
  queryUS,
  asinES,
  asinUS,
  label = "Ver en Amazon",
  className = "btn btn-sky text-sm",
  showStoreName = false,
}: {
  queryES: string;
  queryUS?: string;
  asinES?: string;
  asinUS?: string;
  label?: string;
  className?: string;
  showStoreName?: boolean;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const href = buildAmazonUrl({ queryES, queryUS, asinES, asinUS }, region);
  const storeText = region === "ES" ? "Amazon.es" : "Amazon.com";
  const cleanedLabel = label.replace(/\s+en\s+Amazon$/i, "").trim();
  const displayLabel = showStoreName
    ? `${cleanedLabel || "Ver"} en ${storeText}`
    : label;

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      className={className}
    >
      <span>{displayLabel}</span>
      <ExternalIcon className="h-4 w-4 shrink-0" />
    </a>
  );
}
