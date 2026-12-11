"use client";

import { openChat } from "@/lib/chat-constants";
import { CategoryIcon } from "./Icons";

export default function OpenChatButton({
  label = "Preguntar al asistente",
  prompt,
  className = "btn btn-sky text-sm",
}: {
  label?: string;
  prompt?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => openChat(prompt)}
      className={className}
    >
      <CategoryIcon name="chat" className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </button>
  );
}
