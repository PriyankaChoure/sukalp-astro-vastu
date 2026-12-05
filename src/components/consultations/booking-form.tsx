"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { consultationContent, routes } from "@/config";
import { INDIA_STATES } from "@/lib/india-states";
import { clientEnv } from "@/lib/env.client";
import { formatInr } from "@/lib/money";
import { postJson, idFor } from "@/lib/client-api";
import { zodFieldErrors } from "@/lib/api";
import { bookingInputSchema } from "@/lib/validation/booking";
import { todayInIndia, PROPERTY_TYPES, FACING_DIRECTIONS } from "@/lib/validation/booking-details";
import type { CheckoutParams } from "@/services/payments";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField, Input, Select, Textarea } from "@/components/ui/form";
import { Turnstile } from "@/components/ui/turnstile";
import { usePaymentFlow } from "@/components/checkout/use-payment-flow";
import { PaymentPanel } from "@/components/checkout/payment-panel";

type Fields = {
  "contact.name": string;
  "contact.email": string;
  "contact.whatsappNumber": string;
  "details.dateOfBirth": string;
  "details.timeOfBirth": string;
  "details.placeOfBirth": string;
  "details.propertyType": string;
  "details.city": string;
  "details.address": string;
  "details.facing": string;
  question: string;
  billingStateCode: string;
};

