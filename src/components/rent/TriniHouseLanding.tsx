"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { worlds } from "@/lib/brands";
import { useRevealWorld } from "@/hooks/useRevealWorld";
import house from "@/data/trini-house.json";
import WorldNav from "@/components/world/WorldNav";
import WorldContactBlock from "@/components/world/WorldContactBlock";
import WorldFAQ from "@/components/world/WorldFAQ";
import { buildFaqJsonLd } from "@/lib/metadata";
import { rentFaqs } from "@/data/faqs";

const world = worlds.rent;
const CATEGORIES = ["Todo", "Exteriores", "Interiores", "Diversión"] as const;
type Category = (typeof CATEGORIES)[number];

/**
 * Pagina de Trini House 100% estatica (fotos/video/datos en
 * src/data/trini-house.json). No depende de Redis: la reserva se hace
 * por WhatsApp con un mensaje armado desde el formulario.
 */
export default function TriniHouseLanding() {
  useRevealWorld();
  const [category, setCategory] = useState<Category>("Todo");
  const [lightbox, setLightbox] = useState<number | null>(null);

  const photos = useMemo(
    () => (category === "Todo" ? house.galeria : house.galeria.filter((p) => p.categoria === category)),
    [category]
  );

  return (
    <>
      <WorldNav world={world} />
      <Hero />

      {/* Lo que tiene la casa */}
      <section className="relative py-24 px-5 sm:px-10 bg-world-bg">
        <div className="max-w-6xl mx-auto">
          <SectionTitle eyebrow="La casa" title="Todo lo que necesitas para el parche" />
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {house.destacados.map((d, i) => (
              <motion.div
                key={d.titulo}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: (i % 3) * 0.08 }}
                className="group relative aspect-[3/4] sm:aspect-[4/5] rounded-2xl overflow-hidden border"
                style={{ borderColor: world.theme.border }}
              >
                <Image
                  src={d.imagen}
                  alt={d.titulo}
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: `linear-gradient(0deg, ${world.theme.bg} 0%, rgba(0,0,0,0.25) 45%, transparent 70%)` }}
                />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                  <h3 className="font-display text-base sm:text-xl text-world-text">{d.titulo}</h3>
                  <p className="text-xs sm:text-sm text-world-text-muted mt-1 leading-snug">{d.texto}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <VideoTour />

      {/* Galeria */}
      <section id="galeria" className="relative py-24 px-5 sm:px-10 bg-world-bg scroll-mt-10">
        <div className="max-w-6xl mx-auto">
          <SectionTitle eyebrow="Galería" title="Conoce cada rincón" />
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className="rounded-full border px-4 py-2 text-sm transition-colors"
                style={{
                  borderColor: category === c ? world.theme.accent : world.theme.border,
                  background: category === c ? world.theme.accentSoft : "transparent",
                  color: category === c ? world.theme.accent : "var(--world-text)",
                }}
              >
                {c}
              </button>
            ))}
          </div>

          <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            <AnimatePresence mode="popLayout">
              {photos.map((p, i) => (
                <motion.button
                  layout
                  key={p.src}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35 }}
                  onClick={() => setLightbox(i)}
                  className={`group relative overflow-hidden rounded-xl sm:rounded-2xl ${
                    i === 0 ? "col-span-2 row-span-2 aspect-square sm:aspect-[3/4]" : "aspect-[3/4]"
                  }`}
                  aria-label={`Ver foto: ${p.alt}`}
                >
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    sizes={i === 0 ? "(max-width: 640px) 100vw, 50vw" : "(max-width: 640px) 50vw, 25vw"}
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <ReservationForm />
      <WorldContactBlock world={world} />
      <WorldFAQ world={world} items={rentFaqs} title="Preguntas frecuentes" subtitle="Todo lo que necesitas saber antes de reservar Trini House." />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqJsonLd(rentFaqs)) }}
      />

      <Lightbox photos={photos} index={lightbox} onChange={setLightbox} />
    </>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="text-center mb-12">
      <div className="uppercase tracking-[0.25em] text-xs mb-3" style={{ color: world.theme.accent }}>
        {eyebrow}
      </div>
      <h2 className="font-display text-3xl sm:text-4xl text-world-text">{title}</h2>
    </div>
  );
}

