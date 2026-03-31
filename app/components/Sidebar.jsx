"use client";

import { Activity, LayoutDashboard, PackageCheck, ShieldCheck } from "lucide-react";

export default function Sidebar({ activeSection, onNavigate }) {
  return (
    <aside className="hidden lg:flex w-72 flex-col border-r border-slate-200 bg-white/85 backdrop-blur px-6 py-8 gap-6 shadow-[1px_0_0_rgba(15,23,42,0.04)]">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 text-white flex items-center justify-center shadow-lg shadow-slate-900/20">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <p className="text-lg font-semibold app-title">Snap & Go</p>
          <p className="text-xs text-slate-500">Self Checkout Admin</p>
        </div>
      </div>

      <nav className="space-y-2">
        <button
          onClick={() => onNavigate("overview")}
          className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
            activeSection === "overview"
              ? "bg-slate-900 text-white shadow"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <LayoutDashboard className="h-4 w-4" /> Sales Analytics
        </button>
        <button
          onClick={() => onNavigate("inventory")}
          className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
            activeSection === "inventory"
              ? "bg-slate-900 text-white shadow"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <PackageCheck className="h-4 w-4" /> Inventory
        </button>
      </nav>

      <div className="mt-auto rounded-3xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Activity className="h-4 w-4 text-emerald-500" /> Device Status
        </div>
        <div className="mt-3 space-y-2 text-sm text-slate-600">
          <div className="flex items-center justify-between">
            <span>Device</span>
            <span className="font-semibold text-slate-900">Snap Edge 01</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Model</span>
            <span className="font-semibold text-slate-900">YOLOv8</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Status</span>
            <span className="font-semibold text-emerald-600">Online</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
