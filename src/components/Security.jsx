import React from "react";
import {
  Box,
  Typography,
  Divider,
  Paper
} from "@mui/material";

export default function Security() {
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
          Security Policy
        </Typography>

        <Typography sx={{ color: "text.secondary", mb: 3 }}>
          Last updated: January 2026
        </Typography>

        <Divider sx={{ mb: 4 }} />

        <Section title="1. Our Commitment to Security">
          At <b>Auctura</b>, we prioritize the protection of user data and
          transactions. We implement strong technical, administrative, and
          physical safeguards to ensure the security of our platform.
        </Section>

        <Section title="2. Data Protection Measures">
          We use industry-standard security practices, including:
          <ul>
            <li>SSL/TLS encryption for data transmission</li>
            <li>Secure authentication and authorization mechanisms</li>
            <li>Encrypted storage of sensitive information</li>
            <li>Regular security audits and monitoring</li>
          </ul>
        </Section>

        <Section title="3. Account Security">
          Users are responsible for maintaining the confidentiality of their
          login credentials. We strongly recommend:
          <ul>
            <li>Using strong, unique passwords</li>
            <li>Not sharing account credentials with others</li>
            <li>Logging out from shared or public devices</li>
          </ul>
        </Section>

        <Section title="4. Payment Security">
          All payments on Auctura are processed through trusted third-party
          payment gateways that comply with applicable security standards.
          Auctura does not store complete payment card information.
        </Section>

        <Section title="5. Fraud Prevention">
          We actively monitor auction activity to detect and prevent:
          <ul>
            <li>Unauthorized account access</li>
            <li>Fraudulent bidding behavior</li>
            <li>Suspicious transactions</li>
            <li>Abuse of platform features</li>
          </ul>
          Accounts involved in suspicious activities may be temporarily
          restricted or permanently suspended.
        </Section>

        <Section title="6. Incident Response">
          In the event of a security incident or data breach, we will:
          <ul>
            <li>Promptly investigate and mitigate the issue</li>
            <li>Notify affected users where legally required</li>
            <li>Take necessary steps to prevent future incidents</li>
          </ul>
        </Section>

        <Section title="7. Third-Party Services">
          While we take every precaution, Auctura is not responsible for
          security practices of third-party services or websites linked from
          our platform. Users are encouraged to review third-party security
          policies independently.
        </Section>

        <Section title="8. Reporting Security Issues">
          If you discover a vulnerability or suspect a security issue, please
          report it immediately. Responsible disclosure helps us keep the
          platform safe.
        </Section>

        <Section title="9. Updates to This Policy">
          This Security Policy may be updated periodically to reflect changes
          in technology, legal requirements, or platform operations. Continued
          use of Auctura indicates acceptance of the updated policy.
        </Section>

        <Section title="10. Contact Information">
          For security-related concerns, contact us at:
          <br />
          <b>Email:</b> security@auctura.com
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
