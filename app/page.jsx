"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, ChevronRight, CircleDollarSign } from "lucide-react";
import Sidebar from "./components/Sidebar";
import Stats from "./components/Stats";
import Charts from "./components/Charts";
import InventoryTable from "./components/InventoryTable";
import { supabase } from "./lib/supabaseClient";

const buildWeekWindow = () => {
  const today = new Date();
  const days = [];

  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    days.push(day);
  }

  return days;
};

export default function Page() {
  const [activeSection, setActiveSection] = useState("overview");
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      // TODO: Replace with server-side fetch or secured API route if you need to hide keys.
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select("*");
      const { data: salesData, error: salesError } = await supabase.from("sales").select("*");
      const { data: activityData, error: activityError } = await supabase
        .from("activity_logs")
        .select("*")
        .order("occurred_at", { ascending: false })
        .limit(20);

      if (!isMounted) return;

      if (!productsError && productsData) setProducts(productsData);
      if (!salesError && salesData) {
        const normalizedSales = salesData.map((sale) => ({
          ...sale,
          productId: sale.product_id,
          occurredAt: sale.occurred_at,
        }));
        setSales(normalizedSales);
      }
      if (!activityError && activityData) {
        const normalizedLogs = activityData.map((log) => ({
          ...log,
          occurredAt: log.occurred_at,
        }));
        setActivityLogs(normalizedLogs);
      }
    };

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const kpis = useMemo(() => {
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
    const totalSales = sales.reduce((sum, sale) => sum + sale.quantity, 0);
    const aov = sales.length ? totalRevenue / sales.length : 0;
    const lowStockCount = products.filter((product) => product.stock <= 15).length;

    return { totalRevenue, totalSales, aov, lowStockCount };
  }, [products, sales]);

  const weekWindow = useMemo(() => buildWeekWindow(), []);

  const salesByWeekday = useMemo(() => {
    const totals = new Array(7).fill(0);
    const windowStart = new Date(weekWindow[0]);
    windowStart.setHours(0, 0, 0, 0);
    const windowEnd = new Date(weekWindow[6]);
    windowEnd.setHours(23, 59, 59, 999);

    sales.forEach((sale) => {
      const date = new Date(sale.occurredAt);
      if (date < windowStart || date > windowEnd) return;
      const dayIndex = Math.floor((date - windowStart) / (24 * 60 * 60 * 1000));
      if (dayIndex >= 0 && dayIndex < 7) totals[dayIndex] += sale.total;
    });

    return totals;
  }, [sales, weekWindow]);

  const weekLabels = useMemo(
    () =>
      weekWindow.map((day) =>
        day.toLocaleDateString("en-US", {
          weekday: "short",
        }),
      ),
    [weekWindow],
  );

  const salesLineData = useMemo(
    () => ({
      labels: weekLabels,
      datasets: [
        {
          label: "Sales",
          data: salesByWeekday,
          borderColor: "#0f172a",
          backgroundColor: "rgba(15, 23, 42, 0.12)",
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
        },
      ],
    }),
    [salesByWeekday, weekLabels],
  );

  const topProductsData = useMemo(() => {
    const totals = products.map((product) => {
      return sales
        .filter((sale) => sale.productId === product.id)
        .reduce((sum, sale) => sum + sale.quantity, 0);
    });

    return {
      labels: products.map((product) => product.name),
      datasets: [
        {
          label: "Units Sold",
          data: totals,
          backgroundColor: ["#0ea5e9", "#22c55e"],
          borderRadius: 12,
        },
      ],
    };
  }, [products, sales]);

  const recentTransactions = useMemo(() => {
    return sales
      .slice(-6)
      .reverse()
      .map((sale) => {
        const product = products.find((item) => item.id === sale.productId);
        return {
          id: sale.id,
          name: product?.name ?? "Unknown",
          quantity: sale.quantity,
          total: sale.total,
          occurredAt: new Date(sale.occurredAt).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };
      });
  }, [products, sales]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.1),_transparent_60%),radial-gradient(circle_at_bottom,_rgba(14,165,233,0.1),_transparent_55%)] bg-slate-50 text-slate-900 lg:flex">
      <Sidebar activeSection={activeSection} onNavigate={setActiveSection} />

      <main className="flex-1 px-6 py-8 md:px-10 space-y-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between fade-up">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Snap and Go Self Checkout</p>
            <h1 className="app-title text-3xl font-semibold text-slate-900">Sales Analytics</h1>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-xs text-slate-500 shadow-sm backdrop-blur">
            <span>Last updated</span>
            <ChevronRight className="h-4 w-4" />
            <span>Moments ago</span>
          </div>
        </header>

        {activeSection === "overview" && (
          <>
            <Stats
              totalRevenue={kpis.totalRevenue}
              totalSales={kpis.totalSales}
              aov={kpis.aov}
              lowStockCount={kpis.lowStockCount}
            />

            <Charts salesLineData={salesLineData} topProductsData={topProductsData} />

            <section className="grid gap-4 xl:grid-cols-2 fade-up">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Recent Transactions</h2>
                <p className="text-sm text-slate-500">Verified ledger</p>
              </div>
              <CircleDollarSign className="h-5 w-5 text-slate-500" />
            </div>
            <div className="mt-4 space-y-3">
              {recentTransactions.map((txn) => (
                <div key={txn.id} className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{txn.name}</p>
                    <p className="text-xs text-slate-500">Qty {txn.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">฿{txn.total.toFixed(2)}</p>
                    <p className="text-xs text-slate-500">{txn.occurredAt}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Live Activity Logs</h2>
                <p className="text-sm text-slate-500">Edge system events</p>
              </div>
              <Activity className="h-5 w-5 text-slate-500" />
            </div>
            <div className="mt-4 space-y-3">
              {activityLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                  <span
                    className={`mt-0.5 h-2 w-2 rounded-full ${
                      log.level === "success"
                        ? "bg-emerald-500"
                        : log.level === "warning"
                          ? "bg-amber-500"
                          : "bg-slate-400"
                    }`}
                  />
                  <div>
                    <p className="text-sm text-slate-900">{log.message}</p>
                    <p className="text-xs text-slate-500">{log.occurredAt}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
          </>
        )}

        {activeSection === "inventory" && (
          <InventoryTable products={products} onProductsChange={setProducts} />
        )}
      </main>
    </div>
  );
}
