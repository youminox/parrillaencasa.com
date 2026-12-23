import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ClientEffects from "@/components/ClientEffects";
import { SITE_NAME, SITE_URL } from "@/lib/content";

const PAGE_CANONICAL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title:
    "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de ParrillaEnCasa.com",
  description:
    "Identidad oficial del propietario, dirección editorial, trayectoria empresarial y contacto directo de ParrillaEnCasa.com, dirigido por Carlos Eden Lingan Borja (Charlie Lingan).",
  alternates: { canonical: PAGE_CANONICAL },
  openGraph: {
    type: "profile",
    locale: "es_US",
    url: PAGE_CANONICAL,
    title:
      "Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de ParrillaEnCasa.com",
    description:
      "Conoce a Carlos Eden Lingan Borja (Charlie Lingan), fundador y titular legal de ParrillaEnCasa.com, la guía en español de parrillas eléctricas de interior y accesorios compatibles.",
  },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${PAGE_CANONICAL}#profilepage`,
  url: PAGE_CANONICAL,
  name: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de ParrillaEnCasa.com",
  inLanguage: "es",
  mainEntity: {
    "@type": "Person",
    "@id": `${SITE_URL}/#carlos`,
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: "Fundador, Propietario Legal y Director Editorial",
    description:
      "Emprendedor digital y constructor de marcas detrás de You Minox, Venzzio y Proflimsa; titular y director editorial de ParrillaEnCasa.com.",
  },
};

const MARCAS_TRAYECTORIA = [
  {
    marca: "You Minox",
    area: "Comercio Electrónico y Proyectos Digitales",
    detalle:
      "Plataforma de desarrollo digital y comercio electrónico enfocada en análisis de productos de consumo, experiencia de compra y contenido útil orientado al comprador real.",
  },
  {
    marca: "Venzzio",
    area: "Construcción de Marca y Posicionamiento",
    detalle:
      "Iniciativa comercial orientada a estándares claros de calidad percibida, durabilidad de producto y comunicación transparente frente a clientes exigentes.",
  },
  {
    marca: "Proflimsa",
    area: "Operaciones, Suministros y Gestión Comercial",
    detalle:
      "Experiencia operativa directa en selección de proveedores, control de calidad de materiales y eficiencia en equipamiento práctico de uso cotidiano.",
  },
];

