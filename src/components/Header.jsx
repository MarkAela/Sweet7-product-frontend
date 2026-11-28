
import { useState } from "react";

import {
    AppBar,
    Toolbar,
    Typography,
    Box,
    Container,
    IconButton,
    Tooltip,
    Menu,
    MenuItem,
    Divider,
    ListItemIcon,
    ListItemText,
    Avatar,
    Button,
} from "@mui/material";

import {
    Home as HomeIcon,
    LocationOn as LocationIcon,
    ShoppingCart as CartIcon,
    ReceiptLong as OrdersIcon,
    Settings as SettingsIcon,
    Person as ProfileIcon,
    Map as AddressIcon,
    Shield as PrivacyIcon,
    History as HistoryIcon,
    Logout as LogoutIcon,
    AdminPanelSettings as AdminPanelIcon,
} from "@mui/icons-material";

import {
    Link as RouterLink,
    useLocation,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const navigationItems = [
    { label: "Home", icon: HomeIcon, path: "/home" },
    { label: "Location", icon: LocationIcon, path: "/location" },
    { label: "Cart", icon: CartIcon, path: "/cart" },
    { label: "Orders", icon: OrdersIcon, path: "/orders" },
];

export default function Header() {
    const location = useLocation();
    const navigate = useNavigate();

    const { user, logout } = useAuth();

    const [settingsAnchor, setSettingsAnchor] = useState(null);

    const settingsOpen = Boolean(settingsAnchor);

    const handleSettingsClick = (event) => {
        setSettingsAnchor(event.currentTarget);
    };

    const handleSettingsClose = () => {
        setSettingsAnchor(null);
    };

    const handleMenuNavigation = (path) => {
        handleSettingsClose();
        navigate(path);
    };

    // LOGOUT

    const handleLogout = async () => {
    handleSettingsClose();

    let message = "You have been logged out successfully.";

    try {
        await logout();
    } catch (error) {
        // AuthContext still clears local authentication
        // information even if the API request fails.
        message =
            "Your session has expired or is no longer valid. Please log in again.";
    } finally {
        navigate("/login", {
            replace: true,
            state: { message },
        });
    }
};


    // ACCOUNT DROPDOWN ITEMS
    const menuItems = [
        {
            label: "Profile",
            icon: ProfileIcon,
            path: "/profile",
        },
        {
            label: "Addresses",
            icon: AddressIcon,
            path: "/addresses",
        },
        {
            label: "Privacy Settings",
            icon: PrivacyIcon,
            path: "/privacy-settings",
        },
        {
            label: "Order History",
            icon: HistoryIcon,
            path: "/orders",
        },
    ];

    const isSettingsActive = [
        "/profile",
        "/addresses",
        "/privacy-settings",
    ].includes(location.pathname);

    return (
        <AppBar
            position="sticky"
            elevation={0}
            sx={{
                backgroundColor: "#FFFFFF",
                color: "#F8356C",
                borderBottom: "1px solid #F7DCE3",
                width: "100%",
            }}
        >
            <Container
                maxWidth="xl"
                sx={{
                    px: { xs: 2, sm: 3, md: 4 },
                }}
            >
                <Toolbar
                    disableGutters
                    sx={{
                        minHeight: { xs: 75, sm: 85, md: 90 },
                        width: "100%",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 2,
                        py: { xs: 1, sm: 0 },
                    }}
                >
                    {/* LEFT SIDE - SWEET7 BRAND */}
                    <Box
                        component={RouterLink}
                        to="/home"
                        sx={{
                            textDecoration: "none",
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
                            gap: { xs: 1, sm: 1.5 },
                            flexShrink: 0,
                        }}
                    >
                        <Box
                            component="img"
                            src="/sweet7-logo.png"
                            alt="Sweet7 Logo"
                            sx={{
                                width: { xs: 48, sm: 58, md: 65 },
                                height: { xs: 48, sm: 58, md: 65 },
                                borderRadius: "50%",
                                objectFit: "cover",
                                border: "2px solid #F7DCE3",
                                backgroundColor: "#FFF1F4",
                                display: "block",
                                flexShrink: 0,
                            }}
                        />

                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                alignItems: "flex-start",
                            }}
                        >
                            <Typography
                                sx={{
                                    fontFamily: '"Playfair Display", Georgia, serif',
                                    fontSize: {
                                        xs: "1.5rem",
                                        sm: "1.8rem",
                                        md: "2rem",
                                    },
                                    fontWeight: 700,
                                    color: "#F8356C",
                                    letterSpacing: 0.5,
                                    lineHeight: 1.1,
                                    whiteSpace: "nowrap",
                                }}
                            >
                                Sweet7
                            </Typography>

                            <Typography
                                sx={{
                                    fontFamily: '"Poppins", sans-serif',
                                    fontSize: {
                                        xs: "0.6rem",
                                        sm: "0.65rem",
                                        md: "0.7rem",
                                    },
                                    color: "#000000",
                                    letterSpacing: 0.3,
                                    whiteSpace: "nowrap",
                                }}
                            >
                                Every cake tells a sweet story.
                            </Typography>
                        </Box>
                    </Box>

                    {/* RIGHT SIDE - NAVIGATION */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "flex-end",
                            gap: {
                                xs: 0.5,
                                sm: 1.5,
                                md: 2,
                            },
                            ml: "auto",
                            flexShrink: 0,
                            flexWrap: "nowrap",
                        }}
                    >
                        {/* NORMAL NAVIGATION ICONS */}
                        {navigationItems
                            .filter((item) => {
                                if (location.pathname.startsWith("/products/")) {
                                    return item.label !== "Home" && Boolean(user);
                                }

                                return Boolean(user);
                            })
                            .map((item) => {
                                const Icon = item.icon;

                                const active =
                                    location.pathname === item.path;

                                return (
                                    <Tooltip
                                        title={item.label}
                                        key={item.label}
                                    >
                                        <IconButton
                                            component={RouterLink}
                                            to={item.path}
                                            aria-label={item.label}
                                            sx={{
                                                width: {
                                                    xs: 38,
                                                    sm: 42,
                                                    md: 44,
                                                },
                                                height: {
                                                    xs: 38,
                                                    sm: 42,
                                                    md: 44,
                                                },
                                                color: active
                                                    ? "#FFFFFF"
                                                    : "#F8356C",
                                                backgroundColor: active
                                                    ? "#F8356C"
                                                    : "transparent",
                                                borderRadius: "12px",
                                                flexShrink: 0,
                                                transition: "all 0.25s ease",

                                                "&:hover": {
                                                    backgroundColor: "#F8356C",
                                                    color: "#FFFFFF",
                                                    transform: "translateY(-2px)",
                                                },
                                            }}
                                        >
                                            <Icon
                                                sx={{
                                                    fontSize: {
                                                        xs: 22,
                                                        sm: 25,
                                                        md: 27,
                                                    },
                                                }}
                                            />
                                        </IconButton>
                                    </Tooltip>
                                );
                            })}

                        {/* ADMIN PANEL - ADMINISTRATORS ONLY */}
                        {user?.role === "admin" && (
                            <Tooltip title="Admin Panel">
                                <IconButton
                                    component={RouterLink}
                                    to="/admin"
                                    aria-label="Admin Panel"
                                    sx={{
                                        width: {
                                            xs: 38,
                                            sm: 42,
                                            md: 44,
                                        },
                                        height: {
                                            xs: 38,
                                            sm: 42,
                                            md: 44,
                                        },
                                        color: location.pathname.startsWith("/admin")
                                            ? "#FFFFFF"
                                            : "#F8356C",
                                        backgroundColor: location.pathname.startsWith("/admin")
                                            ? "#F8356C"
                                            : "transparent",
                                        borderRadius: "12px",
                                        flexShrink: 0,
                                        transition: "all 0.25s ease",

                                        "&:hover": {
                                            backgroundColor: "#F8356C",
                                            color: "#FFFFFF",
                                            transform: "translateY(-2px)",
                                        },
                                    }}
                                >
                                    <AdminPanelIcon
                                        sx={{
                                            fontSize: {
                                                xs: 22,
                                                sm: 25,
                                                md: 27,
                                            },
                                        }}
                                    />
                                </IconButton>
                            </Tooltip>
                        )}

                        {/* GUEST MODE - LOGIN AND REGISTER */}
                        {!user && (
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: { xs: 0.5, sm: 1 },
                                    ml: 1,
                                }}
                            >
                                <Button
                                    component={RouterLink}
                                    to="/login"
                                    variant="outlined"
                                    sx={{
                                        color: "#F8356C",
                                        borderColor: "#F8356C",
                                        borderRadius: "10px",
                                        fontWeight: 600,
                                        textTransform: "none",
                                        whiteSpace: "nowrap",
                                        "&:hover": {
                                            backgroundColor: "#F8356C",
                                            color: "#FFFFFF",
                                            borderColor: "#F8356C",
                                        },
                                    }}
                                >
                                    Log In
                                </Button>

                                <Button
                                    component={RouterLink}
                                    to="/register"
                                    variant="contained"
                                    sx={{
                                        backgroundColor: "#F8356C",
                                        color: "#FFFFFF",
                                        borderRadius: "10px",
                                        fontWeight: 600,
                                        textTransform: "none",
                                        whiteSpace: "nowrap",
                                        boxShadow: "none",
                                        "&:hover": {
                                            backgroundColor: "#D92358",
                                            transform: "translateY(-2px)",
                                            boxShadow: "none",
                                        },
                                    }}
                                >
                                    Register
                                </Button>
                            </Box>
                        )}

                        {/* SETTINGS BUTTON AND DROPDOWN */}
                        {user && (
                            <>
                                <Tooltip title="Settings">
                                    <IconButton
                                        onClick={handleSettingsClick}
                                        aria-label="Settings menu"
                                        aria-controls={
                                            settingsOpen
                                                ? "settings-menu"
                                                : undefined
                                        }
                                        aria-haspopup="true"
                                        aria-expanded={settingsOpen}
                                        sx={{
                                            width: {
                                                xs: 38,
                                                sm: 42,
                                                md: 44,
                                            },
                                            height: {
                                                xs: 38,
                                                sm: 42,
                                                md: 44,
                                            },
                                            color:
                                                settingsOpen || isSettingsActive
                                                    ? "#FFFFFF"
                                                    : "#F8356C",
                                            backgroundColor:
                                                settingsOpen || isSettingsActive
                                                    ? "#F8356C"
                                                    : "transparent",
                                            borderRadius: "12px",
                                            flexShrink: 0,
                                            transition: "all 0.25s ease",

                                            "&:hover": {
                                                backgroundColor: "#F8356C",
                                                color: "#FFFFFF",
                                                transform: "translateY(-2px)",
                                            },
                                        }}
                                    >
                                        <SettingsIcon
                                            sx={{
                                                fontSize: {
                                                    xs: 22,
                                                    sm: 25,
                                                    md: 27,
                                                },
                                            }}
                                        />
                                    </IconButton>
                                </Tooltip>

                                {/* SETTINGS DROPDOWN */}
                                <Menu
                                    id="settings-menu"
                                    anchorEl={settingsAnchor}
                                    open={settingsOpen}
                                    onClose={handleSettingsClose}
                                    anchorOrigin={{
                                        vertical: "bottom",
                                        horizontal: "right",
                                    }}
                                    transformOrigin={{
                                        vertical: "top",
                                        horizontal: "right",
                                    }}
                                    PaperProps={{
                                        sx: {
                                            mt: 1.5,
                                            width: 270,
                                            borderRadius: 2,
                                            boxShadow: "0 5px 25px rgba(0,0,0,0.12)",
                                            border: "1px solid #F7DCE3",
                                            overflow: "hidden",
                                        },
                                    }}
                                >
                                    {/* ACCOUNT INFORMATION */}
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 1.5,
                                            px: 2,
                                            py: 2,
                                            backgroundColor: "#FFF5F6",
                                        }}
                                    >
                                        <Avatar
                                            sx={{
                                                width: 45,
                                                height: 45,
                                                bgcolor: "#F7DCE3",
                                                color: "#F8356C",
                                            }}
                                        >
                                            <ProfileIcon />
                                        </Avatar>

                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography
                                                sx={{
                                                    fontWeight: 700,
                                                    fontSize: "0.9rem",
                                                    color: "#563D35",
                                                }}
                                            >
                                                My Account
                                            </Typography>

                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    color: "#8B7777",
                                                    display: "block",
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "nowrap",
                                                    maxWidth: 175,
                                                }}
                                            >
                                                {user?.name || user?.email || "Account"}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Divider />

                                    {/* SETTINGS OPTIONS */}
                                    {menuItems.map((item) => {
                                        const Icon = item.icon;

                                        return (
                                            <MenuItem
                                                key={item.label}
                                                onClick={() =>
                                                    handleMenuNavigation(item.path)
                                                }
                                                sx={{
                                                    py: 1.3,
                                                    color: "#563D35",
                                                    fontSize: "0.9rem",

                                                    "&:hover": {
                                                        backgroundColor: "#FFF1F4",
                                                        color: "#F8356C",
                                                    },
                                                }}
                                            >
                                                <ListItemIcon
                                                    sx={{
                                                        color: "#F8356C",
                                                        minWidth: 38,
                                                    }}
                                                >
                                                    <Icon fontSize="small" />
                                                </ListItemIcon>

                                                <ListItemText>
                                                    {item.label}
                                                </ListItemText>
                                            </MenuItem>
                                        );
                                    })}

                                    <Divider />

                                    {/* LOGOUT */}
                                    <MenuItem
                                        onClick={handleLogout}
                                        sx={{
                                            py: 1.4,
                                            color: "#F8356C",
                                            fontWeight: 600,

                                            "&:hover": {
                                                backgroundColor: "#FFF1F4",
                                            },
                                        }}
                                    >
                                        <ListItemIcon
                                            sx={{
                                                color: "#F8356C",
                                                minWidth: 38,
                                            }}
                                        >
                                            <LogoutIcon fontSize="small" />
                                        </ListItemIcon>

                                        <ListItemText
                                            primary="Log Out"
                                            primaryTypographyProps={{
                                                fontWeight: 600,
                                                color: "#F8356C",
                                            }}
                                        />
                                    </MenuItem>
                                </Menu>
                            </>
                        )}
                    </Box>
                </Toolbar>
            </Container>
        </AppBar>
    );
}
