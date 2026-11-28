
import api from "./axios";

// GET: Retrieve all products
export const getProducts = async () => {
    return (await api.get("/products")).data;
};

// GET: Retrieve one product
export const getProduct = async (id) => {
    return (await api.get(`/products/${id}`)).data;
};

// POST: Create a product
export const createProduct = async (data) => {
    return (await api.post("/products", data)).data;
};

// PUT: Update a product
export const updateProduct = async (id, data) => {
    return (await api.put(`/products/${id}`, data)).data;
};

// DELETE: Delete a product
export const deleteProduct = async (id) => {
    return (await api.delete(`/products/${id}`)).data;
};
