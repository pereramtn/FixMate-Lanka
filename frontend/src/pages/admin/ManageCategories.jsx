
import { useEffect, useState } from "react";

import {
    FaSearch,
    FaPlus,
    FaSyncAlt,
    FaEdit,
    FaTrash,
    FaTools,
    FaChevronLeft,
    FaChevronRight,
    FaTimes,
    FaCheckCircle,
    FaLayerGroup
} from "react-icons/fa";

import Swal from "sweetalert2";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import "./ManageCategories.css";

function ManageCategories() {

    const { token } = useAuth();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCategories, setTotalCategories] = useState(0);

    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        icon: "fa-tools"
    });

    const [saving, setSaving] = useState(false);

    const authConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // FETCH CATEGORIES

    const fetchCategories = async () => {

        try {

            setLoading(true);

            const params = {
                search,
                page,
                limit: 10
            };

            if (status) {
                params.status = status;
            }

            const response = await api.get("/admin/categories", {
                params
            });
            setCategories(response.data.categories || []);
            setTotalCategories(response.data.totalCategories || 0);
            setTotalPages(response.data.totalPages || 1);

        } catch (error) {

            Swal.fire({
                icon: "error",
                title: "Unable to Load Categories",
                text: error.response?.data?.message || "Something went wrong."
            });

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {

        if (token) {
            fetchCategories();
        }

    }, [token, search, status, page]);

    // OPEN ADD MODAL

    const openAddModal = () => {

        setEditingCategory(null);

        setFormData({
            name: "",
            description: "",
            icon: "fa-tools"
        });

        setShowModal(true);
    };

    // OPEN EDIT MODAL

    const openEditModal = (category) => {

        setEditingCategory(category);

        setFormData({
            name: category.name || "",
            description: category.description || "",
            icon: category.icon || "fa-tools"
        });

        setShowModal(true);
    };

    // HANDLE INPUTS

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // CREATE / UPDATE CATEGORY

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!formData.name.trim()) {

            Swal.fire({
                icon: "warning",
                title: "Category Name Required",
                text: "Please enter a category name."
            });

            return;
        }

        try {

            setSaving(true);

            if (editingCategory) {

                await api.patch(
                    `/admin/categories/${editingCategory._id}`,
                    formData,
                    authConfig
                );

            } else {

                await api.post(
                    "/admin/categories",
                    formData,
                    authConfig
                );

            }

            setShowModal(false);

            Swal.fire({
                icon: "success",
                title: "Success",
                text: editingCategory
                    ? "Category updated successfully."
                    : "Category created successfully.",
                timer: 1800,
                showConfirmButton: false
            });

            fetchCategories();

        } catch (error) {

            Swal.fire({
                icon: "error",
                title: "Operation Failed",
                text: error.response?.data?.message || "Unable to save category."
            });

        } finally {
            setSaving(false);
        }
    };

    // ACTIVATE / DEACTIVATE CATEGORY

    const handleStatusChange = async (category) => {

        const newStatus = !category.isActive;

        const result = await Swal.fire({
            title: newStatus ? "Activate Category?" : "Deactivate Category?",
            text: `Are you sure you want to ${newStatus ? "activate" : "deactivate"} ${category.name}?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Continue",
            cancelButtonText: "Cancel",
            confirmButtonColor: newStatus ? "#198754" : "#DC3545"
        });

        if (!result.isConfirmed) return;

        try {

            if (newStatus) {

                await api.patch(
                    `/admin/categories/${category._id}`,
                    { isActive: true },
                    authConfig
                );

            } else {

                await api.delete(
                    `/admin/categories/${category._id}`,
                    authConfig
                );

            }

            Swal.fire({
                icon: "success",
                title: "Success",
                text: `Category ${newStatus ? "activated" : "deactivated"} successfully.`,
                timer: 1800,
                showConfirmButton: false
            });

            fetchCategories();

        } catch (error) {

            Swal.fire({
                icon: "error",
                title: "Update Failed",
                text: error.response?.data?.message || "Unable to update category."
            });

        }
    };

    const formatDate = (date) => {

        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (

        <div className="admin-categories-page">

            {/* HEADER */}

            <div className="admin-categories-header">

                <div>
                    <h2>Manage Categories</h2>
                    <p>Create and manage home service categories.</p>
                </div>

                <div className="categories-header-actions">

                    <button
                        className="categories-refresh-btn"
                        onClick={fetchCategories}
                    >
                        <FaSyncAlt />
                        Refresh
                    </button>

                    <button
                        className="categories-add-btn"
                        onClick={openAddModal}
                    >
                        <FaPlus />
                        Add Category
                    </button>

                </div>

            </div>


            {/* SUMMARY */}

            <div className="categories-summary">

                <div className="categories-summary-card">

                    <div className="categories-summary-icon">
                        <FaLayerGroup />
                    </div>

                    <div>
                        <h3>{totalCategories}</h3>
                        <p>Categories Found</p>
                    </div>

                </div>

                <div className="categories-summary-card">

                    <div className="categories-summary-icon active-category-icon">
                        <FaCheckCircle />
                    </div>

                    <div>
                        <h3>
                            {categories.filter(item => item.isActive).length}
                        </h3>
                        <p>Active on Page</p>
                    </div>

                </div>

                <div className="categories-summary-card">

                    <div className="categories-summary-icon inactive-category-icon">
                        <FaTimes />
                    </div>

                    <div>
                        <h3>
                            {categories.filter(item => !item.isActive).length}
                        </h3>
                        <p>Inactive on Page</p>
                    </div>

                </div>

            </div>


            {/* FILTERS */}

            <div className="categories-toolbar">

                <div className="categories-search">

                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Search category name or description..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />

                </div>

                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">All Categories</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>

            </div>


            {/* CATEGORY TABLE */}

            <div className="categories-table-container">

                <div className="categories-table-heading">
                    <h3>Service Categories</h3>
                    <span>{totalCategories} categories found</span>
                </div>

                {loading ? (

                    <div className="categories-loading">
                        <div className="categories-spinner"></div>
                        <p>Loading categories...</p>
                    </div>

                ) : categories.length === 0 ? (

                    <div className="categories-empty">
                        <FaTools />
                        <h3>No Categories Found</h3>
                        <p>Add a new category or change your filters.</p>
                    </div>

                ) : (

                    <div className="categories-table-scroll">

                        <table className="categories-table">

                            <thead>
                                <tr>
                                    <th>Category</th>
                                    <th>Description</th>
                                    <th>Slug</th>
                                    <th>Created Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {categories.map(category => (

                                    <tr key={category._id}>

                                        <td>
                                            <div className="category-name-cell">

                                                <div className="category-icon">
                                                    <FaTools />
                                                </div>

                                                <strong>{category.name}</strong>

                                            </div>
                                        </td>

                                        <td className="category-description">
                                            {category.description || "No description"}
                                        </td>

                                        <td>
                                            <span className="category-slug">
                                                {category.slug}
                                            </span>
                                        </td>

                                        <td>{formatDate(category.createdAt)}</td>

                                        <td>
                                            <span className={`category-status ${category.isActive ? "active" : "inactive"}`}>
                                                {category.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="category-actions">

                                                <button
                                                    className="category-edit-btn"
                                                    title="Edit Category"
                                                    onClick={() => openEditModal(category)}
                                                >
                                                    <FaEdit />
                                                </button>

                                                <button
                                                    className={category.isActive ? "category-deactivate-btn" : "category-activate-btn"}
                                                    title={category.isActive ? "Deactivate Category" : "Activate Category"}
                                                    onClick={() => handleStatusChange(category)}
                                                >
                                                    {category.isActive
                                                        ? <FaTrash />
                                                        : <FaCheckCircle />}
                                                </button>

                                            </div>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}


                {/* PAGINATION */}

                {!loading && totalCategories > 0 && (

                    <div className="categories-pagination">

                        <span>
                            Page {page} of {totalPages}
                        </span>

                        <div>

                            <button
                                disabled={page <= 1}
                                onClick={() => setPage(prev => prev - 1)}
                            >
                                <FaChevronLeft />
                            </button>

                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage(prev => prev + 1)}
                            >
                                <FaChevronRight />
                            </button>

                        </div>

                    </div>

                )}

            </div>


            {/* ADD / EDIT MODAL */}

            {showModal && (

                <div
                    className="categories-modal-overlay"
                    onClick={() => setShowModal(false)}
                >

                    <div
                        className="categories-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="categories-modal-header">

                            <h3>
                                {editingCategory ? "Edit Category" : "Add New Category"}
                            </h3>

                            <button onClick={() => setShowModal(false)}>
                                <FaTimes />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="categories-modal-body">

                                <label>Category Name *</label>

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Example: Plumbing"
                                    value={formData.name}
                                    onChange={handleChange}
                                    maxLength={60}
                                    required
                                />

                                <label>Description</label>

                                <textarea
                                    name="description"
                                    placeholder="Describe this service category..."
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="4"
                                    maxLength={500}
                                />

                                <label>Icon Class</label>

                                <input
                                    type="text"
                                    name="icon"
                                    placeholder="fa-tools"
                                    value={formData.icon}
                                    onChange={handleChange}
                                />

                                <small className="categories-form-hint">
                                    Example: fa-tools, fa-wrench, fa-bolt
                                </small>

                            </div>

                            <div className="categories-modal-footer">

                                <button
                                    type="button"
                                    className="categories-cancel-btn"
                                    onClick={() => setShowModal(false)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="categories-save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingCategory
                                            ? "Update Category"
                                            : "Create Category"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default ManageCategories;
