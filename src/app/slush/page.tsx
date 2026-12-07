"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { worlds } from "@/lib/brands";
import { useRevealWorld } from "@/hooks/useRevealWorld";
import slushMenu from "@/data/slush-menu.json";
import WorldNav from "@/components/world/WorldNav";
import WorldHero from "@/components/world/WorldHero";
import WorldContactBlock from "@/components/world/WorldContactBlock";
import WorldFAQ from "@/components/world/WorldFAQ";
import { buildFaqJsonLd } from "@/lib/metadata";
import { slushFaqs } from "@/data/faqs";
import WorldMap from "@/components/world/WorldMap";
import CartFloatingButton from "@/components/cart/CartFloatingButton";
import CartDrawer from "@/components/cart/CartDrawer";
import { useSlushCart, slushLineLabel, slushSizeText } from "@/lib/cart/slush-cart";
import { cartCount, cartTotal } from "@/lib/cart/createCartStore";
import { buildSlushOrderMessage } from "@/lib/cart/messages";
import type { DeliveryType } from "@/lib/cart/delivery";

const world = worlds.slush;
const currency = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

interface SizeOption {
  key: string;
  label: string;
  price: number;
  sizeOz?: number;
  imagen?: string;
}

// Granizado en vaso desechable (por onzas) + vasos coleccionables (nuevo o
// recarga). Todos pasan por el mismo selector de sabor.
const cupOptions: SizeOption[] = slushMenu.sabores.tamanos.map((t) => ({
  key: `oz-${t.onzas}`,
  label: `${t.onzas} oz`,
  price: t.precio,
  sizeOz: t.onzas,
  imagen: t.imagen,
}));
const collectibleOptions: SizeOption[] = slushMenu.vasosColeccionables.opciones.flatMap((v) => [
  { key: `${v.id}-nuevo`, label: `${v.nombre} (vaso nuevo)`, price: v.precioCompra },
  { key: `${v.id}-recarga`, label: `${v.nombre} (recarga)`, price: v.precioRecarga },
]);
const sizeOptions = [...cupOptions, ...collectibleOptions];

