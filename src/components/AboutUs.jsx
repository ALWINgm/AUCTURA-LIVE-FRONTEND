import React, { useState, useRef } from "react";
import {
    Box,
    Typography,
    Container,
    Grid,
    Dialog,
    IconButton,
    Stack,
    Chip,
    List,
    ListItem,
    useTheme,
    useMediaQuery
} from "@mui/material";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import CloseIcon from "@mui/icons-material/Close";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import TwitterIcon from "@mui/icons-material/Twitter";
import LanguageIcon from "@mui/icons-material/Language";
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import GavelIcon from '@mui/icons-material/Gavel';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import SecurityIcon from '@mui/icons-material/Security';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

// Styles
import "./styles/AboutUs.css"; // Uses Ultra styles now

// Images
import GavelImg from "./img/gavel-auction-judge-hammer.webp";
import BackImg from "./img/back.jpg";
import Leader1 from "./img/WhatsApp Image 2025-11-11 at 10.24.23_26d225ae.jpg";
import Leader2 from "./img/WhatsApp Image 2025-11-11 at 12.46.12_3db414df.jpg";

// Leader Data
const leaders = [
    {
        id: 1,
        name: "Alwin G Mathew",
        role: "FOUNDER & CEO",
        rank: "S RANK",
        image: "/leaders/1000012643.jpg",
        bio: "Alwin is the visionary behind Auctura, driving the mission to democratize online auctions with transparency and speed. With over a decade of experience in tech and commerce, he leads the strategic direction of the company previously known as the 'Market Disruptor'.",
        skills: ["STRATEGY", "PRODUCT VISION", "LEADERSHIP"],
        social: { linkedin: "#", twitter: "#", web: "#" }
    },
    {
        id: 2,
        name: "Sonal R K",
        role: "CHIEF FINANCIAL OFFICER",
        rank: "A RANK",
        image: "/leaders/WhatsApp Image 2025-12-16 at 01.05.16_2b31cea7.jpg",
        bio: "Sonal ensures Auctura's financial health and sustainability. His expertise in financial planning and risk management has been pivotal in our rapid growth, earning her the title of 'The Fiscal Guardian'.",
        skills: ["FINANCE", "RISK MGMT", "SCALING"],
        social: { linkedin: "#", twitter: "#", web: "#" }
    },
    {
        id: 3,
        name: "Jestin Joshy",
        role: "CHIEF CORPORATE AFFAIRS",
        rank: "A RANK",
        image: "/leaders/WhatsApp Image 2025-12-16 at 09.27.02_121c94c0.jpg",
        bio: "Jestin manages corporate governance and public relations. He builds strong relationships with stakeholders and ensures compliance across all operations, known in the industry as 'The Diplomat'.",
        skills: ["CORPORATE AFFAIRS", "PR", "GOVERNANCE"],
        social: { linkedin: "#", twitter: "#", web: "#" }
    },
    {
        id: 4,
        name: "Aibel Anton",
        role: "CHIEF TECHNOLOGY OFFICER",
        rank: "S RANK",
        image: "/leaders/WhatsApp Image 2025-12-16 at 09.27.21_c2073837.jpg",
        bio: "Aibel architects the technology that powers millions of real-time bids. His focus on scalability and security keeps Auctura constantly ahead of the curve, revered as the 'Code Architect'.",
        skills: ["TECHNOLOGY", "ARCHITECTURE", "INNOVATION"],
        social: { linkedin: "#", twitter: "#", web: "#" }
    }
];

// Particle Animation Component (For Dialog)
const Particle = ({ delay }) => (
    <motion.div
        initial={{ y: 0, opacity: 0 }}
        animate={{ y: -100, opacity: [0, 1, 0] }}
        transition={{ duration: Math.random() * 2 + 2, repeat: Infinity, delay: delay, ease: "linear" }}
        style={{
            position: "absolute",
            bottom: Math.random() * 20 + "%",
            left: Math.random() * 100 + "%",
            width: Math.random() * 4 + 2,
            height: Math.random() * 4 + 2,
            background: "#faa61a", // Gold sparks
            borderRadius: "50%",
            boxShadow: "0 0 10px #faa61a",
            zIndex: 1,
            pointerEvents: "none"
        }}
    />
);

