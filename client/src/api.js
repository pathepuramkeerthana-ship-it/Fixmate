// Automatically uses "localhost" on your PC and your Wi-Fi IP on your phone
const host = window.location.hostname;
export const API_URL = `http://${host}:5000/api`;
