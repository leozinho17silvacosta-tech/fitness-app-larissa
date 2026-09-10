import React from "react";

export default function Footer({ siteName, isDarkMode }) {
  // Cores dinâmicas baseadas no tema atual
  const theme = {
    bg: isDarkMode ? "#121212" : "#ffffff",
    text: isDarkMode ? "#9ca3af" : "#6b7280",
    border: isDarkMode ? "#27272a" : "#e5e7eb",
    primary: isDarkMode ? "#4b5320" : "#22c55e",
    headingText: isDarkMode ? "#f3f4f6" : "#1f2937",
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        background: theme.bg,
        borderTop: `1px solid ${theme.border}`,
        color: theme.text,
        transition: "all 0.3s ease",
        width: "100%",
        boxSizing: "border-box",
        gap: "1rem",
        marginTop: "auto",
      }}
    >
      <div style={{ display: "flex", gap: "2rem", fontSize: "14px" }}>
        <a
          href="#about"
          style={{
            color: theme.text,
            textDecoration: "none",
            transition: "color 0.2s",
          }}
        >
          Sobre
        </a>
        <a
          href="#contact"
          style={{
            color: theme.text,
            textDecoration: "none",
            transition: "color 0.2s",
          }}
        >
          Contato
        </a>
        <a
          href="#privacy"
          style={{
            color: theme.text,
            textDecoration: "none",
            transition: "color 0.2s",
          }}
        >
          Privacidade
        </a>
      </div>

      <p style={{ fontSize: "13px", margin: 0, textAlign: "center" }}>
        &copy; {currentYear}{" "}
        <strong style={{ color: theme.headingText }}>
          {siteName || "Fitness App"}
        </strong>
        . Todos os direitos reservados.
      </p>
    </footer>
  );
}
