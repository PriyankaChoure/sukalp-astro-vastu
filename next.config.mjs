/** @type {import('next').NextConfig} */
const nextConfig = {
  compiler: {
    styledComponents: true,
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  experimental: {
    serverComponentsExternalPackages: ["@react-pdf/renderer"],
    outputFileTracingIncludes: {
      "/order/[ref]/invoice": ["./assets/fonts/**"],
      "/booking/[ref]/invoice": ["./assets/fonts/**"],
      "/api/webhooks/razorpay": ["./assets/fonts/**"],
      "/api/payments/verify": ["./assets/fonts/**"],
    },
  },
};

export default nextConfig;
