import React, { useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate
} from "react-router-dom";

/* COMPONENTS */
import Navbar from "./components/Navbar";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import AuctionList from "./components/AuctionList";
import AuctionDetails from "./components/AuctionDetails";
import UserAuctions from "./components/UserAuctions";
import AdminAuction from "./components/AdminAuction";
import UpdateAuction from "./components/UpdateAuction";
import DeleteAuction from "./components/DeleteAuction";
import Profile from "./components/Profile";
import AdminWinners from "./components/AdminWinners";
import YouWon from "./components/YouWon";
import PaymentSuccess from "./components/PaymentSuccess";
import AdminProducts from "./components/AdminProducts";
import UserAccounts from "./components/UserAccounts";
import AdminDashboard from "./components/AdminDashboard";
import SupportChat from "./components/SupportChat";
import DeliveryPartner from "./components/DeliveryPartner";
import AdminAnalytics from "./components/AdminAnalytics";
import AdminMessages from "./components/AdminMessages";
import DeliveryChoice from "./components/DeliveryChoice";
import DeliveryDetails from "./components/DeliveryDetails";
import PartnerDashboard from "./components/PartnerDashboard";
import DeliveryPartnerSignup from "./components/DeliveryPartnerSignup";
import VerificationOfficer from "./components/VerificationOfficer"; // New Officer Dashboard
import AdminOfficers from "./components/AdminOfficers";
import OfficerDashboard from "./components/OfficerDashboard";
import OfficerPickups from "./components/OfficerPickups";

/* STATIC PAGES */
import AboutUs from "./components/AboutUs";
import ContactUs from "./components/ContactUs";
import Terms from "./components/Terms";
import Privacy from "./components/Privacy";
import Security from "./components/Security";
import "./components/styles/Footer.css";


/* ================= USER LOGIN GUARD ================= */
const RequireUser = ({ children }) => {
  const rawUser = sessionStorage.getItem("user");
  const token = sessionStorage.getItem("token");

  if (!rawUser || !token) {
    console.warn("🔐 RequireUser blocked access");
    sessionStorage.clear();
    return <Navigate to="/" replace />;
  }

  try {
    const user = JSON.parse(rawUser);
    if (!user._id) throw new Error("Invalid user");
  } catch {
    sessionStorage.clear();
    return <Navigate to="/" replace />;
  }

  return children;
};



const RequireAdmin = ({ children }) => {
  const role = sessionStorage.getItem("role");
  return role === "Admin" ? children : <Navigate to="/auctions" replace />;
};

/* ================= PARTNER GUARD ================= */
const RequirePartner = ({ children }) => {
  const role = sessionStorage.getItem("role");
  return role === "Partner" ? children : <Navigate to="/delivery-partner" replace />;
};

/* ================= OFFICER GUARD ================= */
const RequireOfficer = ({ children }) => {
  const role = sessionStorage.getItem("role");
  return role === "officer" ? children : <Navigate to="/" replace />;
};

