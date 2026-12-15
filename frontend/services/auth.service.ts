
import { AUTH_API_URL } from "./api";

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    token?: string;
    user?: AuthUser;
    userId?: string;
    name?: string;
    email?: string;
  };
  token?: string;
  user?: AuthUser;
}

const getErrorMessage = async (response: Response) => {
  const result = await response.json().catch(() => ({}));
  return result.message || "Something went wrong";
};

export class AuthHttpError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "AuthHttpError";
  }
}

// Store JWT after successful login.
export const saveToken = (token: string) => {
  localStorage.setItem("SmartDoc AI_token", token);
};

// Read stored JWT.
export const getToken = () => {
  return localStorage.getItem("SmartDoc AI_token");
};

// Remove JWT from browser storage.
export const removeToken = () => {
  localStorage.removeItem("SmartDoc AI_token");
};

// Signup.
export const signup = async (payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> => {
  const response = await fetch(`${AUTH_API_URL}/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
};

// Login.
export const login = async (payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> => {
  const response = await fetch(`${AUTH_API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const result: AuthResponse = await response.json();

  const token = result.data?.token || result.token;

  if (!token) {
    throw new Error("Login response did not contain a token");
  }

  saveToken(token);

  return {
    ...result,
    token,
    user: result.data?.user || result.user,
  };
};

// Get logged-in user.
export const getCurrentUser = async (): Promise<AuthResponse> => {
  const token = getToken();

  const response = await fetch(`${AUTH_API_URL}/me`, {
    method: "GET",
    headers: {
      "x-auth-token": token || "",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new AuthHttpError(
      await getErrorMessage(response),
      response.status
    );
  }

  return response.json();
};

// Logout.
export const logout = async () => {
  const token = getToken();

  try {
    const response = await fetch(`${AUTH_API_URL}/logout`, {
      method: "POST",
      headers: {
        "x-auth-token": token || "",
      },
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }
  } finally {
    removeToken();
  }
};
