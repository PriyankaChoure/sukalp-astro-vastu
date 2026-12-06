// Owners may edit shipping prices, delivery estimates, and digital limits here.
export const shipping = {
  country: "IN",
  flatRateInr: 80,
  freeShippingAboveInr: 1500,
  codAvailable: false,
  estimatedDeliveryDays: { min: 4, max: 8 },
  gstRatePercent: 18,
  digitalDelivery: {
    linkExpiryDays: 7,
    maxDownloadsPerLink: 5,
    allowedMimeTypes: [
      "application/pdf",
      "audio/mpeg",
      "audio/mp4",
      "audio/x-m4a",
      "audio/wav",
      "video/mp4",
      "video/webm",
    ],
    maxFileSizeBytes: 524288000,
  },
} as const;
