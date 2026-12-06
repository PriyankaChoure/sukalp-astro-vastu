export const security = {
  accessTokenTtlDays: 90,
  maxJsonBodyBytes: 100_000,
  rateLimits: {
    bookingCreate: { limit: 5, windowSeconds: 600, failOpen: true },
    checkoutCreate: { limit: 10, windowSeconds: 600, failOpen: true },
    cartQuote: { limit: 60, windowSeconds: 60, failOpen: true },
    paymentVerify: { limit: 20, windowSeconds: 600, failOpen: true },
    adminLogin: { limit: 5, windowSeconds: 900, failOpen: false },
    devDemo: { limit: 3, windowSeconds: 30, failOpen: true },
    downloadFile: { limit: 30, windowSeconds: 600, failOpen: true },
  },
} as const;
