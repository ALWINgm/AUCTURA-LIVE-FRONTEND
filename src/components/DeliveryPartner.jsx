import React from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Stack,
  Container,
  Avatar,
  Chip
} from "@mui/material";
import {
  LocalShipping,
  AttachMoney,
  Schedule,
  Map,
  VerifiedUser,
  ArrowForward,
  Star,
  Speed,
  Security,
  Smartphone,
  EmojiEvents
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

// --- ANIMATION VARIANTS ---
const fadeInUp = {
  hidden: { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.2 } }
};

const float = {
  animate: {
    y: [0, -20, 0],
    rotate: [0, 1, 0, -1, 0],
    transition: { duration: 6, repeat: Infinity, ease: "easeInOut" }
  }
};

const pulse = {
  animate: {
    scale: [1, 1.05, 1],
    opacity: [0.8, 1, 0.8],
    transition: { duration: 3, repeat: Infinity }
  }
};

// --- PHOTO GALLERY DATA ---
const galleryImages = [
  "https://images.unsplash.com/photo-1617347454431-f49d7ff5c3b1?auto=format&fit=crop&q=80&w=400", // Delivery guy
  "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=400", // Scooter
  "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&q=80&w=400", // Driving
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=400"  // Team
];

export default function DeliveryPartner() {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(useTransform(scrollYProgress, [0, 1], [0, 1]), {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const heroY = useTransform(scrollYProgress, [0, 0.2], [0, -100]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  return (
    <Box sx={{ bgcolor: "#0f172a", color: "#fff", minHeight: "100vh", overflowX: "hidden", perspective: "1000px" }}>

      {/* 🚀 SMOOTH SCROLL BAR */}
      <motion.div
        style={{
          scaleX,
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          background: "linear-gradient(90deg, #3b82f6, #00C9FF, #92FE9D)",
          transformOrigin: "0%",
          zIndex: 9999
        }}
      />

      {/* ================= HERO SECTION ================= */}
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          position: "relative",
          overflow: "hidden"
        }}
      >
        {/* Animated Background Blobs */}
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 50, repeat: Infinity, ease: "linear" }} style={{ position: "absolute", top: -300, left: -300, zIndex: 0 }}>
          <Box sx={{ width: 800, height: 800, background: "conic-gradient(from 0deg, #3b82f6, #8b5cf6, #3b82f6)", filter: "blur(180px)", opacity: 0.2, borderRadius: "50%" }} />
        </motion.div>

        <Container maxWidth="xl" sx={{ position: "relative", zIndex: 1 }}>
          <Grid container alignItems="center" spacing={8}>

            {/* TEXT CONTENT */}
            <Grid item xs={12} md={6}>
              <motion.div initial="hidden" animate="visible" variants={staggerContainer} style={{ y: heroY, opacity: heroOpacity }}>

                {/* Badge */}
                <motion.div variants={fadeInUp}>
                  <Chip
                    label="🔥 JOIN THE REVOLUTION"
                    icon={<EmojiEvents sx={{ color: "#FFD700 !important" }} />}
                    sx={{
                      bgcolor: "rgba(255, 215, 0, 0.1)",
                      color: "#FFD700",
                      border: "1px solid rgba(255, 215, 0, 0.3)",
                      fontWeight: 800,
                      mb: 3,
                      px: 1
                    }}
                  />
                </motion.div>

                <motion.div variants={fadeInUp}>
                  <Typography variant="h1" sx={{ fontSize: { xs: "3.5rem", md: "5.5rem" }, fontWeight: 900, lineHeight: 1.1, mb: 2, letterSpacing: -2 }}>
                    Drive.<br />
                    <span style={{
                      background: "linear-gradient(to right, #4facfe 0%, #00f2fe 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent"
                    }}>
                      Deliver.
                    </span><br />
                    <span style={{
                      color: "transparent",
                      WebkitTextStroke: "2px rgba(255,255,255,0.8)",
                      opacity: 0.5
                    }}>
                      Dominate.
                    </span>
                  </Typography>
                </motion.div>

                <motion.div variants={fadeInUp}>
                  <Typography variant="h6" sx={{ color: "#94a3b8", mb: 5, maxWidth: 550, lineHeight: 1.8, fontSize: "1.2rem", fontWeight: 300 }}>
                    Turn your kilometers into cash. Join Auctura’s elite logistics fleet and enjoy daily payouts, flexible shifts, and comprehensive insurance.
                  </Typography>
                </motion.div>

                <motion.div variants={fadeInUp}>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <Button
                      size="large"
                      variant="contained"
                      onClick={() => navigate("/partner-signup")}
                      sx={{
                        background: "linear-gradient(90deg, #2563eb, #06b6d4)",
                        fontSize: "1.2rem",
                        fontWeight: 700,
                        py: 2, px: 6,
                        borderRadius: "50px",
                        boxShadow: "0 0 40px rgba(37, 99, 235, 0.5)",
                        transition: "transform 0.2s",
                        "&:hover": { transform: "scale(1.05)" }
                      }}
                    >
                      Start Driving
                    </Button>
                    <Button
                      size="large"
                      startIcon={<Smartphone />}
                      sx={{
                        color: "#fff",
                        fontSize: "1.1rem",
                        fontWeight: 600,
                        py: 2, px: 4,
                        borderRadius: "50px",
                        bgcolor: "rgba(255,255,255,0.05)",
                        "&:hover": { bgcolor: "rgba(255,255,255,0.1)" }
                      }}
                    >
                      Get the App
                    </Button>
                  </Stack>
                </motion.div>

              </motion.div>
            </Grid>

            {/* ILLUSTRATION / 3D EFFECT */}
            <Grid item xs={12} md={6}>
              <motion.div variants={float} initial="animate" animate="animate" style={{ position: "relative" }}>

                {/* Glowing Orb Behind */}
                <motion.div variants={pulse} animate="animate" style={{
                  position: "absolute", top: "20%", left: "20%", width: "60%", height: "60%",
                  background: "radial-gradient(circle, rgba(0,242,255,0.4) 0%, rgba(0,0,0,0) 70%)",
                  zIndex: 0
                }} />

                {/* Phone Mockup / Card */}
                <Box sx={{
                  position: "relative", zIndex: 2,
                  background: "rgba(15, 23, 42, 0.8)",
                  backdropFilter: "blur(20px)",
                  borderRadius: "40px",
                  border: "4px solid rgba(255,255,255,0.1)",
                  boxShadow: "0 30px 80px -10px rgba(0,0,0,0.5)",
                  p: 3,
                  maxWidth: 400,
                  mx: "auto",
                  transform: "rotateY(-15deg) rotateX(10deg)",
                  transformStyle: "preserve-3d"
                }}>
                  {/* Fake Phone Header */}
                  <Stack direction="row" justifyContent="space-between" mb={4} sx={{ borderBottom: "1px solid rgba(255,255,255,0.1)", pb: 2 }}>
                    <Typography fontWeight={800} letterSpacing={2}>AUCTURA</Typography>
                    <Speed sx={{ color: "#22c55e" }} />
                  </Stack>

                  {/* Stats Grid */}
                  <Grid container spacing={2} mb={3}>
                    <Grid item xs={6}>
                      <Box sx={{ bgcolor: "rgba(59,130,246,0.1)", p: 2, borderRadius: 3 }}>
                        <Typography variant="caption" color="gray">Today</Typography>
                        <Typography variant="h5" fontWeight={800} color="#60a5fa">₹2,450</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ bgcolor: "rgba(34,197,94,0.1)", p: 2, borderRadius: 3 }}>
                        <Typography variant="caption" color="gray">Trips</Typography>
                        <Typography variant="h5" fontWeight={800} color="#4ade80">14</Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Route Visual */}
                  <Box sx={{ height: 150, bgcolor: "#1e293b", borderRadius: 3, position: "relative", overflow: "hidden", mb: 3 }}>
                    <Map sx={{ fontSize: 200, opacity: 0.1, position: "absolute", top: -20, left: -20, color: "#fff" }} />
                    <motion.div
                      animate={{ x: [-20, 200] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                      style={{ position: "absolute", top: "50%", left: 0 }}
                    >
                      <Box sx={{ width: 40, height: 4, bgcolor: "#3b82f6", borderRadius: 2 }} />
                    </motion.div>
                    <Box sx={{ position: "absolute", top: 20, right: 20, bgcolor: "#ef4444", px: 1, borderRadius: 1 }}>
                      <Typography variant="caption" fontWeight={700}>HOT ZONE</Typography>
                    </Box>
                  </Box>

                  <Button fullWidth variant="contained" color="success" size="large" sx={{ borderRadius: 3 }}>
                    Go Online
                  </Button>
                </Box>

              </motion.div>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ================= STATS TICKER ================= */}
      <Box sx={{ borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)", bgcolor: "rgba(0,0,0,0.3)" }}>
        <Stack direction="row" sx={{ overflow: "hidden", py: 3 }}>
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            style={{ display: "flex", whiteSpace: "nowrap" }}
          >
            {[...Array(10)].map((_, i) => (
              <Typography key={i} variant="h4" sx={{ mx: 8, fontWeight: 900, color: "rgba(255,255,255,0.1)", letterSpacing: 4 }}>
                FAST PAYOUTS • HIGH EARNINGS • FLEXIBLE HOURS • BE YOUR OWN BOSS •
              </Typography>
            ))}
          </motion.div>
        </Stack>
      </Box>

      {/* ================= PHOTO GALLERY ================= */}
      <Container sx={{ py: 15 }}>
        <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <Typography variant="h3" fontWeight={900} textAlign="center" mb={2}>Join the Community</Typography>
          <Typography variant="h6" color="gray" textAlign="center" mb={8}>See what our partners are up to</Typography>
        </motion.div>

        <Grid container spacing={3}>
          {galleryImages.map((src, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <motion.div
                whileHover={{ scale: 1.05, rotate: i % 2 === 0 ? 2 : -2 }}
                style={{ height: 300, overflow: "hidden", borderRadius: 20, position: "relative" }}
              >
                <Box
                  component="img"
                  src={src}
                  sx={{ width: "100%", height: "100%", objectFit: "cover", transition: "filter 0.3s", "&:hover": { filter: "brightness(1.1)" } }}
                />
                <Box sx={{
                  position: "absolute", bottom: 0, left: 0, right: 0, p: 2,
                  background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)"
                }}>
                  <Stack direction="row" alignItems="center" gap={1}>
                    <Avatar sx={{ width: 24, height: 24, bgcolor: "#3b82f6", fontSize: 12 }}>AU</Avatar>
                    <Typography variant="caption" fontWeight={700}>Partner Story</Typography>
                  </Stack>
                </Box>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* ================= FEATURE GRID ================= */}
      <Box sx={{ py: 15, bgcolor: "#020617", position: "relative" }}>
        <Container>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={5}>
              <Typography variant="overline" color="#3b82f6" fontWeight={800} letterSpacing={2}>WHY AUCTURA?</Typography>
              <Typography variant="h2" fontWeight={900} mb={3} lineHeight={1}>
                Built for <br /> <span style={{ color: "#60a5fa" }}>Winners.</span>
              </Typography>
              <Typography color="gray" mb={6} fontSize="1.1rem">
                We don't just offer a job; we offer a career path. Our technology manages the chaos so you can focus on driving and earning.
              </Typography>

              <Stack spacing={4}>
                {[
                  { icon: <AttachMoney fontSize="large" sx={{ color: "#fbbf24" }} />, title: "Instant Access to Cash", text: "Cash out your earnings whenever you want." },
                  { icon: <Security fontSize="large" sx={{ color: "#34d399" }} />, title: "Safety First", text: "24/7 support and real-time trip tracking for your peace of mind." },
                  { icon: <Map fontSize="large" sx={{ color: "#f472b6" }} />, title: "Heatmaps", text: "See where demand is highest and boost your earnings." }
                ].map((item, i) => (
                  <motion.div key={i} whileHover={{ x: 10 }}>
                    <Stack direction="row" spacing={3}>
                      <Box sx={{ bgcolor: "rgba(255,255,255,0.05)", p: 2, borderRadius: 3, height: "fit-content" }}>{item.icon}</Box>
                      <Box>
                        <Typography variant="h6" fontWeight={700}>{item.title}</Typography>
                        <Typography variant="body2" color="gray">{item.text}</Typography>
                      </Box>
                    </Stack>
                  </motion.div>
                ))}
              </Stack>
            </Grid>

            <Grid item xs={12} md={7}>
              <Box sx={{ position: "relative" }}>
                {/* Abstract Cards */}
                <motion.div animate={{ y: [0, -30, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} style={{ position: "relative", zIndex: 2 }}>
                  <Card sx={{ bgcolor: "#1e293b", color: "#fff", p: 4, borderRadius: 5, border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 25px 50px rgba(0,0,0,0.5)" }}>
                    <Stack direction="row" justifyContent="space-between" mb={2}>
                      <Typography variant="h5" fontWeight={800}>Weekly Summary</Typography>
                      <Chip label="+12.5%" color="success" size="small" />
                    </Stack>
                    <Typography variant="h3" fontWeight={700} sx={{ background: "linear-gradient(90deg, #fff, #94a3b8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>₹18,500</Typography>
                    <Typography color="gray" mb={4}>Total Earnings</Typography>
                    <Box sx={{ height: 6, bgcolor: "rgba(255,255,255,0.1)", borderRadius: 3, overflow: "hidden" }}>
                      <motion.div initial={{ width: 0 }} whileInView={{ width: "75%" }} transition={{ duration: 1.5 }} style={{ height: "100%", background: "#3b82f6" }} />
                    </Box>
                    <Typography variant="caption" color="gray" mt={1} display="block">Progress to goal</Typography>
                  </Card>
                </motion.div>

                <motion.div animate={{ y: [0, 40, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }} style={{ position: "absolute", top: 100, right: -20, zIndex: 1, width: "80%" }}>
                  <Card sx={{ bgcolor: "#0f172a", color: "#fff", p: 3, borderRadius: 5, border: "1px solid rgba(255,255,255,0.05)" }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Avatar src="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=100&q=80" />
                      <Box>
                        <Typography fontWeight={700}>Top Performer</Typography>
                        <Typography variant="caption" color="gray">Arjun K. just earned a bonus!</Typography>
                      </Box>
                    </Stack>
                  </Card>
                </motion.div>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ================= FINAL CTA ================= */}
      <Box sx={{ py: 15, textAlign: "center", position: "relative", overflow: "hidden" }}>
        <Box sx={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", background: "radial-gradient(circle at center, rgba(59, 130, 246, 0.2) 0%, rgba(15, 23, 42, 1) 70%)", zIndex: 0 }} />

        <Container sx={{ position: "relative", zIndex: 2 }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}>
            <Typography variant="h2" fontWeight={900} mb={3}>Ready to hit the road?</Typography>
            <Typography variant="h5" color="gray" mb={6} maxWidth={600} mx="auto">
              Join thousands of happy partners finding financial freedom with Auctura.
            </Typography>
            <Button
              size="large"
              sx={{
                bgcolor: "#fff", color: "#000", fontWeight: 800, px: 8, py: 2.5, borderRadius: "50px", fontSize: "1.2rem",
                boxShadow: "0 0 50px rgba(255,255,255,0.2)",
                "&:hover": { bgcolor: "#f1f5f9", transform: "scale(1.05)" }
              }}
              onClick={() => navigate("/partner-signup")}
            >
              Apply Now
            </Button>
          </motion.div>
        </Container>
      </Box>

    </Box>
  );
}