/** Portada: foto de la piscina de noche con el letrero, a pantalla completa. */
function Hero() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-world-bg flex items-end">
      <Image
        src="/media/rent/house/portada.webp"
        alt="Piscina de Trini House de noche con el letrero de neón"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[50%_45%]"
      />
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(0deg, ${world.theme.bg} 4%, rgba(0,0,0,0.35) 45%, rgba(0,0,0,0.1) 75%, rgba(0,0,0,0.35) 100%)` }}
      />
      {/* En pantallas anchas el texto queda a la izquierda: oscurecer ese lado para que se lea. */}
      <div
        className="absolute inset-0 hidden sm:block"
        style={{ background: `linear-gradient(90deg, ${world.theme.bg}e6 0%, ${world.theme.bg}99 30%, transparent 60%)` }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-10 pb-16 sm:pb-20"
      >
        <div className="uppercase tracking-[0.3em] text-xs mb-4" style={{ color: world.theme.accent }}>
          Universo Trinity
        </div>
        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-world-text leading-[0.95] mb-5">Trini House</h1>
        <p className="text-world-text/85 text-base sm:text-lg max-w-md mb-8 leading-relaxed">
          Piscina con tobogán, zona de juegos, kioscos entre palmeras y espacios amplios para compartir con tu
          gente. Una casa completa solo para tu grupo.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="#reservar"
            className="inline-flex items-center justify-center rounded-full px-7 py-3.5 font-medium"
            style={{ background: world.theme.accent, color: "#0a0a0a" }}
          >
            Reservar
          </a>
          <a
            href="#recorrido"
            className="inline-flex items-center justify-center rounded-full px-7 py-3.5 font-medium border text-world-text backdrop-blur-sm bg-black/20"
            style={{ borderColor: world.theme.border }}
          >
            Ver el recorrido
          </a>
        </div>
      </motion.div>
    </section>
  );
}

/** Video vertical del recorrido, junto a un texto corto. Arranca solo (sin audio). */
function VideoTour() {
  return (
    <section id="recorrido" className="relative py-24 px-5 sm:px-10 bg-world-bg-alt scroll-mt-10 overflow-hidden">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <div className="text-center lg:text-left order-2 lg:order-1">
          <div className="uppercase tracking-[0.25em] text-xs mb-3" style={{ color: world.theme.accent }}>
            Recorrido
          </div>
          <h2 className="font-display text-3xl sm:text-4xl text-world-text mb-4">Vívela antes de llegar</h2>
          <p className="text-world-text-muted leading-relaxed max-w-md mx-auto lg:mx-0 mb-8">
            Dale un vistazo a la casa: la piscina con el tobogán, la zona de juegos, la sala y cada espacio
            pensado para pasarla bien con tu grupo.
          </p>
          <a
            href="#reservar"
            className="inline-flex items-center justify-center rounded-full px-7 py-3.5 font-medium"
            style={{ background: world.theme.accent, color: "#0a0a0a" }}
          >
            Quiero reservar
          </a>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="order-1 lg:order-2 relative mx-auto w-full max-w-[340px] aspect-[9/16] rounded-[2rem] overflow-hidden border"
          style={{ borderColor: world.theme.border, boxShadow: `0 0 80px ${world.theme.accentSoft}` }}
        >
          <video
            className="absolute inset-0 w-full h-full object-cover"
            src={house.video.src}
            poster={house.video.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        </motion.div>
      </div>
    </section>
  );
}

function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function ReservationForm() {
  const [nombre, setNombre] = useState("");
  const [llegada, setLlegada] = useState("");
  const [salida, setSalida] = useState("");
  const [personas, setPersonas] = useState(10);
  const [comentarios, setComentarios] = useState("");
  const minDate = todayISO();
  const canSend = Boolean(nombre.trim() && llegada && salida && salida >= llegada);

  function enviar() {
    if (!canSend || !world.contact.whatsapp) return;
    // Sin emojis: wa.me corrompe la mayoria de emojis del texto.
    const msg =
      `Hola! Quiero reservar Trini House.\n\n` +
      `Nombre: ${nombre.trim()}\n` +
      `Llegada: ${llegada}\n` +
      `Salida: ${salida}\n` +
      `Personas: ${personas}\n` +
      (comentarios.trim() ? `Comentarios: ${comentarios.trim()}\n` : "") +
      `\nMe confirman disponibilidad y precio?`;
    window.open(`https://wa.me/${world.contact.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
  }

  const field = "w-full rounded-xl border bg-transparent px-4 py-3 text-world-text placeholder:text-world-text-muted/60 outline-none focus:border-[var(--world-accent)]";
  const fieldStyle = { borderColor: world.theme.border, colorScheme: "dark" as const };

  return (
    <section id="reservar" className="relative py-24 px-5 sm:px-10 bg-world-bg-alt scroll-mt-10">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-16 items-center">
        <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border hidden lg:block" style={{ borderColor: world.theme.border }}>
          <Image src="/media/rent/house/piscina-panoramica.webp" alt="Piscina de Trini House" fill sizes="40vw" className="object-cover" />
        </div>

        <div>
          <div className="uppercase tracking-[0.25em] text-xs mb-3" style={{ color: world.theme.accent }}>
            Reservas
          </div>
          <h2 className="font-display text-3xl sm:text-4xl text-world-text mb-3">Aparta tus fechas</h2>
          <p className="text-world-text-muted mb-8">
            Cuéntanos cuándo vienes y cuántos son. Te respondemos por WhatsApp con disponibilidad y precio.
          </p>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="sm:col-span-2 block">
              <span className="text-xs uppercase tracking-wide text-world-text-muted">Nombre</span>
              <input className={`${field} mt-2`} style={fieldStyle} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre" />
            </label>
            <label className="block">
              <span className="text-xs uppercase tracking-wide text-world-text-muted">Llegada</span>
              <input
                type="date"
                className={`${field} mt-2`}
                style={fieldStyle}
                min={minDate}
                value={llegada}
                onChange={(e) => {
                  setLlegada(e.target.value);
                  if (salida && e.target.value > salida) setSalida(e.target.value);
                }}
              />
            </label>
            <label className="block">
              <span className="text-xs uppercase tracking-wide text-world-text-muted">Salida</span>
              <input type="date" className={`${field} mt-2`} style={fieldStyle} min={llegada || minDate} value={salida} onChange={(e) => setSalida(e.target.value)} />
            </label>
            <div className="sm:col-span-2">
              <span className="text-xs uppercase tracking-wide text-world-text-muted">Personas</span>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex items-center gap-1.5 rounded-full border px-1" style={{ borderColor: world.theme.border }}>
                  <button onClick={() => setPersonas((p) => Math.max(1, p - 1))} className="w-10 h-10 flex items-center justify-center text-world-text-muted text-lg" aria-label="Menos personas">
                    −
                  </button>
                  <span className="w-8 text-center text-world-text font-medium">{personas}</span>
                  <button onClick={() => setPersonas((p) => p + 1)} className="w-10 h-10 flex items-center justify-center text-world-text-muted text-lg" aria-label="Más personas">
                    +
                  </button>
                </div>
              </div>
            </div>
            <label className="sm:col-span-2 block">
              <span className="text-xs uppercase tracking-wide text-world-text-muted">Comentarios (opcional)</span>
              <textarea
                className={`${field} mt-2 min-h-24 resize-y`}
                style={fieldStyle}
                value={comentarios}
                onChange={(e) => setComentarios(e.target.value)}
                placeholder="Celebración, pasadía, mascotas…"
              />
            </label>
          </div>

          <button
            onClick={enviar}
            disabled={!canSend || !world.contact.whatsapp}
            className="mt-6 w-full rounded-full px-6 py-4 font-medium disabled:opacity-40"
            style={{ background: world.theme.accent, color: "#0a0a0a" }}
          >
            Consultar por WhatsApp
          </button>
        </div>
      </div>
    </section>
  );
}

function Lightbox({
  photos,
  index,
  onChange,
}: {
  photos: { src: string; alt: string }[];
  index: number | null;
  onChange: (i: number | null) => void;
}) {
  const go = useCallback(
    (delta: number) => {
      if (index === null) return;
      onChange((index + delta + photos.length) % photos.length);
    },
    [index, photos.length, onChange]
  );

  useEffect(() => {
    if (index === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onChange(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, go, onChange]);

  const photo = index !== null ? photos[index] : null;

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center"
          onClick={() => onChange(null)}
        >
          <div className="relative w-full h-full max-w-3xl max-h-[88svh] m-4" onClick={(e) => e.stopPropagation()}>
            <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-contain" />
          </div>
          <button onClick={() => onChange(null)} className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 text-white text-xl" aria-label="Cerrar">
            ×
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white text-xl"
            aria-label="Anterior"
          >
            ‹
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white text-xl"
            aria-label="Siguiente"
          >
            ›
          </button>
          <div className="absolute bottom-5 inset-x-0 text-center text-sm text-white/70">
            {photo.alt} · {index! + 1}/{photos.length}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
