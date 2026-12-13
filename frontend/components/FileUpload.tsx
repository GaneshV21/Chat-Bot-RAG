
"use client";

import { useRef, useState } from "react";

interface FileUploadProps {
  onUpload: (file: File) => Promise<void>;
  uploading: boolean;
}

export default function FileUpload({
  onUpload,
  uploading,
}: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "docx"].includes(extension || "")) {
      setError("Only PDF and DOCX files are supported.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    try {
      await onUpload(file);
    } finally {
      event.target.value = "";
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold">Upload Document</h2>

      <p className="mt-1 text-sm text-slate-500">
        Upload a document to start asking questions.
      </p>

      <button
        type="button"
        disabled={uploading}
        onClick={() => fileInputRef.current?.click()}
        className="mt-4 w-full rounded-lg bg-teal-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {uploading ? "Processing document..." : "+ Choose File"}
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx"
        className="hidden"
        onChange={handleFileChange}
        disabled={uploading}
      />

      <p className="mt-3 text-center text-xs text-slate-400">
        PDF or DOCX · Maximum 10 MB
      </p>

      {error && (
        <p className="mt-3 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