/* ================= LAYOUT ================= */
/* ================= ROUTES ================= */
import { AnimatePresence } from "framer-motion";

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  // 💎 Branding Synchronization (Theme & Structure)
  useEffect(() => {
    const applyBranding = () => {
      const rawUser = sessionStorage.getItem("user");
      let theme = "theme-vault";
      let layout = "layout-cinematic";

      if (rawUser) {
        try {
          const user = JSON.parse(rawUser);
          if (user.theme) theme = user.theme;
          if (user.layout) layout = user.layout;

          // Apply Custom Branding if active
          if (theme === "theme-custom" && user.customBranding) {
            const { primary, bg, accent } = user.customBranding;
            document.documentElement.style.setProperty('--primary', primary || "#2563EB");
            document.documentElement.style.setProperty('--bg-main', bg || "#0A0A0C");
            document.documentElement.style.setProperty('--accent', accent || "#6366F1");
            document.documentElement.style.setProperty('--primary-glow', `${primary}35`);
          } else {
            // Reset to CSS defaults if not custom
            document.documentElement.style.removeProperty('--primary');
            document.documentElement.style.removeProperty('--bg-main');
            document.documentElement.style.removeProperty('--accent');
            document.documentElement.style.removeProperty('--primary-glow');
          }
        } catch (e) {
          console.error("Branding sync error:", e);
        }
      }

      document.body.className = "";
      document.body.classList.add(theme, layout);
    };

    applyBranding();
  }, [location.pathname]); // Re-sync on route change

  return (
    <div className="app-root">
      {!["/", "/s", "/forgot", "/reset"].includes(location.pathname) && <Navbar />}

      <div className="app-content">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* AUTH */}
            <Route path="/" element={<Login />} />
            <Route path="/s" element={<Signup />} />
            <Route path="/forgot" element={<ForgotPassword />} />
            <Route path="/reset" element={<ResetPassword />} />

            {/* STATIC */}
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/security" element={<Security />} />
            <Route path="/delivery-partner" element={<DeliveryPartner />} />
            <Route path="/partner-signup" element={<DeliveryPartnerSignup />} />
            <Route path="/officer-verification" element={<VerificationOfficer />} />

            {/* USER */}
            <Route path="/auctions" element={<RequireUser><AuctionList /></RequireUser>} />
            <Route path="/auctions/:id" element={<RequireUser><AuctionDetails /></RequireUser>} />
            <Route path="/my-auctions" element={<RequireUser><UserAuctions /></RequireUser>} />
            <Route path="/profile" element={<RequireUser><Profile /></RequireUser>} />
            <Route path="/you-won/:id" element={<RequireUser><YouWon /></RequireUser>} />
            <Route path="/payment-success/:id" element={<RequireUser><PaymentSuccess /></RequireUser>} />
            <Route path="/support-chat" element={<RequireUser><SupportChat /></RequireUser>} />

            <Route path="/delivery-choice/:id" element={<RequireUser><DeliveryChoice /></RequireUser>} />
            <Route path="/delivery-details/:id" element={<RequireUser><DeliveryDetails /></RequireUser>} />
            <Route path="/partner-dashboard" element={<RequirePartner><PartnerDashboard /></RequirePartner>} />


            <Route path="/admin-officers" element={<RequireAdmin><AdminOfficers /></RequireAdmin>} />
            <Route path="/officer-dashboard" element={<RequireOfficer><OfficerDashboard /></RequireOfficer>} />
            <Route path="/officer-pickups" element={<RequireOfficer><OfficerPickups /></RequireOfficer>} />

            {/* ADMIN */}
            <Route path="/admin-auction" element={<RequireAdmin><AdminAuction /></RequireAdmin>} />
            <Route path="/admin-products" element={<RequireAdmin><AdminProducts /></RequireAdmin>} />
            <Route path="/admin-users" element={<RequireAdmin><UserAccounts /></RequireAdmin>} />
            <Route path="/update-auction/:id" element={<RequireAdmin><UpdateAuction /></RequireAdmin>} />
            <Route path="/delete-auction" element={<RequireAdmin><DeleteAuction /></RequireAdmin>} />
            <Route path="/admin/winners" element={<RequireAdmin><AdminWinners /></RequireAdmin>} />
            <Route path="/admin-dashboard" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
            <Route path="/admin-analytics" element={<RequireAdmin><AdminAnalytics /></RequireAdmin>} />
            <Route path="/admin-messages" element={<RequireAdmin><AdminMessages /></RequireAdmin>} />

            {/* FALLBACK */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </div>

      {!["/", "/s", "/forgot", "/reset"].includes(location.pathname) && (
        <footer className="fk-footer">
          {/* ... footer content ... */}
          <div className="fk-footer-top">
            <div className="fk-col">
              <h4>ABOUT</h4>
              <p onClick={() => navigate("/contact")}>Contact Us</p>
              <p onClick={() => navigate("/about")}>About Us</p>
              <p>Careers</p>
              <p>Press</p>
              <p>Corporate Information</p>
            </div>

            <div className="fk-col">
              <h4>Become our DeliveryPartner</h4>
              <p onClick={() => navigate("/partner-dashboard")}>Delivery Partner</p>
            </div>

            <div className="fk-col">
              <h4>HELP</h4>
              <p>Payments</p>
              <p>Shipping</p>
              <p>Cancellation & Returns</p>
              <p>FAQ</p>
            </div>

            <div className="fk-col">
              <h4>CONSUMER POLICY</h4>
              <p onClick={() => navigate("/terms")}>Terms Of Use</p>
              <p onClick={() => navigate("/privacy")}>Privacy</p>
              <p onClick={() => navigate("/security")}>Security</p>
              <p>Sitemap</p>
              <p>Grievance Redressal</p>
              <p>EPR Compliance</p>
              <p>FSSAI Food Safety</p>
            </div>

            <div className="fk-divider" />

            <div className="fk-col wide">
              <h4>Mail Us:</h4>
              <p>
                Auctura Private Limited,<br />
                Buildings kuttanellur, <br />
                East west Road,<br />
                Thrissur, Kerala, India
              </p>

              <h4 className="mt">Social:</h4>
              <div className="fk-social">
                <span>ⓕ</span>
                <span>✕</span>
                <span>▶</span>
                <span>◎</span>
              </div>
            </div>

            <div className="fk-col wide">
              <h4>Registered Office Address:</h4>
              <p>
                Auctura Private Limited,<br />
                Buildings kuttanellur, <br />
                East west Road,<br />
                Thrissur, Kerala, India
                Telephone: 044-45614700 / 044-67415800
              </p>
            </div>
          </div>

          <div className="fk-footer-bottom">
            <div className="fk-bottom-left">
              <span>🛒 Become a Seller</span>
              <span>📢 Advertise</span>
              <span>❓ Help Center</span>
            </div>

            <div className="fk-bottom-center">
              © 2025–2026 Auctura.com
            </div>

            <div className="fk-bottom-right">
              <span>VISA</span>
              <span>MASTER</span>
              <span>RUPAY</span>
              <span>NET</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
