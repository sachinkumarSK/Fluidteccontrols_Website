"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { productCategories } from "@/lib/products-data";
import { sendContactEnquiry } from "@/app/actions";

export function ContactForm() {
  const [submitting, setSubmitting] = React.useState(false);
  const [productInterest, setProductInterest] = React.useState("");
  const startedAtRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);

    const productLabel =
      productCategories.find((c) => c.slug === productInterest)?.name ??
      (productInterest === "other" ? "Other / Not sure" : "");

    const result = await sendContactEnquiry({
      name: String(data.get("name") || ""),
      company: String(data.get("company") || ""),
      email: String(data.get("email") || ""),
      phone: String(data.get("phone") || ""),
      product: productLabel,
      message: String(data.get("message") || ""),
      honeypot: String(data.get("hp-field-do-not-fill") || ""),
      startedAt: startedAtRef.current ?? Date.now(),
    });

    setSubmitting(false);

    if (result.ok) {
      toast.success("Enquiry sent", {
        description: "Our engineering team will get back to you within 48 hours.",
      });
      form.reset();
      setProductInterest("");
    } else {
      toast.error("Couldn't send your enquiry", {
        description: result.error,
      });
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      // WebMCP: lets an AI agent in the browser fill this form for the
      // visitor. The visitor still reviews it and presses Send themselves.
      toolname="send_enquiry"
      tooldescription="Fill in an enquiry or quotation request to Fluidteccontrols (hydraulic cylinders, power packs, presses, special purpose machines, quick die change systems, manifold blocks). The engineering team replies by email, typically within 48 hours."
    >
      {/* Honeypot: hidden from sighted and keyboard/screen-reader users alike,
          so only a bot that blindly fills every field will ever set this.
          Deliberately NOT named "website"/"url"/"company" etc. — real-world
          field names/labels are exactly what browser and password-manager
          autofill look for, autocomplete="off" or not, and an autofilled
          honeypot falsely flags a real visitor as a bot. */}
      <div className="absolute left-[-9999px] top-auto size-px overflow-hidden" aria-hidden="true">
        <label htmlFor="hp-field-do-not-fill">Leave this field blank</label>
        <input
          id="hp-field-do-not-fill"
          name="hp-field-do-not-fill"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" placeholder="Your name" required toolparamdescription="Full name of the person enquiring" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="company">Company</Label>
          <Input id="company" name="company" placeholder="Company name" toolparamdescription="Company name (optional)" />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@company.com"
            required
            toolparamdescription="Email address the reply should go to"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            placeholder="+91 12345 67890"
            toolparamdescription="Phone number with country code (optional)"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="product">Product of interest</Label>
        <Select
          value={productInterest}
          onValueChange={(value) => setProductInterest(value ?? "")}
        >
          <SelectTrigger id="product" className="w-full">
            <SelectValue placeholder="Select a product line" />
          </SelectTrigger>
          <SelectContent>
            {productCategories.map((category) => (
              <SelectItem key={category.slug} value={category.slug}>
                {category.name}
              </SelectItem>
            ))}
            <SelectItem value="other">Other / Not sure</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="message">Requirement details</Label>
        <Textarea
          id="message"
          name="message"
          rows={5}
          placeholder="Tell us about the load, pressure, cycle time, or attach a drawing reference — the more detail, the faster we can quote."
          required
          toolparamdescription="The requirement: product needed, load or force, pressure, stroke, cycle time, quantity and any drawing reference"
        />
      </div>

      <Button type="submit" size="lg" disabled={submitting} className="w-full gap-2 sm:w-auto">
        {submitting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Send className="size-4" />
        )}
        {submitting ? "Sending..." : "Send Enquiry"}
      </Button>
    </form>
  );
}
