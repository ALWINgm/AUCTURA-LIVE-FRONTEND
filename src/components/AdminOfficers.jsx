import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Alert,
    IconButton,
    MenuItem
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import api from "../api";
import { useNavigate } from "react-router-dom";

/* KERALA CITIES FOR ASSIGNMENT */
const KERALA_CITIES = [
    "Thiruvananthapuram", "Kochi", "Kozhikode", "Kollam", "Thrissur", "Kannur",
    "Alappuzha", "Kottayam", "Palakkad", "Malappuram", "Wayanad", "Idukki",
    "Pathanamthitta", "Kasaragod"
];

export default function AdminOfficers() {
    const [officers, setOfficers] = useState([]);
    const [open, setOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);

    // Form Data
    const [formData, setFormData] = useState({
        id: "",
        FullName: "",
        Email: "",
        Password: "",
        Phone: "",
        City: "",
        State: "Kerala"
    });

    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    /* ================= FETCH OFFICERS ================= */
    useEffect(() => {
        fetchOfficers();
    }, []);

    const fetchOfficers = async () => {
        try {
            const res = await api.get("/api/officers");
            setOfficers(res.data);
        } catch (error) {
            console.error("Fetch officers failed", error);
            if (error?.response?.status === 403) {
                navigate("/login");
            }
        }
    };

    /* ================= HANDLERS ================= */
    const handleToggleStatus = async (id, currentStatus) => {
        try {
            await api.patch(`/api/officers/${id}/status`, { isActive: !currentStatus });
            fetchOfficers();
        } catch (error) {
            console.error("Update status failed", error);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this officer? This action cannot be undone.")) return;
        try {
            await api.delete(`/api/officers/${id}`);
            fetchOfficers();
        } catch (error) {
            console.error("Delete failed", error);
        }
    };

    const handleOpenAdd = () => {
        setIsEdit(false);
        setFormData({ id: "", FullName: "", Email: "", Password: "", Phone: "", City: "", State: "Kerala" });
        setErr("");
        setOpen(true);
    };

    const handleOpenEdit = (officer) => {
        setIsEdit(true);
        setFormData({
            id: officer._id,
            FullName: officer.FullName,
            Email: officer.Email,
            Password: "", // Don't show password
            Phone: officer.Phone || "",
            City: officer.City || "",
            State: officer.State || "Kerala"
        });
        setErr("");
        setOpen(true);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    /* ================= SUBMIT ================= */
    const handleSubmit = async () => {
        setErr("");

        // Basic Validation
        if (!formData.FullName || (!isEdit && !formData.Password) || (!isEdit && !formData.Email)) {
            setErr("Please fill all required fields.");
            return;
        }

        setLoading(true);
        try {
            if (isEdit) {
                // UPDATE
                await api.patch(`/api/officers/${formData.id}`, {
                    FullName: formData.FullName,
                    Phone: formData.Phone,
                    City: formData.City,
                    State: formData.State
                });
            } else {
                // CREATE
                await api.post("/api/officers", {
                    FullName: formData.FullName,
                    Email: formData.Email,
                    Password: formData.Password,
                    Phone: formData.Phone,
                    City: formData.City,
                    State: formData.State
                });
            }

            setOpen(false);
            fetchOfficers();
        } catch (error) {
            setErr(error?.response?.data?.message || "Operation failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ p: 4, bgcolor: '#fff', minHeight: '100vh' }}>
            <Box display="flex" justifyContent="space-between" mb={3} alignItems="center">
                <Box>
                    <Typography variant="h5" fontWeight={700} gutterBottom>
                        Officer Management
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                        Assign, monitor, and manage verification officers.
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    onClick={handleOpenAdd}
                    startIcon={<Add />}
                    sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                >
                    Add Officer
                </Button>
            </Box>

            <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 3, overflow: 'hidden' }}>
                <Table>
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                        <TableRow>
                            <TableCell><strong>Officer Name</strong></TableCell>
                            <TableCell><strong>Contact</strong></TableCell>
                            <TableCell><strong>Assigned Region</strong></TableCell>
                            <TableCell><strong>Status</strong></TableCell>
                            <TableCell align="right"><strong>Actions</strong></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {officers.map((officer) => (
                            <TableRow key={officer._id} hover>
                                <TableCell>
                                    <Typography fontWeight={500}>{officer.FullName}</Typography>
                                    <Typography variant="caption" color="textSecondary">ID: {officer._id.slice(-6).toUpperCase()}</Typography>
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2">{officer.Email}</Typography>
                                    <Typography variant="caption" color="textSecondary">{officer.Phone || "No Phone"}</Typography>
                                </TableCell>
                                <TableCell>
                                    {officer.City ? (
                                        <Chip label={`${officer.City}, ${officer.State || 'KL'}`} size="small" variant="outlined" />
                                    ) : (
                                        <Typography variant="caption" color="textSecondary" fontStyle="italic">Unassigned</Typography>
                                    )}
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={officer.isActive ? "Active" : "Banned"}
                                        color={officer.isActive ? "success" : "error"}
                                        size="small"
                                        sx={{ minWidth: 70 }}
                                    />
                                </TableCell>
                                <TableCell align="right">
                                    <IconButton size="small" color="primary" onClick={() => handleOpenEdit(officer)}>
                                        <Edit fontSize="small" />
                                    </IconButton>
                                    <Button
                                        size="small"
                                        color={officer.isActive ? "warning" : "success"}
                                        onClick={() => handleToggleStatus(officer._id, officer.isActive)}
                                        sx={{ minWidth: 30, mx: 1 }}
                                    >
                                        {officer.isActive ? "Ban" : "Activate"}
                                    </Button>
                                    <IconButton size="small" color="error" onClick={() => handleDelete(officer._id)}>
                                        <Delete fontSize="small" />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {officers.length === 0 && (
                    <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
                        No officers found. Add one to get started.
                    </Box>
                )}
            </TableContainer>

            {/* ADD / EDIT DIALOG */}
            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{isEdit ? "Edit Officer Details" : "Add New Officer"}</DialogTitle>
                <DialogContent>
                    {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}

                    <TextField
                        margin="normal"
                        label="Full Name"
                        name="FullName"
                        fullWidth
                        required
                        value={formData.FullName}
                        onChange={handleChange}
                    />

                    {!isEdit && (
                        <>
                            <TextField
                                margin="normal"
                                label="Email"
                                name="Email"
                                type="email"
                                fullWidth
                                required
                                value={formData.Email}
                                onChange={handleChange}
                            />
                            <TextField
                                margin="normal"
                                label="Password"
                                name="Password"
                                type="password"
                                fullWidth
                                required
                                value={formData.Password}
                                onChange={handleChange}
                            />
                        </>
                    )}

                    <TextField
                        margin="normal"
                        label="Phone Number"
                        name="Phone"
                        fullWidth
                        value={formData.Phone}
                        onChange={handleChange}
                    />

                    <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                        <TextField
                            margin="normal"
                            select
                            label="Assigned City"
                            name="City"
                            fullWidth
                            value={formData.City}
                            onChange={handleChange}
                        >
                            {KERALA_CITIES.map((city) => (
                                <MenuItem key={city} value={city}>
                                    {city}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            margin="normal"
                            label="State"
                            name="State"
                            fullWidth
                            disabled
                            value={formData.State}
                        />
                    </Box>

                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained" disabled={loading}>
                        {loading ? "Saving..." : (isEdit ? "Update Officer" : "Add Officer")}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
