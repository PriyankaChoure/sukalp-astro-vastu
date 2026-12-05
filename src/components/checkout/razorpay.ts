import { theme } from "@/config/theme";
import type { CheckoutParams } from "@/services/payments";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, callback: (response: unknown) => void) => void;
    };
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: CheckoutParams["prefill"];
  theme: { color: string };
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: { ondismiss: () => void };
}

let scriptPromise: Promise<boolean> | null = null;
function loadScript() {
  scriptPromise ??= new Promise((resolve) => {
    if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      resolve(Boolean(window.Razorpay));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export async function openRazorpay(
  params: CheckoutParams,
  callbacks: {
    onSuccess: (response: {
      razorpay_payment_id: string;
      razorpay_order_id: string;
      razorpay_signature: string;
    }) => void;
    onDismiss: () => void;
    onFailure: (reason: unknown) => void;
  },
): Promise<boolean> {
  if (!(await loadScript()) || !window.Razorpay) return false;
  const rzp = new window.Razorpay({
    key: params.keyId,
    amount: params.amountPaise,
    currency: params.currency,
    name: params.name,
    description: params.description,
    order_id: params.razorpayOrderId,
    prefill: params.prefill,
    theme: { color: theme.colors.primary.DEFAULT },
    handler: callbacks.onSuccess,
    modal: { ondismiss: callbacks.onDismiss },
  });
  rzp.on("payment.failed", callbacks.onFailure);
  rzp.open();
  return true;
}
