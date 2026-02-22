import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Box, Typography, Button, Stack, Card, CardContent, Container, IconButton, Tooltip } from "@mui/material";
import api from "../api";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import BusinessIcon from "@mui/icons-material/Business";
import { motion, AnimatePresence } from "framer-motion";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { toast } from "react-toastify";
import "./styles/Delivery.css";

export default function DeliveryChoice() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [choice, setChoice] = useState(null);

    useEffect(() => {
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
            <Container maxWidth="md" className="choice-container">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="glass-panel"
                >
                    <Stack direction="row" alignItems="center" mb={4}>
                        <IconButton
                            onClick={() => navigate(`/payment-success/${id}`)}
                            sx={{ color: "rgba(255,255,255,0.6)", mr: 2, bgcolor: "rgba(255,255,255,0.05)" }}
                        >
                            <ArrowBackIcon />
                        </IconButton>
                        <Box>
                            <Typography variant="h4" fontWeight={900} sx={{
                                background: "linear-gradient(90deg, #fff, #94a3b8)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                                letterSpacing: "-1px"
                            }}>
                                Fulfillment Method
                            </Typography>
                            <Typography variant="body2" color="rgba(255,255,255,0.5)">
                                Choose how you want to receive your won item
                            </Typography>
                        </Box>
                    </Stack>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={3} mb={choice ? 6 : 2}>
                        {/* OPTION 1: OFFICE PICKUP */}
                        <Card
                            className={`choice-card pickup ${choice === "pickup" ? "selected" : ""}`}
                            onClick={() => setChoice("pickup")}
                        >
                            <CardContent sx={{ textAlign: 'center', p: 4 }}>
                                <Box sx={{
                                    width: 80, height: 80, borderRadius: "50%",
                                    bgcolor: choice === "pickup" ? "rgba(0, 242, 255, 0.1)" : "rgba(255,255,255,0.03)",
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    margin: '0 auto 20px',
                                    border: `1px solid ${choice === "pickup" ? "#00F2FF" : "rgba(255,255,255,0.1)"}`,
                                    transition: '0.3s'
                                }}>
                                    <BusinessIcon sx={{ fontSize: 40, color: choice === "pickup" ? "#00F2FF" : "rgba(255,255,255,0.4)" }} />
                                </Box>
                                <Typography variant="h6" fontWeight={800} gutterBottom>Self Pickup</Typography>
                                <Typography variant="body2" sx={{ opacity: 0.6, fontSize: '0.85rem' }}>
                                    Collect your item directly from our local office in Meloor.
                                </Typography>
                            </CardContent>
                        </Card>

                        {/* OPTION 2: DELIVERY */}
                        <Card
                            className={`choice-card delivery ${choice === "delivery" ? "selected" : ""}`}
                            onClick={() => setChoice("delivery")}
                        >
                            <CardContent sx={{ textAlign: 'center', p: 4 }}>
                                <Box sx={{
                                    width: 80, height: 80, borderRadius: "50%",
                                    bgcolor: choice === "delivery" ? "rgba(0, 230, 118, 0.1)" : "rgba(255,255,255,0.03)",
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    margin: '0 auto 20px',
                                    border: `1px solid ${choice === "delivery" ? "#00E676" : "rgba(255,255,255,0.1)"}`,
                                    transition: '0.3s'
                                }}>
                                    <LocalShippingIcon sx={{ fontSize: 40, color: choice === "delivery" ? "#00E676" : "rgba(255,255,255,0.4)" }} />
                                </Box>
                                <Typography variant="h6" fontWeight={800} gutterBottom>Home Delivery</Typography>
                                <Typography variant="body2" sx={{ opacity: 0.6, fontSize: '0.85rem' }}>
                                    Our logistics team will bring the item to your doorstep.
                                </Typography>
                            </CardContent>
                        </Card>
                    </Stack>

                    <AnimatePresence mode="wait">
                        {choice === "pickup" && (
                            <motion.div
                                key="pickup-pane"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.4 }}
                            >
                                <Box className="address-box" sx={{ mb: 4 }}>
                                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                                        <Box>
                                            <Typography variant="h6" fontWeight={800} sx={{ display: 'flex', alignItems: 'center', gap: 1, color: "#00F2FF" }}>
                                                <LocationOnIcon fontSize="small" /> Auctura Local HQ
                                            </Typography>
                                            <Typography variant="body2" sx={{ mt: 1, color: "rgba(255,255,255,0.7)", maxWidth: 350 }}>
                                                {officeLocation.address}
                                            </Typography>
                                        </Box>
                                        <Tooltip title="Copy Address">
                                            <IconButton onClick={handleCopyAddress} size="small" sx={{ color: "rgba(255,255,255,0.4)", bgcolor: "rgba(255,255,255,0.05)" }}>
                                                <ContentCopyIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </Stack>

                                    <Box className="map-mockup" sx={{ mb: 4, height: 280 }}>
                                        <iframe
                                            title="office-location"
                                            width="100%"
                                            height="100%"
                                            frameBorder="0"
                                            style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(0.9)' }}
                                            src={`https://maps.google.com/maps?q=${encodeURIComponent(officeLocation.address)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                                        ></iframe>
                                    </Box>

                                    <Button
                                        fullWidth
                                        variant="contained"
                                        size="large"
                                        className="premium-btn btn-pickup"
                                        sx={{ py: 2, fontSize: '1.1rem' }}
                                        onClick={() => navigate(`/delivery-details/${id}?type=pickup`)}
                                    >
                                        Confirm Pickup Location
                                    </Button>
                                </Box>
                            </motion.div>
                        )}

                        {choice === "delivery" && (
                            <motion.div
                                key="delivery-pane"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.4 }}
                                style={{ textAlign: 'center', padding: '20px 0' }}
                            >
                                <Box sx={{ p: 4, borderRadius: 6, bgcolor: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", mb: 2 }}>
                                    <LocalShippingIcon sx={{ fontSize: 60, opacity: 0.2, mb: 2 }} />
                                    <Typography variant="h6" fontWeight={700} gutterBottom>Ready for Dispatch</Typography>
                                    <Typography variant="body2" color="rgba(255,255,255,0.5)" mb={4}>
                                        We'll need your full address and contact details to proceed with the delivery.
                                    </Typography>
                                    <Button
                                        variant="contained"
                                        size="large"
                                        className="premium-btn btn-delivery"
                                        sx={{ py: 2, px: 8, fontSize: '1.1rem' }}
                                        onClick={() => navigate(`/delivery-details/${id}?type=delivery`)}
                                    >
                                        Continue to Address Details
                                    </Button>
                                </Box>
                            </motion.div>
                        )}

                        {!choice && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '40px 0' }}>
                                <Typography variant="body2" color="rgba(255,255,255,0.3)">
                                    Please select an option above to continue
                                </Typography>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </Container>
        </Box>
    );
}
