// API Configuration
// When running locally, we use localhost:5000
// When deployed on Render (All-in-One), we use relative paths (empty string)

export const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000' 
    : ''; 
