"use client";

import { useState } from "react";
import { CaregiverCard } from "@/components/caregiver-card";
import { type Caregiver, useResource } from "@/components/api";
import { EmptyState, ErrorState, Field, LoadState, PageIntro } from "@/components/ui";

export default function CaregiversPage() {
  const [service, setService] = useState("");
  const [size, setSize] = useState("");
  const query = new URLSearchParams();
  if (service) query.set("service", service);
  if (size) query.set("size", size);
  const { data, loading, error, reload } = useResource<{ caregivers: Caregiver[] }>(`/api/caregivers?${query}`);
  return <main className="shell page-wrap"><PageIntro label="Opieka blisko domu" title="Znajdź dobrego opiekuna." description="Przejrzyj dostępne profile w Szczecinie. Sprawdź usługi, poznaj opiekuna i zapytaj o termin." /><div className="filter-bar surface"><Field name="service" label="Rodzaj pomocy"><select id="service" value={service} onChange={(event) => setService(event.target.value)}><option value="">Wszystkie usługi</option><option value="SPACER">Spacer</option><option value="GODZINOWA">Opieka godzinowa</option><option value="CALODNIOWA">Opieka całodniowa</option><option value="NOCNA">Opieka na noc</option><option value="WIZYTA">Wizyta domowa</option><option value="URLOP">Podczas urlopu</option><option value="KARMIENIE">Karmienie</option></select></Field><Field name="size" label="Wielkość psa"><select id="size" value={size} onChange={(event) => setSize(event.target.value)}><option value="">Każdy pies</option><option value="SMALL">Mały</option><option value="MEDIUM">Średni</option><option value="LARGE">Duży</option></select></Field><button className="button button-secondary" type="button" onClick={() => { setService(""); setSize(""); }}>Wyczyść filtry</button></div><p className="form-aside" style={{ marginBottom: 19 }}>Profile i oceny pochodzą z bazy serwisu. Brak oceny oznacza brak wystawionych opinii, a nie ocenę zerową.</p>{loading ? <LoadState /> : error ? <ErrorState message={error} retry={reload} /> : !data?.caregivers.length ? <EmptyState title="Na razie nie ma dostępnych opiekunów" description="Zmień filtry lub zajrzyj później. Pokazujemy tylko osoby, które udostępniły profil do wyszukiwania." /> : <><p className="context-label" role="status">{data.caregivers.length} {data.caregivers.length === 1 ? "dostępny profil" : "dostępnych profili"}</p><div className="caregiver-grid">{data.caregivers.map((caregiver) => <CaregiverCard caregiver={caregiver} key={caregiver.id} />)}</div></>}</main>;
}
