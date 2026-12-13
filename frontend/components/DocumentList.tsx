
"use client";

import { useRef } from "react";
import type { Document } from "@/types/rag.types";

interface DocumentListProps {
  documents: Document[];
  selectedDocumentId: string | null;
  loading: boolean;
  onSelect: (document: Document) => void;
  onDelete: (documentId: string) => void;
  onReplace: (documentId: string, file: File) => void;
}

interface DocumentItemProps {
  document: Document;
  selected: boolean;
  onSelect: (document: Document) => void;
  onDelete: (documentId: string) => void;
  onReplace: (documentId: string, file: File) => void;
}

function DocumentItem({
  document,
  selected,
  onSelect,
  onDelete,
  onReplace,
}: DocumentItemProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "docx"].includes(extension || "")) {
      alert("Only PDF and DOCX files are supported.");
      event.target.value = "";
      return;
    }

    const confirmed = window.confirm(
      `Replace "${document.fileName}" with "${file.name}"?`
    );

    if (confirmed) {
      onReplace(document.documentId, file);
    }

    event.target.value = "";
  };

  return (
    <div
      className={`rounded-lg border p-3 transition ${
        selected
          ? "border-teal-600 bg-teal-50"
          : "border-slate-100 hover:bg-slate-50"
      }`}
    >
      <div className="flex items-center gap-2">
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
          title="Replace document"
          onClick={() => fileInputRef.current?.click()}
          className="rounded-md px-2 py-1 text-xs font-medium text-teal-700 hover:bg-teal-100"
        >
          Replace
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={handleFileChange}
        />

        <button
          type="button"
          title="Delete document"
          onClick={() => onDelete(document.documentId)}
          className="rounded-md px-2 py-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

export default function DocumentList({
  documents,
  selectedDocumentId,
  loading,
  onSelect,
  onDelete,
  onReplace,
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
          {documents.map((document) => (
            <DocumentItem
              key={document.documentId}
              document={document}
              selected={
                selectedDocumentId === document.documentId
              }
              onSelect={onSelect}
              onDelete={onDelete}
              onReplace={onReplace}
            />
          ))}
        </div>
      )}
    </div>
  );
}
