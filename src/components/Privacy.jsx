import React from "react";
import { Box, Typography, Divider } from "@mui/material";
import "./styles/Privacy.css";

export default function Privacy() {
  return (
    <Box className="privacy-root">
      <Box className="privacy-container">
        <Typography variant="h4" className="privacy-title">
          Privacy Policy
        </Typography>

        <Typography className="privacy-updated">
          Last updated: January 2026
        </Typography>

        <Divider sx={{ my: 3 }} />

        <Typography className="privacy-text">
          At <b>Auctura</b>, we value your trust and are committed to protecting
          your personal information. This Privacy Policy explains how we
          collect, use, disclose, and safeguard your data when you use our
          website and services.
        </Typography>

        <Section title="1. Information We Collect">
          <ul>
            <li>Personal details such as name, email address, phone number</li>
            <li>Account login credentials</li>
            <li>Transaction and bidding activity</li>
            <li>Payment and billing information</li>
            <li>Device, browser, and IP address data</li>
          </ul>
        </Section>

        <Section title="2. How We Use Your Information">
          <ul>
            <li>To create and manage your account</li>
            <li>To process bids, payments, and transactions</li>
            <li>To improve platform security and prevent fraud</li>
            <li>To communicate updates, offers, and support responses</li>
            <li>To comply with legal and regulatory obligations</li>
          </ul>
        </Section>

        <Section title="3. Sharing of Information">
          <Typography className="privacy-text">
            We do not sell your personal data. Information may be shared only
            with:
          </Typography>
          <ul>
            <li>Payment gateways and service providers</li>
            <li>Legal authorities if required by law</li>
            <li>Internal teams for operational purposes</li>
          </ul>
        </Section>

        <Section title="4. Data Security">
          <Typography className="privacy-text">
            We use industry-standard security measures to protect your data,
            including encryption, secure servers, and access controls.
            However, no method of transmission over the internet is 100% secure.
          </Typography>
        </Section>

        <Section title="5. Cookies & Tracking">
          <Typography className="privacy-text">
            We use cookies and similar technologies to enhance user experience,
            analyze traffic, and personalize content. You can disable cookies
            through your browser settings.
          </Typography>
        </Section>

        <Section title="6. Your Rights">
          <ul>
            <li>Access, update, or delete your personal data</li>
            <li>Deactivate your account</li>
            <li>Withdraw consent for marketing communications</li>
          </ul>
        </Section>

        <Section title="7. Third-Party Links">
          <Typography className="privacy-text">
            Our platform may contain links to third-party websites. We are not
            responsible for their privacy practices.
          </Typography>
        </Section>

        <Section title="8. Changes to This Policy">
          <Typography className="privacy-text">
            We may update this Privacy Policy from time to time. Any changes
            will be posted on this page with an updated revision date.
          </Typography>
        </Section>

        <Section title="9. Contact Us">
          <Typography className="privacy-text">
            If you have any questions or concerns regarding this Privacy Policy,
            you can contact us at:
          </Typography>
          <Typography className="privacy-contact">
            📧 support@auctura.com <br />
            📍 Bengaluru, Karnataka, India
          </Typography>
        </Section>
      </Box>
    </Box>
  );
}

/* Reusable section component */
function Section({ title, children }) {
  return (
    <Box className="privacy-section">
      <Typography variant="h6" className="privacy-section-title">
        {title}
      </Typography>
      {children}
    </Box>
  );
}
