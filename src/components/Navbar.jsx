// src/components/Navbar.jsx
import React, { useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Box,
  IconButton,
  Button,
  Avatar,
  Select,
  MenuItem,
  InputBase,
  FormControl,
  Tooltip,
  Typography
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./styles/Navbar.css";
import Logo from "./img/logo.png";

/* NAV LINK */
const NavLink = ({ to, children, className = "" }) => (
  <Button
    component={Link}
    to={to}
    color="inherit"
    className={`nav-link ${className}`}
  >
    {children}
  </Button>
);

/* ❌ DO NOT TOUCH SELL BUTTON */
function SellButton({ onClick }) {
  return (
    <button
      type="button"
      className="sell-btn-root"
      onClick={onClick}
      aria-label="Sell"
    >
      <span className="sell-btn-ring">
        <span className="sell-btn-inner">
          <AddIcon fontSize="small" sx={{ width: 20, height: 20, color: "#ff0099" }} />
        </span>
      </span>
      <span className="sell-btn-text">SELL </span>
    </button>
  );
}

export default function Navbar() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("Thrissur, Kerala");
  const [role, setRole] = useState(null);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setRole(sessionStorage.getItem("role"));
    const raw = sessionStorage.getItem("user");
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch {
        setUser(null);
      }
    }
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (location) params.set("location", location);
    navigate(`/auctions?${params.toString()}`);
  };

  return (
    <AppBar position="sticky" elevation={0} className="nav-glass">
      <Toolbar className="nav-toolbar">

        {/* LEFT */}
        <Box className="nav-left-full" sx={{ display: "flex", alignItems: "center" }}>
          <img
            src={Logo}
            alt="logo"
            className="nav-logo"
            onClick={() => {
              if (window.location.pathname.includes("/payment-success/")) {
                toast.error("Please select a delivery method first!");
                return;
              }
              if (role === "Partner") {
                navigate("/delivery-partner");
              } else if (role === "officer") {
                navigate("/officer-dashboard");
              } else {
                navigate("/auctions");
              }
            }}
          />
          {role === "Partner" && (
            <Typography
              variant="h6"
              sx={{
                ml: 1.5,
                fontWeight: 800,
                background: "linear-gradient(to right, #2563eb, #06b6d4)",
                backgroundClip: "text",
                textFillColor: "transparent",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                letterSpacing: "-0.5px",
                fontFamily: "'Inter', sans-serif"
              }}
            >
              Auctura Delivery
            </Typography>
          )}
          {role === "officer" && (
            <Typography
              variant="h6"
              sx={{
                ml: 1.5,
                fontWeight: 800,
                color: '#1e293b',
                letterSpacing: "-0.5px",
                fontFamily: "'Inter', sans-serif"
              }}
            >
              Officer Portal
            </Typography>
          )}

          {role !== "Partner" && role !== "officer" && (
            <Box component="form" onSubmit={submitSearch}>
              <div className="nav-search-inner">
                <FormControl size="small" className="nav-location">
                  <Select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  >
                    {/* Municipal Corporations (Major Cities) */}
                    <MenuItem value="Thiruvananthapuram, Kerala">Thiruvananthapuram</MenuItem>
                    <MenuItem value="Kochi, Kerala">Kochi</MenuItem>
                    <MenuItem value="Kozhikode, Kerala">Kozhikode</MenuItem>
                    <MenuItem value="Kollam, Kerala">Kollam</MenuItem>
                    <MenuItem value="Thrissur, Kerala">Thrissur</MenuItem>
                    <MenuItem value="Kannur, Kerala">Kannur</MenuItem>

                    {/* Thiruvananthapuram District */}
                    <MenuItem value="Attingal, Kerala">Attingal</MenuItem>
                    <MenuItem value="Nedumangad, Kerala">Nedumangad</MenuItem>
                    <MenuItem value="Neyyattinkara, Kerala">Neyyattinkara</MenuItem>
                    <MenuItem value="Varkala, Kerala">Varkala</MenuItem>

                    {/* Kollam District */}
                    <MenuItem value="Karunagappalli, Kerala">Karunagappalli</MenuItem>
                    <MenuItem value="Kottarakara, Kerala">Kottarakara</MenuItem>
                    <MenuItem value="Paravur, Kerala">Paravur</MenuItem>
                    <MenuItem value="Punalur, Kerala">Punalur</MenuItem>

                    {/* Pathanamthitta District */}
                    <MenuItem value="Adoor, Kerala">Adoor</MenuItem>
                    <MenuItem value="Pandalam, Kerala">Pandalam</MenuItem>
                    <MenuItem value="Pathanamthitta, Kerala">Pathanamthitta</MenuItem>
                    <MenuItem value="Thiruvalla, Kerala">Thiruvalla</MenuItem>

                    {/* Alappuzha District */}
                    <MenuItem value="Alappuzha, Kerala">Alappuzha</MenuItem>
                    <MenuItem value="Chengannur, Kerala">Chengannur</MenuItem>
                    <MenuItem value="Cherthala, Kerala">Cherthala</MenuItem>
                    <MenuItem value="Haripad, Kerala">Haripad</MenuItem>
                    <MenuItem value="Kayamkulam, Kerala">Kayamkulam</MenuItem>
                    <MenuItem value="Mavelikkara, Kerala">Mavelikkara</MenuItem>

                    {/* Kottayam District */}
                    <MenuItem value="Changanassery, Kerala">Changanassery</MenuItem>
                    <MenuItem value="Erattupetta, Kerala">Erattupetta</MenuItem>
                    <MenuItem value="Ettumanoor, Kerala">Ettumanoor</MenuItem>
                    <MenuItem value="Kottayam, Kerala">Kottayam</MenuItem>
                    <MenuItem value="Pala, Kerala">Pala</MenuItem>
                    <MenuItem value="Vaikom, Kerala">Vaikom</MenuItem>

                    {/* Idukki District */}
                    <MenuItem value="Kattappana, Kerala">Kattappana</MenuItem>
                    <MenuItem value="Thodupuzha, Kerala">Thodupuzha</MenuItem>

                    {/* Ernakulam District */}
                    <MenuItem value="Aluva, Kerala">Aluva</MenuItem>
                    <MenuItem value="Angamaly, Kerala">Angamaly</MenuItem>
                    <MenuItem value="Eloor, Kerala">Eloor</MenuItem>
                    <MenuItem value="Kalamassery, Kerala">Kalamassery</MenuItem>
                    <MenuItem value="Koothattukulam, Kerala">Koothattukulam</MenuItem>
                    <MenuItem value="Kothamangalam, Kerala">Kothamangalam</MenuItem>
                    <MenuItem value="Maradu, Kerala">Maradu</MenuItem>
                    <MenuItem value="Muvattupuzha, Kerala">Muvattupuzha</MenuItem>
                    <MenuItem value="North Paravur, Kerala">North Paravur</MenuItem>
                    <MenuItem value="Perumbavoor, Kerala">Perumbavoor</MenuItem>
                    <MenuItem value="Piravom, Kerala">Piravom</MenuItem>
                    <MenuItem value="Thrikkakkara, Kerala">Thrikkakkara</MenuItem>
                    <MenuItem value="Thrippunithura, Kerala">Thrippunithura</MenuItem>

                    {/* Thrissur District */}
                    <MenuItem value="Chalakudy, Kerala">Chalakudy</MenuItem>
                    <MenuItem value="Chavakkad, Kerala">Chavakkad</MenuItem>
                    <MenuItem value="Guruvayur, Kerala">Guruvayur</MenuItem>
                    <MenuItem value="Irinjalakuda, Kerala">Irinjalakuda</MenuItem>
                    <MenuItem value="Kodungallur, Kerala">Kodungallur</MenuItem>
                    <MenuItem value="Kunnamkulam, Kerala">Kunnamkulam</MenuItem>
                    <MenuItem value="Wadakkancherry, Kerala">Wadakkancherry</MenuItem>
                    <MenuItem value="Mundur, Kerala">Mundur</MenuItem>
                    <MenuItem value="Punkunnam, Kerala">Punkunnam</MenuItem>

                    {/* Palakkad District */}
                    <MenuItem value="Cherpulassery, Kerala">Cherpulassery</MenuItem>
                    <MenuItem value="Chittur-Thathamangalam, Kerala">Chittur-Thathamangalam</MenuItem>
                    <MenuItem value="Mannarkkad, Kerala">Mannarkkad</MenuItem>
                    <MenuItem value="Ottappalam, Kerala">Ottappalam</MenuItem>
                    <MenuItem value="Palakkad, Kerala">Palakkad</MenuItem>
                    <MenuItem value="Pattambi, Kerala">Pattambi</MenuItem>
                    <MenuItem value="Shornur, Kerala">Shornur</MenuItem>

                    {/* Malappuram District */}
                    <MenuItem value="Kondotty, Kerala">Kondotty</MenuItem>
                    <MenuItem value="Kottakkal, Kerala">Kottakkal</MenuItem>
                    <MenuItem value="Malappuram, Kerala">Malappuram</MenuItem>
                    <MenuItem value="Manjeri, Kerala">Manjeri</MenuItem>
                    <MenuItem value="Nilambur, Kerala">Nilambur</MenuItem>
                    <MenuItem value="Parappanangadi, Kerala">Parappanangadi</MenuItem>
                    <MenuItem value="Perinthalmanna, Kerala">Perinthalmanna</MenuItem>
                    <MenuItem value="Ponnani, Kerala">Ponnani</MenuItem>
                    <MenuItem value="Tanur, Kerala">Tanur</MenuItem>
                    <MenuItem value="Tirur, Kerala">Tirur</MenuItem>
                    <MenuItem value="Tirurangadi, Kerala">Tirurangadi</MenuItem>
                    <MenuItem value="Valanchery, Kerala">Valanchery</MenuItem>

                    {/* Kozhikode District */}
                    <MenuItem value="Feroke, Kerala">Feroke</MenuItem>
                    <MenuItem value="Koduvally, Kerala">Koduvally</MenuItem>
                    <MenuItem value="Koyilandy, Kerala">Koyilandy</MenuItem>
                    <MenuItem value="Mukkam, Kerala">Mukkam</MenuItem>
                    <MenuItem value="Payyoli, Kerala">Payyoli</MenuItem>
                    <MenuItem value="Ramanattukara, Kerala">Ramanattukara</MenuItem>
                    <MenuItem value="Vatakara, Kerala">Vatakara</MenuItem>

                    {/* Wayanad District */}
                    <MenuItem value="Kalpetta, Kerala">Kalpetta</MenuItem>
                    <MenuItem value="Mananthavady, Kerala">Mananthavady</MenuItem>
                    <MenuItem value="Sultan Bathery, Kerala">Sultan Bathery</MenuItem>

                    {/* Kannur District */}
                    <MenuItem value="Anthoor, Kerala">Anthoor</MenuItem>
                    <MenuItem value="Iritty, Kerala">Iritty</MenuItem>
                    <MenuItem value="Kuthuparamba, Kerala">Kuthuparamba</MenuItem>
                    <MenuItem value="Mattannur, Kerala">Mattannur</MenuItem>
                    <MenuItem value="Panoor, Kerala">Panoor</MenuItem>
                    <MenuItem value="Payyanur, Kerala">Payyanur</MenuItem>
                    <MenuItem value="Sreekandapuram, Kerala">Sreekandapuram</MenuItem>
                    <MenuItem value="Taliparamba, Kerala">Taliparamba</MenuItem>
                    <MenuItem value="Thalassery, Kerala">Thalassery</MenuItem>

                    {/* Kasaragod District */}
                    <MenuItem value="Kanhangad, Kerala">Kanhangad</MenuItem>
                    <MenuItem value="Kasaragod, Kerala">Kasaragod</MenuItem>
                    <MenuItem value="Nileshwaram, Kerala">Nileshwaram</MenuItem>

                  </Select>
                </FormControl>

                <InputBase
                  placeholder="Search auctions..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="nav-input"
                />

                <IconButton type="submit" className="nav-search-btn">
                  <SearchIcon />
                </IconButton>
              </div>
            </Box>
          )}
        </Box>

        {/* RIGHT */}
        <Box className="nav-right">
          {!role && (
            <>
              <NavLink to="/" className="btn-soft">Login</NavLink>
              <NavLink to="/s" className="btn-soft">Signup</NavLink>
            </>
          )}

          {role === "Admin" && (
            <>
              <SellButton onClick={() => navigate("/admin-auction")} />
              <NavLink to="/admin-dashboard" className="btn-soft btn-admin">
                Admin
              </NavLink>
            </>
          )}

          {role !== "Partner" && role !== "Admin" && role !== "officer" && (
            <NavLink to="/my-auctions" className="btn-soft btn-my-auctions">
              My Auctions
            </NavLink>
          )}

          {role === "Partner" && (
            <NavLink to="/partner-dashboard" className="btn-partner-nav btn-soft">
              <LocalShippingIcon sx={{ fontSize: 20 }} />
              Partner Dashboard
            </NavLink>
          )}

          {/* 🤖 AI BRAIN BUTTON */}
          {role !== "Partner" && role !== "officer" && (
            <button
              className="ai-btn ai-brain"
              onClick={() => navigate("/support-chat")}
            >
              <span className="ai-brain-wave wave-1" />
              <span className="ai-brain-wave wave-2" />
              <span className="ai-brain-wave wave-3" />

              <SmartToyIcon className="ai-icon" />
              <span className="ai-text">AI</span>
            </button>
          )}

          {user && (
            <Tooltip title="Profile">
              <IconButton onClick={() => navigate("/profile")}>
                <Avatar className="nav-avatar">
                  {(user.FullName || "U").charAt(0).toUpperCase()}
                </Avatar>
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
