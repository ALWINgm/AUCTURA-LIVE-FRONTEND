import React, { useState } from "react";
import {
    Box,
    Paper,
    Button,
    TextField,
    Typography,
    Link,
    Alert,
    Container,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    Grid,
    Stepper,
    Step,
    StepLabel,
    CircularProgress,
    Stack,
    LinearProgress
} from "@mui/material";
import {
    CloudUpload as CloudUploadIcon,
    CheckCircle as CheckCircleIcon,
    Security as SecurityIcon,
    NavigateNext as NavigateNextIcon,
    NavigateBefore as NavigateBeforeIcon,
    AccountBalance as AccountBalanceIcon,
    Badge as BadgeIcon,
    Person as PersonIcon
} from "@mui/icons-material";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const steps = ['Personal Details', 'Identity Verification', 'Bank Details', 'Security'];

export default function DeliveryPartnerSignup() {
    const navigate = useNavigate();
    const [activeStep, setActiveStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [licenseFile, setLicenseFile] = useState(null);

    // Form Data
    const [formData, setFormData] = useState({
        FullName: "",
        Email: "",
        Phone: "",
        vehicle: "",
        vehicleNo: "",
        region: "", // State for Officer Location
        verificationId: "",
        licenseUrl: null,
        bankAccount: "",
        ifsc: "",
        holderName: "",
        Password: "",
        ConfirmPassword: ""
    });

    // AI Verification State
    const [verifying, setVerifying] = useState(false);
    const [verificationStatus, setVerificationStatus] = useState("idle"); // idle, scanning, verified, failed
    const [progress, setProgress] = useState(0);

    const handleInput = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleNext = () => {
        if (activeStep === 0) {
            if (!formData.FullName || !formData.Email || !formData.Phone || !formData.vehicle || !formData.vehicleNo) {
                alert("Please fill all personal and vehicle details.");
                return;
            }
        }
        if (activeStep === 1) {
            if (verificationStatus !== 'verified') {
                alert("Please verify your license with AI first.");
                return;
            }
        }
        if (activeStep === 2) {
            if (!formData.bankAccount || !formData.ifsc || !formData.holderName) {
                alert("Please enter bank details for payouts.");
                return;
            }
        }

        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    // Polling for Officer Approval
    React.useEffect(() => {
        let interval;
        if (verificationStatus === "pending") {
            interval = setInterval(() => {
                const requestId = localStorage.getItem("current_verification_id");
                const queue = JSON.parse(localStorage.getItem("officer_queue") || "[]");
                const myRequest = queue.find(r => r.id === requestId);

                if (myRequest && myRequest.status === "approved") {
                    setVerificationStatus("verified");
                    toast.success("Officer Approved your documents!");
                    clearInterval(interval);
                } else if (myRequest && myRequest.status === "rejected") {
                    setVerificationStatus("failed");
                    toast.error("Officer Rejected your request. Check details.");
                    clearInterval(interval);
                }
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [verificationStatus]);

    const handleLicenseUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLicenseFile(file);

            // Convert to Base64 for Mock Storage (Demo Only)
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({
                    ...prev,
                    licenseUrl: file.name,
                    licenseData: reader.result // Store Base64 string
                }));
            };
            reader.readAsDataURL(file);

            setVerificationStatus("idle");
        }
    };

    const sendToOfficer = () => {
        if (!licenseFile) {
            toast.error("Please upload your license first.");
            return;
        }
        if (!formData.region) {
            toast.error("Please select your region.");
            return;
        }

        setVerificationStatus("pending");

        // Mock Request to Officer
        const requestId = Math.random().toString(36).substr(2, 9);
        const newRequest = {
            id: requestId,
            name: formData.FullName,
            region: formData.region,
            license: formData.licenseUrl,
            licenseData: formData.licenseData, // Pass the actual image data
            status: "pending",
            time: new Date().toLocaleString()
        };

        // Save to Shared Queue
        const queue = JSON.parse(localStorage.getItem("officer_queue") || "[]");
        queue.push(newRequest);
        localStorage.setItem("officer_queue", JSON.stringify(queue));

        // Save current ID to poll
        localStorage.setItem("current_verification_id", requestId);

        toast.info(`Request Sent to ${formData.region} Officer. Waiting for validation...`);
    };

    const handleSubmit = async () => {
        if (formData.Password !== formData.ConfirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        setLoading(true);
        try {
            const payload = {
                FullName: formData.FullName,
                Email: formData.Email,
                Phone: formData.Phone,
                Password: formData.Password,
                vehicle: formData.vehicle,
                vehicleNo: formData.vehicleNo,
                licenseUrl: "https://auctura-cloud.com/licenses/" + formData.licenseUrl, // Mock URL
                bankDetails: {
                    accountNumber: formData.bankAccount,
                    ifsc: formData.ifsc,
                    holderName: formData.holderName
                }
            };

            const res = await api.post("/api/users/partner-signup", payload);
            if (res.status === 201) {
                // Success Animation or Redirect
                alert("Partner Account Created Successfully! Welcome to Auctura Delivery.");
                navigate("/");
            }
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Registration Failed");
        } finally {
            setLoading(false);
        }
    };

    /* RENDERING FORM CONTENT BASED ON STEP */
    const renderContent = () => {
        switch (activeStep) {
            case 0:
                return (
                    <Grid container spacing={3}>
                        <Grid item xs={12}><Typography variant="h6" fontWeight={700}>Personal Information</Typography></Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth label="Full Name" name="FullName" value={formData.FullName} onChange={handleInput} required />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="Email Address" name="Email" type="email" value={formData.Email} onChange={handleInput} required />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="Phone Number" name="Phone" value={formData.Phone} onChange={handleInput} required />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel>Vehicle Type</InputLabel>
                                <Select name="vehicle" value={formData.vehicle} label="Vehicle Type" onChange={handleInput}>
                                    <MenuItem value="Bike">Bike / Scooter</MenuItem>
                                    <MenuItem value="Car">Car / Van</MenuItem>
                                    <MenuItem value="Truck">Truck / Heavy</MenuItem>
                                    <MenuItem value="Electric">Electric Vehicle</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Vehicle Registration No"
                                name="vehicleNo"
                                value={formData.vehicleNo}
                                onChange={handleInput}
                                placeholder="e.g. MH-01-AB-1234"
                                required
                            />
                        </Grid>
                    </Grid>
                );
            case 1:
                return (
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                        <Typography variant="h6" fontWeight={700} gutterBottom>Officer Verification</Typography>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 4 }}>
                            Upload documents and select your region. An officer will verify your details in real-time.
                        </Typography>

                        {/* REGION SELECTION */}
                        <FormControl fullWidth sx={{ mb: 3, textAlign: 'left' }}>
                            <InputLabel>Select Region / Hub</InputLabel>
                            <Select
                                name="region"
                                value={formData.region || ""}
                                label="Select Region / Hub"
                                onChange={handleInput}
                                disabled={verificationStatus === "pending" || verificationStatus === "verified"}
                            >
                                <MenuItem value="Thrissur">Thrissur Hub</MenuItem>
                                <MenuItem value="Kochi">Kochi Regional Office</MenuItem>
                                <MenuItem value="Trivandrum">Trivandrum HQ</MenuItem>
                                <MenuItem value="Calicut">Calicut North</MenuItem>
                            </Select>
                        </FormControl>

                        <Paper
                            variant="outlined"
                            sx={{ p: 4, border: '2px dashed #ccc', borderRadius: 4, bgcolor: '#f8fafc', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
                        >
                            <input
                                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                                style={{ display: 'none' }}
                                id="license-upload"
                                type="file"
                                onChange={handleLicenseUpload}
                                disabled={verificationStatus === "pending" || verificationStatus === "verified"}
                            />
                            <label htmlFor="license-upload">
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    {formData.licenseUrl ? (
                                        <BadgeIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                                    ) : (
                                        <CloudUploadIcon sx={{ fontSize: 60, color: '#94a3b8', mb: 2 }} />
                                    )}
                                    <Typography fontWeight={600} color={formData.licenseUrl ? "textPrimary" : "textSecondary"}>
                                        {formData.licenseUrl ? formData.licenseUrl : "Click to Upload License"}
                                    </Typography>
                                </Box>
                            </label>
                        </Paper>

                        <Box sx={{ mt: 4 }}>
                            {verificationStatus === 'idle' && formData.licenseUrl && (
                                <Button variant="contained" color="secondary" onClick={sendToOfficer} startIcon={<SecurityIcon />}>
                                    Send to Officer
                                </Button>
                            )}

                            {verificationStatus === 'pending' && (
                                <Alert severity="info" icon={<CircularProgress size={20} />}>
                                    Request Sent to {formData.region}. Waiting for Officer approval...
                                </Alert>
                            )}

                            {verificationStatus === 'verified' && (
                                <Alert icon={<CheckCircleIcon fontSize="inherit" />} severity="success">
                                    Approved by Officer! You can proceed.
                                </Alert>
                            )}

                            {verificationStatus === 'failed' && (
                                <Button variant="outlined" color="error" onClick={() => setVerificationStatus("idle")}>
                                    Rejected. Try Again.
                                </Button>
                            )}
                        </Box>
                    </Box>
                );
            case 2:
                return (
                    <Grid container spacing={3}>
                        <Grid item xs={12}><Typography variant="h6" fontWeight={700}>Bank Details for Payouts</Typography></Grid>
                        <Grid item xs={12}>
                            <Alert severity="info" sx={{ mb: 2 }}>We process payments weekly directly to this account.</Alert>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth label="Account Holder Name" name="holderName" value={formData.holderName} onChange={handleInput} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="Account Number" name="bankAccount" value={formData.bankAccount} onChange={handleInput} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="IFSC Code" name="ifsc" value={formData.ifsc} onChange={handleInput} />
                        </Grid>
                    </Grid>
                );
            case 3:
                return (
                    <Grid container spacing={3}>
                        <Grid item xs={12}><Typography variant="h6" fontWeight={700}>Secure Your Account</Typography></Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth label="Password" name="Password" type="password" value={formData.Password} onChange={handleInput} />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth label="Confirm Password" name="ConfirmPassword" type="password" value={formData.ConfirmPassword} onChange={handleInput} />
                        </Grid>
                    </Grid>
                );
            default:
                return "Unknown Step";
        }
    };

    return (
        <Box sx={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            py: 4,
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
        }}>
            <Container maxWidth="md">
                <ToastContainer position="top-right" autoClose={3000} />
                <Paper
                    elevation={10}
                    sx={{
                        p: { xs: 2, md: 5 },
                        borderRadius: 4,
                        bgcolor: 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(10px)'
                    }}
                >
                    <Box sx={{ textAlign: "center", mb: 4 }}>
                        <Typography variant="h4" fontWeight={900} sx={{
                            background: "linear-gradient(to right, #2563eb, #9333ea)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent"
                        }}>
                            Delivery Partner Registration
                        </Typography>
                        <Typography color="textSecondary">Join the elite logistics network of Auctura</Typography>
                    </Box>

                    <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 5 }}>
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    <Box sx={{ minHeight: '300px' }}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeStep}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                {renderContent()}
                            </motion.div>
                        </AnimatePresence>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4, borderTop: '1px solid #e2e8f0', pt: 3 }}>
                        <Button
                            disabled={activeStep === 0}
                            onClick={handleBack}
                            startIcon={<NavigateBeforeIcon />}
                        >
                            Back
                        </Button>

                        {activeStep === steps.length - 1 ? (
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleSubmit}
                                disabled={loading}
                                size="large"
                                sx={{ borderRadius: 2, px: 4, fontWeight: 700 }}
                            >
                                {loading ? <CircularProgress size={24} color="inherit" /> : "Complete Registration"}
                            </Button>
                        ) : (
                            <Button
                                variant="contained"
                                onClick={handleNext}
                                endIcon={<NavigateNextIcon />}
                                size="large"
                                sx={{ borderRadius: 2, px: 4, fontWeight: 700, bgcolor: '#0f172a' }}
                            >
                                Next
                            </Button>
                        )}
                    </Box>
                </Paper>
            </Container>

            {/* CSS for Scanner Animation */}
            <style jsx>{`
                @keyframes scan {
                    0% { top: 0%; opacity: 0; }
                    50% { opacity: 1; }
                    100% { top: 100%; opacity: 0; }
                }
                .scanner-line {
                    position: absolute;
                    animation: scan 2s infinite linear;
                }
            `}</style>
        </Box>
    );
}
