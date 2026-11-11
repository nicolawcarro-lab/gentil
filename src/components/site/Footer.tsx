import { Link } from "@tanstack/react-router";
import { Instagram, MapPin, MessageCircle } from "lucide-react";
import { Logo } from "./Logo";
import { HOURS, SITE, whatsappLink } from "@/lib/site";

import { useAuth } from "@/hooks/use-auth";

export function Footer() {
  const { isAdmin } = useAuth();
  return (
    <footer className="mt-24 border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-4 font-display text-lg italic text-muted-foreground">“{SITE.slogan}”</p>
        </div>
        <div>
          <h3 className="eyebrow mb-4">Contato</h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-primary" />{SITE.address}</li>
            <li><a className="flex gap-2 hover:text-primary" href={whatsappLink()} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4 text-primary" />{SITE.whatsappDisplay}</a></li>
            <li><a className="flex gap-2 hover:text-primary" href={SITE.instagramUrl} target="_blank" rel="noreferrer"><Instagram className="h-4 w-4 text-primary" />@{SITE.instagram}</a></li>
          </ul>
        </div>
        <div>
          <h3 className="eyebrow mb-4">Horários</h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {HOURS.map((h) => (<li key={h.day}><span className="block text-foreground">{h.day}</span>{h.time}</li>))}
          </ul>
        </div>
        <div>
          <h3 className="eyebrow mb-4">Navegação</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-primary">Início</Link></li>
            <li><Link to="/servicos" className="hover:text-primary">Serviços</Link></li>
            <li><Link to="/profissional" className="hover:text-primary">Profissional</Link></li>
            <li><Link to="/galeria" className="hover:text-primary">Galeria</Link></li>
            <li><Link to="/localizacao" className="hover:text-primary">Localização</Link></li>
            <li><Link to={isAdmin ? "/admin" : "/agendar"} className="hover:text-primary">{isAdmin ? "Painel administrativo" : "Agendar horário"}</Link></li>
            <li><Link to="/privacidade" className="hover:text-primary">Política de privacidade</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Gentil — Barbearia. Todos os direitos reservados.
      </div>
    </footer>
  );
}

export function WhatsAppFloat() {
  return (
    <a href={whatsappLink("Olá, Gentil! Gostaria de mais informações.")} target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp" className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-success text-background shadow-lg transition-transform hover:scale-105">
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}
