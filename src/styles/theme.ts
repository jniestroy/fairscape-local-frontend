export const theme = {
  colors: {
    primary: "#005f73",
    primaryLight: "#0a9396",
    primaryDark: "#003844",
    secondary: "#ee9b00",
    secondaryLight: "#f4c277",
    background: "#f8f9fa",
    backgroundAlt: "#f0f0f0",
    backgroundHover: "#e9ecef",
    surface: "#ffffff",
    text: "#212529",
    textSecondary: "#6c757d",
    border: "#dee2e6",
    error: "#d00000",
    success: "#40916c",
    info: "#0077b6",
    warning: "#ffb703",
  },
  fonts: {
    main: "Inter, system-ui, Avenir, Helvetica, Arial, sans-serif",
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
  },
  borderRadius: "8px",
};

export type ThemeType = typeof theme;
