import { useCatalog } from "@/lib/catalog-context";
import { contentText } from "@/lib/site-content";
import { useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, MapPin, Package, ShoppingBag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useStore } from "@/lib/store";
import { formatINR } from "@/lib/catalog";
import { canReviewOrder, deliveryOptions, shippingSchema, type DeliveryId, type ShippingDetails } from "@/lib/checkout";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [
    { title: "Checkout | STEILZA" },
    { name: "description", content: "Enter your shipping address, choose delivery and review your STEILZA jewellery order before payment." },
    { property: "og:title", content: "Checkout | STEILZA" },
    { property: "og:description", content: "Shipping, delivery and order review for your STEILZA pieces." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Checkout,
});

const fields: { name: keyof ShippingDetails; label: string; autoComplete: string; type?: string; wide?: boolean; inputMode?: "tel" | "numeric" }[] = [
  { name: "fullName", label: "Full name", autoComplete: "shipping name", wide: true },
  { name: "email", label: "Email address", autoComplete: "email", type: "email" },
  { name: "phone", label: "Mobile number", autoComplete: "tel", type: "tel", inputMode: "tel" },
  { name: "address", label: "Street address", autoComplete: "shipping address-line1", wide: true },
  { name: "apartment", label: "Apartment, landmark, etc. (optional)", autoComplete: "shipping address-line2", wide: true },
  { name: "city", label: "City", autoComplete: "shipping address-level2" },
  { name: "state", label: "State / Union territory", autoComplete: "shipping address-level1" },
  { name: "pincode", label: "PIN code", autoComplete: "shipping postal-code", inputMode: "numeric" },
];

