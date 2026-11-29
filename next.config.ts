import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/boeken/bevestiging/:path*", destination: "/booking/confirmation/:path*", permanent: true },
      { source: "/boeken/:path*", destination: "/booking/:path*", permanent: true },
      { source: "/bedrijf/:path*", destination: "/company/:path*", permanent: true },
      { source: "/account/ritten/:path*", destination: "/account/trips/:path*", permanent: true },
      { source: "/chauffeur/:path*", destination: "/driver/:path*", permanent: true },
      { source: "/beheer/tarieven/:path*", destination: "/admin/rates/:path*", permanent: true },
      { source: "/beheer/instellingen/:path*", destination: "/admin/settings/:path*", permanent: true },
      { source: "/beheer/:path*", destination: "/admin/:path*", permanent: true },
      { source: "/superadmin/gebruikers/:path*", destination: "/superadmin/users/:path*", permanent: true },
      { source: "/superadmin/abonnementen/:path*", destination: "/superadmin/plans/:path*", permanent: true },
      { source: "/superadmin/domeinen/:path*", destination: "/superadmin/domains/:path*", permanent: true },
      { source: "/superadmin/activiteiten/:path*", destination: "/superadmin/activity/:path*", permanent: true },
      { source: "/superadmin/instellingen/:path*", destination: "/superadmin/settings/:path*", permanent: true },
    ];
  },

  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
