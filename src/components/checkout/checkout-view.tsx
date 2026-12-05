"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { routes } from "@/config";
import { INDIA_STATES } from "@/lib/india-states";
import { zodFieldErrors } from "@/lib/api";
import { checkoutInputSchema } from "@/lib/validation/checkout";
import { useCartStore } from "@/lib/cart/store";
import { useCartQuote } from "@/lib/cart/use-cart-quote";
import { formatInr } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField, Input, Select, Textarea } from "@/components/ui/form";
import { Turnstile } from "@/components/ui/turnstile";
import { OrderSummary } from "@/components/cart/order-summary";
import { postJson, idFor } from "@/lib/client-api";
import { usePaymentFlow } from "./use-payment-flow";
import { PaymentPanel } from "./payment-panel";
import type { CheckoutParams } from "@/services/payments";

type FieldErrors = Record<string, string>;
export function CheckoutView() {
  const lines = useCartStore((state) => state.lines);
  const hydrated = useCartStore((state) => state.hydrated);
  const clear = useCartStore((state) => state.clear);
  const { quote, loading, error: quoteError } = useCartQuote(lines, hydrated);
  const [fields, setFields] = useState({
    "contact.name": "",
    "contact.email": "",
    "contact.whatsappNumber": "",
    "shipping.name": "",
    "shipping.line1": "",
    "shipping.line2": "",
    "shipping.city": "",
    "shipping.stateCode": "",
    "shipping.postalCode": "",
  });
  const [customerNote, setCustomerNote] = useState("");
  const [acceptPolicies, setAcceptPolicies] = useState(false);
  const [whatsappConsent, setWhatsappConsent] = useState(true);
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const paymentFlow = usePaymentFlow({ onSettled: clear, noun: "order" });
  const formRef = useRef<HTMLFormElement>(null);

  const payload = useMemo(
    () => ({
      items: lines,
      contact: {
        name: fields["contact.name"],
        email: fields["contact.email"],
        whatsappNumber: fields["contact.whatsappNumber"],
      },
      shipping: {
        name: fields["shipping.name"] || fields["contact.name"],
        line1: fields["shipping.line1"],
        line2: fields["shipping.line2"] || undefined,
        city: fields["shipping.city"],
        stateCode: fields["shipping.stateCode"],
        postalCode: fields["shipping.postalCode"],
      },
      customerNote,
      consent: { acceptPolicies, whatsappConsent },
      turnstileToken: turnstileToken || undefined,
      website,
    }),
    [lines, fields, customerNote, acceptPolicies, whatsappConsent, turnstileToken, website],
  );

  const setField = (path: keyof typeof fields, value: string) =>
    setFields((current) => ({ ...current, [path]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    setFieldErrors({});
    const parsed = checkoutInputSchema.safeParse(payload);
    if (!parsed.success) {
      const errors = zodFieldErrors(parsed.error);
      setFieldErrors(errors);
      const first = Object.keys(errors)[0];
      if (first) {
        document.getElementById(idFor(first))?.focus();
      }
      return;
    }
    setSubmitting(true);
    setTurnstileKey((value) => value + 1);
    try {
      const result = await postJson<{
        status: "ready";
        orderRef: string;
        checkout: CheckoutParams;
        confirmationUrl: string;
      }>("/api/checkout", parsed.data);
      if (!result.ok) {
        if (result.error.code === "VALIDATION_FAILED" && result.error.fieldErrors) {
          setFieldErrors(result.error.fieldErrors);
          const first = Object.keys(result.error.fieldErrors)[0];
          if (first) document.getElementById(idFor(first))?.focus();
        } else if (result.error.code === "CART_CHANGED") {
          setFormError("Your cart changed. Review the items in your cart.");
        } else if (result.error.code === "RATE_LIMITED") {
          setFormError("Too many attempts. Please wait and try again.");
        } else {
          setFormError(result.error.message);
        }
        return;
      }
      paymentFlow.startSession({
        ref: result.data.orderRef,
        checkout: result.data.checkout,
        confirmationUrl: result.data.confirmationUrl,
      });
      await paymentFlow.payNow();
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const fieldError = (path: string) => fieldErrors[path];
  const inputProps = (path: keyof typeof fields) => ({
    id: idFor(path),
    value: fields[path],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setField(path, event.target.value),
    "aria-invalid": fieldError(path) ? true : undefined,
    "aria-describedby": fieldError(path) ? `${path.replace(/\./g, "-")}-error` : undefined,
  });

  if (!hydrated) return <p className="text-muted-foreground">Loading checkout...</p>;
  if (lines.length === 0)
    return (
      <p>
        Your cart is empty.{" "}
        <Link className="text-primary underline" href={routes.cart}>
          View cart
        </Link>
      </p>
    );
  if (loading) return <p className="text-muted-foreground">Loading order summary...</p>;
  if (quoteError) return <p role="alert">{quoteError}</p>;

  return (
    <form ref={formRef} onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-8">
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Your details</h2>
          <FormField
            label="Name"
            htmlFor="contact-name"
            error={fieldError("contact.name")}
            required
          >
            <Input {...inputProps("contact.name")} autoComplete="name" />
          </FormField>
          <FormField
            label="Email"
            htmlFor="contact-email"
            error={fieldError("contact.email")}
            required
          >
            <Input {...inputProps("contact.email")} type="email" autoComplete="email" />
          </FormField>
          <FormField
            label="WhatsApp"
            htmlFor="contact-whatsappNumber"
            error={fieldError("contact.whatsappNumber")}
            hint="Include country code, for example 919876543210"
            required
          >
            <Input {...inputProps("contact.whatsappNumber")} autoComplete="tel" />
          </FormField>
        </section>
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Delivery address</h2>
          <FormField
            label="Recipient name"
            htmlFor="shipping-name"
            error={fieldError("shipping.name")}
          >
            <Input
              {...inputProps("shipping.name")}
              placeholder={fields["contact.name"]}
              autoComplete="shipping name"
            />
          </FormField>
          <FormField
            label="Address line 1"
            htmlFor="shipping-line1"
            error={fieldError("shipping.line1")}
            required
          >
            <Input {...inputProps("shipping.line1")} autoComplete="address-line1" />
          </FormField>
          <FormField
            label="Address line 2"
            htmlFor="shipping-line2"
            error={fieldError("shipping.line2")}
          >
            <Input {...inputProps("shipping.line2")} autoComplete="address-line2" />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="City"
              htmlFor="shipping-city"
              error={fieldError("shipping.city")}
              required
            >
              <Input {...inputProps("shipping.city")} autoComplete="address-level2" />
            </FormField>
            <FormField
              label="PIN code"
              htmlFor="shipping-postalCode"
              error={fieldError("shipping.postalCode")}
              required
            >
              <Input
                {...inputProps("shipping.postalCode")}
                inputMode="numeric"
                autoComplete="postal-code"
              />
            </FormField>
          </div>
          <FormField
            label="State"
            htmlFor="shipping-stateCode"
            error={fieldError("shipping.stateCode")}
            required
          >
            <Select
              id="shipping-stateCode"
              value={fields["shipping.stateCode"]}
              onChange={(event) => setField("shipping.stateCode", event.target.value)}
              aria-invalid={fieldError("shipping.stateCode") ? true : undefined}
            >
              <option value="">Select your state</option>
              {INDIA_STATES.map((state) => (
                <option key={state.code} value={state.code}>
                  {state.name}
                </option>
              ))}
            </Select>
          </FormField>
        </section>
        <section>
          <FormField
            label="Order note (optional)"
            htmlFor="customerNote"
            error={fieldError("customerNote")}
          >
            <Textarea
              id="customerNote"
              value={customerNote}
              onChange={(event) => setCustomerNote(event.target.value)}
              maxLength={300}
            />
          </FormField>
        </section>
        <section className="space-y-4">
          <Checkbox
            id="acceptPolicies"
            label={
              <span>
                I accept the{" "}
                <Link className="underline" href={routes.terms} target="_blank">
                  Terms
                </Link>{" "}
                and{" "}
                <Link className="underline" href={routes.privacy} target="_blank">
                  Privacy Policy
                </Link>
                .
              </span>
            }
            checked={acceptPolicies}
            onChange={(event) => setAcceptPolicies(event.target.checked)}
            error={fieldError("consent.acceptPolicies")}
          />
          <Checkbox
            id="whatsappConsent"
            label="Send me order updates on WhatsApp"
            checked={whatsappConsent}
            onChange={(event) => setWhatsappConsent(event.target.checked)}
          />
        </section>
      </div>
      <Card className="h-fit lg:sticky lg:top-24">
        <CardBody>
          <h2 className="mb-4 text-lg font-semibold">Order summary</h2>
          {quote ? (
            <>
              <div className="mb-4 space-y-2 text-sm">
                {quote.cart.lines.map((line) => (
                  <div key={line.productId} className="flex justify-between gap-3">
                    <span>
                      {line.name} × {line.quantity}
                    </span>
                    <span>{formatInr(line.lineTotalPaise)}</span>
                  </div>
                ))}
              </div>
              <OrderSummary cart={quote.cart} />
            </>
          ) : null}
          <div className="mt-4">
            <Turnstile key={turnstileKey} onToken={setTurnstileToken} />
          </div>
          <input
            className="sr-only absolute -left-[9999px]"
            tabIndex={-1}
            aria-hidden="true"
            name="website"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
          {formError ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              {formError}
            </p>
          ) : null}
          {quote?.issues.length ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              Some cart items are unavailable.{" "}
              <Link className="underline" href={routes.cart}>
                Review cart
              </Link>
            </p>
          ) : null}
          <PaymentPanel
            session={paymentFlow.session}
            paymentNote={paymentFlow.paymentNote}
            showOrderLink={paymentFlow.showOrderLink}
            onPayAgain={() => void paymentFlow.payNow()}
            onSimulate={() => void paymentFlow.simulate()}
          />
          <Button
            type="submit"
            fullWidth
            loading={submitting}
            disabled={quote?.issues.length ? true : undefined}
            className="mt-4"
          >
            Pay {quote ? formatInr(quote.cart.totalPaise) : ""}
          </Button>
        </CardBody>
      </Card>
    </form>
  );
}
