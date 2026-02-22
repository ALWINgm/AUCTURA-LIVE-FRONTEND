// src/components/Profile.jsx
import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Typography,
  Avatar,
  Paper,
  Button,
  Divider,
  Stack,
  TextField,
  Chip,
  IconButton,
  Badge
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import LogoutIcon from "@mui/icons-material/Logout";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import { useNavigate } from "react-router-dom";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import api from "../api";

/* 💧 REALISTIC GLASS RAIN DROPS (STICKING TO SCREEN) */
const GlassRaindrops = () => {
  const drops = Array.from({ length: 18 });

  return (
    <>
      {drops.map((_, i) => {
        const size = Math.random() * 14 + 10;
        const blur = Math.random() * 0.6;
        const delay = Math.random() * 6;

        return (
          <motion.div
            key={i}
            style={{
              position: "absolute",
              width: size,
              height: size * 1.4,
              borderRadius: "50%",
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              background:
                "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.95), rgba(255,255,255,0.35), rgba(255,255,255,0.08))",
              boxShadow:
                "inset -2px -2px 4px rgba(255,255,255,0.6), inset 2px 2px 6px rgba(0,0,0,0.25)",
              filter: `blur(${blur}px)`,
              opacity: 0.55,
              zIndex: 2,
              pointerEvents: "none"
            }}
            animate={{
              y: [0, Math.random() * 16],
              x: [0, Math.random() * 6],
              opacity: [0.45, 0.6, 0.45]
            }}
            transition={{
              duration: 18 + Math.random() * 12,
              repeat: Infinity,
              ease: "easeInOut",
              delay
            }}
          />
        );
      })}
    </>
  );
};

