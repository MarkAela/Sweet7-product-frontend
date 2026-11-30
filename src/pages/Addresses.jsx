
import React, { useState } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Chip,
  IconButton,
} from "@mui/material";

import AddLocationAltOutlinedIcon from "@mui/icons-material/AddLocationAltOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import StarOutlinedIcon from "@mui/icons-material/StarOutlined";

const COLORS = {
  background: "#EBD0C8",
  pink: "#F8356C",
  brown: "#563D35",
  white: "#FFFFFF",
};

const emptyAddress = {
  full_name: "",
  phone: "",
  house_number: "",
  street: "",
  barangay: "",
  city: "",
  province: "",
  postal_code: "",
  label: "Home",
};

export default function Addresses() {
  const [addresses, setAddresses] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyAddress);

  const handleOpen = (address = null) => {
    if (address) {
      setForm({ ...address });
      setEditingId(address.id);
    } else {
      setForm({ ...emptyAddress });
      setEditingId(null);
    }

    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setForm({ ...emptyAddress });
    setEditingId(null);
  };

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSave = () => {
    const requiredFields = [
      "full_name",
      "phone",
      "street",
      "barangay",
      "city",
      "province",
    ];

    const hasMissingField = requiredFields.some(
      (field) => !form[field].trim()
    );

    if (hasMissingField) {
      alert("Please complete all required fields.");
      return;
    }

    if (editingId !== null) {
      setAddresses((previous) =>
        previous.map((address) =>
          address.id === editingId
            ? { ...form, id: editingId }
            : address
        )
      );
    } else {
      const newAddress = {
        ...form,
        id: Date.now(),
        is_default: addresses.length === 0,
      };

      setAddresses((previous) => [...previous, newAddress]);
    }

    handleClose();
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    setAddresses((previous) => {
      const updated = previous.filter((address) => address.id !== id);

      if (updated.length > 0 && !updated.some((address) => address.is_default)) {
        updated[0].is_default = true;
      }

      return updated;
    });
  };

  const handleSetDefault = (id) => {
    setAddresses((previous) =>
      previous.map((address) => ({
        ...address,
        is_default: address.id === id,
      }))
    );
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: COLORS.background,
        p: { xs: 2, md: 4 },
      }}
    >
      <Box sx={{ maxWidth: 950, mx: "auto" }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
          flexWrap="wrap"
          gap={2}
        >
          <Box>
            <Typography
              variant="h4"
              sx={{ fontWeight: 700, color: COLORS.brown }}
            >
              My Delivery Addresses
            </Typography>

            <Typography sx={{ color: COLORS.brown, mt: 1 }}>
              Manage your Sweet7 delivery locations.
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<AddLocationAltOutlinedIcon />}
            onClick={() => handleOpen()}
            sx={{
              backgroundColor: COLORS.pink,
              "&:hover": { backgroundColor: "#D92759" },
              borderRadius: 2,
            }}
          >
            Add Address
          </Button>
        </Stack>

        {addresses.length === 0 ? (
          <Card sx={{ borderRadius: 3, textAlign: "center", p: 4 }}>
            <CardContent>
              <AddLocationAltOutlinedIcon
                sx={{ fontSize: 55, color: COLORS.pink }}
              />

              <Typography
                variant="h6"
                sx={{ color: COLORS.brown, mt: 2 }}
              >
                No saved addresses yet
              </Typography>

              <Typography sx={{ color: "text.secondary", mb: 2 }}>
                Add your first delivery address.
              </Typography>

              <Button
                variant="contained"
                onClick={() => handleOpen()}
                sx={{ backgroundColor: COLORS.pink }}
              >
                Add Your First Address
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Stack spacing={2}>
            {addresses.map((address) => (
              <Card key={address.id} sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    gap={2}
                  >
                    <Box>
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1}
                        mb={1}
                      >
                        <Typography
                          variant="h6"
                          sx={{ fontWeight: 700, color: COLORS.brown }}
                        >
                          {address.full_name}
                        </Typography>

                        <Chip label={address.label} size="small" />

                        {address.is_default && (
                          <Chip
                            icon={<StarOutlinedIcon />}
                            label="Default"
                            color="success"
                            size="small"
                          />
                        )}
                      </Stack>

                      <Typography sx={{ color: COLORS.brown }}>
                        {address.phone}
                      </Typography>

                      <Typography sx={{ color: COLORS.brown, mt: 1 }}>
                        {address.house_number} {address.street},{" "}
                        {address.barangay}, {address.city},{" "}
                        {address.province} {address.postal_code}
                      </Typography>
                    </Box>

                    <Stack direction="row" alignItems="center">
                      {!address.is_default && (
                        <Button
                          size="small"
                          onClick={() => handleSetDefault(address.id)}
                        >
                          Set Default
                        </Button>
                      )}

                      <IconButton
                        onClick={() => handleOpen(address)}
                        sx={{ color: COLORS.pink }}
                        aria-label="Edit address"
                      >
                        <EditOutlinedIcon />
                      </IconButton>

                      <IconButton
                        onClick={() => handleDelete(address.id)}
                        color="error"
                        aria-label="Delete address"
                      >
                        <DeleteOutlineOutlinedIcon />
                      </IconButton>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
      </Box>

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle sx={{ color: COLORS.brown, fontWeight: 700 }}>
          {editingId !== null ? "Edit Address" : "Add Delivery Address"}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Full Name"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="Phone Number"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="Address Label (Home, Work, etc.)"
              name="label"
              value={form.label}
              onChange={handleChange}
              fullWidth
            />

            <TextField
              label="House / Unit Number"
              name="house_number"
              value={form.house_number}
              onChange={handleChange}
              fullWidth
            />

            <TextField
              label="Street"
              name="street"
              value={form.street}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="Barangay"
              name="barangay"
              value={form.barangay}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="City / Municipality"
              name="city"
              value={form.city}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="Province"
              name="province"
              value={form.province}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="Postal Code"
              name="postal_code"
              value={form.postal_code}
              onChange={handleChange}
              fullWidth
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} sx={{ color: COLORS.brown }}>
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            sx={{
              backgroundColor: COLORS.pink,
              "&:hover": { backgroundColor: "#D92759" },
            }}
          >
            Save Address
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