export function BookingForm({
  consultation,
}: {
  consultation: {
    id: string;
    kind: "ASTROLOGY" | "VASTU";
    name: string;
    pricePaise: number;
    durationMinutes: number;
  };
}) {
  const [fields, setFields] = useState<Fields>({
    "contact.name": "",
    "contact.email": "",
    "contact.whatsappNumber": "",
    "details.dateOfBirth": "",
    "details.timeOfBirth": "",
    "details.placeOfBirth": "",
    "details.propertyType": "",
    "details.city": "",
    "details.address": "",
    "details.facing": "",
    question: "",
    billingStateCode: "",
  });
  const [acceptPolicies, setAcceptPolicies] = useState(false);
  const [whatsappConsent, setWhatsappConsent] = useState(true);
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const paymentFlow = usePaymentFlow({ noun: "booking" });

  const setField = (path: keyof Fields, value: string) =>
    setFields((current) => ({ ...current, [path]: value }));
  const fieldError = (path: string) => fieldErrors[path];

  const payload = useMemo(() => {
    const details =
      consultation.kind === "ASTROLOGY"
        ? {
            type: "ASTROLOGY" as const,
            dateOfBirth: fields["details.dateOfBirth"],
            timeOfBirth: fields["details.timeOfBirth"],
            placeOfBirth: fields["details.placeOfBirth"],
          }
        : {
            type: "VASTU" as const,
            propertyType: fields["details.propertyType"],
            city: fields["details.city"],
            address: fields["details.address"] || undefined,
            facing: fields["details.facing"] || undefined,
          };
    return {
      consultationId: consultation.id,
      contact: {
        name: fields["contact.name"],
        email: fields["contact.email"],
        whatsappNumber: fields["contact.whatsappNumber"],
      },
      details,
      question: fields.question,
      billingStateCode: fields.billingStateCode || undefined,
      consent: { acceptPolicies, whatsappConsent },
      turnstileToken: turnstileToken || undefined,
      website,
    };
  }, [consultation, fields, acceptPolicies, whatsappConsent, turnstileToken, website]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    setFieldErrors({});
    setTurnstileKey((value) => value + 1);

    const parsed = bookingInputSchema.safeParse(payload);
    if (!parsed.success) {
      const errors = zodFieldErrors(parsed.error);
      setFieldErrors(errors);
      const first = Object.keys(errors)[0];
      if (first) document.getElementById(idFor(first))?.focus();
      return;
    }
    if (clientEnv.turnstileSiteKey && !turnstileToken) {
      setFormError("Please complete the spam check.");
      return;
    }

    setSubmitting(true);
    const result = await postJson<{
      status: "ready";
      bookingRef: string;
      checkout: CheckoutParams;
      confirmationUrl: string;
    }>("/api/bookings", parsed.data);
    setSubmitting(false);
    if (!result.ok) {
      if (result.error.code === "VALIDATION_FAILED" && result.error.fieldErrors) {
        setFieldErrors(result.error.fieldErrors);
        const first = Object.keys(result.error.fieldErrors)[0];
        if (first) document.getElementById(idFor(first))?.focus();
      } else if (result.error.code === "RATE_LIMITED") {
        setFormError("Too many attempts. Please wait and try again.");
      } else if (result.error.code === "CONSULTATION_NOT_FOUND") {
        setFormError("This consultation is no longer available.");
      } else if (result.error.code === "NETWORK_ERROR" || result.error.code === "BAD_RESPONSE") {
        setFormError(result.error.message);
      } else if (result.error.code === "ALREADY_PAID" || result.error.code === "NOT_PAYABLE") {
        setFormError("This booking cannot be paid again.");
      } else {
        setFormError(result.error.message);
      }
      return;
    }
    paymentFlow.startSession({
      ref: result.data.bookingRef,
      confirmationUrl: result.data.confirmationUrl,
      checkout: result.data.checkout,
    });
    await paymentFlow.payNow();
  };

  const inputProps = (path: keyof Fields) => ({
    id: idFor(path),
    value: fields[path],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setField(path, event.target.value),
    "aria-invalid": fieldError(path) ? true : undefined,
  });

  return (
    <form onSubmit={submit} className="space-y-5">
      <section className="space-y-4">
        <h3 className="font-semibold">Your details</h3>
        <FormField label="Name" htmlFor="contact-name" error={fieldError("contact.name")} required>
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

      <p className="text-sm text-muted-foreground">
        {consultation.kind === "ASTROLOGY"
          ? consultationContent.form.astrologyHint
          : consultationContent.form.vastuHint}
      </p>

      {consultation.kind === "ASTROLOGY" ? (
        <section className="space-y-4">
          <FormField
            label="Date of birth"
            htmlFor="details-dateOfBirth"
            error={fieldError("details.dateOfBirth")}
            required
          >
            <Input
              {...inputProps("details.dateOfBirth")}
              type="date"
              min="1900-01-01"
              max={todayInIndia()}
            />
          </FormField>
          <FormField
            label="Time of birth"
            htmlFor="details-timeOfBirth"
            error={fieldError("details.timeOfBirth")}
            required
          >
            <Input {...inputProps("details.timeOfBirth")} type="time" />
          </FormField>
          <FormField
            label="Place of birth"
            htmlFor="details-placeOfBirth"
            error={fieldError("details.placeOfBirth")}
            required
          >
            <Input {...inputProps("details.placeOfBirth")} />
          </FormField>
        </section>
      ) : (
        <section className="space-y-4">
          <FormField
            label="Property type"
            htmlFor="details-propertyType"
            error={fieldError("details.propertyType")}
            required
          >
            <Select
              id="details-propertyType"
              value={fields["details.propertyType"]}
              onChange={(event) => setField("details.propertyType", event.target.value)}
              aria-invalid={fieldError("details.propertyType") ? true : undefined}
            >
              <option value="">Select property type</option>
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {consultationContent.propertyTypeLabels[type]}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            label="City"
            htmlFor="details-city"
            error={fieldError("details.city")}
            required
          >
            <Input
              id="details-city"
              value={fields["details.city"]}
              onChange={(event) => setField("details.city", event.target.value)}
              aria-invalid={fieldError("details.city") ? true : undefined}
            />
          </FormField>
          <FormField
            label="Address (optional)"
            htmlFor="details-address"
            error={fieldError("details.address")}
          >
            <Textarea
              id="details-address"
              value={fields["details.address"]}
              onChange={(event) => setField("details.address", event.target.value)}
              maxLength={300}
            />
          </FormField>
          <FormField
            label="Facing (optional)"
            htmlFor="details-facing"
            error={fieldError("details.facing")}
          >
            <Select
              id="details-facing"
              value={fields["details.facing"]}
              onChange={(event) => setField("details.facing", event.target.value)}
            >
              <option value="">Not sure</option>
              {FACING_DIRECTIONS.map((facing) => (
                <option key={facing} value={facing}>
                  {consultationContent.facingLabels[facing]}
                </option>
              ))}
            </Select>
          </FormField>
        </section>
      )}

      <FormField
        label={consultationContent.form.questionLabels[consultation.kind]}
        htmlFor="question"
        error={fieldError("question")}
        required
      >
        <Textarea
          id="question"
          value={fields.question}
          onChange={(event) => setField("question", event.target.value)}
          placeholder={consultationContent.form.questionPlaceholder}
          maxLength={1500}
          aria-invalid={fieldError("question") ? true : undefined}
        />
      </FormField>

      <FormField
        label="State (optional)"
        htmlFor="billingStateCode"
        error={fieldError("billingStateCode")}
        hint={consultationContent.form.stateHint}
      >
        <Select
          id="billingStateCode"
          value={fields.billingStateCode}
          onChange={(event) => setField("billingStateCode", event.target.value)}
        >
          <option value="">Select a state</option>
          {INDIA_STATES.map((state) => (
            <option key={state.code} value={state.code}>
              {state.name}
            </option>
          ))}
        </Select>
      </FormField>

      <Checkbox
        id="acceptPolicies"
        checked={acceptPolicies}
        onChange={(event) => setAcceptPolicies(event.target.checked)}
        error={fieldError("consent.acceptPolicies")}
        label={
          <span>
            {consultationContent.form.consentText}{" "}
            <Link href={routes.terms} target="_blank" className="underline">
              Terms
            </Link>{" "}
            <Link href={routes.privacy} target="_blank" className="underline">
              Privacy Policy
            </Link>
          </span>
        }
      />
      <Checkbox
        id="whatsappConsent"
        checked={whatsappConsent}
        onChange={(event) => setWhatsappConsent(event.target.checked)}
        label={consultationContent.form.whatsappConsentText}
      />

      <input
        className="sr-only absolute -left-[9999px]"
        tabIndex={-1}
        aria-hidden="true"
        name="website"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
      />
      <Turnstile key={turnstileKey} onToken={setTurnstileToken} />
      {formError ? (
        <p role="alert" className="text-sm text-danger">
          {formError}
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
        disabled={paymentFlow.session?.checkout.dryRun ? true : undefined}
      >
        Pay {formatInr(consultation.pricePaise)} and book
      </Button>
    </form>
  );
}
