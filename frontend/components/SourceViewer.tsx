
"use client";

import type { ChatSource } from "@/types/rag.types";

interface SourceViewerProps {
  sources: ChatSource[];
}

export default function SourceViewer({
  sources,
}: SourceViewerProps) {
  return (
    <div className="mt-4 border-t border-slate-200 pt-3">
      <p className="mb-2 text-xs font-semibold text-slate-600">
        Sources ({sources.length})
      </p>

      <div className="space-y-2">
        {sources.map((source) => (
          <details
            key={source.sourceId}
            className="rounded-lg border border-slate-200 bg-white p-3"
          >
            <summary className="cursor-pointer text-xs font-medium text-teal-800">
              {source.sourceId} · Page{" "}
              {source.pageNumber ?? "N/A"} · Chunk{" "}
              {source.chunkIndex}
            </summary>

            <div className="mt-3">
              <p className="mb-2 text-xs text-slate-500">
                {source.fileName}
              </p>

              <p className="whitespace-pre-wrap text-xs leading-6 text-slate-600">
                {source.content}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Similarity score: {source.score.toFixed(4)}
              </p>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
