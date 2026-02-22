import React, { useEffect, useRef, useState } from "react";
import { Box, IconButton, Button, Typography } from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { useNavigate } from "react-router-dom";
import "./styles/HeroCarousel.css";

export default function HeroCarousel({
  slides = [],
  height = "280px", // Reduced height to match generic Flipkart style approx
  autoplay = true,
  interval = 4000,
  align = "left",
  showCountdown = "always",
  endingThresholdMs = 60 * 60 * 1000,
  onSlideClick,
  onSlideChange
}) {
  const navigate = useNavigate?.() || null;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  /* image load + fit state */
  const [loaded, setLoaded] = useState(() =>
    slides.map(() => ({ loaded: false, fit: "contain" }))
  );

  const [now, setNow] = useState(Date.now());
  const len = slides.length;

  const autoplayRef = useRef(null);
  const touchStartX = useRef(null);
  const touchEndX = useRef(null);

  /* timer tick */
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  /* reset when slides change */
  useEffect(() => {
    setLoaded(slides.map(() => ({ loaded: false, fit: "contain" })));
    setIndex(0);
  }, [slides]);

  /* autoplay */
  useEffect(() => {
    autoplayRef.current = () => {
      if (!paused && autoplay && len > 1) {
        setIndex((i) => (i + 1) % len);
      }
    };
  }, [paused, autoplay, len]);

  useEffect(() => {
    if (!autoplay || len <= 1) return;
    const t = setInterval(() => autoplayRef.current(), interval);
    return () => clearInterval(t);
  }, [interval, autoplay, len]);

  /* keyboard nav */
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % len);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + len) % len);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [len]);

  /* notify parent */
  useEffect(() => {
    if (typeof onSlideChange === "function") {
      onSlideChange(index);
    }
  }, [index, onSlideChange]);

  const goto = (i) => setIndex(((i % len) + len) % len);
  const prev = (e) => { e?.stopPropagation(); goto(index - 1); };
  const next = (e) => { e?.stopPropagation(); goto(index + 1); };

  /* touch swipe */
  const onTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };
  const onTouchMove = (e) => {
    touchEndX.current = e.touches?.[0]?.clientX ?? null;
  };
  const onTouchEnd = () => {
    if (touchStartX.current == null || touchEndX.current == null) return;
    const delta = touchEndX.current - touchStartX.current;
    if (delta > 50) prev();
    if (delta < -50) next();
    touchStartX.current = null;
    touchEndX.current = null;
  };

  if (!len) return null;

  /* time helpers */
  const parseEndMs = (s) => {
    const v = s?.endsAt ?? s?.endTime ?? s?.end;
    if (!v) return null;
    const n = typeof v === "number" ? v : Date.parse(String(v));
    return Number.isFinite(n) ? n : null;
  };

  const msLeft = (s) => {
    const t = parseEndMs(s);
    return t ? t - now : null;
  };

  const formatHHMMSS = (ms) => {
    if (ms == null) return "TBA";
    if (ms <= 0) return "00:00:00";
    const s = Math.floor(ms / 1000);
    const h = String(Math.floor(s / 3600)).padStart(2, "0");
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const sec = String(s % 60).padStart(2, "0");
    return `${h}:${m}:${sec}`;
  };

  const openSlide = (slide) => {
    if (typeof onSlideClick === "function") {
      try { onSlideClick(slide); return; } catch { }
    }
    if (slide?.ctaUrl) {
      navigate ? navigate(slide.ctaUrl) : (window.location.href = slide.ctaUrl);
      return;
    }
    const id = slide?.auctionId ?? slide?.id;
    if (id) {
      const url = `/auctions/${id}`;
      navigate ? navigate(url) : (window.location.href = url);
    }
  };

  return (
    <Box
      className="hero-root"
      sx={{
        "--hero-height": height,
        borderRadius: 'var(--radius-md)',
        transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden'
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      role="region"
      aria-roledescription="carousel"
    >
      <Box
        className="hero-track"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((s, i) => {
          const active = i === index;
          const img = s?.image || "";
          const left = msLeft(s);
          const hasEnds = left != null && left > 0;
          const within = hasEnds && left <= endingThresholdMs;

          const showTimer =
            showCountdown === "always"
              ? true
              : showCountdown === "never"
                ? false
                : hasEnds && within;

          const fit = loaded[i]?.fit || "contain";

          /* Badge Logic */
          const startMs = s.startTime ? new Date(s.startTime).getTime() : 0;
          const endMs = parseEndMs(s);

          let badgeLabel = "New Arrival";
          let badgeClass = "new";

          if (startMs > now) {
            badgeLabel = "Upcoming";
            badgeClass = "new"; // or specific class
          } else if (endMs && endMs > now && (endMs - now < 24 * 60 * 60 * 1000)) {
            badgeLabel = "Ending Soon";
            badgeClass = "urgent";
          }

          return (
            <Box
              key={i}
              className={`hero-slide ${active ? "active" : ""}`}
              onClick={() => openSlide(s)}
            >
              {/* blurred background */}
              <div className="hero-img-bg" />

              {/* main image */}
              <img
                src={img}
                alt={s.title || `slide-${i + 1}`}
                className={`hero-img ${fit}`}
                draggable={false}
                loading={i === 0 ? "eager" : "lazy"}
                onLoad={(e) => {
                  const w = e.target.naturalWidth;
                  const h = e.target.naturalHeight;
                  const ratio = w / h;

                  setLoaded((prev) => {
                    const copy = prev.slice();
                    copy[i] = {
                      loaded: true,
                      fit: ratio >= 1.7 ? "cover" : "contain"
                    };
                    return copy;
                  });
                }}
                onError={() =>
                  setLoaded((prev) => {
                    const copy = prev.slice();
                    copy[i] = { loaded: true, fit: "contain" };
                    return copy;
                  })
                }
              />

              {!loaded[i]?.loaded && <div className="hero-spinner" />}

              {/* countdown - Show only on active or maybe all? 
                  In slide view, better to render for all so it stays during transition */}
              {showTimer && (
                <div
                  className={`hero-top-left-timer ${within ? "urgent" : "calm"}`}
                >
                  {formatHHMMSS(left)}
                </div>
              )}

              {badgeLabel && (
                <div className={`hero-top-badge ${badgeClass}`}>
                  {badgeLabel}
                </div>
              )}

              {/* overlay */}
              <Box
                className="hero-overlay"
                style={{
                  justifyContent:
                    align === "right"
                      ? "flex-end"
                      : align === "left"
                        ? "flex-start"
                        : "center"
                }}
              >
                <Box className={`hero-inner hero-inner--align-${align}`}>
                  {s.title && (
                    <Typography variant="h3" className="hero-title">
                      {s.title}
                    </Typography>
                  )}
                  {s.subtitle && (
                    <Typography variant="subtitle1" className="hero-sub">
                      {s.subtitle}
                    </Typography>
                  )}
                  {s.ctaText && (
                    <Button
                      variant="contained"
                      className="hero-cta"
                      onClick={(e) => {
                        e.stopPropagation();
                        openSlide(s);
                      }}
                    >
                      {s.ctaText}
                    </Button>
                  )}
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* arrows */}
      {len > 1 && (
        <>
          <div className="hero-arrow-container left" onClick={prev}>
            <ArrowBackIosNewIcon fontSize="small" />
          </div>
          <div className="hero-arrow-container right" onClick={next}>
            <ArrowForwardIosIcon fontSize="small" />
          </div>
        </>
      )}

      {/* dots */}
      {len > 1 && (
        <Box className="hero-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              className={`hero-dot ${i === index ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                goto(i);
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
