import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    TextField,
    Chip,
    InputAdornment,
    Container,
    Stack,
    CircularProgress
} from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import { useNavigate } from "react-router-dom";
import api from "../api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function OfficerPickups() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [officer, setOfficer] = useState(null);
    const [otpInputs, setOtpInputs] = useState({}); // { auctionId: otp }
    const [verifying, setVerifying] = useState(false);

    useEffect(() => {
        const userStr = sessionStorage.getItem("user");
        if (userStr) {
            const u = JSON.parse(userStr);
            setOfficer(u);
            if (u.City) {
                fetchPickupOrders(u.City);
            } else {
                toast.error("No jurisdiction assigned!");
                setLoading(false);
            }
        } else {
            navigate("/login");
        }
    }, [navigate]);

    const fetchPickupOrders = async (city) => {
        try {
            setLoading(true);
            const res = await api.get(`/api/delivery/pickup-orders?city=${city}`);
            setOrders(res.data);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load pickup orders");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyPickup = async (auctionId) => {
        const otp = otpInputs[auctionId];
        if (!otp) {
            toast.warning("Please enter 4-digit OTP");
            return;
        }

        setVerifying(true);
        try {
            // Using the same verify endpoint as partners, but for pickup context
            // Ensure backend supports this or reuse the logic
            await api.post("/api/delivery/verify-otp", { auctionId, otp });

            toast.success("Pickup Verified Successfully!");
            // Refresh list
            fetchPickupOrders(officer.City);
        } catch (err) {
            toast.error(err.response?.data?.error || "Invalid OTP");
        } finally {
            setVerifying(false);
        }
    };

    const filteredOrders = orders.filter(order => {
        const search = searchTerm.toLowerCase();
        return (
            order.pname.toLowerCase().includes(search) ||
            (order.winner?.userName || "").toLowerCase().includes(search) ||
            order._id.toLowerCase().includes(search)
        );
    });

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc', py: 4 }}>
            <Container maxWidth="xl">
                <ToastContainer />
                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={4}>
                    <Box>
                        <Typography variant="h4" fontWeight={800} color="#1e293b">
                            Hub Pickups Manager
                        </Typography>
                        <Typography color="textSecondary">
                            Jurisdiction: <b>{officer?.City}</b>
                        </Typography>
                    </Box>
                    <Button variant="outlined" onClick={() => navigate('/officer-dashboard')}>
                        Back to Dashboard
                    </Button>
                </Stack>

                <Paper sx={{ p: 2, mb: 4, borderRadius: 2 }}>
                    <TextField
                        fullWidth
                        placeholder="Search by Order ID, Product Name, or Customer Name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon color="action" />
                                </InputAdornment>
                            ),
                        }}
                        size="small"
                    />
                </Paper>

                <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                    <Table>
                        <TableHead sx={{ bgcolor: '#eff6ff' }}>
                            <TableRow>
                                <TableCell><strong>Product</strong></TableCell>
                                <TableCell><strong>Customer</strong></TableCell>
                                <TableCell><strong>Status</strong></TableCell>
                                <TableCell><strong>Order Date</strong></TableCell>
                                <TableCell align="center"><strong>Verification</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredOrders.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                                        <Typography color="textSecondary" variant="h6">No pickup orders found</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredOrders.map((order) => {
                                    const isDelivered = order.delivery.status === 'Delivered';
                                    return (
                                        <TableRow key={order._id} hover>
                                            <TableCell>
                                                <Typography fontWeight={600} color="primary">{order.pname}</Typography>
                                                <Typography variant="caption" color="textSecondary">ID: {order._id}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography fontWeight={600}>{order.winner?.userName || "Unknown"}</Typography>
                                                {/* <Typography variant="caption">{order.winner?.email}</Typography> */}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={isDelivered ? "PICKED UP" : "READY FOR PICKUP"}
                                                    color={isDelivered ? "success" : "warning"}
                                                    size="small"
                                                    icon={isDelivered ? <CheckCircleIcon /> : <LocalShippingIcon />}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {new Date(order.createdAt).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell align="center">
                                                {isDelivered ? (
                                                    <Typography color="success.main" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                                        <CheckCircleIcon fontSize="small" /> Verified
                                                    </Typography>
                                                ) : (
                                                    <Stack direction="row" spacing={1} justifyContent="center">
                                                        <TextField
                                                            placeholder="OTP"
                                                            size="small"
                                                            sx={{ width: 100 }}
                                                            value={otpInputs[order._id] || ""}
                                                            onChange={(e) => setOtpInputs({ ...otpInputs, [order._id]: e.target.value })}
                                                            inputProps={{ maxLength: 4, style: { textAlign: 'center', letterSpacing: 2, fontWeight: 'bold' } }}
                                                        />
                                                        <Button
                                                            variant="contained"
                                                            color="success"
                                                            disabled={verifying}
                                                            onClick={() => handleVerifyPickup(order._id)}
                                                        >
                                                            Verify
                                                        </Button>
                                                    </Stack>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Container>
        </Box>
    );
}
