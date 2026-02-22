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
  Badge,
  Grid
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

  const handleUpdatePreference = async (key, value) => {
    try {
      const res = await api.put("/api/users/profile", { [key]: value });
      if (res.data?.user) {
        const updatedUser = { ...user, ...res.data.user };
        setUser(updatedUser);
        sessionStorage.setItem("user", JSON.stringify(updatedUser));

        // Immediate visual update
        const theme = updatedUser.theme || "theme-vault";
        const layout = updatedUser.layout || "layout-cinematic";

        // Reset custom properties if not on theme-custom
        if (theme !== "theme-custom") {
          document.documentElement.style.removeProperty('--primary');
          document.documentElement.style.removeProperty('--bg-main');
          document.documentElement.style.removeProperty('--accent');
          document.documentElement.style.removeProperty('--primary-glow');
        } else if (updatedUser.customBranding) {
          const { primary, bg, accent } = updatedUser.customBranding;
          document.documentElement.style.setProperty('--primary', primary || "#2563EB");
          document.documentElement.style.setProperty('--bg-main', bg || "#0A0A0C");
          document.documentElement.style.setProperty('--accent', accent || "#6366F1");
          document.documentElement.style.setProperty('--primary-glow', `${primary}35`);
        }

        document.body.className = "";
        document.body.classList.add(theme, layout);

        toast.success(`${key.charAt(0).toUpperCase() + key.slice(1)} updated`);
      }
    } catch (err) {
      console.error(err);
      toast.error(`Failed to update ${key}`);
    }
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

        {/* 🎨 DYNAMIC TINT */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(120deg, var(--primary-glow), rgba(0,0,0,0.1))`,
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
                borderRadius: "var(--radius-lg)",
                background: "var(--bg-card)",
                backdropFilter: "var(--glass-blur)",
                border: "1px solid var(--glass-border)",
                boxShadow: "0 40px 100px rgba(0,0,0,0.35)",
                overflow: "hidden"
              }}
            >
              {/* HEADER */}
              <Box
                sx={{
                  p: 4,
                  textAlign: "center",
                  background: "linear-gradient(135deg, var(--primary), var(--accent))",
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

                {/* 🎨 BRANDING & CUSTOMIZATION */}
                <Typography variant="overline" sx={{ color: "text.secondary", mb: 2, display: 'block', letterSpacing: 2, fontWeight: 700 }}>
                  Dossier Personalization
                </Typography>

                <Stack spacing={3}>
                  {/* VISUAL IDENTITY (THEME) */}
                  <Box>
                    <Typography variant="body2" sx={{ mb: 1.5, fontWeight: 600 }}>Visual Identity (Aesthetics)</Typography>
                    <Grid container spacing={1.5}>
                      {[
                        { id: "theme-vault", name: "Vault", color: "#2563EB" },
                        { id: "theme-inferno", name: "Inferno", color: "#EF4444" },
                        { id: "theme-arctic", name: "Arctic", color: "#0F172A" },
                        { id: "theme-forest", name: "Forest", color: "#10B981" },
                        { id: "theme-solar", name: "Solar", color: "#F59E0B" },
                        { id: "theme-oceanic", name: "Oceanic", color: "#06B6D4" },
                        { id: "theme-royal", name: "Royal", color: "#8B5CF6" },
                        { id: "theme-sapphire", name: "Sapphire", color: "#2563EB" },
                        { id: "theme-custom", name: "Custom", color: user.customBranding?.primary || "#FFFFFF" }
                      ].map((t) => (
                        <Grid item xs={3} key={t.id}>
                          <Box
                            onClick={() => handleUpdatePreference("theme", t.id)}
                            sx={{
                              p: 1.5,
                              borderRadius: 2,
                              cursor: "pointer",
                              border: "2px solid",
                              borderColor: user.theme === t.id ? (t.id === 'theme-custom' ? 'var(--primary)' : t.color) : "rgba(255,255,255,0.05)",
                              background: user.theme === t.id ? (t.id === 'theme-custom' ? 'var(--primary-glow)' : `${t.color}15`) : "rgba(255,255,255,0.02)",
                              textAlign: 'center',
                              transition: 'all 0.2s',
                              '&:hover': { background: "rgba(255,255,255,0.05)", transform: 'translateY(-2px)' }
                            }}
                          >
                            <Box sx={{
                              width: 12, height: 12, borderRadius: '50%',
                              bgcolor: t.id === 'theme-custom' ? 'var(--primary)' : t.color,
                              mx: 'auto', mb: 1,
                              border: t.id === 'theme-arctic' ? '1px solid #ddd' : 'none'
                            }} />
                            <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, fontSize: '0.65rem', color: user.theme === t.id ? 'var(--text-main)' : 'var(--text-dim)' }}>{t.name}</Typography>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>

                    {/* Custom Color Pickers */}
                    {user.theme === "theme-custom" && (
                      <Box sx={{ mt: 2, p: 2, borderRadius: 2, background: 'var(--glass)', border: '1px solid var(--glass-border)' }}>
                        <Typography variant="caption" sx={{ mb: 2, display: 'block', fontWeight: 700, color: 'var(--primary)' }}>Bespoke Brand Palette</Typography>
                        <Grid container spacing={2}>
                          {[
                            { key: 'primary', label: 'Primary' },
                            { key: 'bg', label: 'Background' },
                            { key: 'accent', label: 'Accent' }
                          ].map(cp => (
                            <Grid item xs={4} key={cp.key}>
                              <Typography variant="caption" sx={{ display: 'block', mb: 0.5, fontSize: '0.6rem', color: 'var(--text-dim)' }}>{cp.label}</Typography>
                              <input
                                type="color"
                                value={user.customBranding?.[cp.key] || (cp.key === 'bg' ? '#0A0A0C' : '#2563EB')}
                                onChange={(e) => {
                                  const newBranding = {
                                    ...(user.customBranding || { primary: '#2563EB', bg: '#0A0A0C', accent: '#6366F1' }),
                                    [cp.key]: e.target.value
                                  };
                                  // Update preference debounced would be better, but for now immediate
                                  handleUpdatePreference('customBranding', newBranding);
                                }}
                                style={{
                                  width: '100%',
                                  height: '30px',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  background: 'transparent'
                                }}
                              />
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                    )}
                  </Box>

                  {/* STRUCTURAL IDENTITY (LAYOUT) */}
                  <Box>
                    <Typography variant="body2" sx={{ mb: 1.5, fontWeight: 600 }}>Structural Identity (Geometry)</Typography>

                    <Grid container spacing={1.5}>
                      {[
                        { id: "layout-cinematic", name: "Cinematic", desc: "Rounded & Spacious" },
                        { id: "layout-technical", name: "Technical", desc: "Sharp & Compact" },
                        { id: "layout-minimalist", name: "Minimalist", desc: "Refined Balance" },
                        { id: "layout-brutalist", name: "Brutalist", desc: "Bold & Blocky" },
                        { id: "layout-organic", name: "Organic", desc: "Fluid Curves" }
                      ].map((l) => (
                        <Grid item xs={4} key={l.id}>
                          <Box
                            onClick={() => handleUpdatePreference("layout", l.id)}
                            sx={{
                              p: 1.5,
                              borderRadius: 2,
                              cursor: "pointer",
                              border: "2px solid",
                              textAlign: "center",
                              borderColor:
                                user.layout === l.id
                                  ? "var(--primary)"
                                  : "rgba(255,255,255,0.05)",
                              background:
                                user.layout === l.id
                                  ? "var(--primary-glow)"
                                  : "rgba(255,255,255,0.02)",
                              transition: "all 0.2s",
                              "&:hover": {
                                background: "rgba(255,255,255,0.05)",
                                transform: "translateY(-2px)"
                              }
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                display: "block",
                                fontWeight: 700,
                                fontSize: "0.65rem",
                                color: "var(--text-main)"
                              }}
                            >
                              {l.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                fontSize: "0.55rem",
                                color: "var(--text-dim)",
                                display: "block"
                              }}
                            >
                              {l.desc}
                            </Typography>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>

                  </Box>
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
