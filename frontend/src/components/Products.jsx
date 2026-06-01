import { useEffect, useState } from "react";
import { api } from "../api/client";

const empty = { name: "", sku: "", price: "", stock: "" };

export default function Products({ onError }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);

  async function load() {
    try {
      setProducts(await api.listProducts());
    } catch (e) {
      onError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    onError("");
    try {
      await api.createProduct({
        name: form.name,
        sku: form.sku,
        price: parseFloat(form.price),
        stock: parseInt(form.stock, 10),
      });
      setForm(empty);
      load();
    } catch (e) {
      onError(e.message);
    }
  }

  async function remove(id) {
    onError("");
    try {
      await api.deleteProduct(id);
      load();
    } catch (e) {
      onError(e.message);
    }
  }

  return (
    <>
      <div className="card">
        <h2>Add product</h2>
        <form onSubmit={submit}>
          <label>
            Name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label>
            SKU (unique)
            <input
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
            />
          </label>
          <label>
            Price
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </label>
          <label>
            Stock
            <input
              required
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
          </label>
          <button className="primary" type="submit">
            Add
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Products ({products.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td data-label="ID">{p.id}</td>
                  <td data-label="Name">{p.name}</td>
                  <td data-label="SKU">{p.sku}</td>
                  <td data-label="Price">${Number(p.price).toFixed(2)}</td>
                  <td data-label="Stock">{p.stock}</td>
                  <td>
                    <button className="link-danger" onClick={() => remove(p.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan="6" className="muted">
                    No products yet.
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
