
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
    Alert,
    Avatar,
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    CardMedia,
    CircularProgress,
    IconButton,
    Snackbar,
    Stack,
    TextField,
    Typography,
    Divider,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControl,
    MenuItem,
    Select,
} from "@mui/material";

import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/Refresh";

import {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
} from "../api/productApi.js";

import ProductFormDialog from "../components/ProductFormDialog.jsx";
import DeleteProductDialog from "../components/DeleteProductDialog.jsx";

// SWEET7 THEME
const COLORS = {
    background: "#FDBACD",
    white: "#FFFFFF",
    pink: "#F8356C",
    lightPink: "#FCE4E8",
    darkPink: "#D92759",
    brown: "#563D35",
    muted: "#927D75",
    border: "#F1DCD7",
};

// NORMALIZE PRODUCT DATA
function normalizeProduct(product) {
    return {
        id: product.product_id ?? product.id,
        name: product.product_name ?? product.name ?? "",
        description:
            product.product_description ?? product.description ?? "",
        image: product.product_image ?? product.image ?? "",
        price: Number(product.product_price ?? product.price ?? 0),
        category: product.category ?? "",
        seller_id: product.seller_id,
    };
}

export default function AdminDashboard() {
    const navigate = useNavigate();
    const location = useLocation();

    const apiBaseUrl =
        import.meta.env.VITE_API_BASE_URL ||
        "http://127.0.0.1:8091/api";

    // PRODUCT STATES
    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [search, setSearch] = useState("");

    // ORDER STATES
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(true);
    const [selectedOrderStatus, setSelectedOrderStatus] = useState(null);

    // CUSTOMER STATES
    const [customers, setCustomers] = useState([]);
    const [loadingCustomers, setLoadingCustomers] = useState(true);
    const [customerSearch, setCustomerSearch] = useState("");
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [openCustomerDialog, setOpenCustomerDialog] = useState(false);

    // PRODUCT DIALOG STATES
    const [openForm, setOpenForm] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [openDelete, setOpenDelete] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);

    // NOTIFICATION STATE
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    const showMessage = (message, severity = "success") => {
        setSnackbar({ open: true, message, severity });
    };

    // SHARED PANEL STYLE
    const panelStyle = {
        backgroundColor: COLORS.white,
        border: `1px solid ${COLORS.border}`,
        borderRadius: "16px",
        boxShadow: "0 4px 15px rgba(86, 61, 53, 0.06)",
    };

    // LOAD PRODUCTS
    const loadProducts = useCallback(async () => {
        setLoadingProducts(true);

        try {
            const response = await getProducts();
            const records = response.data ?? response;

            if (!Array.isArray(records)) {
                throw new Error("Invalid product response.");
            }

            setProducts(records.map(normalizeProduct));
        } catch (error) {
            console.error("Product loading error:", error);
            setProducts([]);

            showMessage(
                "Unable to load products. Please check your connection.",
                "error"
            );
        } finally {
            setLoadingProducts(false);
        }
    }, []);

    // LOAD ORDERS FROM LARAVEL
    const loadOrders = useCallback(async () => {
        setLoadingOrders(true);

        try {
            const token = localStorage.getItem("auth_token");

            if (!token) {
                throw new Error("Please log in again to view orders.");
            }

            const response = await fetch(
                `${apiBaseUrl.replace(/\/$/, "")}/orders`,
                {
                    method: "GET",
                    headers: {
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load orders."
                );
            }

            const records = Array.isArray(data)
                ? data
                : data.data;

            if (!Array.isArray(records)) {
                throw new Error("Invalid orders response.");
            }

            setOrders(records);
        } catch (error) {
            console.error("Order loading error:", error);
            setOrders([]);

            showMessage(
                error.message || "Unable to load orders.",
                "error"
            );
        } finally {
            setLoadingOrders(false);
        }
    }, [apiBaseUrl]);

    // UPDATE ORDER STATUS
    const handleUpdateOrderStatus = async (orderId, newStatus) => {
        try {
            const token = localStorage.getItem("auth_token");

            if (!token) {
                throw new Error("Please log in again.");
            }

            const response = await fetch(
                `${apiBaseUrl.replace(/\/$/, "")}/orders/${orderId}`,
                {
                    method: "PUT",
                    headers: {
                        Accept: "application/json",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        order_status: newStatus,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update order status."
                );
            }

            setOrders((previous) =>
                previous.map((order) =>
                    String(order.order_id) === String(orderId)
                        ? { ...order, ...data }
                        : order
                )
            );

            showMessage("Order status updated successfully!");
        } catch (error) {
            console.error("Order status update error:", error);

            showMessage(
                error.message || "Unable to update order status.",
                "error"
            );

            await loadOrders();
        }
    };

    // LOAD CUSTOMERS FROM LARAVEL
    const loadCustomers = useCallback(async () => {
        setLoadingCustomers(true);

        try {
            const token = localStorage.getItem("auth_token");

            if (!token) {
                throw new Error(
                    "Please log in again to view customers."
                );
            }

            const response = await fetch(
                `${apiBaseUrl.replace(/\/$/, "")}/users`,
                {
                    method: "GET",
                    headers: {
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to load customers."
                );
            }

            setCustomers(
                Array.isArray(result.data) ? result.data : []
            );
        } catch (error) {
            console.error("Customer loading error:", error);
            setCustomers([]);

            showMessage(
                error.message || "Unable to load customers.",
                "error"
            );
        } finally {
            setLoadingCustomers(false);
        }
    }, [apiBaseUrl]);

   // SCROLL TO CUSTOMERS SECTION WHEN OPENED FROM HEADER
useEffect(() => {
    if (
        location.pathname === "/admin" &&
        location.hash === "#customers-section"
    ) {
        requestAnimationFrame(() => {
            document
                .getElementById("customers-section")
                ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
        });
    }
}, [location.pathname, location.hash]);

    // LOAD DATA WHEN DASHBOARD OPENS
    useEffect(() => {
        loadProducts();
        loadOrders();
        loadCustomers();
    }, [loadProducts, loadOrders, loadCustomers]);

    // ADD PRODUCT
    const handleAdd = () => {
        setSelectedProduct(null);
        setOpenForm(true);
    };

    // EDIT PRODUCT
    const handleEdit = (product) => {
        setSelectedProduct(product);
        setOpenForm(true);
    };

    // SAVE PRODUCT
    const handleSave = async (values) => {
        const payload = {
            product_name: values.name,
            product_description: values.description,
            product_image: values.image,
            product_price: Number(values.price),
            category: values.category,
            seller_id: 2,
        };

        try {
            if (selectedProduct) {
                await updateProduct(selectedProduct.id, payload);
                showMessage("Product updated successfully!");
            } else {
                await createProduct(payload);
                showMessage("Product added successfully!");
            }

            setOpenForm(false);
            setSelectedProduct(null);
            await loadProducts();
        } catch (error) {
            console.error("Product saving error:", error);

            showMessage(
                error.response?.status === 403
                    ? "Only administrators can manage products."
                    : "Unable to save product.",
                "error"
            );
        }
    };

    // DELETE PRODUCT
    const handleDeleteClick = (product) => {
        setProductToDelete(product);
        setOpenDelete(true);
    };

    const handleDeleteConfirm = async () => {
        if (!productToDelete) return;

        try {
            await deleteProduct(productToDelete.id);

            setProducts((previous) =>
                previous.filter(
                    (product) => product.id !== productToDelete.id
                )
            );

            showMessage("Product deleted successfully!");
        } catch (error) {
            console.error("Product deletion error:", error);

            showMessage(
                error.response?.status === 403
                    ? "Only administrators can delete products."
                    : "Unable to delete product.",
                "error"
            );
        } finally {
            setOpenDelete(false);
            setProductToDelete(null);
        }
    };

    // SIDEBAR MENU
    const menuItems = [
        {
            title: "Dashboard",
            icon: <DashboardOutlinedIcon />,
            path: "/admin",
            available: true,
        },
        {
            title: "Home",
            icon: <HomeOutlinedIcon />,
            path: "/home",
            available: true,
        },
        {
            title: "Customers",
            icon: <PeopleAltOutlinedIcon />,
            path: "customers",
            available: true,
        },
        {
            title: "Categories",
            icon: <CategoryOutlinedIcon />,
            path: null,
            available: false,
        },
        {
            title: "Products",
            icon: <ShoppingBagOutlinedIcon />,
            path: "products",
            available: true,
        },
        {
            title: "Inventory",
            icon: <Inventory2OutlinedIcon />,
            path: null,
            available: false,
        },
        {
            title: "Orders",
            icon: <ReceiptLongOutlinedIcon />,
            path: "orders",
            available: true,
        },
        {
            title: "Settings",
            icon: <SettingsOutlinedIcon />,
            path: null,
            available: false,
        },
    ];

    // SEARCH PRODUCTS
    const filteredProducts = products.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase())
    );

    // SEARCH CUSTOMERS
    const filteredCustomers = customers.filter((customer) => {
        const searchTerm = customerSearch.toLowerCase().trim();

        return (
            (customer.name || "").toLowerCase().includes(searchTerm) ||
            (customer.email || "").toLowerCase().includes(searchTerm)
        );
    });

    // ORDERS FOR SELECTED CUSTOMER
    const selectedCustomerOrders = selectedCustomer
        ? orders.filter(
              (order) =>
                  String(order.customer_id) ===
                  String(selectedCustomer.id)
          )
        : [];

    // DASHBOARD STATISTICS
    const stats = [
        {
            title: "Total Products",
            value: products.length,
            subtitle: "Products in catalog",
            icon: <ShoppingBagOutlinedIcon />,
            color: "#FCE4E8",
        },
        {
            title: "Categories",
            value: new Set(
                products.map((product) => product.category).filter(Boolean)
            ).size,
            subtitle: "Available categories",
            icon: <CategoryOutlinedIcon />,
            color: "#FBEBD9",
        },
        {
            title: "Orders",
            value: orders.length,
            subtitle: "Orders in the database",
            icon: <ReceiptLongOutlinedIcon />,
            color: "#E9E5F8",
        },
        {
            title: "Customers",
            value: loadingCustomers ? "..." : customers.length,
            subtitle: "Registered customers",
            icon: <PeopleAltOutlinedIcon />,
            color: "#E3F3EA",
        },
    ];

    // ORDER STATUS CHART DATA
    const orderStatusCounts = {
        Pending: orders.filter(
            (order) =>
                (order.order_status || "pending").toLowerCase() === "pending"
        ).length,

        Processing: orders.filter(
            (order) =>
                (order.order_status || "").toLowerCase() === "processing"
        ).length,

        Completed: orders.filter(
            (order) =>
                (order.order_status || "").toLowerCase() === "completed"
        ).length,

        Cancelled: orders.filter(
            (order) =>
                (order.order_status || "").toLowerCase() === "cancelled"
        ).length,
    };

    const totalStatusOrders = Object.values(orderStatusCounts).reduce(
        (total, count) => total + count,
        0
    );

    const statusColors = {
        Pending: "#F4B942",
        Processing: "#6C9CEB",
        Completed: "#55B889",
        Cancelled: "#E85D75",
    };

    let currentPercentage = 0;

    const pieGradient =
        totalStatusOrders === 0
            ? "#EBD0C8"
            : `conic-gradient(${Object.entries(orderStatusCounts)
                  .map(([status, count]) => {
                      const start = currentPercentage;
                      currentPercentage +=
                          (count / totalStatusOrders) * 100;

                      return `${statusColors[status]} ${start}% ${currentPercentage}%`;
                  })
                  .join(", ")})`;

    // FILTER ORDERS BY SELECTED STATUS
    const filteredOrders = selectedOrderStatus
        ? orders.filter(
              (order) =>
                  (order.order_status || "pending").toLowerCase() ===
                  selectedOrderStatus.toLowerCase()
          )
        : orders;

    // TOGGLE ORDER STATUS FILTER
    const handleStatusFilter = (status) => {
        setSelectedOrderStatus((previous) =>
            previous === status ? null : status
        );
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                backgroundColor: COLORS.background,
                p: { xs: 1, md: 2 },
                display: "flex",
                gap: 2,
                boxSizing: "border-box",
            }}
        >
            {/* SIDEBAR */}
            <Box
                sx={{
                    width: { xs: "62px", sm: "190px", md: "230px" },
                    flexShrink: 0,
                    backgroundColor: COLORS.white,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: "16px",
                    minHeight: "calc(100vh - 32px)",
                    p: { xs: 1, md: 2 },
                    display: "flex",
                    flexDirection: "column",
                    boxShadow: "0 4px 15px rgba(86, 61, 53, 0.06)",
                }}
            >
                {/* BRAND */}
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1}
                    alignItems="center"
                    sx={{ mb: 4, mt: 1 }}
                >
                    <Avatar
                        sx={{
                            width: 43,
                            height: 43,
                            bgcolor: COLORS.pink,
                            fontWeight: 800,
                        }}
                    >
                        S7
                    </Avatar>

                    <Box sx={{ display: { xs: "none", sm: "block" } }}>
                        <Typography fontWeight={800} color={COLORS.brown}>
                            Sweet7
                        </Typography>
                        <Typography fontSize="0.7rem" color={COLORS.muted}>
                            Admin Panel
                        </Typography>
                    </Box>
                </Stack>

                <Typography
                    sx={{
                        display: { xs: "none", sm: "block" },
                        color: COLORS.muted,
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        letterSpacing: 1,
                        mb: 1,
                        px: 1,
                    }}
                >
                    MAIN MENU
                </Typography>

                {/* NAVIGATION */}
                <Stack spacing={0.8}>
                    {menuItems.map((item) => {
                        const active =
                            item.title === "Orders" ||
                            item.title === "Customers"
                                ? false
                                : item.title === "Products"
                                  ? location.pathname === "/admin"
                                  : item.path === location.pathname;

                        return (
                            <Button
                                key={item.title}
                                disabled={!item.available}
                                onClick={() => {
                                    if (item.title === "Orders") {
                                        document
                                            .getElementById("orders-section")
                                            ?.scrollIntoView({
                                                behavior: "smooth",
                                            });
                                    } else if (item.title === "Customers") {
                                        document
                                            .getElementById("customers-section")
                                            ?.scrollIntoView({
                                                behavior: "smooth",
                                                block: "start",
                                            });
                                    } else if (item.title === "Products") {
                                        document
                                            .getElementById("product-section")
                                            ?.scrollIntoView({
                                                behavior: "smooth",
                                            });
                                    } else if (item.available) {
                                        navigate(item.path);
                                    }
                                }}
                                startIcon={item.icon}
                                sx={{
                                    justifyContent: {
                                        xs: "center",
                                        sm: "flex-start",
                                    },
                                    minWidth: 0,
                                    px: { xs: 0.5, sm: 1.5 },
                                    py: 1.2,
                                    color: active ? COLORS.pink : COLORS.brown,
                                    backgroundColor: active
                                        ? COLORS.lightPink
                                        : "transparent",
                                    borderRadius: "10px",
                                    textTransform: "none",
                                    fontWeight: active ? 700 : 500,
                                    fontSize: "0.85rem",
                                    opacity: item.available ? 1 : 0.45,
                                    "& .MuiButton-startIcon": {
                                        margin: { xs: 0, sm: "0 10px 0 0" },
                                    },
                                    "&:hover": {
                                        backgroundColor: "#FDBACD",
                                    },
                                    "&.Mui-disabled": {
                                        color: COLORS.muted,
                                    },
                                }}
                            >
                                <Box
                                    component="span"
                                    sx={{
                                        display: {
                                            xs: "none",
                                            sm: "inline",
                                        },
                                    }}
                                >
                                    {item.title}
                                </Box>
                            </Button>
                        );
                    })}
                </Stack>

                <Box sx={{ flexGrow: 1 }} />

                <Divider sx={{ borderColor: COLORS.border, mb: 1 }} />

                {/* LOG OUT */}
                <Button
                    startIcon={<LogoutOutlinedIcon />}
                    onClick={() => navigate("/login")}
                    sx={{
                        justifyContent: {
                            xs: "center",
                            sm: "flex-start",
                        },
                        color: COLORS.pink,
                        textTransform: "none",
                        fontWeight: 600,
                        py: 1.2,
                        "& .MuiButton-startIcon": {
                            margin: { xs: 0, sm: "0 10px 0 0" },
                        },
                    }}
                >
                    <Box
                        component="span"
                        sx={{
                            display: { xs: "none", sm: "inline" },
                        }}
                    >
                        Log out
                    </Box>
                </Button>
            </Box>

            {/* MAIN CONTENT */}
            <Box sx={{ flexGrow: 1, minWidth: 0, px: { xs: 0, md: 1 } }}>
                {/* TOP HEADER */}
                <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    sx={{
                        minHeight: 75,
                        px: { xs: 0, md: 2 },
                        borderBottom: "1px solid rgba(86,61,53,0.2)",
                        mb: 3,
                    }}
                >
                    <TextField
                        placeholder="Search products..."
                        size="small"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        sx={{
                            flexGrow: 1,
                            maxWidth: 420,
                            backgroundColor: COLORS.white,
                            borderRadius: 2,
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 2,
                            },
                        }}
                    />
                </Stack>

                {/* DASHBOARD STATISTICS */}
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "repeat(1, 1fr)",
                            sm: "repeat(2, 1fr)",
                            lg: "repeat(4, 1fr)",
                        },
                        gap: 2,
                        mb: 3,
                    }}
                >
                    {stats.map((stat) => (
                        <Box
                            key={stat.title}
                            sx={{
                                ...panelStyle,
                                p: 2,
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                            }}
                        >
                            <Avatar
                                sx={{
                                    bgcolor: stat.color,
                                    color: COLORS.brown,
                                    width: 48,
                                    height: 48,
                                }}
                            >
                                {stat.icon}
                            </Avatar>

                            <Box>
                                <Typography
                                    fontSize="0.8rem"
                                    color={COLORS.muted}
                                >
                                    {stat.title}
                                </Typography>
                                <Typography
                                    fontSize="1.4rem"
                                    fontWeight={800}
                                    color={COLORS.brown}
                                >
                                    {stat.value}
                                </Typography>
                                <Typography
                                    fontSize="0.7rem"
                                    color={COLORS.muted}
                                >
                                    {stat.subtitle}
                                </Typography>
                            </Box>
                        </Box>
                    ))}
                </Box>

                {/* ORDER STATUS CHART */}
                <Box
                    sx={{
                        ...panelStyle,
                        p: { xs: 1.5, sm: 2.5 },
                        mb: 3,
                    }}
                >
                    <Typography
                        fontWeight={800}
                        fontSize="1.2rem"
                        color={COLORS.brown}
                        mb={2}
                    >
                        Order Status Overview
                    </Typography>

                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={3}
                        alignItems="center"
                    >
                        <Box
                            sx={{
                                width: 190,
                                height: 190,
                                borderRadius: "50%",
                                background: pieGradient,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                            }}
                        >
                            <Box
                                sx={{
                                    width: 112,
                                    height: 112,
                                    borderRadius: "50%",
                                    bgcolor: COLORS.white,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexDirection: "column",
                                }}
                            >
                                <Typography
                                    fontWeight={800}
                                    fontSize="1.7rem"
                                    color={COLORS.brown}
                                >
                                    {totalStatusOrders}
                                </Typography>
                                <Typography
                                    fontSize="0.75rem"
                                    color={COLORS.muted}
                                >
                                    Total Orders
                                </Typography>
                            </Box>
                        </Box>

                        {/* CLICKABLE CHART LEGEND */}
                        <Stack spacing={1.5} sx={{ width: "100%" }}>
                            {Object.entries(orderStatusCounts).map(
                                ([status, count]) => {
                                    const active =
                                        selectedOrderStatus === status;

                                    return (
                                        <Button
                                            key={status}
                                            onClick={() =>
                                                handleStatusFilter(status)
                                            }
                                            fullWidth
                                            sx={{
                                                justifyContent: "space-between",
                                                textTransform: "none",
                                                borderRadius: 2,
                                                px: 1.5,
                                                py: 1,
                                                border: active
                                                    ? `2px solid ${statusColors[status]}`
                                                    : `1px solid ${COLORS.border}`,
                                                backgroundColor: active
                                                    ? COLORS.lightPink
                                                    : "#FFFBFA",
                                                color: COLORS.brown,
                                                "&:hover": {
                                                    backgroundColor:
                                                        COLORS.lightPink,
                                                },
                                            }}
                                        >
                                            <Stack
                                                direction="row"
                                                alignItems="center"
                                                spacing={1}
                                            >
                                                <Box
                                                    sx={{
                                                        width: 12,
                                                        height: 12,
                                                        borderRadius: "50%",
                                                        bgcolor:
                                                            statusColors[status],
                                                    }}
                                                />
                                                <Typography
                                                    fontWeight={active ? 800 : 600}
                                                >
                                                    {status}
                                                </Typography>
                                            </Stack>

                                            <Typography fontWeight={800}>
                                                {count}
                                            </Typography>
                                        </Button>
                                    );
                                }
                            )}
                        </Stack>
                    </Stack>

                    <Typography
                        fontSize="0.75rem"
                        color={COLORS.muted}
                        mt={2}
                    >
                        Click a status to filter the orders table. Click the
                        same status again to clear the filter.
                    </Typography>
                </Box>

                {/* PRODUCT MANAGEMENT */}
                <Box
                    id="product-section"
                    sx={{
                        ...panelStyle,
                        p: { xs: 1.5, sm: 2.5 },
                        scrollMarginTop: 20,
                    }}
                >
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        alignItems={{ xs: "stretch", sm: "center" }}
                        justifyContent="space-between"
                        spacing={2}
                        mb={3}
                    >
                        <Box>
                            <Typography
                                fontWeight={800}
                                fontSize="1.2rem"
                                color={COLORS.brown}
                            >
                                Product Management
                            </Typography>

                            <Typography
                                color={COLORS.muted}
                                fontSize="0.85rem"
                            >
                                Add, view, update, and delete Sweet7 products.
                            </Typography>
                        </Box>

                        <Button
                            variant="contained"
                            startIcon={<AddOutlinedIcon />}
                            onClick={handleAdd}
                            sx={{
                                backgroundColor: COLORS.pink,
                                borderRadius: 2,
                                textTransform: "none",
                                fontWeight: 700,
                                "&:hover": {
                                    backgroundColor: COLORS.darkPink,
                                },
                            }}
                        >
                            Add Product
                        </Button>
                    </Stack>

                    {loadingProducts && (
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                py: 5,
                            }}
                        >
                            <CircularProgress sx={{ color: COLORS.pink }} />
                        </Box>
                    )}

                    {!loadingProducts && products.length === 0 && (
                        <Alert severity="info">
                            No products found. Please check your Laravel API
                            connection or add your first product.
                        </Alert>
                    )}

                    {!loadingProducts &&
                        products.length > 0 &&
                        filteredProducts.length === 0 && (
                            <Alert severity="info">
                                No products match your search.
                            </Alert>
                        )}

                    {!loadingProducts && filteredProducts.length > 0 && (
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "repeat(1, minmax(0, 1fr))",
                                    sm: "repeat(2, minmax(0, 1fr))",
                                    md: "repeat(3, minmax(0, 1fr))",
                                    lg: "repeat(4, minmax(0, 1fr))",
                                },
                                gap: 2,
                            }}
                        >
                            {filteredProducts.map((product) => (
                                <Card
                                    key={product.id}
                                    elevation={0}
                                    sx={{
                                        border: `1px solid ${COLORS.border}`,
                                        borderRadius: "14px",
                                        overflow: "hidden",
                                        backgroundColor: "#FFFBFA",
                                        display: "flex",
                                        flexDirection: "column",
                                        minWidth: 0,
                                        transition: "0.2s",
                                        "&:hover": {
                                            transform: "translateY(-4px)",
                                            boxShadow:
                                                "0 8px 20px rgba(86,61,53,0.10)",
                                        },
                                    }}
                                >
                                    <CardMedia
                                        component="img"
                                        image={
                                            product.image ||
                                            "https://placehold.co/400x300?text=Sweet7"
                                        }
                                        alt={product.name}
                                        onError={(event) => {
                                            event.currentTarget.src =
                                                "https://placehold.co/400x300?text=Image+Unavailable";
                                        }}
                                        sx={{
                                            height: 165,
                                            width: "100%",
                                            objectFit: "cover",
                                        }}
                                    />

                                    <CardContent
                                        sx={{
                                            flexGrow: 1,
                                            px: 1.5,
                                            py: 1.5,
                                        }}
                                    >
                                        <Typography
                                            fontWeight={800}
                                            color={COLORS.brown}
                                            noWrap
                                        >
                                            {product.name}
                                        </Typography>

                                        <Typography
                                            color={COLORS.pink}
                                            fontWeight={700}
                                            mt={0.5}
                                        >
                                            ₱
                                            {product.price.toLocaleString(
                                                "en-PH"
                                            )}
                                        </Typography>

                                        <Typography
                                            fontSize="0.75rem"
                                            color={COLORS.muted}
                                        >
                                            {product.category ||
                                                "Uncategorized"}
                                        </Typography>
                                    </CardContent>

                                    <Divider
                                        sx={{ borderColor: COLORS.border }}
                                    />

                                    <CardActions
                                        sx={{
                                            justifyContent: "space-around",
                                            py: 1,
                                        }}
                                    >
                                        <Button
                                            component={Link}
                                            to={`/products/${product.id}`}
                                            size="small"
                                            sx={{
                                                color: COLORS.brown,
                                                textTransform: "none",
                                            }}
                                        >
                                            Details
                                        </Button>

                                        <IconButton
                                            size="small"
                                            title="Edit product"
                                            onClick={() =>
                                                handleEdit(product)
                                            }
                                            sx={{ color: "#B77B36" }}
                                        >
                                            <EditOutlinedIcon fontSize="small" />
                                        </IconButton>

                                        <IconButton
                                            size="small"
                                            title="Delete product"
                                            onClick={() =>
                                                handleDeleteClick(product)
                                            }
                                            sx={{ color: "#C23B55" }}
                                        >
                                            <DeleteOutlinedIcon fontSize="small" />
                                        </IconButton>
                                    </CardActions>
                                </Card>
                            ))}
                        </Box>
                    )}
                </Box>

                {/* ORDER MANAGEMENT */}
                <Box
                    id="orders-section"
                    sx={{
                        ...panelStyle,
                        p: { xs: 1.5, sm: 2.5 },
                        mt: 3,
                        scrollMarginTop: 20,
                    }}
                >
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        justifyContent="space-between"
                        alignItems={{ xs: "stretch", sm: "center" }}
                        spacing={2}
                        mb={3}
                    >
                        <Box>
                            <Typography
                                fontWeight={800}
                                fontSize="1.2rem"
                                color={COLORS.brown}
                            >
                                Order Management
                            </Typography>

                            <Typography
                                color={COLORS.muted}
                                fontSize="0.85rem"
                            >
                                View customer orders and their purchased
                                products.
                            </Typography>
                        </Box>

                        <Button
                            variant="outlined"
                            startIcon={<RefreshOutlinedIcon />}
                            onClick={loadOrders}
                            disabled={loadingOrders}
                            sx={{
                                borderColor: COLORS.pink,
                                color: COLORS.pink,
                                borderRadius: 2,
                                textTransform: "none",
                                "&:hover": {
                                    borderColor: COLORS.darkPink,
                                    backgroundColor: COLORS.lightPink,
                                },
                            }}
                        >
                            Refresh Orders
                        </Button>
                    </Stack>

                    {loadingOrders && (
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                py: 4,
                            }}
                        >
                            <CircularProgress sx={{ color: COLORS.pink }} />
                        </Box>
                    )}

                    {!loadingOrders && orders.length === 0 && (
                        <Alert severity="info">
                            No orders found in the database.
                        </Alert>
                    )}

                    {selectedOrderStatus && (
                        <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                            sx={{ mb: 2 }}
                        >
                            <Typography
                                fontWeight={600}
                                color={COLORS.brown}
                            >
                                Showing: {selectedOrderStatus} orders
                            </Typography>

                            <Button
                                size="small"
                                onClick={() =>
                                    setSelectedOrderStatus(null)
                                }
                                sx={{
                                    color: COLORS.pink,
                                    textTransform: "none",
                                    fontWeight: 700,
                                }}
                            >
                                Clear Filter
                            </Button>
                        </Stack>
                    )}

                    {!loadingOrders &&
                        orders.length > 0 &&
                        filteredOrders.length === 0 && (
                            <Alert severity="info">
                                No orders found for this status.
                            </Alert>
                        )}

                    {!loadingOrders && filteredOrders.length > 0 && (
                        <TableContainer
                            component={Paper}
                            elevation={0}
                            sx={{
                                border: `1px solid ${COLORS.border}`,
                                borderRadius: 2,
                                overflowX: "auto",
                            }}
                        >
                            <Table size="small">
                                <TableHead>
                                    <TableRow
                                        sx={{
                                            backgroundColor: COLORS.lightPink,
                                        }}
                                    >
                                        {[
                                            "Order ID",
                                            "Customer ID",
                                            "Products",
                                            "Total Amount",
                                            "Status",
                                            "Order Date",
                                        ].map((heading) => (
                                            <TableCell key={heading}>
                                                <Typography
                                                    fontWeight={800}
                                                    color={COLORS.brown}
                                                    fontSize="0.8rem"
                                                    whiteSpace="nowrap"
                                                >
                                                    {heading}
                                                </Typography>
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {filteredOrders.map((order) => (
                                        <TableRow
                                            key={order.order_id}
                                            hover
                                        >
                                            <TableCell>
                                                #{order.order_id}
                                            </TableCell>

                                            <TableCell>
                                                {order.customer_id}
                                            </TableCell>

                                            <TableCell sx={{ minWidth: 190 }}>
                                                {order.items?.length > 0 ? (
                                                    <Stack spacing={0.7}>
                                                        {order.items.map(
                                                            (item) => (
                                                                <Box
                                                                    key={
                                                                        item.order_item_id
                                                                    }
                                                                >
                                                                    <Typography
                                                                        fontWeight={600}
                                                                        fontSize="0.8rem"
                                                                        color={
                                                                            COLORS.brown
                                                                        }
                                                                    >
                                                                        {item.product
                                                                            ?.product_name ||
                                                                            `Product #${item.product_id}`}
                                                                    </Typography>

                                                                    <Typography
                                                                        fontSize="0.75rem"
                                                                        color={
                                                                            COLORS.muted
                                                                        }
                                                                    >
                                                                        Quantity:{" "}
                                                                        {item.quantity}
                                                                    </Typography>
                                                                </Box>
                                                            )
                                                        )}
                                                    </Stack>
                                                ) : (
                                                    <Typography
                                                        fontSize="0.8rem"
                                                        color={COLORS.muted}
                                                    >
                                                        No items
                                                    </Typography>
                                                )}
                                            </TableCell>

                                            <TableCell>
                                                <Typography
                                                    fontWeight={700}
                                                    color={COLORS.pink}
                                                    whiteSpace="nowrap"
                                                >
                                                    ₱
                                                    {Number(
                                                        order.total_amount
                                                    ).toLocaleString("en-PH", {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </Typography>
                                            </TableCell>

                                            <TableCell>
                                                <FormControl
                                                    size="small"
                                                    sx={{ minWidth: 135 }}
                                                >
                                                    <Select
                                                        value={
                                                            order.order_status ||
                                                            "pending"
                                                        }
                                                        onChange={(event) =>
                                                            handleUpdateOrderStatus(
                                                                order.order_id,
                                                                event.target.value
                                                            )
                                                        }
                                                        sx={{
                                                            borderRadius: 2,
                                                            fontSize: "0.8rem",
                                                            fontWeight: 700,
                                                            color: COLORS.darkPink,
                                                            backgroundColor:
                                                                COLORS.lightPink,
                                                        }}
                                                    >
                                                        <MenuItem value="pending">
                                                            Pending
                                                        </MenuItem>
                                                        <MenuItem value="processing">
                                                            Processing
                                                        </MenuItem>
                                                        <MenuItem value="completed">
                                                            Completed
                                                        </MenuItem>
                                                        <MenuItem value="cancelled">
                                                            Cancelled
                                                        </MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </TableCell>

                                            <TableCell sx={{ minWidth: 130 }}>
                                                <Typography fontSize="0.8rem">
                                                    {order.created_at
                                                        ? new Date(
                                                              order.created_at
                                                          ).toLocaleDateString(
                                                              "en-PH"
                                                          )
                                                        : "—"}
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Box>

                {/* CUSTOMER MANAGEMENT */}
                <Box
                    id="customers-section"
                    sx={{
                        ...panelStyle,
                        p: { xs: 1.5, sm: 2.5 },
                        mt: 3,
                        scrollMarginTop: 20,
                    }}
                >
                    <Stack
                        direction={{ xs: "column", md: "row" }}
                        justifyContent="space-between"
                        alignItems={{ xs: "stretch", md: "center" }}
                        spacing={2}
                        mb={3}
                    >
                        <Box>
                            <Typography
                                fontWeight={800}
                                fontSize="1.2rem"
                                color={COLORS.brown}
                            >
                                Customer Management
                            </Typography>

                            <Typography
                                color={COLORS.muted}
                                fontSize="0.85rem"
                            >
                                View and search registered Sweet7 customers
                                by name or email.
                            </Typography>
                        </Box>

                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={1}
                        >
                            <TextField
                                placeholder="Search customer name or email..."
                                size="small"
                                value={customerSearch}
                                onChange={(event) =>
                                    setCustomerSearch(event.target.value)
                                }
                                sx={{
                                    minWidth: { xs: "100%", sm: "270px" },
                                    backgroundColor: COLORS.white,
                                    borderRadius: 2,
                                }}
                            />

                            <Button
                                variant="outlined"
                                startIcon={<RefreshOutlinedIcon />}
                                onClick={loadCustomers}
                                disabled={loadingCustomers}
                                sx={{
                                    borderColor: COLORS.pink,
                                    color: COLORS.pink,
                                    borderRadius: 2,
                                    textTransform: "none",
                                    whiteSpace: "nowrap",
                                    "&:hover": {
                                        borderColor: COLORS.darkPink,
                                        backgroundColor: COLORS.lightPink,
                                    },
                                }}
                            >
                                Refresh Customers
                            </Button>
                        </Stack>
                    </Stack>

                    {!loadingCustomers && customers.length === 0 && (
                        <Alert severity="info">
                            No customers found.
                        </Alert>
                    )}

                    {!loadingCustomers &&
                        customers.length > 0 &&
                        filteredCustomers.length === 0 && (
                            <Alert severity="info">
                                No customers match your search. Try another
                                name or email address.
                            </Alert>
                        )}

                    {loadingCustomers && (
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                py: 4,
                            }}
                        >
                            <CircularProgress sx={{ color: COLORS.pink }} />
                        </Box>
                    )}

                    {!loadingCustomers && filteredCustomers.length > 0 && (
                        <TableContainer
                            component={Paper}
                            elevation={0}
                            sx={{
                                border: `1px solid ${COLORS.border}`,
                                borderRadius: 2,
                                overflowX: "auto",
                            }}
                        >
                            <Table size="small">
                                <TableHead>
                                    <TableRow
                                        sx={{
                                            backgroundColor: COLORS.lightPink,
                                        }}
                                    >
                                        {[
                                            "Customer ID",
                                            "Customer Name",
                                            "Email Address",
                                            "Account Type",
                                            "Registration Date",
                                            "Actions",
                                        ].map((heading) => (
                                            <TableCell key={heading}>
                                                <Typography
                                                    fontWeight={800}
                                                    color={COLORS.brown}
                                                    fontSize="0.8rem"
                                                    whiteSpace="nowrap"
                                                >
                                                    {heading}
                                                </Typography>
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {filteredCustomers.map((customer) => (
                                        <TableRow
                                            key={customer.id}
                                            hover
                                        >
                                            <TableCell>
                                                #{customer.id}
                                            </TableCell>

                                            <TableCell>
                                                <Stack
                                                    direction="row"
                                                    alignItems="center"
                                                    spacing={1}
                                                >
                                                    <Avatar
                                                        sx={{
                                                            width: 32,
                                                            height: 32,
                                                            bgcolor: COLORS.pink,
                                                            fontSize: "0.8rem",
                                                        }}
                                                    >
                                                        {customer.name
                                                            ?.charAt(0)
                                                            ?.toUpperCase() ||
                                                            "C"}
                                                    </Avatar>

                                                    <Typography
                                                        fontWeight={600}
                                                        color={COLORS.brown}
                                                        fontSize="0.85rem"
                                                    >
                                                        {customer.name}
                                                    </Typography>
                                                </Stack>
                                            </TableCell>

                                            <TableCell>
                                                <Typography
                                                    fontSize="0.85rem"
                                                    color={COLORS.brown}
                                                >
                                                    {customer.email}
                                                </Typography>
                                            </TableCell>

                                            <TableCell>
                                                <Box
                                                    sx={{
                                                        display: "inline-block",
                                                        px: 1.2,
                                                        py: 0.5,
                                                        borderRadius: 5,
                                                        backgroundColor:
                                                            COLORS.lightPink,
                                                        color: COLORS.darkPink,
                                                        fontSize: "0.75rem",
                                                        fontWeight: 700,
                                                        textTransform:
                                                            "capitalize",
                                                    }}
                                                >
                                                    {customer.role}
                                                </Box>
                                            </TableCell>

                                            <TableCell>
                                                <Typography fontSize="0.8rem">
                                                    {customer.created_at
                                                        ? new Date(
                                                              customer.created_at
                                                          ).toLocaleDateString(
                                                              "en-PH"
                                                          )
                                                        : "—"}
                                                </Typography>
                                            </TableCell>

                                            <TableCell>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() => {
                                                        setSelectedCustomer(
                                                            customer
                                                        );
                                                        setOpenCustomerDialog(
                                                            true
                                                        );
                                                    }}
                                                    sx={{
                                                        borderColor:
                                                            COLORS.pink,
                                                        color: COLORS.pink,
                                                        textTransform: "none",
                                                        borderRadius: 2,
                                                        "&:hover": {
                                                            borderColor:
                                                                COLORS.darkPink,
                                                            backgroundColor:
                                                                COLORS.lightPink,
                                                        },
                                                    }}
                                                >
                                                    View Details
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Box>
            </Box>

            {/* ADD / EDIT PRODUCT DIALOG */}
            <ProductFormDialog
                open={openForm}
                onClose={() => {
                    setOpenForm(false);
                    setSelectedProduct(null);
                }}
                onSave={handleSave}
                product={selectedProduct}
            />

            {/* DELETE PRODUCT DIALOG */}
            <DeleteProductDialog
                open={openDelete}
                onClose={() => {
                    setOpenDelete(false);
                    setProductToDelete(null);
                }}
                onConfirm={handleDeleteConfirm}
                product={productToDelete}
            />

            {/* VIEW CUSTOMER DETAILS DIALOG */}
            <Dialog
                open={openCustomerDialog}
                onClose={() => {
                    setOpenCustomerDialog(false);
                    setSelectedCustomer(null);
                }}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle
                    sx={{
                        color: COLORS.brown,
                        fontWeight: 800,
                    }}
                >
                    Customer Details
                </DialogTitle>

                <DialogContent dividers>
                    {selectedCustomer && (
                        <Stack spacing={2} sx={{ py: 1 }}>
                            <Box>
                                <Typography
                                    variant="caption"
                                    color={COLORS.muted}
                                >
                                    Customer ID
                                </Typography>
                                <Typography
                                    fontWeight={600}
                                    color={COLORS.brown}
                                >
                                    #{selectedCustomer.id}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="caption"
                                    color={COLORS.muted}
                                >
                                    Full Name
                                </Typography>
                                <Typography
                                    fontWeight={600}
                                    color={COLORS.brown}
                                >
                                    {selectedCustomer.name || "—"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="caption"
                                    color={COLORS.muted}
                                >
                                    Email Address
                                </Typography>
                                <Typography
                                    fontWeight={600}
                                    color={COLORS.brown}
                                >
                                    {selectedCustomer.email || "—"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="caption"
                                    color={COLORS.muted}
                                >
                                    Account Type
                                </Typography>
                                <Typography
                                    fontWeight={600}
                                    color={COLORS.brown}
                                    sx={{ textTransform: "capitalize" }}
                                >
                                    {selectedCustomer.role || "—"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="caption"
                                    color={COLORS.muted}
                                >
                                    Registration Date
                                </Typography>
                                <Typography
                                    fontWeight={600}
                                    color={COLORS.brown}
                                >
                                    {selectedCustomer.created_at
                                        ? new Date(
                                              selectedCustomer.created_at
                                          ).toLocaleDateString("en-PH")
                                        : "—"}
                                </Typography>
                            </Box>

                            <Divider
                                sx={{ borderColor: COLORS.border }}
                            />

                            {/* CUSTOMER ORDER HISTORY */}
                            <Box>
                                <Typography
                                    fontWeight={800}
                                    color={COLORS.brown}
                                    mb={1.5}
                                >
                                    Order History
                                </Typography>

                                {selectedCustomerOrders.length === 0 ? (
                                    <Alert severity="info">
                                        This customer has not placed any
                                        orders yet.
                                    </Alert>
                                ) : (
                                    <Stack spacing={1.5}>
                                        {selectedCustomerOrders.map(
                                            (order) => (
                                                <Box
                                                    key={order.order_id}
                                                    sx={{
                                                        p: 1.5,
                                                        border: `1px solid ${COLORS.border}`,
                                                        borderRadius: 2,
                                                        backgroundColor:
                                                            "#FFFBFA",
                                                    }}
                                                >
                                                    <Stack
                                                        direction="row"
                                                        justifyContent="space-between"
                                                        alignItems="center"
                                                    >
                                                        <Typography
                                                            fontWeight={700}
                                                            color={COLORS.brown}
                                                        >
                                                            Order #
                                                            {order.order_id}
                                                        </Typography>

                                                        <Typography
                                                            fontSize="0.75rem"
                                                            fontWeight={700}
                                                            color={COLORS.pink}
                                                            sx={{
                                                                textTransform:
                                                                    "capitalize",
                                                            }}
                                                        >
                                                            {order.order_status ||
                                                                "Pending"}
                                                        </Typography>
                                                    </Stack>

                                                    <Typography
                                                        fontSize="0.85rem"
                                                        color={COLORS.muted}
                                                        mt={1}
                                                    >
                                                        Date:{" "}
                                                        {order.created_at
                                                            ? new Date(
                                                                  order.created_at
                                                              ).toLocaleDateString(
                                                                  "en-PH"
                                                              )
                                                            : "—"}
                                                    </Typography>

                                                    <Typography
                                                        fontWeight={700}
                                                        color={COLORS.pink}
                                                        mt={0.5}
                                                    >
                                                        Total: ₱
                                                        {Number(
                                                            order.total_amount ||
                                                                0
                                                        ).toLocaleString(
                                                            "en-PH",
                                                            {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}
                                                    </Typography>

                                                    <Divider
                                                        sx={{
                                                            my: 1,
                                                            borderColor:
                                                                COLORS.border,
                                                        }}
                                                    />

                                                    <Typography
                                                        fontSize="0.8rem"
                                                        fontWeight={700}
                                                        color={COLORS.brown}
                                                        mb={0.5}
                                                    >
                                                        Purchased Products
                                                    </Typography>

                                                    {order.items?.length > 0 ? (
                                                        order.items.map(
                                                            (item) => (
                                                                <Typography
                                                                    key={
                                                                        item.order_item_id
                                                                    }
                                                                    fontSize="0.8rem"
                                                                    color={
                                                                        COLORS.muted
                                                                    }
                                                                >
                                                                    •{" "}
                                                                    {item.product
                                                                        ?.product_name ||
                                                                        `Product #${item.product_id}`}
                                                                    {" "}×{" "}
                                                                    {item.quantity}
                                                                </Typography>
                                                            )
                                                        )
                                                    ) : (
                                                        <Typography
                                                            fontSize="0.8rem"
                                                            color={COLORS.muted}
                                                        >
                                                            No product details
                                                            available.
                                                        </Typography>
                                                    )}
                                                </Box>
                                            )
                                        )}
                                    </Stack>
                                )}
                            </Box>
                        </Stack>
                    )}
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        onClick={() => {
                            setOpenCustomerDialog(false);
                            setSelectedCustomer(null);
                        }}
                        sx={{
                            color: COLORS.pink,
                            textTransform: "none",
                            fontWeight: 700,
                        }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            {/* NOTIFICATIONS */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() =>
                    setSnackbar((previous) => ({
                        ...previous,
                        open: false,
                    }))
                }
            >
                <Alert
                    severity={snackbar.severity}
                    onClose={() =>
                        setSnackbar((previous) => ({
                            ...previous,
                            open: false,
                        }))
                    }
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
