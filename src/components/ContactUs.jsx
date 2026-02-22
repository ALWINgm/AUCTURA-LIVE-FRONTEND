import React, { useState } from "react";
import { Box, Grid, Typography, TextField, Button, Avatar, Card, CardContent } from "@mui/material";
import { motion } from "framer-motion";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import api from "../api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ContactUs() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/support/contact", formData);
      toast.success("Message sent successfully!");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      toast.error(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <ToastContainer position="top-right" autoClose={3000} />

      {/* HEADER SECTION */}
      <Box sx={{
        bgcolor: "#1a1a1a",
        color: "#fff",
        py: { xs: 8, md: 10 },
        textAlign: "center",
        borderBottomLeftRadius: { xs: 30, md: 60 },
        borderBottomRightRadius: { xs: 30, md: 60 },
        position: 'relative',
        overflow: 'hidden'
      }}>
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <Typography variant="h2" fontWeight={900} sx={{ mb: 2, fontSize: { xs: "2.5rem", md: "4rem" } }}>
            Get in Touch
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.8, maxWidth: 600, mx: "auto", px: 2 }}>
            We’d love to hear from you. Whether you have a question about features, trials, pricing, or need a demo, our team is ready to answer all your questions.
          </Typography>
        </motion.div>

        {/* Animated Background Blobs */}
        <Box sx={{ position: 'absolute', top: '-20%', left: '-10%', width: 300, height: 300, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: '50%' }} />
        <Box sx={{ position: 'absolute', bottom: '-20%', right: '-10%', width: 400, height: 400, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: '50%' }} />
      </Box>

      {/* CONTENT GRID */}
      <Grid container spacing={4} sx={{ maxWidth: 1200, mx: "auto", mt: -8, px: 2, position: 'relative', zIndex: 2 }}>

        {/* INFO CARDS */}
        <Grid item xs={12} md={5}>
          <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <Box display="flex" flexDirection="column" gap={3}>

              <InfoCard
                icon={<EmailIcon fontSize="large" />}
                title="Email Us"
                text="support@auctura.com"
                subtext="We respond within 24 hours"
                color="#2196f3"
              />

              <InfoCard
                icon={<PhoneIcon fontSize="large" />}
                title="Call Us"
                text="+91 98765 43210"
                subtext="Mon-Fri from 9am to 6pm"
                color="#4caf50"
              />

              <InfoCard
                icon={<LocationOnIcon fontSize="large" />}
                title="Visit Our Office"
                text="Auctura Pvt Ltd,Thrissur"
                subtext="Come say hello at our HQ"
                color="#9c27b0"
              />

              <Card sx={{ bgcolor: "#333", color: "#fff", borderRadius: 4, mt: 2 }}>
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 3 }}>
                  <Avatar sx={{ bgcolor: "#ff9800", width: 56, height: 56 }}>
                    <SupportAgentIcon fontSize="large" color="inherit" />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight="bold">24×7 Support</Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>Premium support for all users</Typography>
                  </Box>
                </CardContent>
              </Card>

            </Box>
          </motion.div>
        </Grid>

        {/* FORM CARD */}
        <Grid item xs={12} md={7}>
          <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
            <Card sx={{ borderRadius: 4, boxShadow: "0 10px 40px rgba(0,0,0,0.1)", p: { xs: 2, md: 4 } }}>
              <CardContent>
                <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
                  Send us a Message
                </Typography>

                <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Full Name"
                        fullWidth
                        variant="outlined"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Email Address"
                        fullWidth
                        variant="outlined"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
                      />
                    </Grid>
                  </Grid>

                  <TextField
                    label="Subject"
                    fullWidth
                    variant="outlined"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
                  />

                  <TextField
                    label="Message"
                    fullWidth
                    multiline
                    rows={6}
                    variant="outlined"
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
                  />

                  <Button
                    variant="contained"
                    size="large"
                    type="submit"
                    disabled={loading}
                    sx={{
                      borderRadius: 50,
                      py: 2,
                      fontWeight: "bold",
                      fontSize: "1.1rem",
                      bgcolor: "#1a1a1a",
                      "&:hover": { bgcolor: "#333", transform: 'translateY(-2px)' },
                      transition: 'all 0.3s'
                    }}
                  >
                    {loading ? "Sending..." : "Send Message"}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

      </Grid>
    </Box>
  );
}

const InfoCard = ({ icon, title, text, subtext, color }) => (
  <Card sx={{ borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 3, py: 2 }}>
      <Avatar sx={{ bgcolor: `${color}15`, color: color, width: 56, height: 56 }}>
        {icon}
      </Avatar>
      <Box>
        <Typography variant="subtitle1" fontWeight="bold" color="text.primary">
          {title}
        </Typography>
        <Typography variant="body1" fontWeight="600" color="text.primary">
          {text}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {subtext}
        </Typography>
      </Box>
    </CardContent>
  </Card>
);
