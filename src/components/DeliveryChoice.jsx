import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Box, Typography, Button, Paper, Stack, Card, CardContent } from "@mui/material";
import api from "../api";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import BusinessIcon from "@mui/icons-material/Business";
import { motion } from "framer-motion";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { toast } from "react-toastify";
import "./styles/Delivery.css";

export default function DeliveryChoice() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [choice, setChoice] = useState(null);

    React.useEffect(() => {
        checkStatus();
    }, []);

    async function checkStatus() {
        try {
            const res = await api.get(`/api/delivery/status/${id}`);
            if (res.data.otp) {
                navigate(`/payment-success/${id}`);
            }
        } catch (err) {
            console.error(err);
        }
    }

    const officeLocation = {
        lat: 10.2798,
        lng: 76.3984, // Meloor
        address: "894Q+7MX, Meloor -Poolany - Adichili -Ezhattumugham Rd, Poolany, Meloor, Kerala 680311"
    };

    const handleCopyAddress = () => {
        navigator.clipboard.writeText(`Auctura Meloor HQ, ${officeLocation.address}`);
        toast.success("Address copied to clipboard!");
    };

    return (
        <Box className="delivery-choice-root">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="choice-container">
                <Typography variant="h4" fontWeight={900} textAlign="center" gutterBottom>
                    How would you like to receive your item?
                </Typography>
                <Typography variant="body1" textAlign="center" color="textSecondary" sx={{ mb: 4 }}>
                    Select the most convenient option for you.
                </Typography>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={3} justifyContent="center">
                    {/* OPTION 1: OFFICE PICKUP */}
                    <Card
                        className={`choice-card ${choice === "pickup" ? "selected" : ""}`}
                        onClick={() => setChoice("pickup")}
                    >
                        <CardContent sx={{ textAlign: 'center', p: 4 }}>
                            <BusinessIcon sx={{ fontSize: 60, color: '#1976d2', mb: 2 }} />
                            <Typography variant="h6" fontWeight={700}>Self Pickup</Typography>
                            <Typography variant="body2" sx={{ mt: 1, opacity: 0.7 }}>
                                Collect your item directly from our local office.
                            </Typography>
                        </CardContent>
                    </Card>

                    {/* OPTION 2: DELIVERY */}
                    <Card
                        className={`choice-card ${choice === "delivery" ? "selected" : ""}`}
                        onClick={() => setChoice("delivery")}
                    >
                        <CardContent sx={{ textAlign: 'center', p: 4 }}>
                            <LocalShippingIcon sx={{ fontSize: 60, color: '#2e7d32', mb: 2 }} />
                            <Typography variant="h6" fontWeight={700}>Doorstep Delivery</Typography>
                            <Typography variant="body2" sx={{ mt: 1, opacity: 0.7 }}>
                                Our partners will deliver it to your address.
                            </Typography>
                        </CardContent>
                    </Card>
                </Stack>

                <Box sx={{ mt: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    {choice === "pickup" && (
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                            <Paper sx={{ p: 4, width: '100%', maxWidth: 900, border: '1px solid #e0e0e0', borderRadius: 4, bgcolor: '#fcfdff' }}>
                                <Typography variant="h6" gutterBottom fontWeight={800} display="flex" alignItems="center" gap={1}>
                                    <LocationOnIcon color="primary" /> Our Office Location
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                                    <Typography variant="body2" sx={{ maxWidth: '80%', color: '#555' }}>
                                        {officeLocation.address}
                                    </Typography>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        onClick={handleCopyAddress}
                                        sx={{ minWidth: 'auto', p: 0.5 }}
                                        title="Copy Address"
                                    >
                                        <ContentCopyIcon fontSize="small" />
                                    </Button>
                                </Box>
                                <Box className="map-mockup" sx={{ mb: 3 }}>
                                    <iframe
                                        title="office-location"
                                        width="100%"
                                        height="250"
                                        frameBorder="0"
                                        style={{ border: 0, borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                                        src={`https://maps.google.com/maps?q=${encodeURIComponent(officeLocation.address)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                                    ></iframe>
                                </Box>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    sx={{ py: 2, borderRadius: 50, fontWeight: 800, fontSize: '1.1rem', boxShadow: '0 8px 20px rgba(25, 118, 210, 0.3)' }}
                                    onClick={() => navigate(`/delivery-details/${id}?type=pickup`)}
                                >
                                    Confirm Pickup & Get OTP
                                </Button>
                            </Paper>
                        </motion.div>
                    )}

                    {!choice && (
                        <Button
                            variant="contained"
                            disabled
                            size="large"
                            sx={{ py: 2, px: 8, borderRadius: 50, fontWeight: 800 }}
                        >
                            Select an Option Above
                        </Button>
                    )}

                    {choice === "delivery" && (
                        <Button
                            variant="contained"
                            size="large"
                            sx={{ py: 2, px: 8, borderRadius: 50, fontWeight: 800, fontSize: '1.1rem', boxShadow: '0 8px 20px rgba(46, 125, 50, 0.3)' }}
                            onClick={() => navigate(`/delivery-details/${id}?type=delivery`)}
                        >
                            Continue to Address Details
                        </Button>
                    )}

                    <Button
                        variant="text"
                        color="inherit"
                        sx={{ mt: 1, textTransform: 'none', opacity: 0.6 }}
                        onClick={() => navigate(`/payment-success/${id}`)}
                    >
                        ← Back to Receipt
                    </Button>
                </Box>
            </motion.div>
        </Box>
    );
}