export default function Profile() {
  const navigate = useNavigate();
  const videoRef = useRef(null);

  const [user, setUser] = useState(null);
  const [editField, setEditField] = useState(null);
  const [formData, setFormData] = useState({});

  /* 🌬 WIND MOTION */
  const windX = useMotionValue(0);
  const windY = useMotionValue(0);
  const rotateX = useTransform(windY, [-300, 300], [2, -2]);
  const rotateY = useTransform(windX, [-300, 300], [-2, 2]);

  /* 🔒 AUTH GUARD */
  useEffect(() => {
    const token = sessionStorage.getItem("token");
    const rawUser = sessionStorage.getItem("user");

    if (!token || !rawUser) {
      navigate("/", { replace: true });
      return;
    }

    const parsed = JSON.parse(rawUser);
    setUser(parsed);
    setFormData(parsed);
  }, [navigate]);

  /* 🖱 MOUSE → WIND */
  useEffect(() => {
    const move = (e) => {
      windX.set(e.clientX - window.innerWidth / 2);
      windY.set(e.clientY - window.innerHeight / 2);
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [windX, windY]);

  /* 🎥 VIDEO SPEED */
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 1.35;
    }
  }, []);

  const handleSave = async (field) => {
    try {
      const payload = { [field]: formData[field] };

      const res = await api.put("/api/users/profile", payload);

      if (res.data?.user) {
        /* 🔥 Merge updated fields into current user state, keeping existing data safe */
        const updatedUser = { ...user, ...res.data.user };

        setUser(updatedUser);
        sessionStorage.setItem("user", JSON.stringify(updatedUser)); // Persist
        setEditField(null);
        toast.success(`${field} updated successfully`);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || `Failed to update ${field}`);
    }
  };

  const handleLogout = () => {
    toast.info("Logged out");
    setTimeout(() => {
      sessionStorage.clear();
      navigate("/");
    }, 800);
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fd = new FormData();
    fd.append("userId", user._id);
    fd.append("avatar", file);

    try {
      const res = await api.post("/api/users/upload-avatar", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const newUrl = res.data.filename;
      const updated = { ...user, avatarUrl: newUrl };
      setUser(updated);
      sessionStorage.setItem("user", JSON.stringify(updated));
      toast.success("Profile photo updated");
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload photo");
    }
  };

  if (!user) return null;

  return (
    <>
      <ToastContainer position="top-right" autoClose={2500} />

      {/* 🌌 PAGE */}
      <Box sx={{ position: "relative", minHeight: "100vh", overflow: "hidden" }}>
        {/* 🎥 VIDEO BACKGROUND */}
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.9) contrast(1.15)",
            zIndex: 0
          }}
        >
          <source src="/src/assets/wind-grass.mp4" type="video/mp4" />
        </video>

        {/* 🎨 SUBTLE GREEN TINT */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(120deg, rgba(60,120,80,0.22), rgba(20,40,30,0.1))",
            zIndex: 1
          }}
        />

        {/* 💧 STICKING WATER DROPS */}
        <GlassRaindrops />

        {/* 💎 CONTENT */}
        <Box
          sx={{
            position: "relative",
            zIndex: 3,
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: 3
          }}
        >
          {/* 🌬 WIND + FLOAT */}
          <motion.div
            style={{ rotateX, rotateY }}
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
          >
            <Paper
              elevation={0}
              sx={{
                width: 680,
                minHeight: 620,
                borderRadius: 6,
                background:
                  "linear-gradient(135deg, rgba(255, 255, 255, 0.13), rgba(255,255,255,0.18))",
                backdropFilter: "blur(10px)",
                boxShadow: "0 40px 100px rgba(0,0,0,0.35)",
                overflow: "hidden"
              }}
            >
              {/* HEADER */}
              <Box
                sx={{
                  p: 4,
                  textAlign: "center",
                  background:
                    "linear-gradient(135deg, rgba(25, 118, 210, 0.66), rgba(100, 180, 246, 0.55))",
                  color: "#fff"
                }}
              >
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="avatar-upload"
                  type="file"
                  onChange={handleAvatarUpload}
                />
                <label htmlFor="avatar-upload">
                  <Badge
                    overlap="circular"
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    badgeContent={
                      <IconButton component="span" sx={{ bgcolor: '#fff', '&:hover': { bgcolor: '#f0f0f0' }, boxShadow: 2, width: 32, height: 32 }}>
                        <CameraAltIcon sx={{ fontSize: 18, color: '#1976d2' }} />
                      </IconButton>
                    }
                  >
                    <Avatar
                      key={user.avatarUrl}
                      src={
                        user.avatarUrl
                          ? `${import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"}/uploads/${user.avatarUrl}`
                          : undefined
                      }
                      imgProps={{
                        onError: (e) => {
                          console.error("Avatar load failed:", e.target.src);
                          e.target.src = ""; // Fallback to children (initials)
                        }
                      }}
                      sx={{
                        width: 100,
                        height: 100,
                        mx: "auto",
                        mb: 2,
                        bgcolor: "#fff",
                        color: "#1976d2",
                        fontSize: 38,
                        fontWeight: "bold",
                        border: "4px solid rgba(255,255,255,0.3)"
                      }}
                    >
                      {(user.FullName || "U").charAt(0).toUpperCase()}
                    </Avatar>
                  </Badge>
                </label>

                <Typography variant="h5" fontWeight="bold">
                  {user.FullName}
                </Typography>

                <Chip
                  label={user.role}
                  sx={{
                    mt: 1,
                    bgcolor: "rgba(255,255,255,0.25)",
                    color: "#fff"
                  }}
                />
              </Box>

              {/* DETAILS */}
              <Box sx={{ p: 5 }}>
                <Stack spacing={3}>
                  {["FullName", "Email", "Phone"].map((field) => {
                    const isOfficer = String(user.role).toLowerCase() === "officer";
                    // Officer restricted from Email only. Others can update everything.
                    const isLocked = isOfficer && field === "Email";

                    return (
                      <EditableRow
                        key={field}
                        label={
                          field === "FullName"
                            ? "Full Name"
                            : field === "Phone"
                              ? "Phone Number"
                              : field
                        }
                        field={field}
                        value={formData[field] || "Not provided"}
                        editField={editField}
                        setEditField={setEditField}
                        formData={formData}
                        setFormData={setFormData}
                        onSave={handleSave}
                        disabled={isLocked}
                      />
                    );
                  })}
                </Stack>

                <Divider sx={{ my: 4 }} />

                <Button
                  fullWidth
                  variant="contained"
                  color="error"
                  startIcon={<LogoutIcon />}
                  onClick={handleLogout}
                  sx={{ py: 1.4, borderRadius: 2 }}
                >
                  Logout
                </Button>
              </Box>
            </Paper>
          </motion.div>
        </Box>
      </Box>
    </>
  );
}

/* ✏️ Editable row */
function EditableRow({
  label,
  field,
  value,
  editField,
  setEditField,
  formData,
  setFormData,
  onSave,
  disabled
}) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.5 }}>
        {editField === field ? (
          <>
            <TextField
              size="small"
              fullWidth
              value={formData[field] || ""}
              onChange={(e) =>
                setFormData({ ...formData, [field]: e.target.value })
              }
            />
            <IconButton color="success" onClick={() => onSave(field)}>
              <SaveIcon />
            </IconButton>
          </>
        ) : (
          <>
            <Typography sx={{ flexGrow: 1, fontWeight: 500 }}>
              {value}
            </Typography>
            {!disabled && (
              <IconButton onClick={() => setEditField(field)}>
                <EditIcon />
              </IconButton>
            )}
          </>
        )}
      </Box>
    </Box>
  );
}
