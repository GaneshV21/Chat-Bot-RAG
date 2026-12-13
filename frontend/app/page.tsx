
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  getDocuments,
  uploadDocument,
  deleteDocument,
} from "@/services/rag.service";

import {
  getCurrentUser,
  logout,
  removeToken,
  getToken,
  type AuthUser,
} from "@/services/auth.service";

import type { Document } from "@/types/rag.types";

import FileUpload from "@/components/FileUpload";
import DocumentList from "@/components/DocumentList";
import ChatInterface from "@/components/ChatInterface";

export default function Home() {
  const router = useRouter();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocument, setSelectedDocument] =
    useState<Document | null>(null);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  // Verify the user's token before loading the dashboard.
  useEffect(() => {
    const verifyAuthentication = async () => {
      try {
        if (!getToken()) {
          router.replace("/login");
          return;
        }

        const response = await getCurrentUser();

        const userData =
          response.data?.user || response.data;

        if (
          !userData?.userId ||
          !userData?.name ||
          !userData?.email
        ) {
          throw new Error("Invalid user response");
        }

        setUser({
          userId: userData.userId,
          name: userData.name,
          email: userData.email,
        });

        setAuthChecking(false);
      } catch {
        removeToken();
        router.replace("/login");
      }
    };

    verifyAuthentication();
  }, [router]);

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
    if (!authChecking && user) {
      loadDocuments();
    }
  }, [authChecking, user]);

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

  const handleReplace = async (
  documentId: string,
  file: File
) => {
  try {
    setUploading(true);
    setError("");

    const response = await uploadDocument(file, documentId);

    await loadDocuments();

    const replacedDocument = response.data;

    setSelectedDocument({
      documentId: replacedDocument.documentId,
      fileName: replacedDocument.fileName,
      fileType: replacedDocument.fileType,
      totalChunks: replacedDocument.totalChunks,
      status: "completed",
    });
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : "Document replacement failed"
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

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      router.replace("/login");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Logout failed"
      );
      setLoggingOut(false);
    }
  };

  // Do not render dashboard content before authentication succeeds.
  if (authChecking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-sm text-slate-500">
          Verifying your session...
        </p>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-teal-700">
              ViralLens
            </h1>
            <p className="text-sm text-slate-500">
              AI-powered document intelligence
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user.name}
              </p>
              <p className="text-xs text-slate-500">
                {user.email}
              </p>
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>

            <span className="hidden rounded-full bg-teal-50 px-3 py-1 text-sm text-teal-700 md:inline-block">
              RAG Assistant
            </span>
          </div>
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
            onReplace={handleReplace}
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
