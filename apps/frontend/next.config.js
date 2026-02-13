/**
 * Next.js configuration for the frontend app.
 *
 * This file adds a development-time rewrite so that requests sent by the
 * browser to /api/* are proxied to the backend running on localhost:8080.
 *
 * By returning an empty array in non-development environments we ensure this
 * rewrite only takes effect during local development.
 *
 * @type {import('next').NextConfig}
 */
const isDev = process.env.NODE_ENV === 'development'

module.exports = {
  reactStrictMode: true,

  // Dev-only rewrites to proxy frontend /api/* to backend:8080
  async rewrites() {
    if (!isDev) {
      return []
    }

    return [
      {
        source: '/api/:path*',
        // Proxy to the backend server (adjust host/port if your backend runs elsewhere)
        destination: 'http://localhost:8080/api/:path*',
      },
    ]
  },
}