import "./globals.css";

export const metadata = {
  title: "Snap & Go Admin Dashboard",
  description: "Snap and Go Self Checkout Admin Dashboard",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
