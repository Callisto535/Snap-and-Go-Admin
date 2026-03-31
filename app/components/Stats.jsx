"use client";

import { CircleDollarSign, ShoppingCart, SquareSigma, TriangleAlert } from "lucide-react";

export default function Stats({ totalRevenue, totalSales, aov, lowStockCount }) {
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 fade-up">
      <div className="rounded-3xl bg-white/90 border border-slate-200 shadow-sm p-5 transition hover:-translate-y-0.5 hover:shadow-lg backdrop-blur">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">Total Revenue</p>
          <CircleDollarSign className="h-5 w-5 text-slate-700" />
        </div>
        <p className="mt-3 text-2xl font-semibold">฿{totalRevenue.toFixed(2)}</p>
        <p className="text-xs text-slate-400">Rolling 30 days</p>
      </div>
      <div className="rounded-3xl bg-white/90 border border-slate-200 shadow-sm p-5 transition hover:-translate-y-0.5 hover:shadow-lg backdrop-blur">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">Total Sales</p>
          <ShoppingCart className="h-5 w-5 text-slate-700" />
        </div>
        <p className="mt-3 text-2xl font-semibold">{totalSales}</p>
        <p className="text-xs text-slate-400">Units sold</p>
      </div>
      <div className="rounded-3xl bg-white/90 border border-slate-200 shadow-sm p-5 transition hover:-translate-y-0.5 hover:shadow-lg backdrop-blur">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">AOV</p>
          <SquareSigma className="h-5 w-5 text-slate-700" />
        </div>
        <p className="mt-3 text-2xl font-semibold">฿{aov.toFixed(2)}</p>
        <p className="text-xs text-slate-400">Average order value</p>
      </div>
      <div className="rounded-3xl bg-white/90 border border-slate-200 shadow-sm p-5 transition hover:-translate-y-0.5 hover:shadow-lg backdrop-blur">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">Low Stock Count</p>
          <TriangleAlert className="h-5 w-5 text-slate-700" />
        </div>
        <p className="mt-3 text-2xl font-semibold">{lowStockCount}</p>
        <p className="text-xs text-slate-400">Needs restock</p>
      </div>
    </section>
  );
}
