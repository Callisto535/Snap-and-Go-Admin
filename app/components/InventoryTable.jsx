"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function InventoryTable({ products, onProductsChange }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showRestockForm, setShowRestockForm] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");

  const handleAddProduct = () => {
    setShowAddForm((prev) => !prev);
    setShowRestockForm(false);
    setFormMessage("");
  };

  const handleRestock = () => {
    setShowRestockForm((prev) => !prev);
    setShowAddForm(false);
    setFormMessage("");
    if (!selectedProductId && products.length > 0) {
      setSelectedProductId(String(products[0].id));
    }
  };

  useEffect(() => {
    if (!selectedProductId && products.length > 0) {
      setSelectedProductId(String(products[0].id));
    }
  }, [products, selectedProductId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormMessage("");

    if (showRestockForm && products.length === 0) {
      setFormMessage("No products found to restock.");
      return;
    }

    const formData = new FormData(event.currentTarget);

    if (showAddForm) {
      const name = String(formData.get("name") ?? "").trim();
      const price = Number(formData.get("price"));
      const stock = Number(formData.get("stock"));

      if (!name || !Number.isFinite(price) || !Number.isFinite(stock)) {
        setFormMessage("Please provide valid product details.");
        return;
      }

      const { error } = await supabase.from("products").insert([{ name, price, stock }]);

      if (error) {
        setFormMessage(`Save failed: ${error.message}`);
        return;
      }

      event.currentTarget.reset();
      setFormMessage("Product added successfully.");
    }

    if (showRestockForm) {
      const productId = Number(formData.get("productId"));
      const restock = Number(formData.get("restock"));
      const currentStock = selectedProduct?.stock ?? 0;

      if (!Number.isFinite(productId) || !Number.isFinite(restock) || restock <= 0) {
        setFormMessage("Please provide a valid restock quantity.");
        return;
      }

      const { error } = await supabase
        .from("products")
        .update({ stock: currentStock + restock })
        .eq("id", productId);

      if (error) {
        setFormMessage(`Save failed: ${error.message}`);
        return;
      }

      setFormMessage("Stock updated successfully.");
    }

    const { data: refreshed, error: refreshError } = await supabase.from("products").select("*");

    if (!refreshError && refreshed && onProductsChange) {
      onProductsChange(refreshed);
    }
  };

  const stockStatus = (stock) => {
    if (stock === 0) return "Out of Stock";
    if (stock <= 15) return "Low Stock";
    return "In Stock";
  };

  const statusClasses = {
    "In Stock": "bg-emerald-100 text-emerald-700",
    "Low Stock": "bg-amber-100 text-amber-700",
    "Out of Stock": "bg-rose-100 text-rose-700",
  };

  const selectedProduct = products.find((product) => String(product.id) === selectedProductId);

  return (
    <section className="rounded-3xl bg-white/90 border border-slate-200 shadow-sm p-6 backdrop-blur fade-up">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Inventory</h2>
          <p className="text-sm text-slate-500">Live stock levels</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRestock}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Fill Stock
          </button>
          <button
            type="button"
            onClick={handleAddProduct}
            className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Add Product
          </button>
        </div>
      </div>

      {(showAddForm || showRestockForm) && (
        <form onSubmit={handleSubmit} className="mt-4 rounded-2xl border border-slate-200 bg-white/80 p-4 backdrop-blur">
          <div className="grid gap-3 md:grid-cols-3">
            {showRestockForm ? (
              <label className="text-sm text-slate-600">
                Select Product
                <select
                  name="productId"
                  value={selectedProductId}
                  onChange={(event) => setSelectedProductId(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
                <span className="mt-2 block text-xs text-slate-500">
                  Current stock: {selectedProduct ? `${selectedProduct.stock} units` : "-"}
                </span>
              </label>
            ) : (
              <label className="text-sm text-slate-600">
                Product Name
                <input
                  name="name"
                  required
                  placeholder="e.g. Lay's Classic"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </label>
            )}
            <label className="text-sm text-slate-600">
              {showRestockForm ? "Restock Quantity" : "Price (฿)"}
              <input
                name={showRestockForm ? "restock" : "price"}
                type="number"
                required
                placeholder={showRestockForm ? "e.g. 50" : "e.g. 35"}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </label>
            {!showRestockForm && (
              <label className="text-sm text-slate-600">
                Stock Quantity
                <input
                  name="stock"
                  type="number"
                  required
                  placeholder="e.g. 50"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </label>
            )}
          </div>
          <div className="mt-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <span className="text-xs text-slate-500">
              {showAddForm ? "Add a new product to inventory." : "Update stock for an existing product."}
            </span>
            <button
              type="submit"
              className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Save
            </button>
          </div>
          {formMessage && <p className="mt-2 text-xs text-emerald-600">{formMessage}</p>}
        </form>
      )}
      <div className="mt-6 overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Product</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Price</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Stock</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {products.map((product) => {
              const status = stockStatus(product.stock);
              const percent = Math.min((product.stock / 100) * 100, 100);

              return (
                <tr key={product.id} className="hover:bg-slate-50 transition">
                  <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-slate-900">
                    {product.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500">
                    ฿{product.price.toFixed(2)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-8">{product.stock}</span>
                      <div className="h-1.5 w-16 rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            status === "Out of Stock"
                              ? "bg-rose-500 w-0"
                              : status === "Low Stock"
                                ? "bg-amber-500 w-1/4"
                                : "bg-emerald-500 w-3/4"
                          }`}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${statusClasses[status]}`}>
                      {status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
