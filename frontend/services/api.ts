const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.trim().replace(/\/+$/, "");

if (!backendUrl) {
  throw new Error("NEXT_PUBLIC_BACKEND_URL is missing");
}

export const AUTH_API_URL = `${backendUrl}/api/auth`;
export const RAG_API_URL = `${backendUrl}/api/rag`;
