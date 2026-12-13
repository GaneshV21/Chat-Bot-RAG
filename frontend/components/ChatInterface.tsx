
"use client";

import { useState, type FormEvent } from "react";
import { askQuestion } from "@/services/rag.service";

import type { Document } from "@/types/rag.types";
import ChatMessage from "./ChatMessage";

interface ChatInterfaceProps {
  document: Document;
}

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  sources?: import("@/types/rag.types").ChatSource[];
}

export default function ChatInterface({
  document,
}: ChatInterfaceProps) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const currentQuestion = question.trim();

    if (!currentQuestion || loading) return;

    setError("");
    setQuestion("");

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: currentQuestion,
    };

    setMessages((previous) => [...previous, userMessage]);
    setLoading(true);

    try {
      const response = await askQuestion({
        documentId: document.documentId,
        question: currentQuestion,
      });

      const assistantMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: response.data.answer,
        sources: response.data.sources,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to get an answer"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="shrink-0 border-b border-slate-200 px-5 py-4">
        <h2 className="font-semibold">Document Chat</h2>

        <p className="mt-1 truncate text-sm text-slate-500">
          Asking questions about {document.fileName}
        </p>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5">
        {messages.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
            <div className="mb-3 text-4xl">💬</div>

            <h3 className="font-semibold">
              Ask your document anything
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Ask questions about your document and get
              AI-generated answers with source references.
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage
              key={message.id}
              role={message.role}
              content={message.content}
              sources={message.sources}
            />
          ))
        )}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="h-2 w-2 animate-pulse rounded-full bg-teal-600" />
            Generating answer...
          </div>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-slate-200 bg-white p-4"
      >
        <div className="flex gap-3">
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask a question about your document..."
            disabled={loading}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600 disabled:bg-slate-100"
          />

          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="rounded-lg bg-teal-700 px-5 py-3 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "..." : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
}
