
const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://127.0.0.1:8000/api"
    : "https://car-system-application.onrender.com/api")
).replace(/\/+$/, "");

const ACCESS_TOKEN_KEY = "carz_access_token";
const REFRESH_TOKEN_KEY = "carz_refresh_token";

type RequestOptions = {
  requiresAuth?: boolean;
  retry?: boolean;
};

type ApiError = {
  detail?: string;
  message?: string;
  [key: string]: unknown;
};

// Read the access token from local or session storage.
function getAccessToken(): string | null {
  return (
    localStorage.getItem(ACCESS_TOKEN_KEY) ||
    sessionStorage.getItem(ACCESS_TOKEN_KEY)
  );
}

// Refresh an expired access token.
async function refreshAccessToken(): Promise<string | null> {
  const refreshToken =
    localStorage.getItem(REFRESH_TOKEN_KEY) ||
    sessionStorage.getItem(REFRESH_TOKEN_KEY);

  if (!refreshToken) return null;

  try {
    const response = await fetch(
      `${API_BASE_URL}/accounts/token/refresh/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refresh: refreshToken,
        }),
      }
    );

    if (!response.ok) return null;

    const data = await response.json();

    if (!data.access) return null;

    const storage = localStorage.getItem(REFRESH_TOKEN_KEY)
      ? localStorage
      : sessionStorage;

    storage.setItem(ACCESS_TOKEN_KEY, data.access);

    if (data.refresh) {
      storage.setItem(REFRESH_TOKEN_KEY, data.refresh);
    }

    return data.access;
  } catch (error) {
    console.error("Token refresh failed:", error);
    return null;
  }
}

// Parse API responses and return readable errors.
async function parseResponse<T>(
  response: Response
): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type");

  let data: unknown = null;

  if (contentType?.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}.`;

    if (typeof data === "string" && data.trim()) {
      message = data;
    } else if (data && typeof data === "object") {
      const errorData = data as ApiError;

      if (typeof errorData.detail === "string") {
        message = errorData.detail;
      } else if (typeof errorData.message === "string") {
        message = errorData.message;
      } else {
        message = Object.entries(errorData)
          .map(([field, errors]) => {
            const errorMessage = Array.isArray(errors)
              ? errors.join(", ")
              : typeof errors === "string"
                ? errors
                : JSON.stringify(errors);

            return `${field}: ${errorMessage}`;
          })
          .join(" | ");
      }
    }

    throw new Error(message);
  }

  return data as T;
}

// Main API request handler.
async function request<T>(
  endpoint: string,
  method: string,
  body?: unknown,
  options: RequestOptions = {}
): Promise<T> {
  const {
    requiresAuth = true,
    retry = true,
  } = options;

  const isFormData = body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (requiresAuth) {
    const token = getAccessToken();

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  const response = await fetch(
    `${API_BASE_URL}${normalizedEndpoint}`,
    {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    }
  );

  // Automatically refresh an expired access token.
  if (
    response.status === 401 &&
    requiresAuth &&
    retry
  ) {
    const newToken = await refreshAccessToken();

    if (newToken) {
      return request<T>(
        endpoint,
        method,
        body,
        {
          ...options,
          retry: false,
        }
      );
    }
  }

  return parseResponse<T>(response);
}

// Public API methods.
const api = {
  get<T>(
    endpoint: string,
    requiresAuth = true
  ): Promise<T> {
    return request<T>(
      endpoint,
      "GET",
      undefined,
      { requiresAuth }
    );
  },

  post<T>(
    endpoint: string,
    body?: unknown,
    requiresAuth = true
  ): Promise<T> {
    return request<T>(
      endpoint,
      "POST",
      body,
      { requiresAuth }
    );
  },

  patch<T>(
    endpoint: string,
    body?: unknown,
    requiresAuth = true
  ): Promise<T> {
    return request<T>(
      endpoint,
      "PATCH",
      body,
      { requiresAuth }
    );
  },

  put<T>(
    endpoint: string,
    body?: unknown,
    requiresAuth = true
  ): Promise<T> {
    return request<T>(
      endpoint,
      "PUT",
      body,
      { requiresAuth }
    );
  },

  delete<T>(
    endpoint: string,
    requiresAuth = true
  ): Promise<T> {
    return request<T>(
      endpoint,
      "DELETE",
      undefined,
      { requiresAuth }
    );
  },

  upload<T>(
    endpoint: string,
    formData: FormData,
    requiresAuth = true
  ): Promise<T> {
    return request<T>(
      endpoint,
      "POST",
      formData,
      { requiresAuth }
    );
  },
};

export { api };
export default api;