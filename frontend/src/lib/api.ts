/**
 * petaarti — API Client
 * Communicates with the FastAPI backend
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

interface RequestOptions {
  method?: string;
  body?: unknown;
  token?: string;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(error.detail || `Request failed: ${res.status}`);
  }

  return res.json();
}

// ─── Auth ───
export const api = {
  auth: {
    getDemoToken: async () => {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("demo_token");
        if (stored) return stored;
      }
      try {
        const res = await request<{ access_token: string }>("/auth/merchant/login", {
          method: "POST",
          body: { email: "demo@petaarti.com", password: "demo-password" },
        });
        if (typeof window !== "undefined") localStorage.setItem("demo_token", res.access_token);
        return res.access_token;
      } catch {
        await request("/auth/merchant/register", {
          method: "POST",
          body: {
            cafe_name: "Demo Cafe",
            owner_name: "Demo Merchant",
            email: "demo@petaarti.com",
            phone: "9999999999",
            password: "demo-password",
            petpooja_api_key: "demo-key",
            petpooja_restaurant_id: "demo-rest",
          }
        });
        const res = await request<{ access_token: string }>("/auth/merchant/login", {
          method: "POST",
          body: { email: "demo@petaarti.com", password: "demo-password" },
        });
        if (typeof window !== "undefined") localStorage.setItem("demo_token", res.access_token);
        return res.access_token;
      }
    },

    getMerchantIdFromToken: (token: string): string | null => {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.sub || null;
      } catch {
        return null;
      }
    },

    registerMerchant: (data: {
      cafe_name: string;
      owner_name: string;
      email: string;
      phone: string;
      password: string;
      petpooja_api_key: string;
      petpooja_restaurant_id: string;
    }) => request("/auth/merchant/register", { method: "POST", body: data }),

    loginMerchant: (data: { email: string; password: string }) =>
      request<{ access_token: string; token_type: string }>("/auth/merchant/login", {
        method: "POST",
        body: data,
      }),

    sendOTP: (phone: string) =>
      request("/auth/customer/otp/send", { method: "POST", body: { phone } }),

    verifyOTP: (phone: string, otp: string) =>
      request<{ verified: boolean; customer_id: string; session_token: string }>(
        "/auth/customer/otp/verify",
        { method: "POST", body: { phone, otp } }
      ),
  },

  // ─── Menu ───
  menu: {
    sync: (merchant_id: string, token: string) =>
      request("/menu/sync", { method: "POST", body: { merchant_id }, token }),

    get: (merchantId: string) =>
      request<MenuItem[]>(`/menu/${merchantId}`),

    getContextual: (merchantId: string, lat: number, lon: number) =>
      request<MenuItem[]>(`/menu/${merchantId}/contextual?lat=${lat}&lon=${lon}`),

    updateMetadata: (itemId: string, data: MenuMetadataUpdate, token: string) =>
      request(`/menu/items/${itemId}/metadata`, {
        method: "PATCH",
        body: data,
        token,
      }),
  },

  // ─── Dietary ───
  dietary: {
    filter: (merchantId: string, customerId: string) =>
      request<MenuItem[]>(`/dietary/filter/${merchantId}?customer_id=${customerId}`),

    injectKOT: (merchantId: string, customerId: string, orderItems: CartItem[]) =>
      request("/dietary/kot-inject", {
        method: "POST",
        body: { merchant_id: merchantId, customer_id: customerId, order_items: orderItems },
      }),
  },

  // ─── Concierge ───
  concierge: {
    query: (merchantId: string, query: string, customerId?: string) =>
      request<{ recommendations: MenuItem[]; reasoning: string }>("/concierge/query", {
        method: "POST",
        body: { merchant_id: merchantId, query, customer_id: customerId },
      }),
  },

  // ─── Table ───
  table: {
    request: (merchantId: string, tableNumber: number, type: string, message?: string) =>
      request("/table/request", {
        method: "POST",
        body: {
          merchant_id: merchantId,
          table_number: tableNumber,
          request_type: type,
          message,
        },
      }),

    getActive: (merchantId: string, token: string) =>
      request<TableRequest[]>(`/table/${merchantId}/active`, { token }),
  },

  // ─── GhostCrowd ───
  ghostcrowd: {
    apply: (data: InfluencerApplication) =>
      request("/ghostcrowd/apply", { method: "POST", body: data }),

    getApplications: (merchantId: string, token: string) =>
      request<InfluencerApp[]>(`/ghostcrowd/${merchantId}/applications`, { token }),

    decide: (applicationId: string, status: string, token: string, note?: string) =>
      request(`/ghostcrowd/${applicationId}/decision`, {
        method: "PATCH",
        body: { status, note },
        token,
      }),
  },
};

// ─── Types ───
export interface MenuItem {
  id: string;
  merchant_id: string;
  petpooja_item_id: string;
  name: string;
  category: string;
  price: number;
  ingredients: string[];
  allergens: string[];
  taste_tags: string[];
  mood_tags: string[];
  margin_tier: "low" | "medium" | "high";
  stock_status: "in_stock" | "low_stock" | "out_of_stock";
  expiry_proximity?: number;
  image_url?: string;
  is_active: boolean;
  last_synced_at?: string;
  // Client-side computed
  is_safe?: boolean;
  conflicts?: string[];
}

export interface CartItem {
  item_id: string;
  name: string;
  price: number;
  quantity: number;
  modifiers?: string[];
}

export interface MenuMetadataUpdate {
  ingredients?: string[];
  allergens?: string[];
  taste_tags?: string[];
  mood_tags?: string[];
  margin_tier?: string;
  image_url?: string;
}

export interface TableRequest {
  id: string;
  merchant_id: string;
  table_number: number;
  request_type: string;
  message?: string;
  status: string;
  assigned_staff?: string;
  created_at: string;
}

export interface InfluencerApplication {
  merchant_id: string;
  name: string;
  email: string;
  instagram_handle: string;
  youtube_handle?: string;
  message?: string;
}

export interface InfluencerApp {
  id: string;
  merchant_id: string;
  name: string;
  email: string;
  instagram_handle: string;
  youtube_handle?: string;
  follower_count?: number;
  engagement_rate?: number;
  ghost_score?: number;
  status: string;
  audit_report?: Record<string, unknown>;
  created_at: string;
}

export interface CustomerProfile {
  id: string;
  phone: string;
  name?: string;
  allergies: string[];
  preferences: string[];
}
