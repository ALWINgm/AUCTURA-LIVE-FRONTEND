import React, { useEffect, useState } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    Grid,
    Button,
    Container,
    LinearProgress,
    Chip
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import api from "../api";

export default function OfficerDashboard() {
    const navigate = useNavigate();
    const [officer, setOfficer] = useState(null);
    const [pendingCount, setPendingCount] = useState(0);
    const [resolvedCount, setResolvedCount] = useState(0);
    const [pickupOrders, setPickupOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const userStr = sessionStorage.getItem("user");
        if (userStr) {
            try {
                setOfficer(JSON.parse(userStr));
            } catch (e) {
                console.error("Failed to parse user session", e);
                navigate("/login");
                return;
            }
        } else {
            navigate("/login");
            return;
        }

        const fetchLatestProfile = async () => {
            try {
                // Fetch fresh officer data
                const { data: freshUser } = await api.get("/api/officers/me");
                if (freshUser) {
                    setOfficer(freshUser);
                    sessionStorage.setItem("user", JSON.stringify(freshUser));

                    // RE-CALCULATE TASKS with fresh region
                    let queue = [];
                    try {
                        queue = JSON.parse(localStorage.getItem("officer_queue") || "[]");
                    } catch (e) {
                        console.error("Officer Queue Parse Error", e);
                        queue = [];
                    }

                    const myTasks = freshUser.City
                        ? queue.filter(q => q.region === freshUser.City && q.status === 'pending')
                        : [];
                    const myResolved = freshUser.City
                        ? queue.filter(q => q.region === freshUser.City && q.status !== 'pending')
                        : [];

                    setPendingCount(myTasks.length);
                    setResolvedCount(myResolved.length);

                    // FETCH PICKUP ORDERS FOR THIS CITY
                    if (freshUser.City) {
                        const res = await api.get(`/api/delivery/pickup-orders?city=${freshUser.City}`);
                        if (Array.isArray(res.data)) {
                            setPickupOrders(res.data);
                        }
                    }
                }
            } catch (error) {
                console.error("Failed to refresh officer profile", error);
            } finally {
                setLoading(false);
            }
        };

        fetchLatestProfile();
    }, [navigate]);

    if (loading) return <Box sx={{ width: '100%', mt: 4 }}><LinearProgress /></Box>;

    return (
        <Box sx={{ p: 4, bgcolor: '#f8fafc', minHeight: '100vh' }}>
            <Container maxWidth="xl">
                <Typography variant="h4" fontWeight={900} gutterBottom sx={{ color: '#1e293b', mb: 4 }}>
                    Officer Dashboard
                </Typography>

                {officer && (
                    <Box sx={{ mb: 6, p: 4, bgcolor: 'white', borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                        <Grid container spacing={3} alignItems="center">
                            <Grid item xs={12} md={8}>
                                <Typography variant="h4" color="text.primary" fontWeight={800}>
                                    Welcome back, {officer.FullName}
                                </Typography>
                                <Typography variant="h6" color="primary" fontWeight={600} sx={{ mt: 1, display: 'flex', alignItems: 'center', opacity: 0.9 }}>
                                    <LocationOnIcon sx={{ mr: 1 }} />
                                    Jurisdiction: {officer.City ? `${officer.City}, ${officer.State || 'Kerala'}` : "Not Assigned"}
                                </Typography>
                            </Grid>
                            <Grid item xs={12} md={4} sx={{ textAlign: 'right' }}>
                                <Button
                                    variant="outlined"
                                    color="primary"
                                    onClick={() => navigate('/admin-dashboard')} // or logout
                                    sx={{ borderRadius: 3, px: 4 }}
                                >
                                    System Status: Online
                                </Button>
                            </Grid>
                        </Grid>
                    </Box>
                )}

                <Grid container spacing={4}>
                    {/* STAT CARD 1: PENDING VERIFICATIONS */}
                    <Grid item xs={12} md={4}>
                        <Card sx={{ borderRadius: 4, height: "100%", bgcolor: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-5px)' } }}>
                            <CardContent sx={{ p: 4 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                    <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: '#eff6ff', color: '#1e40af' }}>
                                        <AssignmentIcon fontSize="large" />
                                    </Box>
                                    <Chip label="High Priority" color="error" size="small" />
                                </Box>
                                <Typography variant="h3" fontWeight={800} color="#1e293b" sx={{ mb: 1 }}>
                                    {pendingCount}
                                </Typography>
                                <Typography variant="body1" color="textSecondary" fontWeight={600} gutterBottom>
                                    Partner Applications
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                    Waiting for review in jurisdiction
                                </Typography>
                                <Button
                                    variant="contained"
                                    fullWidth
                                    onClick={() => navigate("/officer-verification")}
                                    sx={{ borderRadius: 2, py: 1.5, fontWeight: 700 }}
                                >
                                    Review Applications
                                </Button>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* STAT CARD 2: PICKUP ORDERS */}
                    <Grid item xs={12} md={4}>
                        <Card sx={{ borderRadius: 4, height: "100%", bgcolor: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-5px)' } }}>
                            <CardContent sx={{ p: 4 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                    <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: '#f0fdf4', color: '#166534' }}>
                                        <LocalShippingIcon fontSize="large" />
                                    </Box>
                                    <Chip label="Ready for Pickup" color="success" size="small" />
                                </Box>
                                <Typography variant="h3" fontWeight={800} color="#1e293b" sx={{ mb: 1 }}>
                                    {pickupOrders.length}
                                </Typography>
                                <Typography variant="body1" color="textSecondary" fontWeight={600} gutterBottom>
                                    Items at Hub
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                    Customers arriving for pickup
                                </Typography>
                                <Button
                                    variant="contained"
                                    color="success"
                                    fullWidth
                                    onClick={() => navigate("/officer-pickups")}
                                    sx={{ borderRadius: 2, py: 1.5, fontWeight: 700 }}
                                >
                                    Manage Pickups
                                </Button>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* STAT CARD 3: RESOLVED */}
                    <Grid item xs={12} md={4}>
                        <Card sx={{ borderRadius: 4, height: "100%", bgcolor: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-5px)' } }}>
                            <CardContent sx={{ p: 4 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                    <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: '#faf5ff', color: '#6b21a8' }}>
                                        <CheckCircleOutlineIcon fontSize="large" />
                                    </Box>
                                </Box>
                                <Typography variant="h3" fontWeight={800} color="#1e293b" sx={{ mb: 1 }}>
                                    {resolvedCount}
                                </Typography>
                                <Typography variant="body1" color="textSecondary" fontWeight={600} gutterBottom>
                                    Total Resolved
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                    Applications processed historically
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
}
