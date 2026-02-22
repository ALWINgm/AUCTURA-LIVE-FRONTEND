import React, { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { Box, Typography, Button, Paper, TextField, Stack, Grid, Divider, CircularProgress } from "@mui/material";
import MapIcon from "@mui/icons-material/Map";
import HomeIcon from "@mui/icons-material/Home";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import { motion } from "framer-motion";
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

    const mapRef = React.useRef(null);
    const leafletMap = React.useRef(null);
    const markerRef = React.useRef(null);

    const [hubInfo, setHubInfo] = useState({
        name: "Auctura Meloor HQ",
        addr: "894Q+7MX, Meloor, Kerala 680311",
        query: "Auctura Meloor HQ, 894Q+7MX, Meloor, Kerala 680311"
    });
    const [auctionDetails, setAuctionDetails] = useState(null);

    // We can remove isEditing since viewMode handles it now, or keep it if lazy logic uses it. 
    // Looking at renderList/renderForm, isEditing is NOT used. viewMode is used.
    // Except... wait.
    // In my previous code Step 175, Step 169...
    // I see in renderList: `onClick={() => { setAddress(...); setViewMode("form"); }}`
    // I don't see `isEditing` used in the new `renderList` or `renderForm`.
    // BUT! In the code `useEffect` line 28 calls `setAddress`.
    // So restoring address state is key.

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

        // ... (Leaflet check code remains same but inside this hook or separate is fine)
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
    }, [id, navigate]); // Added dependencies to suppress warnings

    // ... (Leaflet Map Effect remains same)

    const reverseGeocode = async (lat, lng) => {
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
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
                // toast.success("Address updated from location!");
            }
        } catch (err) {
            console.error("Geocoding failed", err);
        }
    };

    const handleUseCurrentLocation = () => {
        if (!navigator.geolocation) {
            toast.error("Geolocation is not supported");
            return;
        }
        toast.info("Fetching location...");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                setAddress(prev => ({ ...prev, lat: latitude, lng: longitude }));
                reverseGeocode(latitude, longitude);
                setShowMap(true);
            },
            (err) => {
                console.error(err);
                if (err.code === 1) toast.error("Location permission denied");
                else if (err.code === 2) toast.error("Location unavailable");
                else if (err.code === 3) toast.error("Location request timed out");
                else toast.error("Could not get location");
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    };

    // Sync Map with State
    useEffect(() => {
        if (leafletMap.current && markerRef.current && address.lat && address.lng) {
            leafletMap.current.setView([address.lat, address.lng], 18);
            markerRef.current.setLatLng([address.lat, address.lng]);
        }
    }, [address.lat, address.lng]);

    // Initialize Map
    useEffect(() => {
        if ((showMap || type === 'pickup') && mapRef.current && !leafletMap.current && leafletReady) {
            const L = window.L;

            delete L.Icon.Default.prototype._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
                iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
            });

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
                    // We need to call reverseGeocode here. 
                    // Since reverseGeocode is a const function inside render, this closure should see it.
                    // However, to be safe with closure staleness if dependencies change (which they don't really here for this func),
                    // we'll explicitly call it.
                    reverseGeocode(pos.lat, pos.lng);
                });
            }

            setTimeout(() => {
                if (leafletMap.current) leafletMap.current.invalidateSize();
            }, 400);
        }
    }, [showMap, type, leafletReady]);
    // Removed address.lat/lng from dependencies to prevent map re-init loop. 
    // We only init map once. Subsequent updates are handled manually if needed or via drags.

    const handleCopyAddress = () => {
        const fullAddr = "Auctura Meloor HQ, 894Q+7MX, Meloor - Poolany - Adichili Rd, Meloor, Kerala 680311";
        navigator.clipboard.writeText(fullAddr);
        toast.success("Address copied to clipboard!");
    };

    // 6. PROPERTY AUCTION VIEW (Post-Payment)
    if (auctionDetails && auctionDetails.category === "Property Auctions") {
        return (
            <Box className="delivery-details-root">
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                    <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 6, maxWidth: 600, mx: 'auto', mt: 4 }}>
                        <Box sx={{ mb: 3 }}>
                            <img src="https://cdni.iconscout.com/illustration/premium/thumb/folder-with-documents-illustration-download-in-svg-png-gif-file-formats--paper-file-data-business-management-pack-illustrations-3790518.png" alt="docs" style={{ width: 150 }} />
                        </Box>

                        <Typography variant="h4" fontWeight={900} color="primary" gutterBottom>
                            Legal & Registration Pending
                        </Typography>

                        <Typography variant="body1" sx={{ mt: 2, mb: 4, lineHeight: 1.6, color: 'text.secondary', fontSize: '1.1rem' }}>
                            For property auctions, physical verification and documentation are mandatory required by law.
                            Please visit our nearest regional office to complete the registration and deed transfer process.
                        </Typography>

                        <Paper elevation={0} sx={{ bgcolor: '#f1f5f9', p: 3, borderRadius: 4, mb: 3, textAlign: 'left' }}>
                            <Typography variant="subtitle2" fontWeight={700} color="text.secondary" gutterBottom>
                                VISIT THIS LOCATION
                            </Typography>
                            <Typography variant="h6" fontWeight={800} gutterBottom>
                                {hubInfo.name}
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 2 }}>
                                {hubInfo.addr}
                            </Typography>

                            <Box sx={{ height: 250, borderRadius: 2, overflow: 'hidden' }}>
                                <iframe
                                    title="Office Map"
                                    width="100%"
                                    height="100%"
                                    frameBorder="0"
                                    style={{ border: 0 }}
                                    src={`https://maps.google.com/maps?width=100%25&height=600&hl=en&q=${encodeURIComponent(hubInfo.query)}&t=&z=14&ie=UTF8&iwloc=B&output=embed`}
                                    allowFullScreen
                                />
                            </Box>
                        </Paper>

                        <Button
                            variant="contained"
                            size="large"
                            fullWidth
                            sx={{ borderRadius: 3, bgcolor: '#0f172a' }}
                            onClick={() => navigate("/my-auctions")}
                        >
                            I Will Visit Later
                        </Button>
                    </Paper>
                </motion.div>
            </Box>
        );
    }

    // Default flow for normal items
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
        } finally {
            setLoading(false);
        }
    };

    if (done) {
        return (
            <Box className="delivery-details-root">
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                    <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 6, maxWidth: 500 }}>
                        <CheckCircleIcon sx={{ fontSize: 80, color: '#4caf50', mb: 2 }} />
                        <Typography variant="h4" fontWeight={900}>Confirmed!</Typography>
                        <Typography variant="body1" sx={{ mt: 2, opacity: 0.8 }}>
                            {type === "pickup"
                                ? "Your item is ready for pickup at our office. Please show this OTP to our executive."
                                : "Your delivery is being processed. Provide this OTP to the delivery partner upon arrival."
                            }
                        </Typography>

                        <Box sx={{ mt: 4 }}>
                            <Typography variant="overline" color="textSecondary">Delivery Verification OTP</Typography>
                            <Box className="otp-box">{otp}</Box>
                        </Box>

                        <Button
                            variant="outlined"
                            sx={{ mt: 4, borderRadius: 3 }}
                            onClick={() => navigate("/my-auctions")}
                        >
                            Back to My Auctions
                        </Button>
                    </Paper>
                </motion.div>
            </Box>
        );
    }

    /* RENDER LIST VIEW (Mimic Flipkart) */
    const renderList = () => (
        <Box>
            {/* ADD NEW HEADER */}
            <Paper
                sx={{
                    p: 2,
                    mb: 2,
                    display: "flex",
                    alignItems: "center",
                    cursor: "pointer",
                    color: "#2874f0"
                }}
                onClick={() => {
                    setAddress({ line1: "", city: "", state: "", pincode: "", lat: 10.2798, lng: 76.3984 });
                    setViewMode("form");
                }}
            >
                <Typography fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    + ADD A NEW ADDRESS
                </Typography>
            </Paper>

            {/* SAVED ADDRESSES LIST */}
            {user && user.address && user.address.line1 && (
                <Paper sx={{ p: 0, mb: 2, overflow: 'hidden' }}>
                    <Box sx={{ p: 3, borderBottom: '1px solid #f0f0f0' }}>
                        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                            <Box sx={{
                                bgcolor: "#f0f0f0",
                                px: 1,
                                py: 0.5,
                                borderRadius: 1,
                                fontSize: '11px',
                                fontWeight: 600,
                                color: '#878787'
                            }}>
                                HOME
                            </Box>
                            <Typography fontWeight={700}>{user.FullName}</Typography>
                            <Typography fontWeight={700}>{user.Phone}</Typography>
                        </Stack>

                        <Typography variant="body2" sx={{ color: '#212121', mb: 2 }}>
                            {user.address.line1}, {user.address.city}, {user.address.state} - <b>{user.address.pincode}</b>
                        </Typography>

                        <Button
                            variant="contained"
                            color="warning"
                            sx={{
                                bgcolor: "#fb641b",
                                fontWeight: 600,
                                px: 4,
                                py: 1.5,
                                textTransform: 'uppercase',
                                boxShadow: 'none',
                                '&:hover': { bgcolor: "#f4511e" }
                            }}
                            onClick={() => {
                                // Use saved address
                                setAddress(user.address);
                                handleSubmit();
                            }}
                        >
                            Deliver Here
                        </Button>
                    </Box>
                </Paper>
            )}
        </Box>
    );

    /* RENDER FORM VIEW */
    const renderForm = () => (
        <Box>
            <Paper sx={{ p: 3, bgcolor: '#f5faff', mb: 2 }}>
                <Typography color="primary" fontWeight={600} gutterBottom>ADD NEW ADDRESS</Typography>

                <Stack spacing={3} sx={{ mt: 2 }}>
                    <Stack direction="row" spacing={2}>
                        <TextField
                            label="Name" fullWidth size="small"
                            defaultValue={user?.FullName}
                        />
                        <TextField
                            label="10-digit mobile number" fullWidth size="small"
                            defaultValue={user?.Phone}
                        />
                    </Stack>

                    <Stack direction="row" spacing={2}>
                        <TextField
                            label="Pincode" size="small" fullWidth
                            value={address.pincode}
                            onChange={e => setAddress({ ...address, pincode: e.target.value })}
                        />
                        <TextField
                            label="Locality" size="small" fullWidth
                            value={address.city}
                            onChange={e => setAddress({ ...address, city: e.target.value })}
                        />
                    </Stack>

                    <TextField
                        label="Address (Area and Street)"
                        fullWidth
                        multiline rows={3}
                        value={address.line1}
                        onChange={e => setAddress({ ...address, line1: e.target.value })}
                    />

                    <Stack direction="row" spacing={2}>
                        <TextField
                            label="City/District/Town" size="small" fullWidth
                            value={address.city}
                            onChange={e => setAddress({ ...address, city: e.target.value })}
                        />
                        <TextField
                            label="State" size="small" fullWidth
                            value={address.state}
                            onChange={e => setAddress({ ...address, state: e.target.value })}
                        />
                    </Stack>

                    {/* Map Toggle & Location */}
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Button
                            startIcon={<MyLocationIcon />}
                            variant="contained"
                            size="small"
                            color="primary"
                            onClick={handleUseCurrentLocation}
                            sx={{
                                borderRadius: 1,
                                textTransform: 'none',
                                bgcolor: '#2874f0',
                                '&:hover': { bgcolor: '#1a64d0' }
                            }}
                        >
                            Use my current location
                        </Button>
                        <Button
                            startIcon={<MapIcon />}
                            variant="text"
                            onClick={() => setShowMap(!showMap)}
                            sx={{ textTransform: 'none' }}
                        >
                            {showMap ? "Hide Map" : "Pin Location on Map"}
                        </Button>
                    </Stack>

                    <Box
                        ref={mapRef}
                        className="map-container"
                        sx={{
                            height: showMap ? '300px' : '0px',
                            width: '100%',
                            transition: 'height 0.3s',
                            overflow: 'hidden',
                            borderRadius: 2
                        }}
                    />

                    <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                        <Button
                            variant="contained"
                            sx={{ bgcolor: "#fb641b", px: 4, py: 1.5, fontWeight: 700 }}
                            onClick={handleSubmit}
                        >
                            SAVE AND DELIVER HERE
                        </Button>
                        <Button
                            color="inherit"
                            sx={{ fontWeight: 600 }}
                            onClick={() => setViewMode("list")}
                        >
                            CANCEL
                        </Button>
                    </Stack>
                </Stack>
            </Paper>
        </Box>
    );

    return (
        <Box className="delivery-details-root" sx={{ bgcolor: "#f1f3f6", minHeight: "100vh", py: 4 }}>
            <Paper className="details-card" sx={{ p: 0, borderRadius: 2, maxWidth: 800, mx: 'auto', overflow: 'hidden', boxShadow: 'none', bgcolor: 'transparent' }}>
                {/* HEADER */}
                <Box sx={{ bgcolor: 'primary.main', p: 2, color: 'white', mb: 2, borderRadius: 1 }}>
                    <Typography variant="h6" fontWeight={700}>
                        {type === "pickup" ? "Pickup Confirmation" : "Delivery Address"}
                    </Typography>
                </Box>

                {type === "pickup" ? (
                    <Paper sx={{ p: 4 }}>
                        <Typography variant="h6" fontWeight={700} display="flex" alignItems="center" gap={1} gutterBottom>
                            <HomeIcon color="primary" /> Hub Location
                        </Typography>
                        <Box sx={{ p: 2, border: '1px dashed #ccc', borderRadius: 2, bgcolor: '#f9f9f9', position: 'relative' }}>
                            <Typography fontWeight={800}>{hubInfo.name}</Typography>
                            <Typography>{hubInfo.addr}</Typography>
                            <Button
                                size="small"
                                sx={{ position: 'absolute', right: 8, top: 8 }}
                                onClick={() => {
                                    navigator.clipboard.writeText(hubInfo.query);
                                    toast.success("Hub address copied!");
                                }}
                            >
                                Copy
                            </Button>
                        </Box>

                        <Button
                            startIcon={<MapIcon />}
                            variant="outlined"
                            fullWidth
                            sx={{ mt: 2, textTransform: 'none', fontWeight: 600 }}
                            onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(hubInfo.query)}`, '_blank')}
                        >
                            Navigate to Hub
                        </Button>

                        <Button
                            fullWidth
                            variant="contained"
                            size="large"
                            sx={{ mt: 3, bgcolor: "#fb641b", fontWeight: 700 }}
                            onClick={handleSubmit}
                        >
                            CONFIRM PICKUP
                        </Button>
                    </Paper>
                ) : (
                    <>
                        {viewMode === "list" ? renderList() : renderForm()}
                    </>
                )}
            </Paper>
        </Box>
    );
}
