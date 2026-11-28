
import React, { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Container,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login, loading } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [errors, setErrors] = useState({});
    const [generalError, setGeneralError] = useState("");

    const pageMessage = location.state?.message;

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: "",
        }));

        setGeneralError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setErrors({});
        setGeneralError("");

        // Frontend validation
        const newErrors = {};

        if (!formData.email.trim()) {
            newErrors.email = "Email is required.";
        }

        if (!formData.password) {
            newErrors.password = "Password is required.";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            // AuthContext sends POST /login and saves the token/user.
            await login(formData);

            // Redirect after successful login.
            navigate("/products", { replace: true });

        } catch (error) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors || {});
            } else if (error.response?.status === 401) {
                setGeneralError(
                    "Invalid email or password. Please try again."
                );
            } else {
                setGeneralError(
                    error.response?.data?.message ||
                    "Unable to log in. Please check your connection."
                );
            }
        }
    };

    return (
        <Container maxWidth="sm">
            <Box
                sx={{
                    mt: 6,
                    p: 4,
                    borderRadius: 3,
                    backgroundColor: "#FFFFFF",
                    boxShadow: 3,
                }}
            >
                <Typography
                    variant="h4"
                    textAlign="center"
                    fontWeight="bold"
                    sx={{ color: "#C77D87", mb: 1 }}
                >
                    Welcome Back!
                </Typography>

                <Typography
                    textAlign="center"
                    color="text.secondary"
                    sx={{ mb: 3 }}
                >
                    Log in to your Sweet7 account.
                </Typography>

                {pageMessage && (
                <Alert severity="info" sx={{ mb: 2 }}>
                    {pageMessage}
                </Alert>
                )}

                {generalError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {generalError}
                    </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit}>
                    <Stack spacing={2}>
                        <TextField
                            label="Email Address"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            error={Boolean(errors.email)}
                            helperText={
                                errors.email?.[0] || errors.email || " "
                            }
                            fullWidth
                            required
                        />

                        <TextField
                            label="Password"
                            name="password"
                            type="password"
                            value={formData.password}
                            onChange={handleChange}
                            error={Boolean(errors.password)}
                            helperText={
                                errors.password?.[0] ||
                                errors.password || " "
                            }
                            fullWidth
                            required
                        />

                        <Button
                            type="submit"
                            variant="contained"
                            disabled={loading}
                            sx={{
                                py: 1.3,
                                backgroundColor: "#C77D87",
                                "&:hover": {
                                    backgroundColor: "#A95F6A",
                                },
                            }}
                        >
                            {loading ? "Logging In..." : "Log In"}
                        </Button>
                    </Stack>
                </Box>

                <Typography textAlign="center" sx={{ mt: 3 }}>
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        style={{ color: "#C77D87" }}
                    >
                        Register
                    </Link>
                </Typography>
            </Box>
        </Container>
    );
}
