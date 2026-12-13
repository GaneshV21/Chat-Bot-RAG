
"use client";

import { useEffect, useState } from "react";
import {
  getDocuments,
  uploadDocument,
  deleteDocument,
} from "@/services/rag.service";

import type { Document } from "@/types/rag.types";

import FileUpload from "@/components/FileUpload";
import DocumentList from "@/components/DocumentList";
import ChatInterface from "@/components/ChatInterface";

export default function Home() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocument, setSelectedDocument] =
    useState<Document | null>(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDocuments();

      const documentList = response.data || [];
      setDocuments(documentList);

      setSelectedDocument((current) => {
        if (!current) return null;

        return (
          documentList.find(
            (document) =>
              document.documentId === current.documentId
          ) || null
        );
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load documents"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleUpload = async (file: File) => {
    try {
      setUploading(true);
      setError("");

      const response = await uploadDocument(file);

      await loadDocuments();

      const uploadedDocument = response.data;

      const document: Document = {
        documentId: uploadedDocument.documentId,
        fileName: uploadedDocument.fileName,
        fileType: uploadedDocument.fileType,
        totalChunks: uploadedDocument.totalChunks,
        status: "completed",
      };

      setSelectedDocument(document);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Document upload failed"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (documentId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    try {
      await deleteDocument(documentId);

      setDocuments((previous) =>
        previous.filter(
          (document) => document.documentId !== documentId
        )
      );

      setSelectedDocument((current) =>
        current?.documentId === documentId ? null : current
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Document deletion failed"
      );
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-teal-700">
              ViralLens
            </h1>
            <p className="text-sm text-slate-500">
              AI-powered document intelligence
            </p>
          </div>

          <span className="rounded-full bg-teal-50 px-3 py-1 text-sm text-teal-700">
            RAG Assistant
          </span>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 p-6 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-5">
          <FileUpload
            onUpload={handleUpload}
            uploading={uploading}
          />

          <DocumentList
            documents={documents}
            selectedDocumentId={
              selectedDocument?.documentId || null
            }
            loading={loading}
            onSelect={setSelectedDocument}
            onDelete={handleDelete}
          />
        </aside>

        <section className="min-h-[650px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {error && (
            <div className="border-b border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {selectedDocument ? (
            <ChatInterface
              key={selectedDocument.documentId}
              document={selectedDocument}
            />
          ) : (
            <div className="flex min-h-[650px] flex-col items-center justify-center p-8 text-center">
              <div className="mb-4 rounded-full bg-teal-50 p-5 text-3xl">
                <span aria-hidden="true">📄</span>
              </div>

              <h2 className="text-xl font-semibold">
                Welcome to ViralLens
              </h2>

              <p className="mt-2 max-w-md text-sm text-slate-500">
                Upload a PDF or DOCX document and start asking
                questions. Your AI assistant will find relevant
                information and provide source references.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
