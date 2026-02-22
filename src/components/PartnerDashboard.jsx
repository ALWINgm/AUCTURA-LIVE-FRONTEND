import React, { useState, useEffect } from "react";
import { Box, Typography, Grid, Paper, Card, CardContent, Button, TextField, Stack, Chip, Divider, CircularProgress, InputAdornment, MenuItem } from "@mui/material";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import MapIcon from "@mui/icons-material/Map";
import StoreIcon from '@mui/icons-material/Store';
import PersonPinCircleIcon from '@mui/icons-material/PersonPinCircle';
import SearchIcon from '@mui/icons-material/Search';
import DirectionsIcon from '@mui/icons-material/Directions';
import { motion } from "framer-motion";
import api from "../api";
import "./styles/Delivery.css";

const HQ_LOCATION = { lat: 10.2798, lng: 76.3984 }; // Auctura Meloor HQ

function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;

    lat1 = parseFloat(lat1);
    lon1 = parseFloat(lon1);
    lat2 = parseFloat(lat2);
    lon2 = parseFloat(lon2);

    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1); // Distance in km with 1 decimal
}

function deg2rad(deg) {
    return deg * (Math.PI / 180);
}

export default function PartnerDashboard() {
    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [verifying, setVerifying] = useState(false);
    const [otpInput, setOtpInput] = useState({}); // { auctionId: value }
    const [user, setUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        const u = sessionStorage.getItem("user");
        if (u) setUser(JSON.parse(u));
        loadDeliveries();
    }, []);

    async function loadDeliveries() {
        try {
            setLoading(true);
            const res = await api.get("/api/delivery/partner-orders");
            setDeliveries(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    const handleAccept = async (auctionId) => {
        try {
            await api.post("/api/delivery/accept", { auctionId });
            loadDeliveries(); // Refresh list to show as assigned
            alert("Order accepted! Please proceed to pickup.");
        } catch (err) {
            alert(err.response?.data?.error || "Failed to accept order");
        }
    };

    const handleVerify = async (auctionId) => {
        const code = otpInput[auctionId];
        if (!code) return;
        setVerifying(true);
        try {
            await api.post("/api/delivery/verify-otp", { auctionId, otp: code });
            loadDeliveries(); // Refresh
            alert("Delivery verified successfully!");
        } catch (err) {
            alert("Invalid OTP. Please check with the customer.");
        } finally {
            setVerifying(false);
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
    if (!user) return <Typography sx={{ p: 4 }}>Please login as a partner.</Typography>;

    // Filter Logic: Show My Orders AND Available Orders. Hide orders taken by others.
    const myOrders = deliveries.filter(d => d.delivery.partnerId === user._id);
    const availableOrders = deliveries.filter(d => !d.delivery.partnerId && d.delivery.status !== 'Delivered');

    let filteredOrders = [...myOrders, ...availableOrders];

    // Apply Status Filter
    if (statusFilter === 'available') {
        filteredOrders = filteredOrders.filter(d => !d.delivery.partnerId);
    } else if (statusFilter === 'active') {
        filteredOrders = filteredOrders.filter(d => d.delivery.partnerId === user._id && d.delivery.status !== 'Delivered');
    } else if (statusFilter === 'completed') {
        filteredOrders = filteredOrders.filter(d => d.delivery.partnerId === user._id && d.delivery.status === 'Delivered');
    }

    // Apply Search Filter
    if (searchTerm) {
        const lower = searchTerm.toLowerCase();
        filteredOrders = filteredOrders.filter(d =>
            d.pname.toLowerCase().includes(lower) ||
            (d.delivery.address?.city || "").toLowerCase().includes(lower) ||
            (d.delivery.address?.line1 || "").toLowerCase().includes(lower)
        );
    }

    const visibleOrders = filteredOrders.sort((a, b) => {
        // Prioritize my active orders
        if (a.delivery.partnerId === user._id && b.delivery.partnerId !== user._id) return -1;
        if (b.delivery.partnerId === user._id && a.delivery.partnerId !== user._id) return 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
    });

    const earnings = myOrders.filter(d => d.delivery.status === 'Delivered').length * 250;

    return (
        <Box sx={{ p: 4, background: '#f8fafc', minHeight: '100vh' }}>
            <Typography variant="h4" fontWeight={900} gutterBottom>Partner Dashboard</Typography>

            {/* STATS */}
            <Grid container spacing={3} sx={{ mb: 6 }}>
                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, borderRadius: 4, background: 'linear-gradient(135deg, #1e293b, #334155)', color: 'white' }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <AccountBalanceWalletIcon sx={{ fontSize: 40 }} />
                            <Box>
                                <Typography variant="overline" sx={{ opacity: 0.7 }}>Total Earnings</Typography>
                                <Typography variant="h5" fontWeight={800}>₹{earnings.toLocaleString()}</Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, borderRadius: 4 }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <LocalShippingIcon sx={{ fontSize: 40, color: '#2e7d32' }} />
                            <Box>
                                <Typography variant="overline" color="textSecondary">My Active Orders</Typography>
                                <Typography variant="h5" fontWeight={800}>{myOrders.filter(d => d.delivery.status !== 'Delivered').length}</Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>
            </Grid>

            {/* FILTERS */}
            <Paper sx={{ p: 2, mb: 4, borderRadius: 3 }}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    <TextField
                        fullWidth
                        placeholder="Search by product, city or address..."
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
                    <TextField
                        select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        size="small"
                        sx={{ minWidth: 200 }}
                        label="Filter Status"
                    >
                        <MenuItem value="all">All Orders</MenuItem>
                        <MenuItem value="available">Available for Pickup</MenuItem>
                        <MenuItem value="active">My Active Deliveries</MenuItem>
                        <MenuItem value="completed">Completed History</MenuItem>
                    </TextField>
                </Stack>
            </Paper>

            {/* ORDERS LIST */}
            <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
                {statusFilter === 'all' ? 'All Orders' :
                    statusFilter === 'available' ? 'Available Orders' :
                        statusFilter === 'active' ? 'Active Deliveries' : 'Delivery History'}
                ({visibleOrders.length})
            </Typography>
            <Stack spacing={2}>
                {visibleOrders.map((order) => {
                    const isMine = order.delivery.partnerId === user._id;
                    const isDelivered = order.delivery.status === 'Delivered';
                    const distance = getDistanceFromLatLonInKm(
                        HQ_LOCATION.lat, HQ_LOCATION.lng,
                        order.delivery.address?.lat, order.delivery.address?.lng
                    );

                    return (
                        <motion.div key={order._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                            <Card className="partner-card" sx={{ borderLeft: isMine ? '6px solid #2e7d32' : '6px solid #ff9800' }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Grid container spacing={2} alignItems="center">
                                        {/* Status & ID */}
                                        <Grid item xs={12} md={3}>
                                            <Typography fontWeight={800}>{order.pname}</Typography>
                                            <Chip
                                                label={isDelivered ? "Delivered" : isMine ? "Assigned (You)" : "Available to Accept"}
                                                color={isDelivered ? "success" : isMine ? "info" : "warning"}
                                                size="small"
                                                sx={{ mt: 1, fontWeight: 'bold' }}
                                            />
                                        </Grid>

                                        {/* Addresses */}
                                        <Grid item xs={12} md={5}>
                                            <Stack spacing={2}>
                                                {/* Pickup */}
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                    <StoreIcon color="action" fontSize="small" />
                                                    <Box>
                                                        <Typography variant="caption" color="textSecondary" fontWeight={600}>PICKUP LOCATION</Typography>
                                                        <Typography variant="body2" fontWeight={500}>
                                                            Auctura Meloor HQ, Kerala 680311
                                                        </Typography>
                                                    </Box>
                                                </Box>

                                                {/* Distance Indicator */}
                                                {distance && (
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 1, my: -0.5, color: 'text.secondary' }}>
                                                        <Box sx={{ flex: 1, borderTop: '2px dashed #ddd' }} />
                                                        <Chip
                                                            icon={<DirectionsIcon style={{ fontSize: 16 }} />}
                                                            label={`${distance} km`}
                                                            size="small"
                                                            variant="outlined"
                                                            sx={{ fontSize: '0.75rem', height: 24, border: '1px solid #ddd' }}
                                                        />
                                                        <Box sx={{ flex: 1, borderTop: '2px dashed #ddd' }} />
                                                    </Box>
                                                )}

                                                {/* Delivery */}
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                    <PersonPinCircleIcon color="error" fontSize="small" />
                                                    <Box>
                                                        <Typography variant="caption" color="textSecondary" fontWeight={600}>DELIVERY LOCATION</Typography>
                                                        <Typography variant="body2" fontWeight={500}>
                                                            {order.delivery.address ? `${order.delivery.address.line1}, ${order.delivery.address.city}` : "Address Hidden"}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </Stack>
                                        </Grid>

                                        {/* Actions */}
                                        <Grid item xs={12} md={4}>
                                            {!isMine && !isDelivered ? (
                                                <Button
                                                    variant="contained"
                                                    fullWidth
                                                    color="warning"
                                                    onClick={() => handleAccept(order._id)}
                                                    sx={{ fontWeight: 'bold', boxShadow: 3 }}
                                                >
                                                    Accept Delivery
                                                </Button>
                                            ) : isMine && !isDelivered ? (
                                                <Stack spacing={1}>
                                                    <Button
                                                        startIcon={<MapIcon />}
                                                        variant="outlined"
                                                        size="small"
                                                        onClick={() => {
                                                            const { line1, city, lat, lng } = order.delivery.address || {};
                                                            const query = lat && lng ? `${lat},${lng}` : `${line1}, ${city}`;
                                                            window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`, '_blank');
                                                        }}
                                                    >
                                                        Navigate
                                                    </Button>
                                                    <Stack direction="row" spacing={1}>
                                                        <TextField
                                                            size="small"
                                                            placeholder="Enter OTP"
                                                            value={otpInput[order._id] || ""}
                                                            onChange={e => setOtpInput({ ...otpInput, [order._id]: e.target.value })}
                                                            sx={{ bgcolor: '#fff' }}
                                                        />
                                                        <Button
                                                            variant="contained"
                                                            color="success"
                                                            onClick={() => handleVerify(order._id)}
                                                            disabled={verifying}
                                                        >
                                                            Verify
                                                        </Button>
                                                    </Stack>
                                                </Stack>
                                            ) : (
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#4caf50', justifyContent: 'center' }}>
                                                    <CheckCircleOutlineIcon fontSize="large" />
                                                    <Box>
                                                        <Typography fontWeight={700} variant="h6">Completed</Typography>
                                                        <Typography variant="caption">Earnings: ₹250</Typography>
                                                    </Box>
                                                </Box>
                                            )}
                                        </Grid>
                                    </Grid>
                                </CardContent>
                            </Card>
                        </motion.div>
                    );
                })}
                {visibleOrders.length === 0 && (
                    <Typography textAlign="center" color="textSecondary" sx={{ mt: 4 }}>
                        No orders match your current filters.
                    </Typography>
                )}
            </Stack>
        </Box>
    );
}
