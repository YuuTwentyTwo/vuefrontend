// API Configuration Utility
// Membedakan backend untuk chat vs website

/**
 * Get Website Backend URL (untuk videos, YouTube API, dll)
 * @returns {string} Website backend URL
 */
export function getWebsiteApiUrl() {
  let apiUrl = import.meta.env.VITE_WEBSITE_API_URL || import.meta.env.VITE_API_URL
  if (!apiUrl) {
    const hostname = window.location.hostname
    // Use localhost only for local development, otherwise use backend.4yuu.xyz as default
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      apiUrl = 'http://localhost:2700'
    } else {
      apiUrl = 'https://backend.4yuu.xyz'
    }
  }
  return apiUrl
}

/**
 * Get Chat Backend URL (untuk AI chat functionality)
 * @returns {string} Chat backend URL
 */
export function getChatApiUrl() {
  let apiUrl = import.meta.env.VITE_CHAT_API_URL || import.meta.env.VITE_API_URL
  if (!apiUrl) {
    const hostname = window.location.hostname
    // Use localhost only for local development, otherwise use backend.4yuu.xyz as default
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      apiUrl = 'http://localhost:2800'
    } else {
      apiUrl = 'https://backend.4yuu.xyz'
    }
  }
  return apiUrl
}


