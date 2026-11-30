
import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import ProductListPage from "./pages/ProductListPage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";

import Cart from "./pages/Cart";
import Home from "./pages/Home";
import AdminDashboard from "./pages/AdminDashboard";
import Checkout from "./pages/Checkout";
import Addresses from "./pages/Addresses";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

import { CartProvider } from "./context/CartContext";

export default function App() {
    return (
        <CartProvider>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                <Route element={<MainLayout />}>
                    <Route element={<ProtectedRoute />}>
                        <Route path="/" element={<ProductListPage />} />
                        <Route path="/home" element={<Home />} />
                        <Route path="/products" element={<ProductListPage />} />

                        <Route
                            path="/products/:id"
                            element={<ProductDetailsPage />}
                        />

                        <Route
                            path="/searchresult"
                            element={<ProductListPage />}
                        />

                        <Route path="/cart" element={<Cart />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/addresses" element={<Addresses />} />
                    </Route>

                    <Route element={<AdminRoute />}>
                        <Route
                            path="/admin"
                            element={<AdminDashboard />}
                        />
                    </Route>

                    <Route path="*" element={<NotFoundPage />} />
                </Route>
            </Routes>
        </CartProvider>
    );
}
