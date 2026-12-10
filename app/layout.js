import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "RewardHub | Loyalty rewards",
  description: "Earn points on every purchase and redeem them for coupons.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-800 min-h-screen">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
