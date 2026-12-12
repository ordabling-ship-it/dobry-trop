import Link from "next/link";
import { ArrowUpRight, CircleAlert, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

export function PageIntro({ label, title, description, children }: { label?: string; title: string; description?: string; children?: ReactNode }) {
  return <div className="page-intro"><div><div className="intro-rule" aria-hidden="true" />{label && <p className="context-label">{label}</p>}<h1>{title}</h1>{description && <p className="lead">{description}</p>}</div>{children && <div className="page-intro-action">{children}</div>}</div>;
}
export function SectionHeading({ title, description, href, link }: { title: string; description?: string; href?: string; link?: string }) {
  return <div className="section-heading"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{href && link && <Link className="text-link" href={href}>{link}<ArrowUpRight size={17} aria-hidden="true" /></Link>}</div>;
}
export function EmptyState({ title, description, href, action }: { title: string; description: string; href?: string; action?: string }) {
  return <div className="empty-state"><span className="empty-mark" aria-hidden="true">✳</span><h3>{title}</h3><p>{description}</p>{href && action && <Link className="button button-secondary" href={href}>{action}</Link>}</div>;
}
export function LoadState() { return <div className="load-state" role="status"><LoaderCircle size={23} className="spin" aria-hidden="true" /> Wczytywanie danych…</div>; }
export function ErrorState({ message, retry }: { message: string; retry?: () => void }) { return <div className="error-state" role="alert"><CircleAlert size={20} aria-hidden="true" /><div><strong>Nie udało się wczytać danych</strong><p>{message}</p>{retry && <button className="text-link" type="button" onClick={retry}>Spróbuj ponownie</button>}</div></div>; }
export function Notice({ message, kind = "success" }: { message: string; kind?: "success" | "error" }) { return <p className={`notice notice-${kind}`} role={kind === "error" ? "alert" : "status"}>{message}</p>; }
export function Field({ label, name, children, hint }: { label: string; name: string; children: ReactNode; hint?: string }) { return <div className="field"><label htmlFor={name}>{label}</label>{children}{hint && <small id={`${name}-hint`}>{hint}</small>}</div>; }
export function AuthPrompt({ description = "Zaloguj się, aby przejść dalej." }: { description?: string }) { return <EmptyState title="Najpierw zaloguj się" description={description} href="/logowanie" action="Przejdź do logowania" />; }
