// src/components/ForgotPassword.jsx
import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  CircularProgress,
  InputAdornment
} from "@mui/material";
import { Email, Key } from "@mui/icons-material";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { motion } from "framer-motion";
import "react-toastify/dist/ReactToastify.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const sendOTP = async () => {
    if (!email) {
      toast.warning("Please enter your registered email");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/api/users/forgot", { Email: email });

      toast.success(
        res.data?.message || "If registered, OTP has been sent to your email"
      );

      setTimeout(() => {
        navigate("/reset", { state: { email } });
      }, 1200);
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        "Unable to send OTP. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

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
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 4 }}>
              <motion.div
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
              >
                <Box
                  sx={{
                    width: 70,
                    height: 70,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #fbbf24, #d97706)", // Gold gradient
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 2,
                    boxShadow: "0 4px 12px rgba(217, 119, 6, 0.4)"
                  }}
                >
                  <Key sx={{ fontSize: 36, color: "#fff" }} />
                </Box>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Typography variant="h4" fontWeight="800" sx={{ color: "#1e293b" }} gutterBottom>
                  Forgot Password?
                </Typography>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Enter your registered email and we'll send you an OTP to reset your password.
                </Typography>
              </motion.div>
            </Box>

            <motion.div variants={itemVariants}>
              <TextField
                fullWidth
                label="Registered Email"
                type="email"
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
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={sendOTP}
                disabled={loading}
                sx={{
                  mt: 3,
                  py: 1.5,
                  borderRadius: 2,
                  fontSize: "1rem",
                  fontWeight: "700",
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
                  "Send OTP Code"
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
