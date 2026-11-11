import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Instagram, Menu, User, X, LogOut, Shield } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { SITE } from "@/lib/site";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

const NAV = [
  { to: "/", label: "Início" },
  { to: "/servicos", label: "Serviços" },
  { to: "/profissional", label: "Profissional" },
  { to: "/galeria", label: "Galeria" },
  { to: "/localizacao", label: "Localização" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    setOpen(false);
    navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4">
        <Link to={isAdmin ? "/admin" : "/"} aria-label={isAdmin ? "Gentil — painel" : "Gentil — início"} onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav className="hidden items-center gap-4 xl:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="text-sm uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:text-primary" activeProps={{ className: "text-primary" }} activeOptions={{ exact: true }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 xl:flex">
          <a href={SITE.instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram" className="p-2 text-muted-foreground hover:text-primary">
            <Instagram className="h-5 w-5" />
          </a>
          {isAdmin && (
            <Button asChild variant="ghost" size="sm"><Link to="/admin"><Shield className="h-4 w-4" />Painel</Link></Button>
          )}
          {user ? (
            <>
              {!isAdmin && <Button asChild variant="ghost" size="sm"><Link to="/minha-conta"><User className="h-4 w-4" />Minha conta</Link></Button>}
              <Button variant="ghost" size="icon" onClick={signOut} aria-label="Sair"><LogOut className="h-4 w-4" /></Button>
            </>
          ) : (
            <Button asChild variant="ghost" size="sm"><Link to="/auth"><User className="h-4 w-4" />Entrar</Link></Button>
          )}
          {!isAdmin && <Button asChild><Link to="/agendar">Agendar horário</Link></Button>}
        </div>
        <button className="p-2 xl:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Fechar menu" : "Abrir menu"}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-border bg-background xl:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col px-4 py-4">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="border-b border-border/50 py-3 text-base uppercase tracking-[0.12em] text-muted-foreground" activeProps={{ className: "text-primary" }} activeOptions={{ exact: true }}>
                {n.label}
              </Link>
            ))}
            {isAdmin && <Link to="/admin" onClick={() => setOpen(false)} className="border-b border-border/50 py-3 uppercase tracking-[0.12em] text-muted-foreground">Painel administrativo</Link>}
            {user ? (
              <>
                {!isAdmin && <Link to="/minha-conta" onClick={() => setOpen(false)} className="border-b border-border/50 py-3 uppercase tracking-[0.12em] text-muted-foreground">Minha conta</Link>}
                <button onClick={signOut} className="border-b border-border/50 py-3 text-left uppercase tracking-[0.12em] text-muted-foreground">Sair</button>
              </>
            ) : (
              <Link to="/auth" onClick={() => setOpen(false)} className="border-b border-border/50 py-3 uppercase tracking-[0.12em] text-muted-foreground">Entrar / Criar conta</Link>
            )}
            <div className="mt-4 flex items-center gap-3">
              {!isAdmin && <Button asChild className="h-12 flex-1"><Link to="/agendar" onClick={() => setOpen(false)}>Agendar horário</Link></Button>}
              <a href={SITE.instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram" className="flex h-12 w-12 items-center justify-center border border-border text-primary">
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
