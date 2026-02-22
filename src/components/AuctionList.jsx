// src/components/AuctionList.jsx
import React, { useEffect, useState } from "react";
import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Box,
  Snackbar,
  Alert,
  Dialog,
  DialogContent,
  IconButton,
  Button
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import StarIcon from "@mui/icons-material/Star";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import api from "../api";
import { useNavigate, useLocation } from "react-router-dom";
import "./styles/AuctionList.css";
import HeroCarousel from "./HeroCarousel";
import "./styles/HeroCarousel.css";

/* CATEGORY CONFIG */
const CATEGORIES = [
  { key: "all", label: "All Categories" },
  { key: "Car", label: "Cars & Commercial Vehicles" },
  { key: "Bike", label: "Bikes & Scooters" },
  { key: "Electronics", label: "Electronics & Gadgets" },
  { key: "Property", label: "Real Estate & Land" },
  { key: "Collectible", label: "Collectibles & Antiques" },
  { key: "Art", label: "Fine Art & Crafts" },
  { key: "Luxury", label: "Watches & Luxury Goods" }
];

export default function AuctionList() {
  const navigate = useNavigate();
  const location = useLocation();

  const [allAuctions, setAllAuctions] = useState([]);
  const [auctions, setAuctions] = useState([]);
  const [time, setTime] = useState(Date.now());
  const [activeCategory, setActiveCategory] = useState("all");
  const [toast, setToast] = useState({ open: false, message: "" });
  const [showPromo, setShowPromo] = useState(false);


  const placeholder = "/placeholder.png";

  const showToast = (message) => {
    setToast({ open: true, message });
  };

  /* ==========================================
     WELCOME MESSAGE (ONCE)
  ========================================== */
  useEffect(() => {
    const raw = sessionStorage.getItem("user");
    if (raw) {
      const shownWelcome = sessionStorage.getItem("welcomeShown");
      const shownPromo = sessionStorage.getItem("promoShown");

      if (!shownWelcome) {
        try {
          const user = JSON.parse(raw);
          showToast(`Welcome ${user.FullName || "User"} 👋`);
          sessionStorage.setItem("welcomeShown", "true");
        } catch { }
      }

      if (!shownPromo) {
        // Delay popup slightly for better UX
        setTimeout(() => setShowPromo(true), 1500);
        sessionStorage.setItem("promoShown", "true");
      }
    }
  }, []);

  /* ==========================================
     TIMER
  ========================================== */
  useEffect(() => {
    const t = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  /* ==========================================
     FETCH AUCTIONS (FIXED)
  ========================================== */
  useEffect(() => {
    loadAuctions();
    // eslint-disable-next-line
  }, [location.search, activeCategory]);

  const loadAuctions = async () => {
    try {
      const params = new URLSearchParams(location.search);

      if (activeCategory !== "all") {
        params.set("category", activeCategory);
      } else {
        params.delete("category");
      }

      const endpoint = params.toString()
        ? `/auctions?${params.toString()}`
        : "/auctions";

      const res = await api.get(endpoint);

      /* ✅ CRITICAL FIX */
      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.auctions ?? [];

      const now = new Date();

      const active = data.filter((a) => {
        const end = a.endTime || a.auctionEnd || a.end;
        return !end || new Date(end) > now;
      });

      const q = params.get("q");
      if (q) {
        const qLower = q.toLowerCase();
        const filtered = active.filter((a) =>
          `${a.pname || ""} ${a.category || ""}`
            .toLowerCase()
            .includes(qLower)
        );
        setAllAuctions(filtered);
        setAuctions(filtered);
      } else {
        setAllAuctions(active);
        setAuctions(active);
      }
    } catch (err) {
      console.error("Load auctions failed:", err);
      setAllAuctions([]);
      setAuctions([]);
    }
  };

  /* ==========================================
     TIME LEFT
  ========================================== */
  const getTimeLeft = (end) => {
    if (!end) return "TBA";
    const diff = new Date(end) - new Date(time);
    if (diff <= 0) return "Ended";

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    return `${d}d ${h}h ${m}m ${s}s`;
  };


  const openDetails = (a) => {
    navigate(`/auctions/${a._id}`, { state: { auction: a } });
  };

  /* ==========================================
     HERO SLIDES (SMART SELECTION)
  ========================================== */
  const heroSlides = React.useMemo(() => {
    // 1. Ending Soon (closest deadline)
    const endingSoon = [...allAuctions]
      .filter(a => new Date(a.endTime || a.auctionEnd || a.end) > new Date())
      .sort((a, b) => {
        const endA = new Date(a.endTime || a.auctionEnd || a.end);
        const endB = new Date(b.endTime || b.auctionEnd || b.end);
        return endA - endB;
      });

    // 2. New Arrivals (most recent start time)
    const newest = [...allAuctions]
      .sort((a, b) => {
        const startA = new Date(a.startTime || 0);
        const startB = new Date(b.startTime || 0);
        return startB - startA;
      });

    // 3. Mix them (Top 3 Ending Soon + Top 2 Newest)
    const topEnding = endingSoon.slice(0, 3).map(a => ({ ...a, _badge: "Ending Soon" }));
    const topNew = newest
      .filter(a => !topEnding.find(e => e._id === a._id))
      .slice(0, 3)
      .map(a => ({ ...a, _badge: "New Arrival" }));

    const heroSource = [...topEnding, ...topNew].slice(0, 5);

    return heroSource.map((a) => ({
      image: a.images?.[0]
        ? `${api.defaults.baseURL}/uploads/${a.images[0]}`
        : placeholder,
      title: a.pname,
      subtitle: a.location || "",
      ctaText: "Bid Now",
      ctaUrl: `/auctions/${a._id}`,
      endsAt: a.auctionEnd ?? a.endTime ?? null,
      startTime: a.startTime,
      badge: a._badge
    }));
  }, [allAuctions]);

  const promoAuction = React.useMemo(() => {
    if (!allAuctions.length) return null;
    const now = new Date();
    // Prioritize auctions that haven't started yet
    const upcoming = allAuctions.filter(a => new Date(a.startTime) > now);
    if (upcoming.length) return upcoming[0];
    // Fallback to active auctions (ending soonest)
    const active = allAuctions.filter(a => {
      const end = a.endTime || a.auctionEnd || a.end;
      return new Date(end) > now;
    }).sort((a, b) => {
      const endA = new Date(a.endTime || a.auctionEnd || a.end);
      const endB = new Date(b.endTime || b.auctionEnd || b.end);
      return endA - endB;
    });
    return active[0] || allAuctions[0];
  }, [allAuctions]);

  return (
    <Box className="alist-root">
      {/* TOAST */}
      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast({ open: false, message: "" })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity="success"
          icon={<StarIcon />}
          sx={{ fontWeight: 600 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>

      {/* CATEGORY BAR */}
      <Box className="category-bar text-only">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            className={`category-pill ${activeCategory === cat.key ? "active" : ""
              }`}
            onClick={() => setActiveCategory(cat.key)}
          >
            {cat.label}
          </button>
        ))}
      </Box>

      {/* HERO */}
      <HeroCarousel slides={heroSlides} height="380px" autoplay />

      {/* PROMO POPUP */}
      <Dialog
        open={showPromo && !!promoAuction}
        onClose={() => setShowPromo(false)}
        maxWidth="xs"
        className="alist-promo-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <DialogContent sx={{ p: 0 }}>
          <Box className="alist-promo-card compact">
            <Box className="alist-promo-left">
              <span className="alist-promo-badge">Upcoming</span>
              <Typography className="alist-promo-main-title">
                {promoAuction?.pname?.includes(' ') ? (
                  <>
                    {promoAuction.pname.split(' ')[0]} <span>{promoAuction.pname.split(' ').slice(1).join(' ')}</span>
                  </>
                ) : (
                  <span>{promoAuction?.pname}</span>
                )}
              </Typography>

              <Box className="alist-promo-actions">
                <Button
                  className="alist-promo-primary"
                  variant="contained"
                  fullWidth
                  onClick={() => openDetails(promoAuction)}
                >
                  View Details
                </Button>
                <Button
                  className="alist-promo-link-btn"
                  onClick={() => setShowPromo(false)}
                >
                  Dismiss
                </Button>
              </Box>
            </Box>

            <Box
              className="alist-promo-right"
              sx={{
                backgroundImage: `url('${promoAuction?.images?.[0] ? `${api.defaults.baseURL}/uploads/${promoAuction.images[0]}` : placeholder}')`
              }}
            />
          </Box>
        </DialogContent>
      </Dialog>

      <Typography variant="h5" sx={{ mt: 3, mb: 2, fontWeight: 700 }}>
        All Auctions
      </Typography>

      {/* GRID */}
      <div className="alist-grid">
        {auctions.length === 0 ? (
          <Typography>No auctions available</Typography>
        ) : (
          auctions.map((a) => {
            const img = a.images?.[0]
              ? `${api.defaults.baseURL}/uploads/${a.images[0]}`
              : placeholder;

            const currentBid =
              a.currentBid || a.startingPrice || a.startPrice || 0;

            const now = new Date(time);
            const start = a.startTime ? new Date(a.startTime) : new Date(0);
            const end = a.endTime || a.auctionEnd || a.end ? new Date(a.endTime || a.auctionEnd || a.end) : null;

            const isUpcoming = now < start;
            const isEnded = end && now >= end;
            const isActive = !isUpcoming && !isEnded;

            let targetDate = end;
            let statusLabel = "Ends in";
            let statusClass = "calm";

            if (isUpcoming) {
              targetDate = start;
              statusLabel = "Starts in";
              statusClass = "upcoming"; // You might need CSS for this, or reuse existing
            } else if (isEnded) {
              statusLabel = "Ended";
              statusClass = "ended";
            } else {
              // Active
              const msLeft = end - now;
              if (msLeft <= 3600000) statusClass = "urgent"; // < 1 hour
            }

            return (
              <Card
                className="alist-card"
                key={a._id}
                onClick={() => openDetails(a)}
                sx={{
                  opacity: isEnded ? 0.7 : 1,
                  transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                  background: 'var(--bg-card)',
                  color: 'var(--text-main)',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden'
                }}
              >
                {/* Status Ribbons */}
                {isUpcoming && <div className="alist-ribbon--pill" style={{ background: 'var(--accent)' }}>Upcoming</div>}
                {isActive && !isEnded && (end - now <= 3600000) && <div className="alist-ribbon--pill">Ending Soon</div>}
                {isEnded && <div className="alist-ribbon--pill" style={{ background: 'var(--text-dim)' }}>Closed</div>}

                <Box className="alist-media-wrap">
                  <CardMedia
                    component="img"
                    className="alist-media"
                    image={img}
                  />

                </Box>

                <CardContent className="alist-content">
                  <Typography className="alist-title">
                    {a.pname}
                  </Typography>

                  <Box className="alist-price-row">
                    <Typography className="alist-price">
                      ₹{Number(currentBid).toLocaleString()}
                    </Typography>

                    {/* Timer / Status Pill */}
                    <Box className={`alist-timer-pill ${statusClass}`} sx={{
                      bgcolor: isUpcoming ? '#eff6ff' : undefined,
                      color: isUpcoming ? '#3b82f6' : undefined
                    }}>
                      <AccessTimeIcon sx={{ fontSize: '0.9rem', mr: 0.5 }} />
                      <Box sx={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
                        <Typography variant="caption" sx={{ fontSize: '0.65rem', opacity: 0.8 }}>
                          {statusLabel}
                        </Typography>
                        <Typography variant="caption" sx={{ fontWeight: 700 }}>
                          {getTimeLeft(targetDate)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  <Typography className="alist-desc">
                    {a.description || "No description"}
                  </Typography>

                  <Box className="alist-bottom-row">
                    <Box sx={{ display: 'flex', alignItems: 'center', color: '#666' }}>
                      <LocationOnIcon sx={{ fontSize: '0.9rem', mr: 0.5 }} />
                      <Typography className="alist-location">
                        {a.location}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </Box>
  );
}
