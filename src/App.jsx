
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

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

export default function App() {
    return (
        <Routes>
            {/* Public Authentication Pages */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={<MainLayout />}>
                {/* Protected Pages */}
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
                </Route>

                {/* Admin Only Pages */}
                <Route element={<AdminRoute />}>
                    <Route
                        path="/admin"
                        element={<AdminDashboard />}
                    />
                </Route>

                {/* Not Found */}
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
