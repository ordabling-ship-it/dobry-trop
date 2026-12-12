"use client";

import Link from "next/link";
import { HeartHandshake, MapPin } from "lucide-react";
import { useResource, type Organization, type Opportunity } from "@/components/api";
import { EmptyState, ErrorState, LoadState, PageIntro } from "@/components/ui";

export default function SheltersPage() {
  const { data, loading, error, reload } = useResource<{ organizations: Organization[]; opportunities: Opportunity[] }>("/api/shelters");

  return (
    <main className="shell page-wrap">
      <PageIntro
        label="Pomoc schroniskom"
        title="Pomóż szczecińskim schroniskom."
        description="Współpracujemy wyłącznie z organizacjami po faktycznej weryfikacji. Możesz wesprzeć ich wolontariatem lub zapoznać się z ogłoszeniami."
      />
      {loading ? (
        <LoadState />
      ) : error ? (
        <ErrorState message={error} retry={reload} />
      ) : (
        <div className="two-column" style={{ marginTop: 22 }}>
          <div className="panel surface" style={{ flex: 1 }}>
            <h2
              style={{
                fontFamily: "Georgia,'Times New Roman',serif",
                fontWeight: 400,
                fontSize: 30,
                letterSpacing: "-.025em",
                color: "var(--deep)",
                margin: "0 0 14px",
              }}
            >
              Organizacje w Szczecinie
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {data?.organizations ? (
                data.organizations.map((org: Organization) => (
                  <div className="list-row" key={org.id}>
                    <h3 style={{ margin: 0, fontSize: 18 }}>{org.name}</h3>
                    <p
                      style={{
                        fontSize: 13,
                        color: "var(--muted)",
                        margin: 4,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {org.description}
                    </p>
                    <div className="card-meta" style={{ fontSize: 13 }}>
                      <MapPin size={14} aria-hidden="true" />
                      {org.area || "Szczecin"} · zweryfikowana organizacja
                    </div>
                  </div>
                ))
              ) : (
                []
              )}
            </div>
            <div style={{ minHeight: 0 }}></div>
          </div>
          <div className="panel surface">
            <h2
              style={{
                fontFamily: "Georgia,'Times New Roman',serif",
                fontWeight: 400,
                fontSize: 30,
                letterSpacing: "-.025em",
                color: "var(--deep)",
                margin: "0 0 14px",
              }}
            >
              Ogłoszenia i wsparcie
            </h2>
            {data?.opportunities?.length ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {data.opportunities.map((opp: Opportunity) => (
                  <div className="list-row" key={opp.id}>
                    <h3 style={{ margin: 0, fontSize: 17 }}>
                      {opp.title || "Ogłoszenie schroniska"}
                    </h3>
                    <p
                      style={{
                        fontSize: 13,
                        color: "var(--muted)",
                        margin: 4,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {opp.description || ""}
                    </p>
                    <div className="card-meta" style={{ fontSize: 13 }}>
                      {opp.shelter.name} · {opp.area || "Szczecin"}
                    </div>
                    <Link href="/schroniska" className="text-link" style={{ fontSize: 13 }}>
                      Dołącz <HeartHandshake size={14} aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Brak aktywnych ogłoszeń"
                description="Schroniska nie mają obecnie otwartych ogłoszeń wolontariackich."
              />
            )}
          </div>
        </div>
      )}
    </main>
  );
}
