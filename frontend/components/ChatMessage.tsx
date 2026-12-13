
"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import type { ChatSource } from "@/types/rag.types";
import SourceViewer from "./SourceViewer";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
}

export default function ChatMessage({
  role,
  content,
  sources,
}: ChatMessageProps) {
  const isAssistant = role === "assistant";

  return (
    <div
      className={`flex ${
        isAssistant ? "justify-start" : "justify-end"
      }`}
    >
      <div
        className={`max-w-[90%] min-w-0 rounded-xl p-4 ${
          isAssistant
            ? "border border-slate-200 bg-slate-50 text-slate-800"
            : "bg-teal-700 text-white"
        }`}
      >
        {isAssistant ? (
          <div className="prose prose-sm max-w-none break-words prose-headings:text-slate-900 prose-p:leading-7 prose-a:text-teal-700 prose-strong:text-slate-900 prose-li:my-1">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code: ({ children }) => (
                  <code className="rounded bg-slate-200 px-1.5 py-0.5 text-xs text-slate-800">
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
                    {children}
                  </pre>
                ),
                table: ({ children }) => (
                  <div className="my-3 overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                      {children}
                    </table>
                  </div>
                ),
                th: ({ children }) => (
                  <th className="border border-slate-300 bg-slate-100 px-3 py-2 text-left">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="border border-slate-300 px-3 py-2">
                    {children}
                  </td>
                ),
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        ) : (
          <p className="whitespace-pre-wrap text-sm leading-7">
            {content}
          </p>
        )}

        {isAssistant && sources && sources.length > 0 && (
          <SourceViewer sources={sources} />
        )}
      </div>
    </div>
  );
}
