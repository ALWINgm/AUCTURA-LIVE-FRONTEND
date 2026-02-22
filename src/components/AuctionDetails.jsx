// src/components/AuctionDetails.jsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  Modal,
  Divider,
  Paper,
  Snackbar,
  Alert,
  Stack
} from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import CloseIcon from "@mui/icons-material/Close";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import PlayCircleFilledWhiteIcon from "@mui/icons-material/PlayCircleFilledWhite";
import api from "../api";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import "./styles/AuctionDetails.css";

const formatINR = (v) => {
  const n = Number(v || 0);
  if (!Number.isFinite(n)) return "₹0";
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);
};

export default function AuctionDetails() {
  const loc = useLocation();
  const params = useParams();
  const navigate = useNavigate();

  const auctionFromState = loc.state?.auction || null;
  const auctionId = auctionFromState?._id || params.id;

  const [auction, setAuction] = useState(auctionFromState);
  const [selected, setSelected] = useState(0);
  const [bidAmount, setBidAmount] = useState("");
  const [timeLeft, setTimeLeft] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "", type: "success" });
  const [wishlist, setWishlist] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ open: true, message: msg, type });
  };

  const fetchAuction = async () => {
    try {
      const res = await api.get(`/auctions/${auctionId}`);
      setAuction(res.data);
    } catch (err) {
      console.error(err);
      showToast("Failed to load auction", "error");
    }
  };

  useEffect(() => {
    if (!auction) fetchAuction();
  }, [auctionId]);

  useEffect(() => {
    const live = setInterval(() => {
      fetchAuction();
    }, 3000);
    return () => clearInterval(live);
  }, [auctionId]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!auction?.auctionEnd) return setTimeLeft("TBA");
      const diff = new Date(auction.auctionEnd) - new Date();
      if (diff <= 0) return setTimeLeft("Auction Ended");
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${h}h ${m}m ${s}s`);
    }, 1000);
    return () => clearInterval(timer);
  }, [auction]);

  const mediaList = [
    ...(auction?.images || []).map(src => ({ type: 'image', src })),
    ...(auction?.video ? [{ type: 'video', src: auction.video }] : [])
  ];

  const currentMedia = mediaList[selected] || (mediaList.length > 0 ? mediaList[0] : null);
  const currentSrc = currentMedia ? `${api.defaults.baseURL}/uploads/${currentMedia.src}` : "/placeholder.png";

  const goPrev = () => {
    if (!mediaList.length) return;
    setSelected((s) => (s === 0 ? mediaList.length - 1 : s - 1));
  };

  const goNext = () => {
    if (!mediaList.length) return;
    setSelected((s) => (s === mediaList.length - 1 ? 0 : s + 1));
  };

  async function submitBid(e) {
    e?.stopPropagation?.();

    const raw = sessionStorage.getItem("user");
    const user = raw ? JSON.parse(raw) : null;
    if (!user) return alert("Login to bid");
    if (!bidAmount) return alert("Enter bid");

    try {
      const res = await api.put(`/auctions/${auction._id}/bid`, {
        userId: user._id || user.id,
        amount: Number(bidAmount)
      });

      showToast("Bid placed successfully!");
      setAuction(res.data.auction);
      setBidAmount("");
    } catch (err) {
      console.error(err);
      showToast(err?.response?.data?.message || "Error placing bid", "error");
    }
  }

  const toggleWish = (e) => {
    e?.stopPropagation?.();
    setWishlist(!wishlist);
    showToast(!wishlist ? "Added to wishlist" : "Removed from wishlist");
  };

  if (!auction) {
    return <Typography className="loading-text">Loading auction...</Typography>;
  }

  return (
    <Box className="auction-page">

      {/* 1. IMAGE */}
      {/* 1. MEDIA CAROUSEL (Images + Video) */}
      <Card className="main-image-card">
        <Box className="image-container" sx={{ bgcolor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {currentMedia?.type === 'video' ? (
            <video
              key={currentSrc}
              src={currentSrc}
              controls
              autoPlay
              muted
              loop
              playsInline
              className="main-image"
              style={{ objectFit: 'contain', width: '100%', height: '100%', maxHeight: '500px' }}
              onError={(e) => console.error("Video error:", e.nativeEvent)}
            />
          ) : (
            <img
              src={currentSrc}
              alt="auction-item"
              className="main-image"
              onClick={() => setOpenModal(true)}
              style={{ objectFit: 'contain' }}
            />
          )}

          {mediaList.length > 1 && (
            <>
              <IconButton className="arrow-left" onClick={goPrev}><ArrowBackIosNewIcon /></IconButton>
              <IconButton className="arrow-right" onClick={goNext}><ArrowForwardIosIcon /></IconButton>
            </>
          )}
        </Box>

        {mediaList.length > 1 && (
          <Box className="thumbnail-strip">
            {mediaList.map((item, i) => (
              <Box key={i} className={`thumb ${i === selected ? "active" : ""}`} onClick={() => setSelected(i)}>
                {item.type === 'video' ? (
                  <Box sx={{
                    width: '100%', height: '100%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    bgcolor: '#000', color: '#fff'
                  }}>
                    <PlayCircleFilledWhiteIcon />
                  </Box>
                ) : (
                  <img src={`${api.defaults.baseURL}/uploads/${item.src}`} alt="thumb" />
                )}
              </Box>
            ))}
          </Box>
        )}
      </Card>



      {/* 4. INFO */}
      <Card className="info-card">
        <CardContent>
          <Typography variant="h5" className="title bold-title">{auction.pname}</Typography>
          <Typography className="desc">{auction.description}</Typography>

          <Divider sx={{ my: 2 }} />

          <Box className="detail-row">
            <Typography className="detail-label">Location:</Typography>
            <Typography className="detail-value">{auction.location || "N/A"}</Typography>
          </Box>

          <Box className="bid-box glass-box">
            <Typography className="bid-label">Current Highest Bid</Typography>
            <Typography className="bid-value">₹{formatINR(auction.currentBid || auction.startingPrice)}</Typography>
          </Box>
          <Box className="timer-box glass-box">
            <Typography className="timer-label">Time Left</Typography>
            <Typography className="timer-value">{timeLeft}</Typography>
          </Box>
          <Box className="end-box glass-box">
            <Typography className="end-label">Ends On</Typography>
            <Typography className="end-value">{new Date(auction.auctionEnd).toLocaleString()}</Typography>
          </Box>
        </CardContent>
      </Card>

      {/* PROPERTY LOCATION MAP (Conditional) */}
      {auction.category === "Property Auctions" && auction.propertyLocation && (
        <Card className="map-card highlight" sx={{ mt: 2, p: 2 }}>
          <Typography variant="h6" className="section-heading" gutterBottom>Property Location</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {auction.propertyLocation}
          </Typography>
          <Box sx={{ width: "100%", height: "350px", borderRadius: "10px", overflow: "hidden", mb: 2 }}>
            <iframe
              title="Property Map"
              width="100%"
              height="100%"
              frameBorder="0"
              style={{ border: 0 }}
              src={`https://maps.google.com/maps?width=100%25&height=600&hl=en&q=${encodeURIComponent(auction.propertyLocation)}&t=&z=14&ie=UTF8&iwloc=B&output=embed`}
              allowFullScreen
            />
          </Box>
          <Button
            variant="outlined"
            color="primary"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(auction.propertyLocation)}`}
            target="_blank"
            fullWidth
          >
            Open in Google Maps
          </Button>
        </Card>
      )}

      {/* 2. BID BOX */}
      <Card className="bid-card highlight" onClick={(e) => e.stopPropagation()}>
        <CardContent>
          <Typography variant="h6" className="section-heading">Place Your Bid</Typography>
          <TextField fullWidth label="Bid Amount (₹)" type="number" className="bid-input" value={bidAmount} onChange={(e) => setBidAmount(e.target.value)} />
          <Button fullWidth variant="contained" className="bid-btn modern-btn" onClick={submitBid}>Submit Bid</Button>
        </CardContent>
      </Card>

      {/* 3. HISTORY */}
      <Card className="history-card">
        <CardContent>
          <Typography variant="h6" className="section-heading">Bid History</Typography>
          <Divider className="styled-divider" />
          {auction.bidHistory?.length ? auction.bidHistory.map((b, i) => (
            <Paper key={i} className="history-item modern-paper">
              <Stack spacing={0.3}>
                <Typography className="h-bid">₹{formatINR(b.amount)}</Typography>
                <Typography className="h-user">{b.userName}</Typography>
                <Typography className="h-time">{new Date(b.time).toLocaleString()}</Typography>
              </Stack>
            </Paper>
          )) : <Typography className="no-bids">No bids yet</Typography>}
        </CardContent>
      </Card>

      {/* MODAL */}
      <Modal open={openModal} onClose={() => setOpenModal(false)}>
        <Box className="modal-box">
          <IconButton onClick={() => setOpenModal(false)} className="close-btn"><CloseIcon /></IconButton>
          {currentMedia?.type === 'video' ? (
            <video src={currentSrc} controls autoPlay muted loop playsInline className="modal-image" />
          ) : (
            <img src={currentSrc} alt="fullscreen" className="modal-image" />
          )}
          <IconButton onClick={goPrev} className="modal-left"><ArrowBackIosNewIcon /></IconButton>
          <IconButton onClick={goNext} className="modal-right"><ArrowForwardIosIcon /></IconButton>
        </Box>
      </Modal>

      {/* TOAST */}
      <Snackbar open={toast.open} autoHideDuration={3000} onClose={() => setToast({ ...toast, open: false })} anchorOrigin={{ vertical: "top", horizontal: "center" }}>
        <Alert severity={toast.type} className="toast-alert professional-toast">{toast.message}</Alert>
      </Snackbar>

    </Box>
  );
}
