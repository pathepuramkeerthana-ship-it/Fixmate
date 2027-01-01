// Uses VITE_API_URL when deployed (Vercel -> Render).
// Locally, automatically uses "localhost" on PC or your Wi-Fi IP on phone.
const host = window.location.hostname;
export const API_URL =
  import.meta.env.VITE_API_URL || `http://${host}:5000/api`;
