// src/components/Login.jsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Link,
  Alert,
  IconButton,
  InputAdornment
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import api from "../api";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "./styles/Login.css";

import logo from "./img/logo.png";
import introVideo from "../assets/intro.mp4";

// 🎬 Animation Variants
const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 }
};

const sideSlide = {
  initial: (direction) => ({
    x: direction === "left" ? "-100%" : "100%",
    opacity: 0
  }),
  animate: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 1.2,
      ease: [0.22, 1, 0.36, 1] // Custom refined ease (approx. easeOutQuint)
    }
  },
  exit: (direction) => ({
    x: direction === "left" ? "-100%" : "100%",
    opacity: 0,
    transition: { duration: 0.8, ease: "easeInOut" }
  })
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.6
    }
  }
};

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

export default function Login() {
  const [input, setInput] = useState({ Email: "", Password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  /* 🎬 INTRO VIDEO */
  const [showIntro, setShowIntro] = useState(
    () => !sessionStorage.getItem("introSeen")
  );

  const navigate = useNavigate();

  /* AUTO SKIP INTRO */
  useEffect(() => {
    if (!showIntro) return;

    const timer = setTimeout(() => {
      sessionStorage.setItem("introSeen", "true");
      setShowIntro(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, [showIntro]);

  const skipIntro = () => {
    sessionStorage.setItem("introSeen", "true");
    setShowIntro(false);
  };

  const inputHandler = (e) =>
    setInput((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  /* ================= LOGIN ================= */
  const addHandler = async () => {
    setErr("");

    if (!input.Email.trim() || !input.Password) {
      setErr("Please enter email and password.");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/api/login", {
        Email: input.Email.trim(),
        Password: input.Password
      });

      const { user, token } = res.data || {};

      if (!user || !token) {
        setErr("Invalid login response");
        return;
      }

      /* 🔥 NORMALIZE USER ID (FIX) */
      const normalizedUser = {
        ...user,
        _id: user._id || user.id
      };

      /* 🔐 SAVE AUTH STATE */
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(normalizedUser));
      sessionStorage.setItem("role", normalizedUser.role);

      /* ✅ REDIRECT */
      const role = String(normalizedUser.role).toLowerCase();
      if (role === "admin") {
        navigate("/admin-auction");
      } else if (role === "partner") {
        navigate("/partner-dashboard");
      } else if (role === "officer") {
        navigate("/officer-dashboard");
      } else {
        navigate("/auctions");
      }
    } catch (err) {
      const status = err?.response?.status;
      const message = err?.response?.data?.message;
      console.error("Login Error:", err);

      if (status === 403 || message === "ACCOUNT_BANNED") {
        setErr("Your account is banned or temporarily unavailable.");
      } else if (status === 401 || message === "INVALID_CREDENTIALS") {
        setErr("Invalid email or password.");
      } else {
        setErr(message || "Service temporarily unavailable. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  /* ================= INTRO ================= */
  if (showIntro) {
    return (
      <div className="intro-video-wrapper">
        <video
          src={introVideo}
          autoPlay
          muted
          playsInline
          className="intro-video"
        />
        <button className="intro-skip-btn" onClick={skipIntro}>
          Skip
        </button>
      </div>
    );
  }

  /* ================= LOGIN UI ================= */
  return (
    <div className="login-page-root" style={{ overflow: "hidden" }}>

      {/* LEFT SIDE: Visuals (Slides from Left) */}
      <motion.div
        className="login-image-side"
        custom="left"
        variants={sideSlide}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <div className="overlay-content">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1, ease: "easeOut" }}
          >
            <Typography variant="h1" className="brand-heading">Auctura</Typography>
            <Typography variant="h6" className="brand-tagline">
              Access the exclusive world of premium <br /> assets and timeless collectibles.
            </Typography>
          </motion.div>
        </div>
      </motion.div>

      {/* RIGHT SIDE: Form (Slides from Right) */}
      <motion.div
        className="login-form-side"
        custom="right"
        variants={sideSlide}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <div className="login-form-container">
          <AnimatePresence mode="wait">
            <motion.div
              key="login-form-content"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              <Box sx={{ mb: 4, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <motion.img
                  src={logo}
                  alt="Auctura Logo"
                  style={{ width: '80px', marginBottom: '16px' }}
                  variants={fadeInUp}
                />
                <motion.div variants={fadeInUp}>
                  <Typography variant="h4" className="form-title">Welcome Back</Typography>
                  <Typography variant="body1" className="form-subtitle">
                    Sign in to continue your bidding journey
                  </Typography>
                </motion.div>
              </Box>

              <AnimatePresence>
                {err && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: "auto", marginBottom: 24 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ overflow: "hidden" }}
                  >
                    <Alert severity="error" sx={{ borderRadius: 2 }}>{err}</Alert>
                  </motion.div>
                )}
              </AnimatePresence>

              <Box>
                <motion.div variants={fadeInUp}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    name="Email"
                    variant="outlined"
                    value={input.Email}
                    onChange={inputHandler}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><Typography color="text.secondary">@</Typography></InputAdornment>,
                    }}
                  />
                </motion.div>

                <motion.div variants={fadeInUp}>
                  <TextField
                    fullWidth
                    label="Password"
                    name="Password"
                    type={showPassword ? "text" : "password"}
                    variant="outlined"
                    value={input.Password}
                    onChange={inputHandler}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPassword(p => !p)} edge="end">
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />
                </motion.div>

                <motion.div variants={fadeInUp}>
                  <Box className="forgot-password-link">
                    <Link component={RouterLink} to="/forgot">Forgot Password?</Link>
                  </Box>
                </motion.div>

                <motion.div variants={fadeInUp} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    className="login-submit-btn"
                    onClick={addHandler}
                    disabled={loading}
                    size="large"
                  >
                    {loading ? "Authenticating..." : "Sign In"}
                  </Button>
                </motion.div>

                <motion.div variants={fadeInUp}>
                  <Box className="register-link">
                    Don't have an account? <Link component={RouterLink} to="/s">Create Account</Link>
                  </Box>
                </motion.div>
              </Box>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
} useEffect