export default function PropietarioPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />
      <Header variant="dark" />
      <main>
        {/* Variant 3: Culinary Dark Hero + Quick Verification Strip */}
        <section className="hero pt-28 pb-14 sm:pt-32 sm:pb-18">
          <div className="hero-grid" aria-hidden="true" />
          <div className="wrap relative z-10">
            <Breadcrumbs
              dark
              items={[
                { name: "Carlos Eden Lingan Borja", href: "/carlos-eden-lingan-borja/" },
              ]}
            />

            <div className="mt-6 max-w-3xl">
              <span className="chip text-[#fed7aa] mb-5">
                Titularidad Oficial y Transparencia Editorial
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.05]">
                Carlos Eden Lingan Borja{" "}
                <span className="text-gradient block sm:inline">
                  (Charlie Lingan)
                </span>
              </h1>
              <p className="mt-5 text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl">
                Fundador, propietario legal y director editorial responsable de{" "}
                <strong className="text-white">{SITE_NAME}</strong>, portal en español
                especializado en parrillas eléctricas de interior, control de humo en
                departamentos y accesorios compatibles en Amazon Estados Unidos.
              </p>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-3">
              <div className="glass p-4 sm:p-5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#fdba74]">
                  Propietario Legal
                </div>
                <div className="mt-1.5 text-sm font-bold text-white">
                  CARLOS EDEN LINGAN BORJA
                </div>
                <p className="mt-1 text-xs text-white/70">
                  Responsable directo del dominio parrillaencasa.com y su línea editorial.
                </p>
              </div>
              <div className="glass p-4 sm:p-5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#4ade80]">
                  Estándares de Cumplimiento
                </div>
                <div className="mt-1.5 text-sm font-bold text-white">
                  AdSense · Amazon Afiliados · E-E-A-T
                </div>
                <p className="mt-1 text-xs text-white/70">
                  Comparativas independientes con divulgación clara y verificación técnica.
                </p>
              </div>
              <div className="glass p-4 sm:p-5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#fdba74]">
                  Contacto Verificado
                </div>
                <div className="mt-1.5 text-sm font-bold text-white">
                  info@charlielingan.com
                </div>
                <p className="mt-1 text-xs text-white/70">
                  Canal directo para correcciones técnicas, sugerencias y consultas comerciales.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Band 1: Split Editorial Overview (Ownership + Niche Mission) */}
        <section className="py-12 sm:py-16 bg-[#faf8f5] border-b border-[#e7e5e4]">
          <div className="wrap grid gap-7 lg:grid-cols-2">
            <article className="card card-static p-7 sm:p-8 space-y-4">
              <span className="eyebrow">Identidad y Responsabilidad</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#18181b] leading-tight">
                Titularidad editorial y respaldo legal de ParrillaEnCasa.com
              </h2>
              <p className="text-[#27272a] leading-relaxed">
                El sitio web <strong className="text-[#18181b]">parrillaencasa.com</strong> es
                propiedad de{" "}
                <strong className="text-[#18181b]">
                  CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
                </strong>
                , quien actúa como fundador, titular legal y director editorial responsable
                de cada guía, tabla comparativa y recomendación publicada en este portal.
              </p>
              <p className="text-[#27272a] leading-relaxed">
                La estructura informativa y comercial del sitio se rige estrictamente por las
                políticas para editores de <strong className="text-[#18181b]">Google AdSense</strong>,
                el <strong className="text-[#18181b]">Acuerdo Operativo de Amazon Afiliados</strong>{" "}
                y los criterios <strong className="text-[#18181b]">E-E-A-T de Google</strong>{" "}
                (Experiencia, Conocimiento, Autoridad y Confianza). Ningún fabricante paga por
                alterar nuestros veredictos ni ocultar desventajas reales como humo excesivo o
                placas difíciles de lavar.
              </p>
            </article>

            <article className="card card-static p-7 sm:p-8 space-y-4">
              <span className="eyebrow">Propósito Real del Proyecto</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#18181b] leading-tight">
                Por qué nació ParrillaEnCasa.com para elegir parrillas eléctricas de interior
              </h2>
              <p className="text-[#27272a] leading-relaxed">
                Quienes viven en departamentos o casas sin jardín suelen enfrentar dudas muy
                concretas al revisar el catálogo de Amazon Estados Unidos: si una parrilla
                realmente reduce el humo en una cocina cerrada, cuántas hamburguesas o pechugas
                caben a la vez en su superficie útil, cuánto espacio exige en la encimera al
                abrirse y si las placas se desmontan sin esfuerzo para ir al lavavajillas.
              </p>
              <p className="text-[#27272a] leading-relaxed">
                {SITE_NAME} existe para resolver esas decisiones con datos claros y honestos,
                comparando modelos de{" "}
                <strong className="text-[#18181b]">
                  George Foreman, Cuisinart, Hamilton Beach y Ninja
                </strong>{" "}
                por precio, dimensiones reales, porciones simultáneas y facilidad de limpieza,
                junto a guías prácticas sobre voltaje (110V frente a 220V), pinzas con puntas
                de silicona, termómetros digitales y placas de repuesto compatibles que ayudan
                a ahorrar tiempo y evitar compras equivocadas.
              </p>
            </article>
          </div>
        </section>

        {/* Band 2: Horizontal 3-Column Business Trajectory Cards */}
        <section className="py-12 sm:py-16 bg-white">
          <div className="wrap">
            <div className="max-w-3xl">
              <span className="eyebrow">Credencial Empresarial</span>
              <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-[#18181b] leading-tight">
                Trayectoria empresarial que sostiene nuestras comparativas de parrillas
              </h2>
              <p className="mt-4 text-[#52525b] leading-relaxed">
                Detrás de cada análisis de {SITE_NAME} hay un emprendedor digital dedicado a
                construir marcas consolidadas y proyectos propios orientados a resolver
                necesidades reales del hogar y el comercio moderno. Como referencias de su
                recorrido empresarial figuran tres marcas desarrolladas con enfoque práctico:
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {MARCAS_TRAYECTORIA.map((item) => (
                <div
                  key={item.marca}
                  className="card card-static p-6 border-t-4 border-t-[#ea580c] bg-[#faf8f5]/70 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xl font-extrabold text-[#18181b]">
                        {item.marca}
                      </span>
                      <span className="rounded-full bg-[#ffedd5] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#c2410c]">
                        Marca Propia
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-bold uppercase tracking-wide text-[#334155]">
                      {item.area}
                    </p>
                    <p className="mt-3 text-sm text-[#52525b] leading-relaxed">
                      {item.detalle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 3: Founder Hub Reference (Single Dofollow Link) + Official Contact Card */}
        <section className="pb-6 pt-4 bg-white">
          <div className="wrap grid gap-7 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 rounded-[22px] border border-[#e7e5e4] bg-[#faf8f5] p-7 sm:p-8 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="eyebrow">Sitio Personal Oficial</span>
                <h2 className="text-2xl font-extrabold text-[#18181b] leading-snug">
                  Perfil oficial del fundador detrás de ParrillaEnCasa.com
                </h2>
                <p className="text-[#27272a] leading-relaxed">
                  Si deseas conocer en mayor profundidad el portafolio de medios digitales,
                  la visión de emprendimiento y los distintos proyectos editoriales y
                  comerciales impulsados por el responsable de {SITE_NAME}, puedes visitar la
                  web oficial de{" "}
                  <a
                    href="https://charlielingan.com"
                    target="_blank"
                    rel="noopener"
                    className="font-bold text-[#c2410c] underline decoration-[#ea580c]/50 underline-offset-4 hover:text-[#ea580c]"
                  >
                    Charlie Lingan
                  </a>
                  , donde centraliza su trayectoria profesional y novedades empresariales.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#e7e5e4] flex flex-wrap gap-4 text-xs font-semibold text-[#52525b]">
                <Link href="/politica-editorial/" className="hover:text-[#c2410c] underline">
                  Ver política editorial
                </Link>
                <Link href="/divulgacion-de-afiliados/" className="hover:text-[#c2410c] underline">
                  Ver divulgación de afiliados
                </Link>
                <Link href="/aviso-legal/" className="hover:text-[#c2410c] underline">
                  Ver aviso legal
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-[22px] bg-[#18181b] text-white p-7 sm:p-8 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#fdba74]">
                  Atención Directa al Lector
                </span>
                <h2 className="text-2xl font-extrabold text-white leading-snug">
                  Consultas sobre parrillas eléctricas y contacto directo con ParrillaEnCasa.com
                </h2>
                <p className="text-sm text-white/80 leading-relaxed">
                  ¿Encontraste un cambio de modelo en George Foreman, Cuisinart, Hamilton Beach
                  o Ninja, necesitas sugerir una corrección editorial sobre medidas o repuestos,
                  o deseas presentar una propuesta comercial para {SITE_NAME}? Escribe
                  directamente a nuestro correo oficial:
                </p>
              </div>
              <div className="mt-6 rounded-2xl border border-white/15 bg-white/[0.06] p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-white/60">
                  Correo Electrónico Oficial
                </div>
                <a
                  href="mailto:info@charlielingan.com"
                  className="mt-1.5 inline-block text-xl font-extrabold text-[#fdba74] hover:text-white underline underline-offset-4 transition-colors break-all"
                >
                  info@charlielingan.com
                </a>
                <p className="mt-2 text-xs text-white/65">
                  Atendemos dudas de lectores, avisos de actualización técnica y consultas
                  profesionales relacionadas con ParrillaEnCasa.com.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ClientEffects stickyBar={false} />
    </>
  );
}
