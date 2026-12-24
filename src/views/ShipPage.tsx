import { motion } from "motion/react";
import TopNav from "../components/TopNav";
import LeftSidebar from "../components/LeftSidebar";
import RightSidebar from "../components/RightSidebar";
import FooterSection from "../components/FooterSection";
import ShipCarousel from "../components/ship/ShipCarousel";
import { SHIP } from "../data/ship";
import { PageHead, useLang } from "../lib/i18n";

export default function ShipPage() {
  const lang = useLang();
  const es = lang === "es";
  return (
    <div className="min-h-screen relative font-mono overflow-hidden flex flex-col">
      <PageHead
        path="/ship"
        title={es ? "En qué estoy trabajando — josbert" : "Shipping now — josbert"}
        description={
          es
            ? "Los productos que estoy construyendo ahora: Hanami, Wasin, Fynup, Orbe CRM, Gourm, Sinapsa y Mochi."
            : "The products I'm building right now: Hanami, Wasin, Fynup, Orbe CRM, Gourm, Sinapsa and Mochi."
        }
      />

      <div className="flex w-full flex-1 justify-between relative z-10">
        <LeftSidebar />

        <main className="mt-40 mb-24 flex flex-col items-center z-10 mx-auto w-full max-w-5xl px-4">
          <div className="mt-8 md:mt-0 w-full max-w-5xl">
            <TopNav />
          </div>

          <motion.header
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-20 w-full text-paper"
          >
            <h1 className="text-[34px] md:text-[44px] leading-[1.05]" style={{ fontFamily: '"Awesome Serif Regular", serif' }}>
              {es ? "En qué estoy trabajando" : "Shipping now"}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed opacity-70" style={{ marginTop: 20 }}>
              {es
                ? "Los productos que tengo en marcha. Cada pieza sale del logo real de la marca. Arrastra para recorrer y haz clic para abrir."
                : "What I have in progress. Each piece is made from the brand's real logo. Drag to browse, click to open."}
            </p>
          </motion.header>

          <div className="mt-10 w-full">
            <ShipCarousel />
          </div>

          <ul className="mt-16 w-full grid gap-x-10 gap-y-8 md:grid-cols-2 text-paper">
            {SHIP.map((p) => (
              <li key={p.id} className="border-t border-paper/15 pt-4">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-lg">{p.name}</h2>
                  <span className="text-xs opacity-60">{p.copy[lang].kind}</span>
                </div>
                <p className="mt-2 text-sm opacity-75 leading-relaxed">{p.copy[lang].description}</p>
                {p.url && (
                  <a href={p.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-accent-red hover:underline">
                    {p.url.replace(/^https?:\/\//, "")} ↗
                  </a>
                )}
              </li>
            ))}
          </ul>
        </main>

        <RightSidebar />
      </div>

      <FooterSection />
    </div>
  );
}
