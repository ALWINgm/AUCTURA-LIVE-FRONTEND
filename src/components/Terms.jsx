// src/components/Terms.jsx
import React from "react";
import {
  Box,
  Typography,
  Divider,
  Paper
} from "@mui/material";

export default function Terms() {
  return (
    <Box sx={{ background: "#f5f7fb", minHeight: "100vh", py: 6 }}>
      <Paper
        elevation={0}
        sx={{
          maxWidth: 900,
          mx: "auto",
          p: { xs: 3, md: 5 },
          borderRadius: 3,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)"
        }}
      >
        <Typography variant="h4" fontWeight={800} gutterBottom>
          Terms of Use
        </Typography>

        <Typography sx={{ color: "text.secondary", mb: 3 }}>
          Last updated: January 2026
        </Typography>

        <Divider sx={{ mb: 4 }} />

        <Section title="1. Acceptance of Terms">
          By accessing or using <b>Auctura</b>, you agree to be bound by these
          Terms of Use, all applicable laws, and regulations. If you do not
          agree with any part of these terms, you must not use the platform.
        </Section>

        <Section title="2. Eligibility">
          You must be at least 18 years old and capable of entering into a
          legally binding agreement to use Auctura. By using this platform,
          you represent and warrant that you meet these requirements.
        </Section>

        <Section title="3. User Accounts">
          Users are responsible for maintaining the confidentiality of their
          account credentials. You agree to provide accurate, current, and
          complete information during registration and to keep your account
          information updated.
        </Section>

        <Section title="4. Auction Rules">
          All bids placed on Auctura are binding. Once a bid is submitted, it
          cannot be withdrawn. Winning bidders are obligated to complete
          payment within the specified timeframe.
        </Section>

        <Section title="5. Payments & Fees">
          Auctura may charge listing fees, buyer’s premiums, or service fees.
          All applicable charges will be clearly disclosed before a transaction
          is completed.
        </Section>

        <Section title="6. Prohibited Conduct">
          Users agree not to:
          <ul>
            <li>Engage in fraudulent or deceptive practices</li>
            <li>Manipulate auction outcomes</li>
            <li>Use automated bidding tools without authorization</li>
            <li>Violate any applicable laws or regulations</li>
          </ul>
        </Section>

        <Section title="7. Account Suspension & Termination">
          Auctura reserves the right to suspend or terminate user accounts
          without prior notice if any violation of these Terms is detected.
        </Section>

        <Section title="8. Limitation of Liability">
          Auctura shall not be liable for any indirect, incidental, or
          consequential damages arising from the use or inability to use
          the platform.
        </Section>

        <Section title="9. Changes to Terms">
          We may revise these Terms of Use at any time. Continued use of the
          platform after changes constitutes acceptance of the updated terms.
        </Section>

        <Section title="10. Governing Law">
          These Terms shall be governed by and interpreted in accordance with
          the laws of India, without regard to conflict of law principles.
        </Section>

        <Section title="11. Contact Information">
          For any questions regarding these Terms, please contact us at:
          <br />
          <b>Email:</b> support@auctura.com
        </Section>
      </Paper>
    </Box>
  );
}

/* Reusable Section Component */
function Section({ title, children }) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" fontWeight={700} gutterBottom>
        {title}
      </Typography>
      <Typography sx={{ color: "text.secondary", lineHeight: 1.8 }}>
        {children}
      </Typography>
    </Box>
  );
}
