import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import ReactConfetti from "react-confetti";
import { useWindowSize } from "react-use";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion, AnimatePresence } from "framer-motion";
import "./styles/YouWon.css";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Stack,
  Card,
  CardMedia,
  CardContent,
  Divider,
  Alert
} from "@mui/material";

/* ===================== UTIL ===================== */
const formatINR = (v) => {
  const n = Number(v || 0);
  if (!Number.isFinite(n)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(n);
};

export default function YouWon() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { width, height } = useWindowSize();

  const [auction, setAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [doing, setDoing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confetti, setConfetti] = useState(true);

  /* ===================== LOAD + AUTO REFRESH ===================== */
  useEffect(() => {
    loadAuction();
    verifyStripeSession();

    // stop confetti
    const t = setTimeout(() => setConfetti(false), 6000);

    // 🔥 Poll backend until Stripe webhook updates DB
    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/auctions/${id}`);
        setAuction(res.data);

        if (res.data?.payment?.status === "Paid" || res.data?.status === "Paid") {
          clearInterval(interval); // stop polling once paid
        }
      } catch { }
    }, 3000);

    return () => {
      clearTimeout(t);
      clearInterval(interval);
    };
  }, [id]);

  async function verifyStripeSession() {
    try {
      const res = await api.get(`/payment/verify-session/${id}`);
      if (res.data?.status === "Paid") {
        toast.success("Payment verified successfully!");
        loadAuction();
      }
    } catch (err) {
      console.warn("Session verification check completed (was not paid yet or error).");
    }
  }

  async function loadAuction() {
    try {
      const res = await api.get(`/auctions/${id}`);
      setAuction(res.data);
    } catch {
      setErrorMsg("Failed to load auction");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!auction) {
    return (
      <Box sx={{ maxWidth: 600, mx: "auto", mt: 6 }}>
        <Alert severity="error">Auction not found</Alert>
      </Box>
    );
  }

  const isPaid =
    auction?.payment?.status === "Paid" ||
    auction?.status === "Paid";

  const price = Number(
    auction?.winner?.amount ??
    auction?.currentBid ??
    auction?.startingPrice ??
    0
  );

  const commission = Math.round(price * 0.01);
  const depositOnly = Math.round(price * 0.1);
  const depositTotal = depositOnly + commission;
  const fullTotal = price + commission;

  /* ===================== STRIPE CHECKOUT ===================== */
  async function payWithStripe(mode) {
    if (doing || isPaid) return;

    try {
      setDoing(true);
      setErrorMsg("");

      const res = await api.post("/payment/create-checkout-session", {
        auctionId: auction._id,
        mode
      });

      // 🔥 Redirect to Stripe hosted checkout
      window.location.href = res.data.url;
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
        "Payment failed. Try again."
      );
    } finally {
      setDoing(false);
    }
  }

  /* ===================== DEV FAKE PAY ===================== */
  async function fakePay(mode) {
    try {
      setDoing(true);
      await api.post("/payment/fake-pay", {
        auctionId: auction._id,
        mode
      });
      toast.success("Fake payment successful!");
      setTimeout(() => {
        navigate(`/payment-success/${auction._id}`);
      }, 1500);
    } catch (err) {
      toast.error("Fake pay failed");
    } finally {
      setDoing(false);
    }
  }

  const img = auction.images?.[0]
    ? `${api.defaults.baseURL}/uploads/${auction.images[0]}`
    : "/placeholder.png";

  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const name = user?.FullName || "User";

  const isDev = import.meta.env.DEV;

  return (
    <div className="you-won-root">
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      {confetti && (
        <ReactConfetti
          width={width}
          height={height}
          numberOfPieces={400}
          gravity={0.15}
          colors={["#ffd700", "#ff8c00", "#ffffff", "#4caf50"]}
        />
      )}

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="you-won-card glow-effect"
      >
        <Grid container>
          {/* IMAGE SECTION */}
          <Grid item xs={12} md={5} className="you-won-media-wrapper">
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              style={{ position: 'relative', width: '100%' }}
            >
              <div className="victory-ribbon">WINNER</div>
              <img
                src={img}
                alt={auction.pname}
                className="you-won-media"
                style={{ width: "100%", height: "400px", objectFit: "contain" }}
              />
            </motion.div>
          </Grid>

          {/* DETAILS SECTION */}
          <Grid item xs={12} md={7}>
            <Box className="you-won-content">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <Typography className="you-won-title">
                  Victory is Yours!
                </Typography>
                <Typography className="you-won-subtitle">
                  Congratulations {name}, you've successfully won the bid for {auction.pname}.
                </Typography>

                <Divider sx={{ mb: 4, borderColor: "rgba(255,255,255,0.1)" }} />

                <Box className="price-summary-card">
                  <Stack spacing={2}>
                    <div className="price-item">
                      <span>Wining Bid</span>
                      <span>{formatINR(price)}</span>
                    </div>
                    <div className="price-item">
                      <span>Platform Commission</span>
                      <span>{formatINR(commission)}</span>
                    </div>
                    <div className="price-item">
                      <span>Total Value</span>
                      <span>{formatINR(fullTotal)}</span>
                    </div>
                  </Stack>
                </Box>

                <Stack spacing={3}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {isPaid ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="status-badge paid"
                      >
                        ✅ FULLY PAID
                      </motion.div>
                    ) : (
                      <div className="status-badge">
                        ⏳ PENDING PAYMENT
                      </div>
                    )}
                  </Box>

                  {!isPaid && (
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                      <Button
                        variant="contained"
                        className="you-won-btn pay-btn-full"
                        onClick={() => payWithStripe("full")}
                        disabled={doing}
                        fullWidth
                      >
                        {doing ? <CircularProgress size={24} color="inherit" /> : "Pay Total Amount"}
                      </Button>
                      <Button
                        variant="outlined"
                        className="you-won-btn pay-btn-deposit"
                        onClick={() => payWithStripe("deposit")}
                        disabled={doing}
                        fullWidth
                      >
                        Pay 10% Deposit
                      </Button>
                    </Stack>
                  )}

                  {isPaid && (
                    <Button
                      variant="contained"
                      className="you-won-btn pay-btn-full"
                      onClick={() => navigate(`/payment-success/${auction._id}`)}
                      fullWidth
                    >
                      View Receipt & Details
                    </Button>
                  )}

                  {!isPaid && isDev && (
                    <Button
                      variant="text"
                      sx={{ color: "rgba(255,255,255,0.3)", mt: 2 }}
                      onClick={() => fakePay("full")}
                    >
                      Dev: Test Payment Success
                    </Button>
                  )}

                  {errorMsg && (
                    <Alert severity="error" sx={{ bgcolor: 'rgba(211, 47, 47, 0.1)', color: '#ff5252', border: '1px solid #d32f2f' }}>
                      {errorMsg}
                    </Alert>
                  )}
                </Stack>
              </motion.div>
            </Box>
          </Grid>
        </Grid>
      </motion.div>
    </div>
  );
}
