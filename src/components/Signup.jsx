// src/components/Signup.jsx
import React, { useState } from "react";
import {
  Box,
  Paper,
  Grid,
  Button,
  TextField,
  Typography,
  Link,
  Alert,
  Container,
  InputAdornment,
  IconButton
} from "@mui/material";
import { Visibility, VisibilityOff, Email, Person, Phone, Lock } from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api";
import { useNavigate } from "react-router-dom";
import "./styles/Signup.css";
import logo from "./img/logo.png";

// 🎬 Animation Variants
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
      ease: [0.22, 1, 0.36, 1]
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
      staggerChildren: 0.1,
      delayChildren: 0.6
    }
  }
};

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" }
  }
};

export default function Signup() {
  const [input, setInput] = useState({
    FullName: "",
    Email: "",
    Phone: "",
    Password: "",
    ConfirmPassword: "",
    paymentPreference: "cod",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const inputHandler = (e) => {
    const { name, value } = e.target;
    setInput((prev) => ({ ...prev, [name]: value }));
    setErr("");
  };

  const validatePhone = (phone) => {
    if (!phone) return true;
    const re = /^[6-9]\d{9}$/;
    return re.test(String(phone).trim());
  };

  const addHandler = async () => {
    setErr("");
    if (!input.FullName.trim() || !input.Email.trim() || !input.Password) {
      setErr("Please fill in all required fields.");
      return;
    }
    if (input.Password.length < 6) {
      setErr("Password must be at least 6 characters long.");
      return;
    }
    if (input.Password !== input.ConfirmPassword) {
      setErr("Passwords do not match.");
      return;
    }
    if (input.Phone && !validatePhone(input.Phone)) {
      setErr("Please enter a valid phone number.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        FullName: input.FullName.trim(),
        Email: input.Email.trim(),
        Password: input.Password,
        ConfirmPassword: input.ConfirmPassword,
        Phone: input.Phone ? input.Phone.trim() : undefined,
        address: {},
        paymentPreference: input.paymentPreference,
      };

      const res = await api.post("/api/users", payload);

      // If the request was successful
      if (res.status === 201 || res.data?.success) {
        setTimeout(() => {
          alert(res.data.message || "Signup successful! Please login.");
          navigate("/");
        }, 500);
      } else {
        // Fallback for non-error but unsuccessful responses
        setErr(res.data?.message || "Signup failed. Please try again.");
      }
    } catch (err) {
      console.error("Signup Error:", err);
      // Display the specific error message from the backend (e.g., "Email already exists")
      setErr(err.response?.data?.message || "An error occurred during signup.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page-root" style={{ overflow: "hidden" }}>

      {/* LEFT SIDE: Visuals (Slides from Left) */}
      <motion.div
        className="signup-image-side"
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
              Discover the extraordinary. <br /> Bid on the world's most exclusive assets.
            </Typography>
          </motion.div>
        </div>
      </motion.div>

      {/* RIGHT SIDE: Form (Slides from Right) */}
      <motion.div
        className="signup-form-side"
        custom="right"
        variants={sideSlide}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <div className="signup-form-container">
          <AnimatePresence mode="wait">
            <motion.div
              key="signup-form-content"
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
                  <Typography variant="h4" className="form-title">Create Account</Typography>
                  <Typography variant="body1" className="form-subtitle">
                    Enter your details to access premium auctions
                  </Typography>
                </motion.div>
              </Box>

              <AnimatePresence>
                {err && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: "auto", marginBottom: 24 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    style={{ overflow: "hidden" }}
                  >
                    <Alert severity="error" sx={{ borderRadius: 2 }}>
                      {err}
                    </Alert>
                  </motion.div>
                )}
              </AnimatePresence>

              <Box component="form" noValidate>
                <Grid container spacing={2}>

                  <Grid item xs={12}>
                    <motion.div variants={fadeInUp}>
                      <TextField
                        fullWidth
                        label="Full Name"
                        name="FullName"
                        variant="outlined"
                        required
                        onChange={inputHandler}
                        value={input.FullName}
                        InputProps={{
                          startAdornment: <InputAdornment position="start"><Person fontSize="small" color="action" /></InputAdornment>,
                        }}
                      />
                    </motion.div>
                  </Grid>

                  <Grid item xs={12}>
                    <motion.div variants={fadeInUp}>
                      <TextField
                        fullWidth
                        label="Email Address"
                        name="Email"
                        type="email"
                        variant="outlined"
                        required
                        onChange={inputHandler}
                        value={input.Email}
                        InputProps={{
                          startAdornment: <InputAdornment position="start"><Email fontSize="small" color="action" /></InputAdornment>,
                        }}
                      />
                    </motion.div>
                  </Grid>

                  <Grid item xs={12}>
                    <motion.div variants={fadeInUp}>
                      <TextField
                        fullWidth
                        label="Phone Number"
                        name="Phone"
                        variant="outlined"
                        onChange={inputHandler}
                        value={input.Phone}
                        placeholder="Optional"
                        InputProps={{
                          startAdornment: <InputAdornment position="start"><Phone fontSize="small" color="action" /></InputAdornment>,
                        }}
                      />
                    </motion.div>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <motion.div variants={fadeInUp}>
                      <TextField
                        fullWidth
                        label="Password"
                        name="Password"
                        type={showPassword ? "text" : "password"}
                        variant="outlined"
                        required
                        onChange={inputHandler}
                        value={input.Password}
                        InputProps={{
                          startAdornment: <InputAdornment position="start"><Lock fontSize="small" color="action" /></InputAdornment>,
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                                {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </motion.div>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <motion.div variants={fadeInUp}>
                      <TextField
                        fullWidth
                        label="Confirm Password"
                        name="ConfirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        variant="outlined"
                        required
                        onChange={inputHandler}
                        value={input.ConfirmPassword}
                        InputProps={{
                          startAdornment: <InputAdornment position="start"><Lock fontSize="small" color="action" /></InputAdornment>,
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end" size="small">
                                {showConfirmPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </motion.div>
                  </Grid>

                </Grid>

                <motion.div variants={fadeInUp}>
                  <Box className="agree-checkbox">
                    <input type="checkbox" style={{ marginRight: 8, accentColor: '#0f172a', width: 16, height: 16 }} />
                    <span>
                      I agree to <Link href="#" underline="hover" sx={{ fontWeight: 600, color: '#0f172a' }}>Terms</Link> & <Link href="#" underline="hover" sx={{ fontWeight: 600, color: '#0f172a' }}>Privacy Policy</Link>
                    </span>
                  </Box>
                </motion.div>

                <motion.div variants={fadeInUp} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    className="signup-submit-btn"
                    onClick={addHandler}
                    disabled={loading}
                    sx={{ mt: 4, mb: 2 }}
                  >
                    {loading ? "Creating Account..." : "Sign Up"}
                  </Button>
                </motion.div>

                <motion.div variants={fadeInUp}>
                  <Box className="login-link">
                    Already have an account? <Link href="/">Log In</Link>
                  </Box>
                </motion.div>

              </Box>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