export default function SlushPage() {
  useRevealWorld();
  const cart = useSlushCart();
  const [flavors, setFlavors] = useState<string[]>([]);
  // Mezcla: se pueden elegir varios sabores (o todos) en el mismo vaso.
  const flavor = flavors.length ? flavors.join(" + ") : null;
  const toggleFlavor = (s: string) =>
    setFlavors((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  const [sizeKey, setSizeKey] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("local");
  const [deliveryAddress, setDeliveryAddress] = useState("");

  const sizeOption = sizeOptions.find((t) => t.key === sizeKey);
  const unitPrice = sizeOption?.price ?? 0;
  const canAdd = Boolean(flavor && sizeOption);

  function handleAdd() {
    if (!flavor || !sizeOption) return;
    cart.addLine({
      id: `${[...flavors].sort().join("+")}__${sizeOption.key}`,
      unitPrice,
      quantity: qty,
      item: sizeOption.sizeOz
        ? { flavorName: flavor, sizeOz: sizeOption.sizeOz }
        : { flavorName: flavor, sizeLabel: sizeOption.label },
    });
    cart.open();
    setQty(1);
  }

  function handleAddExtra(product: { id: string; nombre: string; precio: number }) {
    cart.addLine({
      id: `extra__${product.id}`,
      unitPrice: product.precio,
      quantity: 1,
      item: { flavorName: product.nombre },
    });
    cart.open();
  }

  function pickCollectible(key: string) {
    setSizeKey(key);
    document.getElementById("arma-tu-granizado")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleCheckout() {
    const total = cartTotal(cart.lines);
    const message = buildSlushOrderMessage(cart.lines, cart.notes, total, customerName, deliveryType, deliveryAddress);

    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          worldId: "slush",
          lines: cart.lines.map((l) => ({
            label: slushLineLabel(l.item),
            quantity: l.quantity,
            unitPrice: l.unitPrice,
          })),
          notes: cart.notes,
          total,
          clienteNombre: customerName,
          clienteTelefono: customerPhone,
          entregaTipo: deliveryType,
          entregaDireccion: deliveryAddress,
        }),
      });
    } catch {
      // Order persistence failing should never block the customer from reaching WhatsApp.
    }

    if (world.contact.whatsapp) {
      window.open(`https://wa.me/${world.contact.whatsapp}?text=${encodeURIComponent(message)}`, "_blank");
    }
    cart.clear();
    setCustomerName("");
    setCustomerPhone("");
    setDeliveryType("local");
    setDeliveryAddress("");
  }

  const chipStyle = (active: boolean) => ({
    borderColor: active ? world.theme.accent : world.theme.border,
    background: active ? world.theme.accentSoft : world.theme.bgAlt,
  });

  return (
    <>
      <WorldNav world={world} />
      <WorldHero world={world} />

      {/* Vasos coleccionables: compra una vez, recarga a precio especial */}
      <section className="relative py-24 px-5 sm:px-10 bg-world-bg">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl text-world-text mb-2">Vasos coleccionables</h2>
          <p className="text-world-text-muted mb-10">{slushMenu.vasosColeccionables.descripcion}</p>
          <div className="grid sm:grid-cols-2 gap-6 items-start">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6 }}
              className="relative aspect-[833/1456] rounded-2xl overflow-hidden border"
              style={{ borderColor: world.theme.border }}
            >
              <Image
                src={slushMenu.vasosColeccionables.afiche}
                alt="Vasos coleccionables TriniSlush 1L y MiniSlush"
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 50vw"
              />
            </motion.div>
            <div className="flex flex-col gap-6">
            {slushMenu.vasosColeccionables.opciones.map((v, i) => (
              <motion.div
                key={v.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.6, delay: (i + 1) * 0.1 }}
                className="rounded-2xl overflow-hidden border flex flex-col"
                style={{ borderColor: world.theme.border, background: world.theme.bgAlt }}
              >
                <div className="p-5 flex-1 flex flex-col gap-4">
                  <div>
                    <div className="text-world-text font-medium text-lg">{v.nombre}</div>
                    <div className="text-sm text-world-text-muted">{v.detalle}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => pickCollectible(`${v.id}-nuevo`)}
                      className="rounded-xl border p-3 text-left transition-colors hover:brightness-125"
                      style={{ borderColor: world.theme.border }}
                    >
                      <div className="text-xs uppercase tracking-wide text-world-text-muted">Vaso nuevo</div>
                      <div className="text-world-text font-medium">{currency.format(v.precioCompra)}</div>
                    </button>
                    <button
                      onClick={() => pickCollectible(`${v.id}-recarga`)}
                      className="rounded-xl border p-3 text-left transition-colors hover:brightness-125"
                      style={{ borderColor: world.theme.accent, background: world.theme.accentSoft }}
                    >
                      <div className="text-xs uppercase tracking-wide" style={{ color: world.theme.accent }}>
                        Recarga
                      </div>
                      <div className="text-world-text font-medium">{currency.format(v.precioRecarga)}</div>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
            </div>
          </div>
        </div>
      </section>

      {/* Arma tu granizado: sabor + tamaño */}
      <section id="arma-tu-granizado" className="relative py-24 px-5 sm:px-10 bg-world-bg-alt scroll-mt-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl text-world-text mb-8">Arma tu granizado</h2>

          <span className="text-xs uppercase tracking-wide text-world-text-muted">1. Elige tus sabores</span>
          <p className="text-sm text-world-text-muted mt-1">Puedes mezclar los que quieras, incluso todos.</p>
          <div className="flex flex-wrap gap-2 mt-3 mb-10">
            {slushMenu.sabores.lista.map((s) => (
              <button
                key={s}
                onClick={() => toggleFlavor(s)}
                aria-pressed={flavors.includes(s)}
                className="rounded-full border px-4 py-2 text-sm transition-colors"
                style={{
                  borderColor: flavors.includes(s) ? world.theme.accent : world.theme.border,
                  background: flavors.includes(s) ? world.theme.accentSoft : "transparent",
                  color: flavors.includes(s) ? world.theme.accent : "var(--world-text)",
                }}
              >
                {flavors.includes(s) ? "✓ " : ""}
                {s}
              </button>
            ))}
          </div>

          <span className="text-xs uppercase tracking-wide text-world-text-muted">2. Elige tu tamaño</span>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-3">
            {cupOptions.map((t) => (
              <button
                key={t.key}
                onClick={() => setSizeKey(t.key)}
                className="rounded-xl border p-2 pb-3 text-center transition-colors flex flex-col items-center"
                style={chipStyle(sizeKey === t.key)}
              >
                <div className="relative w-full h-20 sm:h-24">
                  {t.imagen && (
                    <Image src={t.imagen} alt={`Granizado ${t.label}`} fill className="object-contain" sizes="120px" />
                  )}
                </div>
                <div className="text-world-text font-medium mt-2">{t.label}</div>
                <div className="text-sm" style={{ color: world.theme.accent }}>
                  {currency.format(t.price)}
                </div>
              </button>
            ))}
          </div>

          <span className="block text-xs uppercase tracking-wide text-world-text-muted mt-8">
            …o en vaso coleccionable
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
            {collectibleOptions.map((t) => (
              <button
                key={t.key}
                onClick={() => setSizeKey(t.key)}
                className="rounded-xl border p-3 text-center transition-colors"
                style={chipStyle(sizeKey === t.key)}
              >
                <div className="text-world-text text-sm font-medium">{t.label}</div>
                <div className="text-sm mt-1" style={{ color: world.theme.accent }}>
                  {currency.format(t.price)}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Licores, latas, bebidas y snacks */}
      <section className="relative py-24 px-5 sm:px-10 bg-world-bg">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl text-world-text mb-2">Acompáñalo</h2>
          <p className="text-world-text-muted mb-10 text-sm">{slushMenu.extras.aviso}</p>

          {slushMenu.extras.categorias.map((cat) => (
            <div key={cat.nombre} className="mb-12 last:mb-0">
              <h3 className="text-xs uppercase tracking-wide text-world-text-muted mb-4">{cat.nombre}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {cat.productos.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl border overflow-hidden flex flex-col"
                    style={{ borderColor: world.theme.border, background: world.theme.bgAlt }}
                  >
                    <div className="relative h-36 bg-black/20">
                      <Image src={p.imagen} alt={p.nombre} fill className="object-contain p-3" sizes="200px" />
                    </div>
                    <div className="p-3 flex-1 flex flex-col">
                      <div className="text-world-text text-sm font-medium leading-snug flex-1">{p.nombre}</div>
                      <div className="flex items-center justify-between mt-3 gap-2">
                        <span className="text-sm font-medium" style={{ color: world.theme.accent }}>
                          {currency.format(p.precio)}
                        </span>
                        <button
                          onClick={() => handleAddExtra(p)}
                          className="rounded-full w-8 h-8 flex items-center justify-center text-lg font-medium"
                          style={{ background: world.theme.accent, color: "#0a0a0a" }}
                          aria-label={`Agregar ${p.nombre}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div
          className="fixed bottom-0 inset-x-0 z-30 border-t backdrop-blur-md"
          style={{ borderColor: world.theme.border, background: `${world.theme.bg}ee` }}
        >
          <div className="max-w-4xl mx-auto px-5 sm:px-10 py-4 flex items-center gap-4">
            <div className="flex items-center gap-1.5 rounded-full border px-1" style={{ borderColor: world.theme.border }}>
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-8 h-8 flex items-center justify-center text-world-text-muted" aria-label="Restar">
                −
              </button>
              <span className="text-sm w-5 text-center text-world-text">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="w-8 h-8 flex items-center justify-center text-world-text-muted" aria-label="Sumar">
                +
              </button>
            </div>
            <div className="hidden sm:block text-sm text-world-text-muted flex-1 truncate">
              {flavor && sizeOption ? `${flavor} · ${sizeOption.label}` : "Elige sabor y tamaño"}
            </div>
            <button
              onClick={handleAdd}
              disabled={!canAdd}
              className="rounded-full px-6 py-3 font-medium disabled:opacity-40 whitespace-nowrap ml-auto"
              style={{ background: world.theme.accent, color: "#0a0a0a" }}
            >
              Agregar · {currency.format(unitPrice * qty)}
            </button>
          </div>
        </div>
      </section>

      {/* Ambiente: logo, reel de las sedes y fotos reales del local */}
      <section className="relative py-24 px-5 sm:px-10 bg-world-bg-alt pb-40 overflow-hidden">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="relative mx-auto w-64 sm:w-80 aspect-[3/2]">
              <Image src={slushMenu.ambiente.logo} alt="TriniSlush" fill sizes="320px" className="object-contain" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl text-world-text mt-2">Así se vive TriniSlush</h2>
            <p className="text-world-text-muted mt-2">Prado · Cañaveral · Cabecera</p>
          </div>

          <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6 }}
              className="relative mx-auto w-full max-w-[320px] aspect-[9/16] rounded-[2rem] overflow-hidden border lg:sticky lg:top-24"
              style={{ borderColor: world.theme.border, boxShadow: `0 0 70px ${world.theme.accentSoft}` }}
            >
              <video
                className="absolute inset-0 w-full h-full object-cover"
                src={slushMenu.ambiente.video.src}
                poster={slushMenu.ambiente.video.poster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              />
            </motion.div>

            <div className="columns-2 gap-3 sm:gap-4">
              {slushMenu.ambiente.fotos.map((f, i) => (
                <motion.div
                  key={f.src}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: (i % 2) * 0.08 }}
                  className={`relative mb-3 sm:mb-4 break-inside-avoid rounded-2xl overflow-hidden ${
                    f.vertical ? "aspect-[2/3]" : "aspect-[5/4]"
                  }`}
                >
                  <Image src={f.src} alt={f.alt} fill sizes="(max-width: 1024px) 50vw, 330px" className="object-cover" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <WorldMap world={world} />
      <WorldContactBlock world={world} />
      <WorldFAQ world={world} items={slushFaqs} title="Preguntas frecuentes" subtitle="Todo lo que necesitas saber antes de pedir tu TriniSlush." />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqJsonLd(slushFaqs)) }}
      />
      {/* Espacio para que la barra fija de "agregar" no tape la última pregunta */}
      <div className="h-28 bg-world-bg-alt" aria-hidden="true" />

      <CartFloatingButton world={world} count={cartCount(cart.lines)} onClick={cart.open} />
      <CartDrawer
        world={world}
        isOpen={cart.isOpen}
        onClose={cart.close}
        lines={cart.lines}
        total={cartTotal(cart.lines)}
        notes={cart.notes}
        onNotesChange={cart.setNotes}
        customerName={customerName}
        onCustomerNameChange={setCustomerName}
        customerPhone={customerPhone}
        onCustomerPhoneChange={setCustomerPhone}
        deliveryType={deliveryType}
        onDeliveryTypeChange={setDeliveryType}
        deliveryAddress={deliveryAddress}
        onDeliveryAddressChange={setDeliveryAddress}
        onUpdateQuantity={cart.updateQuantity}
        onRemove={cart.removeLine}
        onCheckout={handleCheckout}
        checkoutDisabled={!world.contact.whatsapp}
        renderLine={(line) => {
          const size = slushSizeText(line.item);
          return (
            <>
              <span className="text-world-text font-medium">{line.item.flavorName}</span>
              {size && <span className="text-world-text-muted"> · {size}</span>}
            </>
          );
        }}
      />
    </>
  );
}
