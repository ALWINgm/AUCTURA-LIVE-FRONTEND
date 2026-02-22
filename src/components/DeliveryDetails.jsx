import React, { useState, useEffect, useRef } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import {
    Box, Typography, Button, TextField, Stack, Grid, Container,
    IconButton, Tooltip, CircularProgress, Avatar, Paper, Divider
} from "@mui/material";
import MapIcon from "@mui/icons-material/Map";
import HomeIcon from "@mui/icons-material/Home";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import InfoIcon from "@mui/icons-material/Info";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import api from "../api";
import "./styles/Delivery.css";

export default function DeliveryDetails() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const type = searchParams.get("type"); // pickup or delivery
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [viewMode, setViewMode] = useState("list"); // "list" | "form"

    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);
    const [otp, setOtp] = useState("");
    const [address, setAddress] = useState({
        line1: "",
        city: "",
        state: "",
        pincode: "",
        lat: 10.2798,
        lng: 76.3984
    });
    const [showMap, setShowMap] = useState(false);
    const [leafletReady, setLeafletReady] = useState(false);

    const mapRef = useRef(null);
    const leafletMap = useRef(null);
    const markerRef = useRef(null);

    const [hubInfo, setHubInfo] = useState({
        name: "Auctura Meloor HQ",
        addr: "894Q+7MX, Meloor, Kerala 680311",
        query: "Auctura Meloor HQ, 894Q+7MX, Meloor, Kerala 680311"
    });
    const [auctionDetails, setAuctionDetails] = useState(null);

    useEffect(() => {
        const raw = sessionStorage.getItem("user");
        if (raw) {
            const u = JSON.parse(raw);
            setUser(u);
            if (u.address) {
                setAddress(prev => ({
                    ...prev,
                    line1: u.address.line1 || "",
                    city: u.address.city || "",
                    state: u.address.state || "",
                    pincode: u.address.pincode || "",
                    lat: u.address.lat || prev.lat,
                    lng: u.address.lng || prev.lng
                }));
            }
        }

        const checkL = setInterval(() => {
            if (window.L) {
                setLeafletReady(true);
                clearInterval(checkL);
            }
        }, 300);

        async function checkStatus() {
            try {
                const res = await api.get(`/api/delivery/status/${id}`);
                setAuctionDetails(res.data);

                const loc = res.data.location ? res.data.location.toLowerCase() : "";
                if (loc.includes('thrissur')) {
                    setHubInfo({
                        name: "Auctura Thrissur Hub",
                        addr: "Thrissur Round, Thrissur, Kerala 680001",
                        query: "Thrissur Round, Thrissur, Kerala 680001"
                    });
                }

                if (res.data.otp) {
                    navigate(`/payment-success/${id}`);
                }
            } catch (err) {
                console.error(err);
            }
        }
        checkStatus();

        return () => clearInterval(checkL);
    }, [id, navigate]);

    const reverseGeocode = async (lat, lng) => {
        try {
            // Adding a small delay to avoid Nominatim's strict rate limiting
            await new Promise(r => setTimeout(r, 600));

            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, {
                headers: {
                    'Accept-Language': 'en'
                },
                mode: 'cors'
            });

            if (!response.ok) throw new Error("API Limit Reached");

            const data = await response.json();
            if (data && data.address) {
                const a = data.address;
                setAddress(prev => ({
                    ...prev,
                    line1: [a.road, a.suburb, a.neighbourhood, a.building].filter(Boolean).join(", "),
                    city: a.city || a.town || a.village || a.county || "",
                    state: a.state || "",
                    pincode: a.postcode || "",
                    lat, lng
                }));
            }
        } catch (err) {
            console.warn("Geocoding suppressed or failed due to CORS/Rate-limit:", err.message);
            // We don't toast error here because it's a non-critical utility feature
            // The user can still enter the address manually.
        }
    };

    const handleUseCurrentLocation = (highAccuracy = true) => {
        if (!navigator.geolocation) {
            toast.error("Geolocation is not supported by your browser");
            return;
        }

        if (highAccuracy) {
            toast.info("Fetching precise location...");
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                setAddress(prev => ({ ...prev, lat: latitude, lng: longitude }));
                reverseGeocode(latitude, longitude);
                setShowMap(true);
                toast.dismiss();
                toast.success("Location found!");
            },
            (err) => {
                console.warn("Geolocation Error:", err.message, "Code:", err.code);

                // If High Accuracy fails (e.g. timeout or unavailable), try Low Accuracy as fallback
                if (highAccuracy && (err.code === 3 || err.code === 2)) {
                    toast.dismiss();
                    toast.info("Precise location slow, trying approximate...");
                    handleUseCurrentLocation(false);
                    return;
                }

                toast.dismiss();
                if (err.code === 1) {
                    toast.error("Permission denied. Please allow location access in your browser settings.");
                } else if (err.code === 2) {
                    toast.error("GPS Unavailable: Your device cannot establish a position. Please check if your system's Location/GPS is turned ON.");
                } else if (err.code === 3) {
                    toast.error("Location request timed out. Please try again or enter manually.");
                } else {
                    toast.error("Could not get location. Please enter your address manually.");
                }
            },
            {
                enableHighAccuracy: highAccuracy,
                timeout: highAccuracy ? 8000 : 15000,
                maximumAge: highAccuracy ? 0 : 60000
            }
        );
    };

    useEffect(() => {
        if (leafletMap.current && markerRef.current && address.lat && address.lng) {
            leafletMap.current.setView([address.lat, address.lng], 18);
            markerRef.current.setLatLng([address.lat, address.lng]);
        }
    }, [address.lat, address.lng]);

    useEffect(() => {
        if ((showMap || type === 'pickup') && mapRef.current && !leafletMap.current && leafletReady) {
            const L = window.L;

            // Fix for marker icons being blocked by Tracking Prevention or CORS
            const DefaultIcon = L.icon({
                iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
                iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
                shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            });
            L.Marker.prototype.options.icon = DefaultIcon;

            leafletMap.current = L.map(mapRef.current).setView([address.lat, address.lng], 13);
            L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
                maxZoom: 20,
                subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
                attribution: '&copy; Google Maps'
            }).addTo(leafletMap.current);

            markerRef.current = L.marker([address.lat, address.lng], {
                draggable: type === 'delivery'
            }).addTo(leafletMap.current);

            if (type === 'delivery') {
                markerRef.current.on('dragend', () => {
                    const pos = markerRef.current.getLatLng();
                    reverseGeocode(pos.lat, pos.lng);
                });
            }

            setTimeout(() => {
                if (leafletMap.current) leafletMap.current.invalidateSize();
            }, 400);
        }
    }, [showMap, type, leafletReady]);

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const res = await api.post(`/api/delivery/setup`, {
                auctionId: id,
                type,
                address: type === "delivery" ? address : null
            });
            setOtp(res.data.otp);
            setDone(true);
        } catch (err) {
            console.error(err);
            toast.error("Failed to setup delivery");
        } finally {
            setLoading(false);
        }
    };

    if (done) {
        return (
            <Box className="delivery-details-root">
                <Container maxWidth="sm">
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel" style={{ textAlign: 'center' }}>
                        <Box sx={{
                            width: 100, height: 100, borderRadius: "50%",
                            bgcolor: "rgba(0, 230, 118, 0.1)",
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 30px', border: '2px solid #00E676'
                        }}>
                            <CheckCircleIcon sx={{ fontSize: 60, color: '#00E676' }} />
                        </Box>
                        <Typography variant="h4" fontWeight={900} sx={{ mb: 2 }}>Order Confirmed!</Typography>
                        <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.6)", mb: 4 }}>
                            {type === "pickup"
                                ? "Your item is ready for pickup at our office. Please present this verification code to our executive."
                                : "Delivery request successful. Provide this OTP to the delivery partner when they arrive at your location."
                            }
                        </Typography>

                        <Box sx={{ p: 4, bgcolor: "rgba(255,255,255,0.03)", borderRadius: 6, border: "1px solid rgba(255,255,255,0.1)", mb: 4 }}>
                            <Typography variant="overline" sx={{ color: "rgba(255,255,255,0.4)", letterSpacing: 2 }}>Verification ID</Typography>
                            <Box sx={{ mt: 1 }}><span className="otp-box">{otp}</span></Box>
                        </Box>

                        <Button
                            variant="outlined"
                            fullWidth
                            className="premium-btn"
                            sx={{ py: 2, borderColor: "rgba(255,255,255,0.2)", color: "#fff" }}
                            onClick={() => navigate("/my-auctions")}
                        >
                            Back to Dashboard
                        </Button>
                    </motion.div>
                </Container>
            </Box>
        );
    }

    if (auctionDetails && auctionDetails.category === "Property Auctions") {
        return (
            <Box className="delivery-details-root">
                <Container maxWidth="md">
                    <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="glass-panel">
                        <Stack direction="row" spacing={2} alignItems="center" mb={4}>
                            <InfoIcon sx={{ color: "#FFD700", fontSize: 32 }} />
                            <Typography variant="h4" fontWeight={900}>Physical Registry Required</Typography>
                        </Stack>

                        <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.7)", mb: 4, lineHeight: 1.8 }}>
                            For high-value assets like **Property**, legal documentation and deed transfers must be completed at our regional hub. This ensures full compliance with local registration laws.
                        </Typography>

                        <Box className="address-box" sx={{ p: 4, mb: 4 }}>
                            <Typography variant="overline" color="#00F2FF" sx={{ fontWeight: 800 }}>Visit Regional HQ</Typography>
                            <Typography variant="h6" fontWeight={800} sx={{ mt: 1 }}>{hubInfo.name}</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.6, mb: 3 }}>{hubInfo.addr}</Typography>

                            <Box className="map-mockup" sx={{ height: 300 }}>
                                <iframe
                                    title="Office Map"
                                    width="100%"
                                    height="100%"
                                    frameBorder="0"
                                    style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(0.9)' }}
                                    src={`https://maps.google.com/maps?q=${encodeURIComponent(hubInfo.query)}&t=&z=14&ie=UTF8&iwloc=B&output=embed`}
                                />
                            </Box>
                        </Box>

                        <Button
                            variant="contained"
                            fullWidth
                            className="premium-btn btn-pickup"
                            sx={{ py: 2 }}
                            onClick={() => navigate("/my-auctions")}
                        >
                            Acknowledged
                        </Button>
                    </motion.div>
                </Container>
            </Box>
        );
    }

    return (
        <Box className="delivery-details-root">
            <Container maxWidth="md" className="details-card">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>

                    <Stack direction="row" alignItems="center" mb={4}>
                        <IconButton
                            onClick={() => navigate(`/delivery-choice/${id}`)}
                            sx={{ color: "rgba(255,255,255,0.6)", mr: 2, bgcolor: "rgba(255,255,255,0.05)" }}
                        >
                            <ArrowBackIcon />
                        </IconButton>
                        <Box>
                            <Typography variant="h4" fontWeight={900} sx={{
                                background: "linear-gradient(90deg, #fff, #94a3b8)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent"
                            }}>
                                {type === "pickup" ? "Hub Pickup" : "Delivery Details"}
                            </Typography>
                            <Typography variant="body2" color="rgba(255,255,255,0.5)">
                                {type === "pickup" ? "Select the hub to pick up your item" : "Provide your address for doorstep delivery"}
                            </Typography>
                        </Box>
                    </Stack>

                    {type === "pickup" ? (
                        <Box className="glass-panel">
                            <Typography variant="h6" fontWeight={800} sx={{ display: 'flex', alignItems: 'center', gap: 1, color: "#00F2FF", mb: 3 }}>
                                <HomeIcon /> Selected Hub
                            </Typography>

                            <Box className="address-box" sx={{ mb: 4 }}>
                                <Typography fontWeight={800} variant="h6">{hubInfo.name}</Typography>
                                <Typography variant="body2" sx={{ opacity: 0.7 }}>{hubInfo.addr}</Typography>
                                <Stack direction="row" spacing={2} mt={3}>
                                    <Button
                                        startIcon={<ContentCopyIcon fontSize="small" />}
                                        size="small"
                                        sx={{ color: "#00F2FF" }}
                                        onClick={() => {
                                            navigator.clipboard.writeText(hubInfo.addr);
                                            toast.success("Copied!");
                                        }}
                                    >
                                        Copy Address
                                    </Button>
                                    <Button
                                        startIcon={<MapIcon fontSize="small" />}
                                        size="small"
                                        sx={{ color: "#fff" }}
                                        onClick={() => window.open(`https://maps.google.com?q=${encodeURIComponent(hubInfo.addr)}`, '_blank')}
                                    >
                                        View Map
                                    </Button>
                                </Stack>
                            </Box>

                            <Button
                                fullWidth
                                variant="contained"
                                className="premium-btn btn-pickup"
                                sx={{ py: 2.5, fontSize: '1.2rem' }}
                                onClick={handleSubmit}
                                disabled={loading}
                            >
                                {loading ? <CircularProgress size={24} /> : "Confirm Pickup Setup"}
                            </Button>
                        </Box>
                    ) : (
                        <AnimatePresence mode="wait">
                            {viewMode === "list" ? (
                                <motion.div key="addr-list" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 20, opacity: 0 }}>
                                    <Box className="glass-panel" sx={{ p: 0, overflow: 'hidden' }}>
                                        <Box sx={{ p: 4, background: "rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                                            <Typography variant="h6" fontWeight={800}>Saved Addresses</Typography>
                                        </Box>

                                        <Box sx={{ p: 4 }}>
                                            {user?.address?.line1 ? (
                                                <Box className="address-box" sx={{
                                                    cursor: 'pointer', mb: 3,
                                                    transition: '0.3s',
                                                    '&:hover': { background: "rgba(255,255,255,0.06)", borderColor: "#00E676" }
                                                }}>
                                                    <Stack direction="row" justifyContent="space-between" mb={2}>
                                                        <Chip label="PRIMARY" size="small" sx={{ bgcolor: "#00E676", color: "#000", fontWeight: 900, fontSize: 10 }} />
                                                        <Typography variant="body2" sx={{ opacity: 0.5 }}>HOME</Typography>
                                                    </Stack>
                                                    <Typography fontWeight={800} variant="h6">{user.FullName}</Typography>
                                                    <Typography variant="body2" sx={{ opacity: 0.7, mt: 1 }}>{user.address.line1}, {user.address.city}, {user.address.state} - {user.address.pincode}</Typography>
                                                    <Typography variant="body2" sx={{ opacity: 0.7, mt: 1 }}>📞 {user.Phone}</Typography>

                                                    <Button
                                                        fullWidth
                                                        variant="contained"
                                                        className="premium-btn btn-delivery"
                                                        sx={{ mt: 3 }}
                                                        onClick={() => {
                                                            setAddress(user.address);
                                                            handleSubmit();
                                                        }}
                                                    >
                                                        Deliver to this Location
                                                    </Button>
                                                </Box>
                                            ) : (
                                                <Typography variant="body2" sx={{ textAlign: 'center', opacity: 0.4, my: 4 }}>No saved addresses found</Typography>
                                            )}

                                            <Button
                                                fullWidth
                                                variant="outlined"
                                                className="premium-btn"
                                                sx={{ py: 1.5, borderColor: "rgba(255,255,255,0.1)", color: "#94a3b8" }}
                                                onClick={() => setViewMode("form")}
                                            >
                                                + ADD NEW ADDRESS
                                            </Button>
                                        </Box>
                                    </Box>
                                </motion.div>
                            ) : (
                                <motion.div key="addr-form" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }}>
                                    <Box className="glass-panel">
                                        <Typography variant="h6" fontWeight={800} mb={3}>New Delivery Address</Typography>

                                        <Grid container spacing={2}>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <TextField
                                                    label="Receiver Name" fullWidth
                                                    defaultValue={user?.FullName}
                                                    variant="filled"
                                                    InputProps={{ sx: { bgcolor: "rgba(255,255,255,0.05)", color: "#fff" } }}
                                                    InputLabelProps={{ sx: { color: "rgba(255,255,255,0.4)" } }}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <TextField
                                                    label="Phone Number" fullWidth
                                                    defaultValue={user?.Phone}
                                                    variant="filled"
                                                    InputProps={{ sx: { bgcolor: "rgba(255,255,255,0.05)", color: "#fff" } }}
                                                    InputLabelProps={{ sx: { color: "rgba(255,255,255,0.4)" } }}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <TextField
                                                    label="Pincode" fullWidth
                                                    value={address.pincode}
                                                    onChange={e => setAddress({ ...address, pincode: e.target.value })}
                                                    variant="filled"
                                                    InputProps={{ sx: { bgcolor: "rgba(255,255,255,0.05)", color: "#fff" } }}
                                                    InputLabelProps={{ sx: { color: "rgba(255,255,255,0.4)" } }}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <TextField
                                                    label="City" fullWidth
                                                    value={address.city}
                                                    onChange={e => setAddress({ ...address, city: e.target.value })}
                                                    variant="filled"
                                                    InputProps={{ sx: { bgcolor: "rgba(255,255,255,0.05)", color: "#fff" } }}
                                                    InputLabelProps={{ sx: { color: "rgba(255,255,255,0.4)" } }}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12 }}>
                                                <TextField
                                                    label="House No, Building, Street" fullWidth multiline rows={2}
                                                    value={address.line1}
                                                    onChange={e => setAddress({ ...address, line1: e.target.value })}
                                                    variant="filled"
                                                    InputProps={{ sx: { bgcolor: "rgba(255,255,255,0.05)", color: "#fff" } }}
                                                    InputLabelProps={{ sx: { color: "rgba(255,255,255,0.4)" } }}
                                                />
                                            </Grid>
                                        </Grid>

                                        <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
                                            <Button
                                                startIcon={<MyLocationIcon />}
                                                sx={{ color: "#00F2FF", textTransform: 'none' }}
                                                onClick={() => handleUseCurrentLocation(true)}
                                            >
                                                Use GPS
                                            </Button>
                                            <Button
                                                startIcon={<MapIcon />}
                                                sx={{ color: "rgba(255,255,255,0.5)", textTransform: 'none' }}
                                                onClick={() => setShowMap(!showMap)}
                                            >
                                                {showMap ? "Hide Map" : "Pin on Map"}
                                            </Button>
                                        </Stack>

                                        <Box ref={mapRef} sx={{
                                            height: showMap ? 300 : 0, transition: '0.4s',
                                            overflow: 'hidden', borderRadius: 6, mt: showMap ? 3 : 0,
                                            border: "1px solid rgba(0, 242, 255, 0.3)",
                                            filter: 'invert(90%) hue-rotate(180deg) brightness(0.9)',
                                            boxShadow: showMap ? "0 0 20px rgba(0, 242, 255, 0.1)" : "none"
                                        }} />

                                        {showMap && (
                                            <Typography variant="caption" sx={{ display: 'block', mt: 1.5, textAlign: 'center', color: "rgba(255,255,255,0.4)" }}>
                                                📍 Wrong building? <b>Drag the blue pin</b> to your exact doorstep.
                                            </Typography>
                                        )}

                                        <Stack direction="row" spacing={2} sx={{ mt: 5 }}>
                                            <Button
                                                variant="contained"
                                                className="premium-btn btn-delivery"
                                                sx={{ flex: 1, py: 2 }}
                                                onClick={handleSubmit}
                                                disabled={loading}
                                            >
                                                {loading ? <CircularProgress size={24} /> : "Save & Deliver"}
                                            </Button>
                                            <Button
                                                variant="outlined"
                                                className="premium-btn"
                                                sx={{ flex: 0.5, borderColor: "rgba(255,255,255,0.1)", color: "#fff" }}
                                                onClick={() => setViewMode("list")}
                                            >
                                                Cancel
                                            </Button>
                                        </Stack>
                                    </Box>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    )}
                </motion.div>
            </Container>
        </Box>
    );
}
