-- Expected to FAIL with a check-constraint error because no bookingId or orderId is set.
INSERT INTO "payments" (
  "id",
  "purpose",
  "amountPaise",
  "currency",
  "razorpayOrderId",
  "updatedAt"
) VALUES (
  'payment_constraint_test',
  'BOOKING',
  100,
  'INR',
  'order_constraint_test',
  NOW()
);
