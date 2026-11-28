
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
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
    const navigate = useNavigate();
    const { register, loading } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
    });

    const [errors, setErrors] = useState({});
    const [generalError, setGeneralError] = useState("");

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

        // Validate form fields
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = "Name is required.";
        }

        if (!formData.email.trim()) {
            newErrors.email = "Email is required.";
        }

        if (!formData.password) {
            newErrors.password = "Password is required.";
        } else if (formData.password.length < 8) {
            newErrors.password =
                "Password must be at least 8 characters.";
        }

        if (!formData.password_confirmation) {
            newErrors.password_confirmation =
                "Please confirm your password.";
        } else if (
            formData.password !== formData.password_confirmation
        ) {
            newErrors.password_confirmation =
                "Passwords do not match.";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            // AuthContext sends the request and saves the token/user.
            await register(formData);

            // Registration automatically signs the user in.
            navigate("/home", { replace: true });

        } catch (error) {
            if (error.response?.status === 422) {
                // Display Laravel validation errors.
                setErrors(error.response.data.errors || {});
            } else {
                setGeneralError(
                    error.response?.data?.message ||
                    "Registration failed. Please try again."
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
                    Create an Account
                </Typography>

                <Typography
                    textAlign="center"
                    color="text.secondary"
                    sx={{ mb: 3 }}
                >
                    Join Sweet7 and discover delicious treats!
                </Typography>

                {generalError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {generalError}
                    </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit}>
                    <Stack spacing={2}>
                        <TextField
                            label="Full Name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            error={Boolean(errors.name)}
                            helperText={
                                errors.name?.[0] || errors.name || " "
                            }
                            fullWidth
                            required
                        />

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

                        <TextField
                            label="Confirm Password"
                            name="password_confirmation"
                            type="password"
                            value={formData.password_confirmation}
                            onChange={handleChange}
                            error={Boolean(errors.password_confirmation)}
                            helperText={
                                errors.password_confirmation?.[0] ||
                                errors.password_confirmation || " "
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
                            {loading
                                ? "Creating Account..."
                                : "Register"}
                        </Button>
                    </Stack>
                </Box>

                <Typography textAlign="center" sx={{ mt: 3 }}>
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        style={{ color: "#C77D87" }}
                    >
                        Log In
                    </Link>
                </Typography>
            </Box>
        </Container>
    );
}
