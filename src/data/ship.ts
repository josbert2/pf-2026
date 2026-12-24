import type { Lang } from "../lib/i18n";

/**
 * What I'm building right now (/ship). Each project shows its brand piece
 * (public/ship/<id>-tira.webp, and <id>-cuadrado.webp when opened), made with
 * the tira-de-marca engine from the project's own logo.
 */
export type ShipProject = {
  id: string;
  name: string;
  url?: string;
  copy: Record<Lang, { kind: string; description: string }>;
};

export const SHIP: ShipProject[] = [
  {
    id: "hanami",
    name: "Hanami",
    copy: {
      en: {
        kind: "Desktop app · UI library",
        description: "Formerly Workspaces: the desktop app where I run Claude Code across all my projects, plus Hanami UI, its component library on ui-sdk.",
      },
      es: {
        kind: "App de escritorio · librería de UI",
        description: "Antes Workspaces: la app de escritorio donde corro Claude Code en todos mis proyectos, más Hanami UI, su librería de componentes sobre ui-sdk.",
      },
    },
  },
  {
    id: "wasin",
    name: "Wasin",
    copy: {
      en: { kind: "SaaS", description: "AI agents for WhatsApp, Instagram and email, with a shared inbox, funnels and customer service." },
      es: { kind: "SaaS", description: "Agentes de IA para WhatsApp, Instagram y correo, con bandeja compartida, funnels y atención al cliente." },
    },
  },
  {
    id: "fynup",
    name: "Fynup",
    copy: {
      en: { kind: "ERP · POS", description: "ERP and point of sale for small businesses in Chile." },
      es: { kind: "ERP · punto de venta", description: "ERP y punto de venta para pymes en Chile." },
    },
  },
  {
    id: "orbe",
    name: "Orbe CRM",
    copy: {
      en: { kind: "CRM", description: "Every conversation in one inbox, an AI agent that answers for the business, and each chat turned into a sale." },
      es: { kind: "CRM", description: "Todas las conversaciones en una bandeja, un agente IA que contesta por el negocio y cada chat convertido en venta." },
    },
  },
  {
    id: "gourm",
    name: "Gourm",
    url: "https://gourm.josbert.dev",
    copy: {
      en: { kind: "SaaS for restaurants", description: "Multi-location SaaS for restaurants in Chile: floor, POS, kitchen, delivery, online store and cash register in one system." },
      es: { kind: "SaaS para restaurantes", description: "SaaS multi-local para restaurantes en Chile: salón, punto de venta, cocina, delivery, tienda online y caja en un solo sistema." },
    },
  },
  {
    id: "sinapsa",
    name: "Sinapsa",
    copy: {
      en: { kind: "API · gateway", description: "Multi-company omnichannel gateway for Meta: one API and webhooks for WhatsApp, Instagram and Messenger." },
      es: { kind: "API · pasarela", description: "Pasarela omnicanal multi-empresa para Meta: una API y webhooks para WhatsApp, Instagram y Messenger." },
    },
  },
  {
    id: "mochi",
    name: "Mochi",
    copy: {
      en: { kind: "Browser", description: "A lightweight browser built with Tauri, with an agent that drives your tabs through Claude Code." },
      es: { kind: "Navegador", description: "Un navegador liviano hecho con Tauri, con un agente que maneja tus pestañas usando Claude Code." },
    },
  },
];
