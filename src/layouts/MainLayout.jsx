import { Box } from "@mui/material";
import { Outlet } from "react-router-dom";
import Header from "../components/Header";

function MainLayout() {
    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                backgroundColor: "#EACFC6",
            }}
        >
            <Header />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                }}
            >
                <Outlet />
            </Box>
        </Box>
    );
}

export default MainLayout;
