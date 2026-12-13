
"use client";

import type { Document } from "@/types/rag.types";

interface DocumentListProps {
  documents: Document[];
  selectedDocumentId: string | null;
  loading: boolean;
  onSelect: (document: Document) => void;
  onDelete: (documentId: string) => void;
}

export default function DocumentList({
  documents,
  selectedDocumentId,
  loading,
  onSelect,
  onDelete,
}: DocumentListProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">My Documents</h2>

        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">
          {documents.length}
        </span>
      </div>

      {loading ? (
        <p className="py-5 text-center text-sm text-slate-400">
          Loading documents...
        </p>
      ) : documents.length === 0 ? (
        <p className="py-5 text-center text-sm text-slate-400">
          No documents uploaded yet.
        </p>
      ) : (
        <div className="space-y-2">
          {documents.map((document) => {
            const selected =
              selectedDocumentId === document.documentId;

            return (
              <div
                key={document.documentId}
                className={`flex items-center gap-2 rounded-lg border p-3 transition ${
                  selected
                    ? "border-teal-600 bg-teal-50"
                    : "border-slate-100 hover:bg-slate-50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(document)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-sm font-medium">
                    {document.fileName}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {document.fileType.toUpperCase()} ·{" "}
                    {document.totalChunks} chunks
                  </p>
                </button>

                <button
                  type="button"
                  title="Delete document"
                  onClick={() => onDelete(document.documentId)}
                  className="rounded-md px-2 py-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
