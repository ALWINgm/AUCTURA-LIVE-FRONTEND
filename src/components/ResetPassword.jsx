// src/components/ResetPassword.jsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link
} from "@mui/material";
import { Visibility, VisibilityOff, LockReset, Email, VpnKey } from "@mui/icons-material";
import api from "../api";
import { useNavigate, useLocation } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import "react-toastify/dist/ReactToastify.css";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const defaultEmail = location.state?.email || "";

  const [email, setEmail] = useState(defaultEmail);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Timer state for Resend OTP
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (timeLeft > 0) {
      const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timerId);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  const handleResendOtp = async () => {
    if (!email) {
      toast.warning("Please enter your email to resend OTP");
      return;
    }

    try {
      setLoading(true);
      await api.post("/api/users/forgot", { Email: email });
      toast.success("OTP sent again!");
      setTimeLeft(60);
      setCanResend(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  const submit = async () => {
    if (!email || !otp || !newPassword) {
      toast.warning("Please fill all fields");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/api/users/reset", {
        Email: email,
        otp,
        newPassword
      });

      toast.success(res.data?.message || "Password reset successful");

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Password reset failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut",
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  // Floating background bubble animation
  const bubbleVariants = {
    animate: {
      y: [0, -20, 0],
      x: [0, 10, 0],
      transition: {
        duration: 5,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />

      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 2,
          position: "relative",
          overflow: "hidden",
          // Premium linear gradient overlay + background image
          background: `
            linear-gradient(135deg, rgba(15, 23, 42, 0.85), rgba(30, 41, 59, 0.9)),
            url('https://images.unsplash.com/photo-1616047006789-b7af5afb8c20?auto=format&fit=crop&q=80')
          `,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Animated Background Elements */}
        <Box sx={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}>
          <motion.div
            variants={bubbleVariants}
            animate="animate"
            style={{
              position: "absolute",
              top: "20%",
              left: "15%",
              width: 300,
              height: 300,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(251, 191, 36, 0.15) 0%, rgba(0,0,0,0) 70%)",
              filter: "blur(40px)",
            }}
          />
          <motion.div
            variants={bubbleVariants}
            animate={{
              y: [0, 30, 0],
              x: [0, -20, 0],
              transition: { duration: 7, repeat: Infinity, ease: "easeInOut" }
            }}
            style={{
              position: "absolute",
              bottom: "10%",
              right: "10%",
              width: 250,
              height: 250,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, rgba(0,0,0,0) 70%)",
              filter: "blur(40px)",
            }}
          />
        </Box>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          style={{ width: "100%", maxWidth: 450, zIndex: 1 }}
        >
          <Paper
            elevation={24}
            sx={{
              p: 5,
              borderRadius: 4,
              backdropFilter: "blur(20px)",
              backgroundColor: "rgba(255, 255, 255, 0.9)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
            }}
          >
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 3 }}>
              <motion.div
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
              >
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #fbbf24, #d97706)", // Gold gradient
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 2,
                    boxShadow: "0 4px 12px rgba(217, 119, 6, 0.4)"
                  }}
                >
                  <LockReset sx={{ fontSize: 32, color: "white" }} />
                </Box>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Typography variant="h4" fontWeight="800" sx={{ color: "#1e293b" }} gutterBottom>
                  Reset Password
                </Typography>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Create a strong password to secure your account
                </Typography>
              </motion.div>
            </Box>

            <motion.div variants={itemVariants}>
              <TextField
                fullWidth
                label="Email Address"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                margin="normal"
                variant="outlined"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  mb: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: "#f8fafc",
                    "&:hover fieldset": { borderColor: "#cbd5e1" },
                    "&.Mui-focused fieldset": { borderColor: "#d97706" }
                  }
                }}
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <Box sx={{ position: 'relative' }}>
                <TextField
                  fullWidth
                  label="OTP Code"
                  placeholder="Enter 6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  margin="normal"
                  variant="outlined"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <VpnKey color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      backgroundColor: "#f8fafc",
                      "&:hover fieldset": { borderColor: "#cbd5e1" },
                      "&.Mui-focused fieldset": { borderColor: "#d97706" }
                    }
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    right: 0,
                    top: '100%',
                    mt: 0.5,
                    display: 'flex',
                    justifyContent: 'flex-end',
                    width: '100%'
                  }}
                >
                  {canResend ? (
                    <Link
                      component="button"
                      variant="body2"
                      onClick={handleResendOtp}
                      underline="hover"
                      sx={{ fontWeight: 'bold', color: '#d97706' }} // Gold color
                    >
                      Resend OTP
                    </Link>
                  ) : (
                    <Typography variant="caption" color="text.secondary">
                      Resend OTP in {timeLeft}s
                    </Typography>
                  )}
                </Box>
              </Box>
            </motion.div>

            <motion.div variants={itemVariants}>
              <TextField
                fullWidth
                label="New Password"
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                margin="normal"
                variant="outlined"
                sx={{
                  mt: 3,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: "#f8fafc",
                    "&:hover fieldset": { borderColor: "#cbd5e1" },
                    "&.Mui-focused fieldset": { borderColor: "#d97706" }
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockReset color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={submit}
                disabled={loading}
                sx={{
                  mt: 3,
                  py: 1.5,
                  borderRadius: 2,
                  fontSize: "1rem",
                  fontWeight: "bold",
                  textTransform: "none",
                  boxShadow: "0 8px 16px rgba(15, 23, 42, 0.15)",
                  background: "#0f172a", // Dark Navy
                  transition: "all 0.3s ease",
                  "&:hover": {
                    background: "#1e293b",
                    transform: "translateY(-2px)",
                    boxShadow: "0 12px 20px rgba(15, 23, 42, 0.25)",
                  }
                }}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: "#fff" }} />
                ) : (
                  "Reset Password"
                )}
              </Button>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Button
                fullWidth
                sx={{
                  mt: 2,
                  textTransform: "none",
                  color: "#64748b",
                  fontWeight: 600,
                  "&:hover": { bgcolor: "transparent", color: "#0f172a" }
                }}
                onClick={() => navigate("/")}
              >
                Back to Login
              </Button>
            </motion.div>
          </Paper>
        </motion.div>
      </Box>
    </>
  );
}