function Checkout() {
  const { content } = useCatalog();
  const { cartItems, cartCount, subtotal } = useStore();
  const [step, setStep] = useState(0);
  const [shipping, setShipping] = useState<ShippingDetails>({ fullName: "", email: "", phone: "", address: "", apartment: "", city: "", state: "", pincode: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingDetails, string>>>({});
  const [delivery, setDelivery] = useState<DeliveryId>("standard");
  const heading = useRef<HTMLHeadingElement>(null);
  const selectedDelivery = deliveryOptions.find((option) => option.id === delivery);
  const reviewReady = canReviewOrder(shipping, delivery, cartCount);

  function changeStep(next: number) {
    setStep(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "center", behavior: "instant" });
    });
  }

  function submitShipping(event: FormEvent) {
    event.preventDefault();
    const result = shippingSchema.safeParse(shipping);
    if (!result.success) {
      const nextErrors: Partial<Record<keyof ShippingDetails, string>> = {};
      for (const issue of result.error.issues) {
        const field = fields.find((item) => item.name === issue.path[0]);
        if (field) nextErrors[field.name] = issue.message;
      }
      setErrors(nextErrors);
      const first = fields.find((field) => nextErrors[field.name]);
      if (first) document.getElementById(`shipping-${first.name}`)?.focus();
      return;
    }
    setShipping(result.data);
    setErrors({});
    changeStep(1);
  }

  return (
    <section className="container-lux py-10 md:py-16">
      <Button asChild variant="link" className="mb-6 px-0"><Link to="/cart"><ArrowLeft /> Back to bag</Link></Button>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-8">
        <div><p className="eyebrow text-gold">STEILZA</p><h1 className="mt-2 font-display text-4xl text-primary md:text-5xl">{contentText(content,"page-checkout","heading","Checkout")}</h1></div>
        <p className="text-xs text-muted-foreground">Preview checkout · No payment or order will be placed</p>
      </div>
      {cartItems.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-center">
          <ShoppingBag className="size-10 text-gold" strokeWidth={1} />
          <h2 className="mt-6 font-display text-3xl">Your bag is empty</h2>
          <Button asChild variant="navy" size="lg" className="mt-8"><Link to="/shop">Find your next piece</Link></Button>
        </div>
      ) : (
        <>
          <ol aria-label="Checkout progress" className="grid grid-cols-3 gap-2 py-8 md:max-w-2xl md:gap-6">
            {["Shipping", "Delivery", "Review"].map((label, index) => (
              <li key={label} aria-current={index === step ? "step" : undefined} className={cn("flex items-center gap-2 border-b-2 pb-4 text-xs sm:gap-3 sm:text-sm", index <= step ? "border-gold text-primary" : "border-border text-muted-foreground")}>
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-sm", index <= step ? "bg-primary text-primary-foreground" : "bg-secondary")}>{index < step ? <Check className="size-4" /> : `0${index + 1}`}</span>{label}
              </li>
            ))}
          </ol>
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-16">
            <div className="min-w-0 pb-6">
              <h2 ref={heading} tabIndex={-1} className="font-display text-3xl text-primary outline-none">{step === 0 ? contentText(content,"page-checkout","shippingHeading","Where shall we send your pieces?") : step === 1 ? contentText(content,"page-checkout","deliveryHeading","Choose your delivery") : contentText(content,"page-checkout","reviewHeading","Review your order")}</h2>
              {step === 0 && (
                <form noValidate onSubmit={submitShipping} className="mt-7">
                  <div className="grid gap-5 sm:grid-cols-2">
                    {fields.map((field) => (
                      <div key={field.name} className={field.wide ? "sm:col-span-2" : ""}>
                        <label htmlFor={`shipping-${field.name}`} className="mb-2 block text-sm">{field.label}</label>
                        <Input id={`shipping-${field.name}`} type={field.type ?? "text"} autoComplete={field.autoComplete} inputMode={field.inputMode} required={field.name !== "apartment"} value={shipping[field.name]} aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `error-${field.name}` : undefined} className="h-12 bg-card px-4" onChange={(event) => {
                          setShipping({ ...shipping, [field.name]: event.target.value });
                          setErrors((current) => ({ ...current, [field.name]: undefined }));
                        }} />
                        {errors[field.name] && <p id={`error-${field.name}`} className="mt-2 text-xs text-destructive">{errors[field.name]}</p>}
                      </div>
                    ))}
                    <div><span className="mb-2 block text-sm">Country</span><p className="flex h-12 items-center rounded-md border border-border bg-secondary/40 px-4 text-sm">India</p></div>
                  </div>
                  <Button variant="navy" size="lg" type="submit" className="mt-8 w-full sm:w-auto">Continue to delivery <ArrowRight /></Button>
                </form>
              )}
              {step === 1 && (
                <div className="mt-7">
                  <p className="mb-6 text-sm leading-relaxed text-muted-foreground">Preview options only. Delivery charges, availability and estimated dates are not yet confirmed.</p>
                  <RadioGroup aria-label="Delivery option" value={delivery} onValueChange={(value) => { if (value === "standard" || value === "express") setDelivery(value); }} className="gap-4">
                    {deliveryOptions.map((option) => (
                      <label key={option.id} htmlFor={`delivery-${option.id}`} className={cn("flex cursor-pointer items-center gap-4 rounded-lg border bg-card p-5 shadow-card transition-colors", delivery === option.id ? "border-gold" : "border-border")}>
                        <RadioGroupItem id={`delivery-${option.id}`} value={option.id} />
                        <Truck className="hidden size-5 shrink-0 text-gold sm:block" />
                        <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{option.name}</span><span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{option.description}</span><span className="mt-2 block text-xs text-muted-foreground">Charge to be confirmed</span></span>
                      </label>
                    ))}
                  </RadioGroup>
                  <div className="mt-8 flex flex-wrap gap-3"><Button variant="outline" size="lg" onClick={() => changeStep(0)}><ArrowLeft /> Shipping</Button><Button variant="navy" size="lg" disabled={!reviewReady} onClick={() => changeStep(2)}>Review order <ArrowRight /></Button></div>
                </div>
              )}
              {step === 2 && (
                <div className="mt-7">
                  <div className="divide-y divide-border border-y border-border">
                    <div className="py-6"><div className="flex items-center justify-between gap-3"><h3 className="flex items-center gap-2 text-sm font-medium"><MapPin className="size-4 text-gold" /> Shipping address</h3><Button variant="link" size="sm" onClick={() => changeStep(0)}>Edit</Button></div>
                      <address className="mt-3 text-sm not-italic leading-7">{shipping.fullName}<br />{shipping.address}{shipping.apartment && <>, {shipping.apartment}</>}<br />{shipping.city}, {shipping.state} {shipping.pincode}<br />India</address><p className="mt-3 break-all text-sm text-muted-foreground">{shipping.email}<br />{shipping.phone}</p>
                    </div>
                    <div className="py-6"><div className="flex items-center justify-between gap-3"><h3 className="flex items-center gap-2 text-sm font-medium"><Truck className="size-4 text-gold" /> Delivery</h3><Button variant="link" size="sm" onClick={() => changeStep(1)}>Edit</Button></div><p className="mt-3 text-sm">{selectedDelivery?.name}</p><p className="mt-2 text-xs text-muted-foreground">Charges and estimated dates to be confirmed.</p></div>
                  </div>
                  <div className="mt-6 rounded-md border border-border bg-secondary/40 p-5 text-sm leading-relaxed">This is a preview using demo prices. Payment is not available yet, and no order has been submitted.</div>
                  <Button variant="navy" size="lg" disabled className="mt-6 w-full">Payment coming soon</Button>
                  <Button variant="link" className="mt-3" onClick={() => changeStep(1)}><ArrowLeft /> Back to delivery</Button>
                </div>
              )}
            </div>
            <aside aria-label="Order summary" className="rounded-xl border border-border bg-card p-6 shadow-card lg:sticky lg:top-32 md:p-8">
              <div className="flex items-center justify-between"><h2 className="font-display text-2xl text-primary">Your pieces</h2><Button asChild variant="link" size="sm"><Link to="/cart">Edit bag</Link></Button></div>
              <ul className="mt-5 divide-y divide-border">{cartItems.map(({ product, qty, lineTotal }) => (
                <li key={product.slug} className="flex gap-4 py-4"><Link to="/product/$slug" params={{ slug: product.slug }} className="shrink-0"><img src={product.images[0]} alt={product.name} className="size-16 rounded-sm bg-secondary object-cover" /></Link><div className="min-w-0 flex-1"><p className="font-display text-lg leading-tight text-primary">{product.name}</p><p className="mt-2 text-xs text-muted-foreground">Quantity {qty}</p><p className="mt-1 text-sm">{formatINR(lineTotal)}</p></div></li>
              ))}</ul>
              <dl className="mt-4 space-y-4 border-t border-border pt-6 text-sm"><div className="flex justify-between gap-3"><dt className="text-muted-foreground">Subtotal ({cartCount} {cartCount === 1 ? "item" : "items"})</dt><dd>{formatINR(subtotal)}</dd></div><div className="flex justify-between gap-3"><dt className="text-muted-foreground">Delivery</dt><dd className="text-right text-muted-foreground">To be confirmed</dd></div><div className="flex items-baseline justify-between gap-3 border-t border-border pt-5"><dt>Items total</dt><dd className="font-display text-3xl text-primary">{formatINR(subtotal)}</dd></div></dl>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Demo prices. Final total, including delivery and any applicable taxes, will be confirmed before payment.</p>
              <div className="mt-6 flex items-center gap-3 border-t border-border pt-5 text-xs text-muted-foreground"><Package className="size-5 shrink-0 text-gold" /> Artistry you can wear.</div>
            </aside>
          </div>
        </>
      )}
    </section>
  );
}