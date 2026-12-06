/** @type {import('next').NextConfig} */
const nextConfig = {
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
