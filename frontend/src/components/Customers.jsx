import { useEffect, useState } from "react";
import { api } from "../api/client";

const empty = { name: "", email: "" };

export default function Customers({ onError }) {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(empty);

  async function load() {
    try {
      setCustomers(await api.listCustomers());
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
      await api.createCustomer(form);
      setForm(empty);
      load();
    } catch (e) {
      onError(e.message);
    }
  }

  return (
    <>
      <div className="card">
        <h2>Add customer</h2>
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
            Email (unique)
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <button className="primary" type="submit">
            Add
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Customers ({customers.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td data-label="ID">{c.id}</td>
                  <td data-label="Name">{c.name}</td>
                  <td data-label="Email">{c.email}</td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan="3" className="muted">
                    No customers yet.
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
