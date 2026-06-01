// Base URL of the backend API. Configured at build time via Vite env var.
// Locally this defaults to the FastAPI dev server.
const BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // FastAPI puts error messages under `detail`.
    const message = data.detail || `Request failed (${res.status})`;
    throw new Error(
      Array.isArray(message) ? message.map((m) => m.msg).join(", ") : message
    );
  }
  return data;
}

export const api = {
  // Products
  listProducts: () => request("/products"),
  createProduct: (body) =>
    request("/products", { method: "POST", body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: "DELETE" }),

  // Customers
  listCustomers: () => request("/customers"),
  createCustomer: (body) =>
    request("/customers", { method: "POST", body: JSON.stringify(body) }),

  // Orders
  listOrders: () => request("/orders"),
  createOrder: (body) =>
    request("/orders", { method: "POST", body: JSON.stringify(body) }),
};