// Sub-component for Leaders Grid (Static, no scroll animation)
const LeadersGrid = ({ leaders, onSelect }) => {
    return (
        <section className="ultra-section section-leaders" style={{ padding: "100px 0", height: "auto", display: "block", background: "#0f0c29" }}>
            <Container maxWidth="xl">
                <Box sx={{ textAlign: "center", mb: 8 }}>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        viewport={{ once: true }}
                    >

                        <Typography variant="h2" sx={{ color: "white", fontWeight: 900, mt: 2 }}>
                            MEET THE LEADERSHIP
                        </Typography>
                        <Typography variant="body1" sx={{ color: "#94a3b8", fontSize: "1.1rem", maxWidth: "800px", mx: "auto", lineHeight: 1.8, mt: 3 }}>
                            Auctura is steered by a council of industry veterans, technologists, and financial strategists. United by a singular vision, they have built a platform that marries the speed of modern tech with the integrity of traditional commerce.
                        </Typography>
                        <Typography variant="body1" sx={{ color: "#94a3b8", fontSize: "1.1rem", maxWidth: "800px", mx: "auto", lineHeight: 1.8, mt: 3 }}>
                            Auctura is steered by a council of industry veterans, technologists, and financial strategists. United by a singular vision, they have built a platform that marries the speed of modern tech with the integrity of traditional commerce.
                        </Typography>
                    </motion.div>
                </Box>

                <Grid container spacing={4} justifyContent="center">
                    {leaders.map((leader, index) => (
                        <Grid item xs={12} sm={6} md={3} key={leader.id} sx={{ display: 'flex', justifyContent: 'center' }}>
                            <motion.div
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1, duration: 0.5 }}
                                viewport={{ once: true }}
                            >
                                <div
                                    className="leader-card-ultra"
                                    onClick={() => onSelect(leader)}
                                >
                                    <img src={leader.image} alt={leader.name} />
                                    {/* Rank badge removed */}
                                    <div className="leader-info">
                                        <Typography variant="h4" fontWeight={800} color="white">
                                            {leader.name}
                                        </Typography>
                                        <Typography variant="body2" color="rgba(255,255,255,0.7)" letterSpacing={2}>
                                            {leader.role}
                                        </Typography>
                                    </div>
                                </div>
                            </motion.div>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </section>
    );
};


export default function AboutUs() {
    const [selectedLeader, setSelectedLeader] = useState(null);
    const heroRef = useRef(null);

    // Parallax Logic for Hero
    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"],
    });

    const yBack = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
    const opacityText = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

    return (
        <div className="ultra-page">

            {/* 1. HERO SECTION */}
            <section className="ultra-hero" ref={heroRef} style={{ height: "100vh" }}>
                <motion.div className="layer sky" style={{ y: yBack }} />
                <motion.div className="layer clouds" />
                <div className="layer mountains">
                    <svg viewBox="0 0 1440 320" preserveAspectRatio="none" style={{ position: 'absolute', bottom: 0, width: '100%', height: 'auto' }}>
                        <path fill="#24243e" fillOpacity="1" d="M0,160L48,176C96,192,192,224,288,229.3C384,235,480,213,576,186.7C672,160,768,128,864,138.7C960,149,1056,203,1152,213.3C1248,224,1344,192,1392,176L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
                    </svg>
                </div>

                <motion.div className="ultra-content" style={{ opacity: opacityText }}>
                    <p className="subtitle">JOURNEY TO THE FUTURE</p>
                    <h1>AUCTURA</h1>
                    <p className="desc">
                        Away from the frantic energy of traditional marketplaces lies the ancient art of fair bidding, reborn. Welcome to transparent auctions.
                    </p>
                    <motion.button whileHover={{ scale: 1.1 }}>Start the journey →</motion.button>
                </motion.div>

                <div className="bird bird1"></div>
                <div className="bird bird2"></div>
            </section>


            {/* 2. THE STORY SECTION (Text Focused & Animated) */}
            <section className="section-story" style={{ minHeight: "100vh", display: "flex", alignItems: "center", padding: "100px 0" }}>
                <Container maxWidth="md"> { /* Constrained width for reading */}
                    <motion.div
                        className="story-text-box"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={{
                            visible: { transition: { staggerChildren: 0.2 } }
                        }}
                        style={{ textAlign: "center", borderLeft: "none", padding: 0, background: "transparent" }}
                    >
                        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
                            <Typography variant="overline" sx={{ color: "#fbbf24", letterSpacing: 4, fontWeight: 700, fontSize: "1.1rem" }}>
                                THE GENESIS
                            </Typography>
                        </motion.div>

                        <motion.div variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }}>
                            <Typography variant="h2" sx={{ my: 4, fontWeight: 900, color: "white", fontSize: { xs: "3rem", md: "4.5rem" }, lineHeight: 1.1 }}>
                                Forging a <br /> New Era.
                            </Typography>
                        </motion.div>

                        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
                            <Typography variant="body1" sx={{ color: "#cbd5e1", fontSize: "1.25rem", lineHeight: 2, mb: 4 }}>
                                Auctura wasn't born from a business plan; it emerged from a necessity. In a world where digital value is often intangible and fraught with risk, we saw the need for a sanctuary—a platform where authenticity is not just promised, but cryptographically and physically guaranteed.
                            </Typography>
                        </motion.div>

                        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
                            <Typography variant="body1" sx={{ color: "#94a3b8", fontSize: "1.2rem", lineHeight: 2, mb: 4 }}>
                                We combined the ancient thrill of the auction house with the immutable trust of blockchain technology. Our "S-Rank" verification protocol ensures that every high-value asset, from rare collectibles to digital estates, passes through the hands of our elite officers before it ever reaches the block.
                            </Typography>
                        </motion.div>

                        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
                            <Typography variant="body1" sx={{ color: "#cbd5e1", fontSize: "1.2rem", lineHeight: 2 }}>
                                Starting from a small garage in 2024, our founders recognized a gap in the luxury market: the lack of true transparency. Today, Auctura stands as a bastion of integrity, facilitating millions in secure transactions daily. We aren't just a marketplace; we are the new standard for digital ownership.
                            </Typography>
                        </motion.div>
                    </motion.div>
                </Container>
            </section>

            {/* 3. STATS SECTION */}
            <section className="section-stats">
                <Container maxWidth="lg">
                    <Grid container spacing={4}>
                        {[
                            { val: "10K+", label: "Elite Hunters" },
                            { val: "₹50Cr", label: "Volume Secured" },
                            { val: "0%", label: "Fraud Rate" },
                            { val: "24/7", label: "Global Raids" }
                        ].map((stat, i) => (
                            <Grid item xs={12} sm={6} md={3} key={i}>
                                <motion.div
                                    className="stat-card"
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.15, duration: 0.6 }}
                                    viewport={{ once: true }}
                                >
                                    <div className="stat-number">{stat.val}</div>
                                    <div className="stat-label">{stat.label}</div>
                                </motion.div>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </section>

            {/* 3.5. THE AUCTURA STANDARD (New Info Section) */}
            <section className="ultra-section" style={{ padding: "100px 0", background: "#0f0c29" }}>
                <Container maxWidth="lg">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        style={{ textAlign: "center", marginBottom: "80px" }}
                    >
                        <Typography variant="overline" color="warning.main" letterSpacing={4} fontWeight={700}>
                            OUR CORE PILLARS
                        </Typography>
                        <Typography variant="h2" sx={{ color: "white", fontWeight: 900, mt: 2 }}>
                            Why We Lead.
                        </Typography>
                    </motion.div>

                    <Grid container spacing={6}>
                        {[
                            { title: "Zero-Trust Architecture", desc: "We operate on a 'trust, but verify' model pushed to the absolute limit. Every user, every bid, and every asset is cryptographically signed and verified." },
                            { title: "The Officer Corps", desc: "Unlike automated platforms, Auctura deploys human intelligence. Our 'Officers' are domain experts who physically and digitally inspect assets for authenticity." },
                            { title: "Immutable Ledger", desc: "History cannot be rewritten. All transaction data is stored on a decentralized ledger, ensuring that the provenance of an item is visible forever." }
                        ].map((item, i) => (
                            <Grid item xs={12} md={4} key={i}>
                                <motion.div
                                    className="glass-panel"
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.2, duration: 0.6 }}
                                    style={{ padding: "40px", height: "100%", background: "rgba(255,255,255,0.03)" }}
                                >
                                    <Typography variant="h5" sx={{ color: "white", fontWeight: 700, mb: 2 }}>
                                        {item.title}
                                    </Typography>
                                    <Typography variant="body1" sx={{ color: "#94a3b8", lineHeight: 1.8 }}>
                                        {item.desc}
                                    </Typography>
                                </motion.div>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </section>

            {/* 4. LEADERS GRID (Static) */}
            <LeadersGrid leaders={leaders} onSelect={setSelectedLeader} />


            {/* 4. RANK POPUP (Existing Logic) */}
            <AnimatePresence>
                {selectedLeader && (
                    <Dialog
                        fullScreen
                        open={Boolean(selectedLeader)}
                        onClose={() => setSelectedLeader(null)}
                        sx={{ "& .MuiDialog-paper": { background: "linear-gradient(135deg, #020617 0%, #172554 100%)" } }}
                    >
                        <Box sx={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
                            {[...Array(20)].map((_, i) => <Particle key={i} delay={Math.random() * 2} />)}
                        </Box>
                        <Box sx={{ position: "relative", height: "100%", width: "100%", display: "flex", p: { xs: 2, md: 6 } }}>
                            <IconButton onClick={() => setSelectedLeader(null)} sx={{ position: "absolute", right: 20, top: 20, color: "white", zIndex: 10 }}>
                                <CloseIcon fontSize="large" />
                            </IconButton>
                            <Grid container sx={{ height: "100%", zIndex: 2 }} alignItems="center" justifyContent="center">
                                <Grid item xs={12} md={6} sx={{ p: 4, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                                    <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.6 }}>
                                        {/* Rank Title Removed */}
                                        <Typography variant="h3" sx={{ color: "white", fontWeight: 800, textTransform: "uppercase", mt: 2, mb: 1 }}>
                                            {selectedLeader.name}
                                        </Typography>
                                        <Typography variant="overline" sx={{ color: "#94a3b8", fontSize: "1rem", letterSpacing: 2 }}>
                                            {selectedLeader.role}
                                        </Typography>
                                        <Typography variant="body1" sx={{ color: "#cbd5e1", mt: 3, lineHeight: 1.8, fontSize: "1.1rem", maxWidth: 550 }}>
                                            {selectedLeader.bio}
                                        </Typography>
                                    </motion.div>
                                </Grid>
                                <Grid item xs={12} md={6} sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                                    <motion.div
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ duration: 0.6, delay: 0.2 }}
                                        style={{
                                            position: "relative",
                                            width: "400px",
                                            height: "500px",
                                        }}
                                    >
                                        <Box
                                            component="img"
                                            src={selectedLeader.image}
                                            sx={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                                borderRadius: "20px",
                                                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7)",
                                                border: "1px solid rgba(255,255,255,0.1)"
                                            }}
                                        />
                                        {/* Decorative Element behind image */}
                                        <Box sx={{
                                            position: "absolute",
                                            top: -20,
                                            right: -20,
                                            width: "100%",
                                            height: "100%",
                                            border: "2px solid #fbbf24",
                                            borderRadius: "20px",
                                            zIndex: -1,
                                            opacity: 0.5
                                        }} />
                                    </motion.div>
                                </Grid>
                            </Grid>
                        </Box>
                    </Dialog>
                )}
            </AnimatePresence>

        </div>
    );
}
