import { useState } from "react";
import Products from "./components/Products";
import Customers from "./components/Customers";
import Orders from "./components/Orders";

const TABS = ["Products", "Customers", "Orders"];

export default function App() {
  const [tab, setTab] = useState("Products");
  const [error, setError] = useState("");

  // Re-mount the active tab when switching so lists refetch (and stock
  // reflects orders placed in another tab).
  const onError = (msg) => setError(msg);

  return (
    <div className="container">
      <h1>Inventory & Order Management</h1>
      <p className="subtitle">Manage products, customers, and orders.</p>

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t}
            className={tab === t ? "active" : ""}
            onClick={() => {
              setError("");
              setTab(t);
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}

      {tab === "Products" && <Products key="products" onError={onError} />}
      {tab === "Customers" && <Customers key="customers" onError={onError} />}
      {tab === "Orders" && <Orders key="orders" onError={onError} />}
    </div>
  );
}
