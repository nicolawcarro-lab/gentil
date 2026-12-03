export const SITE = {
  name: "Gentil",
  barber: "Gentil de Jesus Nunes",
  years: 30,
  slogan: "O Senhor é o meu pastor, nada me faltará",
  address: "Rua José Bruni, PRIME 600 — Novo Centro, Itu, SP",
  instagram: "gentildejesusnunes",
  instagramUrl: "https://instagram.com/gentildejesusnunes",
  whatsapp: "5511971422064",
  whatsappDisplay: "(11) 97142-2064",
  mapsQuery: "Rua José Bruni, Prime 600, Novo Centro, Itu - SP",
};

export const mapsRouteUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(SITE.mapsQuery)}`;
export const mapsEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(SITE.mapsQuery)}&output=embed`;

export function whatsappLink(message?: string) {
  return `https://wa.me/${SITE.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export const HOURS = [
  { day: "Terça a sábado", time: "08:00 – 11:00 · 12:30 – 19:00" },
  { day: "Segunda e domingo", time: "Fechado" },
];

export const TZ = "America/Sao_Paulo";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const money = (v: number | string | null | undefined) => brl.format(Number(v ?? 0));

export function fmtDate(iso: string | Date, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "2-digit", month: "long", year: "numeric" }) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, ...opts }).format(new Date(iso));
}
export function fmtShortDate(iso: string | Date) {
  return fmtDate(iso, { day: "2-digit", month: "2-digit", year: "numeric" });
}
export function fmtTime(iso: string | Date) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
}
/** yyyy-mm-dd of an instant in São Paulo */
export function spDateKey(d: string | Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(d));
}
/** São Paulo has no DST since 2019 (UTC-03:00). */
export function spToIso(dateKey: string, time = "00:00") {
  return new Date(`${dateKey}T${time}:00-03:00`).toISOString();
}
export function addDays(dateKey: string, n: number) {
  const d = new Date(`${dateKey}T12:00:00-03:00`);
  d.setUTCDate(d.getUTCDate() + n);
  return spDateKey(d);
}
export function weekday(dateKey: string) {
  return new Date(`${dateKey}T12:00:00-03:00`).getUTCDay(); // 0=Sun
}
export function isWorkday(dateKey: string) {
  const w = weekday(dateKey);
  return w >= 2 && w <= 6;
}
export function startOfWeekKey(dateKey: string) {
  const w = weekday(dateKey); // week starts Monday
  return addDays(dateKey, -((w + 6) % 7));
}
export function startOfMonthKey(dateKey: string) {
  return `${dateKey.slice(0, 8)}01`;
}
export function nextMonthKey(dateKey: string) {
  const y = Number(dateKey.slice(0,4));
  const m = Number(dateKey.slice(5,7));
  return m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
}
export function durationLabel(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h${m ? ` ${m}min` : ""}` : `${m} min`;
}

export const STATUS_LABEL: Record<string, string> = {
  confirmed: "Confirmado",
  completed: "Concluído",
  cancelled: "Cancelado",
  no_show: "Não compareceu",
};
export const METHOD_LABEL: Record<string, string> = {
  pix: "Pix",
  cash: "Dinheiro",
  credit_card: "Cartão de crédito",
  debit_card: "Cartão de débito",
};

export const LOYALTY_GOAL = 10;
export const LOYALTY_REWARD = 40;

export function loyaltyMessage(completed: number, available: number) {
  if (available > 0) return `Parabéns! Você ganhou R$ ${LOYALTY_REWARD} de desconto no próximo atendimento.`;
  const done = completed % LOYALTY_GOAL;
  const left = LOYALTY_GOAL - done;
  return `Você já completou ${done} de ${LOYALTY_GOAL} atendimentos. Faltam ${left} para ganhar R$ ${LOYALTY_REWARD} de desconto!`;
}

/** Final price after a loyalty discount, never negative. */
export function priceAfterDiscount(price: number, discount: number) {
  return Math.max(0, Math.round((price - discount) * 100) / 100);
}

export function errMsg(e: unknown) {
  if (e && typeof e === "object" && "message" in e) return String((e as { message: string }).message);
  return "Ocorreu um erro. Tente novamente.";
}

export const signedInHome = (isAdmin: boolean) => isAdmin ? '/admin' as const : '/minha-conta' as const;
export const canBook = (isAdmin: boolean) => !isAdmin;

export function displayDateKey(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value.split('-').reverse().join('/') : '';
}
export function parsePortugueseDate(value: string) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return '';
  const [day, month, year] = value.split('/');
  const key = `${year}-${month}-${day}`;
  const date = new Date(`${key}T12:00:00Z`);
  return Number(year) >= 1 && !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10) === key ? key : '';
}
export function parse24HourTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : '';
}

/** Published Lovable address that serves uploaded photos for copies of the site hosted elsewhere (GitHub Pages). */
export const PUBLISHED_ORIGIN = "https://one-prompt-site-studio.lovable.app";

/** True when the site is built to live under a sub-folder, as on GitHub Pages (/gentil/). */
const HOSTED_IN_SUBFOLDER = import.meta.env.BASE_URL !== "/";

/** Same-site media paths (/__l5e/..., /foto-galeria/...) only exist on Lovable hosting; point them there elsewhere. */
export function mediaUrl(src: string) {
  return HOSTED_IN_SUBFOLDER && src.startsWith("/") && !src.startsWith("//") ? PUBLISHED_ORIGIN + src : src;
}

/** Absolute address of a page of this site, including the sub-folder when hosted on GitHub Pages. */
export function appUrl(path = "") {
  return window.location.origin + import.meta.env.BASE_URL + path.replace(/^\/+/, "");
}
