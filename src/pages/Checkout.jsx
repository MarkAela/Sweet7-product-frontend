
import React, { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Container,
    Divider,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

export default function Checkout() {
    const navigate = useNavigate();

    const { cartItems, subtotal, clearCart } = useCart();

    const [form, setForm] = useState({
        phone: "",
        street: "",
        city: "",
        province: "",
        postal_code: "",
        country: "Philippines",
        notes: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (cartItems.length === 0) {
            setError("Your cart is empty.");
            return;
        }

        try {
            setLoading(true);

            const orderData = {
                items: cartItems.map((item) => ({
                    product_id: item.product_id ?? item.id,
                    quantity: item.quantity,
                })),
            };

            const response = await api.post("/orders", orderData);

            clearCart();

            setSuccess(
                `Order #${response.data.order_id} was successfully placed!`
            );

            setTimeout(() => {
                navigate("/home");
            }, 2000);

        } catch (err) {
            console.error("Order submission error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to place your order. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="md" sx={{ py: 5 }}>
            <Typography
                variant="h4"
                fontWeight="bold"
                sx={{ color: "#563D35", mb: 3 }}
            >
                Checkout
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    {success}
                </Alert>
            )}

            {/* ORDER SUMMARY */}
            <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }}>
                <Typography variant="h6" fontWeight="bold" mb={2}>
                    Order Summary
                </Typography>

                {cartItems.map((item) => {
                    const image =
                        item.product_image ||
                        item.image ||
                        item.image_url;

                    const name =
                        item.product_name ?? item.name;

                    const price =
                        item.product_price ?? item.price;

                    return (
                        <Box
                            key={item.product_id ?? item.id}
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                                mb: 2,
                            }}
                        >
                            {/* PRODUCT IMAGE */}
                            {image ? (
                                <Box
                                    component="img"
                                    src={image}
                                    alt={name}
                                    onError={(event) => {
                                        event.currentTarget.style.display = "none";
                                    }}
                                    sx={{
                                        width: 80,
                                        height: 80,
                                        objectFit: "cover",
                                        borderRadius: 2,
                                        flexShrink: 0,
                                        backgroundColor: "#EBD0C8",
                                    }}
                                />
                            ) : (
                                <Box
                                    sx={{
                                        width: 80,
                                        height: 80,
                                        borderRadius: 2,
                                        backgroundColor: "#EBD0C8",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                    }}
                                >
                                    <Typography fontSize={12} color="#563D35">
                                        No Image
                                    </Typography>
                                </Box>
                            )}

                            {/* PRODUCT DETAILS */}
                            <Box sx={{ flexGrow: 1 }}>
                                <Typography fontWeight="bold" color="#563D35">
                                    {name}
                                </Typography>

                                <Typography color="text.secondary">
                                    Quantity: {item.quantity}
                                </Typography>

                                <Typography color="text.secondary">
                                    ₱{Number(price).toFixed(2)} each
                                </Typography>
                            </Box>

                            {/* ITEM TOTAL */}
                            <Typography fontWeight="bold" color="#563D35">
                                ₱{(
                                    Number(price) * item.quantity
                                ).toFixed(2)}
                            </Typography>
                        </Box>
                    );
                })}

                <Divider sx={{ my: 2 }} />

                <Box display="flex" justifyContent="space-between">
                    <Typography fontWeight="bold">
                        Total
                    </Typography>

                    <Typography fontWeight="bold" color="#F8356C">
                        ₱{Number(subtotal).toFixed(2)}
                    </Typography>
                </Box>
            </Paper>

            {/* DELIVERY INFORMATION */}
            <Paper
                component="form"
                onSubmit={handleSubmit}
                sx={{ p: 3, borderRadius: 3 }}
            >
                <Typography variant="h6" fontWeight="bold" mb={2}>
                    Delivery Information
                </Typography>

                <Stack spacing={2}>
                    <TextField
                        label="Phone Number"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        required
                        fullWidth
                    />

                    <TextField
                        label="Street / House Number"
                        name="street"
                        value={form.street}
                        onChange={handleChange}
                        required
                        fullWidth
                    />

                    <TextField
                        label="City / Municipality"
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        required
                        fullWidth
                    />

                    <TextField
                        label="Province"
                        name="province"
                        value={form.province}
                        onChange={handleChange}
                        required
                        fullWidth
                    />

                    <TextField
                        label="Postal Code"
                        name="postal_code"
                        value={form.postal_code}
                        onChange={handleChange}
                        required
                        fullWidth
                    />

                    <TextField
                        label="Country"
                        name="country"
                        value={form.country}
                        onChange={handleChange}
                        required
                        fullWidth
                    />

                    <TextField
                        label="Order Notes (Optional)"
                        name="notes"
                        value={form.notes}
                        onChange={handleChange}
                        multiline
                        rows={3}
                        fullWidth
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading || cartItems.length === 0}
                        sx={{
                            backgroundColor: "#F8356C",
                            py: 1.5,
                            "&:hover": {
                                backgroundColor: "#d92759",
                            },
                        }}
                    >
                        {loading ? "Placing Order..." : "Place Order"}
                    </Button>

                    <Button
                        variant="outlined"
                        onClick={() => navigate("/cart")}
                    >
                        Back to Cart
                    </Button>
                </Stack>
            </Paper>
        </Container>
    );
}
