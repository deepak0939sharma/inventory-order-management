import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Orders({ onError }) {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [lines, setLines] = useState([{ product_id: "", quantity: 1 }]);

  async function load() {
    try {
      const [o, c, p] = await Promise.all([
        api.listOrders(),
        api.listCustomers(),
        api.listProducts(),
      ]);
      setOrders(o);
      setCustomers(c);
      setProducts(p);
    } catch (e) {
      onError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function updateLine(i, field, value) {
    const next = [...lines];
    next[i] = { ...next[i], [field]: value };
    setLines(next);
  }

  function addLine() {
    setLines([...lines, { product_id: "", quantity: 1 }]);
  }

  function removeLine(i) {
    setLines(lines.filter((_, idx) => idx !== i));
  }

  async function submit(e) {
    e.preventDefault();
    onError("");
    try {
      await api.createOrder({
        customer_id: parseInt(customerId, 10),
        items: lines.map((l) => ({
          product_id: parseInt(l.product_id, 10),
          quantity: parseInt(l.quantity, 10),
        })),
      });
      setCustomerId("");
      setLines([{ product_id: "", quantity: 1 }]);
      load(); // refresh orders + product stock
    } catch (e) {
      onError(e.message);
    }
  }

  const productName = (id) => {
    const p = products.find((x) => x.id === id);
    return p ? `${p.name} (${p.sku})` : `#${id}`;
  };

  return (
    <>
      <div className="card">
        <h2>Create order</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Stock is validated and reduced automatically. Orders with insufficient
          stock are rejected.
        </p>
        <form onSubmit={submit} style={{ display: "block" }}>
          <label style={{ maxWidth: 320 }}>
            Customer
            <select
              required
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            >
              <option value="">Select a customer…</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.email})
                </option>
              ))}
            </select>
          </label>

          <div style={{ margin: "1rem 0" }}>
            {lines.map((line, i) => (
              <div className="line-item" key={i}>
                <select
                  required
                  value={line.product_id}
                  onChange={(e) => updateLine(i, "product_id", e.target.value)}
                >
                  <option value="">Select product…</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — stock {p.stock}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  required
                  value={line.quantity}
                  onChange={(e) => updateLine(i, "quantity", e.target.value)}
                />
                {lines.length > 1 && (
                  <button
                    type="button"
                    className="link-danger"
                    onClick={() => removeLine(i)}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="primary" onClick={addLine}>
              + Add line
            </button>
          </div>

          <button className="primary" type="submit">
            Place order
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Orders ({orders.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td data-label="ID">{o.id}</td>
                  <td data-label="Customer">#{o.customer_id}</td>
                  <td data-label="Items">
                    {o.items.map((it) => (
                      <div key={it.id}>
                        {it.quantity} × {productName(it.product_id)}
                      </div>
                    ))}
                  </td>
                  <td data-label="Total">${Number(o.total_amount).toFixed(2)}</td>
                  <td data-label="Status">
                    <span className="badge">{o.status}</span>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="5" className="muted">
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
