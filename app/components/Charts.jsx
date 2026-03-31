"use client";

import {
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend);

export default function Charts({ salesLineData, topProductsData }) {
  const lineValues = salesLineData.datasets?.[0]?.data ?? [];
  const validLineValues = lineValues.filter((value) => typeof value === "number" && !Number.isNaN(value));
  const minValue = validLineValues.length ? Math.min(...validLineValues) : 0;
  const maxValue = validLineValues.length ? Math.max(...validLineValues) : 0;
  const padding = Math.max(5, (maxValue - minValue) * 0.1);
  const suggestedMin = minValue - padding;
  const suggestedMax = maxValue + padding;

  return (
    <section className="grid gap-4 xl:grid-cols-3 fade-up">
      <div className="xl:col-span-2 rounded-3xl bg-white/90 border border-slate-200 shadow-sm p-6 backdrop-blur">
        <div>
          <h2 className="text-lg font-semibold">Sales Over Time</h2>
          <p className="text-sm text-slate-500">Last 7 days</p>
        </div>
        <div className="mt-6 h-72">
          <Line
            data={salesLineData}
            options={{
              plugins: {
                legend: { display: false },
                tooltip: { intersect: false, mode: "index" },
              },
              interaction: { intersect: false, mode: "index" },
              responsive: true,
              maintainAspectRatio: false,
              animation: { duration: 200, easing: "easeOutQuad" },
              normalized: true,
              scales: {
                y: {
                  beginAtZero: false,
                  suggestedMin,
                  suggestedMax,
                },
              },
            }}
          />
        </div>
      </div>
      <div className="rounded-3xl bg-white/90 border border-slate-200 shadow-sm p-6 backdrop-blur">
        <div>
          <h2 className="text-lg font-semibold">Top Products</h2>
          <p className="text-sm text-slate-500">Units sold ranking</p>
        </div>
        <div className="mt-6 h-72">
          <Bar
            data={topProductsData}
            options={{
              plugins: { legend: { display: false } },
              responsive: true,
              maintainAspectRatio: false,
              scales: { y: { beginAtZero: true } },
            }}
          />
        </div>
      </div>
    </section>
  );
}
