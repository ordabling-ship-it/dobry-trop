"use client";

import Link from "next/link";
import { useResource, type User } from "@/components/api";
import { PageIntro, SectionHeading } from "@/components/ui";

export default function DashboardPage() {
  const { data } = useResource<{ user: User; dogs: Array<{ id: string; name: string }>; stats: { points?: number; walks?: number } }>("/api/me");
  const user = data?.user ?? null;
  return (
    <main className="shell page-wrap">
      <PageIntro
        label="Moje konto"
        title="Tu dzieją się ważne sprawy."
        description="Twoje psy, rezerwacje i ślady punktów w jednym miejscu."
      />
      <div className="surface panel">
        <div className="split-even">
          <div>
            <p className="context-label" style={{ color: "var(--sage)" }}>
              Twój profil
            </p>
            <h2
              style={{
                fontFamily: "Georgia,'Times New Roman',serif",
                fontWeight: 400,
                fontSize: 40,
                letterSpacing: "-.03em",
                color: "var(--deep)",
                margin: "0 0 12px",
              }}
            >
              {user?.name}
            </h2>
            <p style={{ color: "var(--muted)" }}>{user?.email}</p>
            <p style={{ color: "var(--muted)" }}>
              {user
                ? `Rola: ${
                    user.role
                      ? { OWNER: "Opiekun psa", SENIOR: "Senior", CAREGIVER: "Opiekun", ADMIN: "Administrator" }[user.role]
                      : ""
                  }`
                : ""}
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <div
              className="avatar"
              style={{ width: 88, height: 88, fontSize: 38 }}
            >
              {user?.name?.charAt(0).toUpperCase() ?? "?"}
            </div>
            <p style={{ marginTop: 8, fontSize: 13, color: "var(--muted)" }}>
              {user
                ? {
                    OWNER: "Masz profil opiekuna psa.",
                    SENIOR: "Jesteś członkiem społeczności.",
                    CAREGIVER: "Jesteś opiekunem w serwisie.",
                    ADMIN: "Jesteś administratorem.",
                  }[user.role]
                : ""}
            </p>
          </div>
        </div>
      </div>
      <div className="metric-grid" style={{ marginTop: 42 }}>
        <div className="metric">
          <small>Twoje psy</small>
          <strong style={{ color: "var(--deep)" }}>{data?.dogs?.length ?? "-"}</strong>
          <span>
            Dodaj profil psa <Link href="/moje-psy" className="text-link">tutaj</Link>
          </span>
        </div>
        <div className="metric">
          <small>Wymienione punkty</small>
          <strong style={{ color: "var(--deep)" }}>{data?.stats?.points ?? "-"}</strong>
          <span>Saldo wymiany punktowej</span>
        </div>
        <div className="metric">
          <small>Twoje spacery</small>
          <strong style={{ color: "var(--deep)" }}>{data?.stats?.walks ?? "-"}</strong>
          <span>Spacery, do których dołączyłeś</span>
        </div>
      </div>
      <p style={{ color: "var(--muted)", margin: "28px 0 0", fontSize: 14 }}>
        {user && (
          <span>
            Jesteś zalogowany jako {user.name}. Zarządzaj rezerwacjami i umów opiekę dla swojego psa.
          </span>
        )}
      </p>
      <div className="section-block">
        <SectionHeading
          title="Twoje rezerwacje"
          description="Przegląd prośb o opiekę i ich statusy."
        />
        <p style={{ color: "var(--muted)" }}>
          Wybierz rezerwację, żeby sprawdzić szczegóły lub wysłać wiadomość do opiekuna.
        </p>
      </div>
    </main>
  );
}
