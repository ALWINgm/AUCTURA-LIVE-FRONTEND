import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import api from "../api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion } from "framer-motion";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import HomeIcon from "@mui/icons-material/Home";
import RefreshIcon from "@mui/icons-material/Refresh";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import "./styles/PaymentSuccess.css";
import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Stack,
  Divider,
  Link,
  Alert,
  Card,
  CardMedia,
  CardContent,
  Chip
} from "@mui/material";

/* ================= UTIL ================= */
const formatINR = (v) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(v || 0));

const computeAmounts = (auction) => {
  const price = Number(
    auction?.winner?.amount ??
    auction?.currentBid ??
    auction?.startingPrice ??
    0
  );
  const commission = Math.round(price * 0.01);
  const depositOnly = Math.round(price * 0.1);
  return {
    price,
    commission,
    depositTotal: depositOnly + commission,
    fullTotal: price + commission
  };
};

/* ================= PAGE ================= */
export default function PaymentSuccess() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const passed = location.state?.paymentResult || null;

  const [auction, setAuction] = useState(null);
  const [invoiceUrl, setInvoiceUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [doing, setDoing] = useState(false);
  const [msg, setMsg] = useState("");
  const [delivery, setDelivery] = useState(null);

  /* ================= LOAD ================= */
  useEffect(() => {
    loadAuction();
    // eslint-disable-next-line
  }, []);

  async function loadAuction() {
    try {
      setLoading(true);
      const res = await api.get(`/auctions/${id}`);
      const a = res.data;

      // merge passed payment result instantly (UX)
      if (passed) {
        a.payment = {
          ...(a.payment || {}),
          ...passed
        };
      }

      setAuction(a);

      if (a?.payment?.invoiceUrl) {
        setInvoiceUrl(
          a.payment.invoiceUrl.startsWith("http")
            ? a.payment.invoiceUrl
            : `${api.defaults.baseURL}${a.payment.invoiceUrl}`
        );
      }

      // Fetch delivery status
      const dres = await api.get(`/api/delivery/status/${id}`);
      setDelivery(dres.data);
    } catch (err) {
      console.error(err);
      setMsg("Failed to load payment details.");
    } finally {
      setLoading(false);
    }
  }

  /* ================= INVOICE ================= */
  async function resendInvoice() {
    setDoing(true);
    try {
      const res = await api.post("/api/payments/notify-success", {
        auctionId: id,
        mode: auction?.payment?.mode || "full"
      });

      if (res?.data?.invoiceUrl) {
        setInvoiceUrl(`${api.defaults.baseURL}${res.data.invoiceUrl}`);
        setMsg("Invoice generated & emailed.");
      } else {
        setMsg("Invoice generated.");
      }
    } catch (err) {
      setMsg("Failed to generate invoice.");
    } finally {
      setDoing(false);
    }
  }

  /* ================= NAVIGATION GUARD ================= */
  const handleDashboardClick = () => {
    if (!delivery?.otp && auction?.category !== "Property Auctions") {
      toast.warn("Please select a delivery method before leaving!");
      return;
    }
    navigate("/my-auctions");
  };

  // Warning for Navbar Logo / Browser Back
  useEffect(() => {
    const handlePopState = (e) => {
      if (!delivery?.otp && auction?.category !== "Property Auctions") {
        toast.error("Finish selecting delivery! Navigating away may delay your shipment.");
        window.history.pushState(null, "", window.location.href);
      }
    };

    if (!delivery?.otp && auction && auction.category !== "Property Auctions") {
      window.history.pushState(null, "", window.location.href);
      window.addEventListener("popstate", handlePopState);
    }
    return () => window.removeEventListener("popstate", handlePopState);
  }, [delivery, auction]);

  /* ================= STATES ================= */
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
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6">Auction not found</Typography>
          <Button onClick={() => navigate("/my-auctions")}>Back</Button>
        </Paper>
      </Box>
    );
  }

  /* ================= DERIVED ================= */
  const img = auction.images?.[0]
    ? `${api.defaults.baseURL}/uploads/${auction.images[0]}`
    : "/placeholder.png";

  const payment = auction.payment || {};
  const { price, commission, depositTotal, fullTotal } =
    computeAmounts(auction);

  const mode = payment.mode || "full";
  const paid =
    Number(payment.amountPaid) ||
    Number(payment.amountRs) ||
    (mode === "deposit" ? depositTotal : fullTotal);

  const balanceDue = Math.max(fullTotal - paid, 0);

  /* ================= UI ================= */
  return (
    <div className="payment-success-root">
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="receipt-container"
      >
        <div className="receipt-header">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            className="success-icon-wrapper"
          >
            <CheckCircleOutlineIcon sx={{ fontSize: 50, color: "#4caf50" }} />
          </motion.div>
          <Typography variant="h5" fontWeight="900" sx={{ mb: 1 }}>Payment Received</Typography>
          <Typography variant="body2" sx={{ opacity: 0.7 }}>
            Receipt ID: {auction?._id?.substring(0, 12).toUpperCase()}
          </Typography>
        </div>

        <div className="receipt-body">
          <Typography variant="overline" color="#666" fontWeight="700">Transaction Details</Typography>

          <Box sx={{ mt: 3 }}>
            <div className="receipt-row">
              <span>Item Name</span>
              <span className="receipt-value">{auction?.pname}</span>
            </div>
            <div className="receipt-row">
              <span>Payment Mode</span>
              <span className="receipt-value" style={{ textTransform: 'capitalize' }}>{mode}</span>
            </div>
            <div className="receipt-row">
              <span>Winning Bid</span>
              <span className="receipt-value">{formatINR(price)}</span>
            </div>
            <div className="receipt-row">
              <span>Platform Fee (1%)</span>
              <span className="receipt-value">{formatINR(commission)}</span>
            </div>

            <div className="receipt-row total">
              <span>Total Amount Paid</span>
              <Stack alignItems="flex-end">
                <span>{formatINR(paid)}</span>
                <Chip
                  label={payment.status === "Paid" ? "CONFIRMED" : "PENDING"}
                  size="small"
                  color={payment.status === "Paid" ? "success" : "warning"}
                  sx={{ fontSize: '0.6rem', height: 18, fontWeight: 800, mt: 0.5 }}
                />
              </Stack>
            </div>

            {balanceDue > 0 && (
              <div className="receipt-row" style={{ marginTop: '10px', fontSize: '0.85rem' }}>
                <span>Balance Due (at delivery)</span>
                <span className="receipt-value" style={{ color: '#ff5252' }}>{formatINR(balanceDue)}</span>
              </div>
            )}
          </Box>

          {msg && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Alert severity="info" sx={{ mt: 3, borderRadius: 2 }}>{msg}</Alert>
            </motion.div>
          )}
        </div>

        <div className="receipt-footer">
          {invoiceUrl ? (
            <Button
              fullWidth
              variant="contained"
              className="action-btn download-btn"
              startIcon={<FileDownloadIcon />}
              href={invoiceUrl}
              target="_blank"
            >
              Download Invoice
            </Button>
          ) : (
            <Button
              fullWidth
              variant="contained"
              className="action-btn download-btn"
              startIcon={<RefreshIcon />}
              onClick={resendInvoice}
              disabled={doing}
            >
              {doing ? <CircularProgress size={24} color="inherit" /> : "Generate Invoice"}
            </Button>
          )}

          <Divider sx={{ my: 3 }} />

          {delivery?.otp ? (
            <Box className="delivery-status-card highlight" sx={{ p: 3, textAlign: 'center', bgcolor: '#f0f9f0', border: '2px dashed #4caf50', borderRadius: 4 }}>
              <Typography variant="overline" color="success.main" sx={{ fontWeight: 900, display: 'block', mb: 1 }}>
                Delivery Verification OTP
              </Typography>
              <Box className="otp-display-box" sx={{ fontSize: '2.8rem', fontWeight: 900, letterSpacing: 8, color: '#1b5e20', my: 2 }}>
                {delivery.otp}
              </Box>
              <Typography variant="body1" sx={{ fontWeight: 700, color: '#2e7d32', mb: 1 }}>
                {delivery.type === 'pickup'
                  ? "Show this code at the Meloor HQ for pickup."
                  : "Share this code with the partner upon delivery."}
              </Typography>
              <Chip
                label={delivery.deliveryStatus?.toUpperCase() || "PENDING"}
                color="success"
                size="small"
                sx={{ mt: 1, fontWeight: 800, px: 2 }}
              />
            </Box>
          ) : auction?.category === "Property Auctions" ? (
            <Box sx={{ p: 1 }}>
              <Typography variant="body2" sx={{ mb: 2, textAlign: 'center', opacity: 0.8, color: '#333' }}>
                For property transfers, physical document verification is mandatory.
              </Typography>
              <Button
                fullWidth
                variant="contained"
                className="action-btn next-btn"
                startIcon={<FileDownloadIcon />} // Using generic icon for doc/legal
                onClick={() => navigate(`/delivery-details/${id}?type=pickup`)}
                sx={{
                  borderRadius: 50,
                  py: 2,
                  fontWeight: 900,
                  fontSize: '1.1rem',
                  boxShadow: '0 8px 25px rgba(251, 191, 36, 0.4)',
                  bgcolor: '#fbbf24', // Amber/Gold for legal/important
                  color: '#000',
                  '&:hover': { bgcolor: '#f59e0b' }
                }}
              >
                Start Legal Process
              </Button>
              <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 1, opacity: 0.6 }}>
                (View required documents & location)
              </Typography>
            </Box>
          ) : (
            <Box sx={{ p: 1 }}>
              <Typography variant="body2" sx={{ mb: 2, textAlign: 'center', opacity: 0.8, color: '#333' }}>
                Winning is just the start! Now, choose how you want your item delivered.
              </Typography>
              <Button
                fullWidth
                variant="contained"
                className="action-btn next-btn pulse-button"
                startIcon={<LocalShippingIcon />}
                onClick={() => navigate(`/delivery-choice/${id}`)}
                sx={{
                  borderRadius: 50,
                  py: 2,
                  fontWeight: 900,
                  fontSize: '1.1rem',
                  boxShadow: '0 8px 25px rgba(76, 175, 80, 0.4)',
                  bgcolor: '#4caf50',
                  '&:hover': { bgcolor: '#388e3c' }
                }}
              >
                Setup Delivery Method
              </Button>
              <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 1, opacity: 0.6 }}>
                (Required to complete your purchase)
              </Typography>
            </Box>
          )}

          <Button
            fullWidth
            variant="text"
            className="action-btn back-btn"
            startIcon={<HomeIcon />}
            onClick={handleDashboardClick}
            sx={{ mt: 1 }}
          >
            Back to Dashboard
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
