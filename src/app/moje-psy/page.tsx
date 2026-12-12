"use client";

import { useState } from "react";
import { post, sizeLabel, type Dog, useResource } from "@/components/api";
import { EmptyState, ErrorState, Field, LoadState, PageIntro } from "@/components/ui";

export default function DogsPage() {
  const { data, loading, error, reload } = useResource<{ dogs: Dog[] }>("/api/dogs");
  const [busy, setBusy] = useState(false);
  const [newError, setNewError] = useState("");
  const [newDog, setNewDog] = useState<{
    name: string;
    breed: string;
    age: string;
    weight: string;
    size: "SMALL" | "MEDIUM" | "LARGE";
    temperament: string;
    notes: string;
  }>({
    name: "",
    breed: "",
    age: "",
    weight: "",
    size: "SMALL",
    temperament: "",
    notes: "",
  });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNewError("");
    try {
      await post<{ dog: Dog }>("/api/dogs", {
        name: newDog.name,
        breed: newDog.breed,
        age: Number(newDog.age),
        weight: Number(newDog.weight),
        size: newDog.size,
        temperament: newDog.temperament,
        notes: newDog.notes,
      });
      setNewDog({
        ...newDog,
        name: "",
        breed: "",
        age: "",
        weight: "",
        temperament: "",
        notes: "",
      });
      reload();
    } catch (failure) {
      setNewError(failure instanceof Error ? failure.message : "Nie udało się dodać psa.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell page-wrap">
      <PageIntro
        label="Twój profil"
        title="Dodaj swojego psa."
        description="Opiekun zobaczy profil pupila przed wysłaniem prośby o opiekę."
      />
      <div className="two-column">
        <div className="panel surface">
          <form onSubmit={submit} className="form-stack">
            <h2
              style={{
                fontFamily: "Georgia,'Times New Roman',serif",
                fontWeight: 400,
                fontSize: 30,
                letterSpacing: "-.025em",
                color: "var(--deep)",
                margin: "0 0 19px",
              }}
            >
              Dodaj psa
            </h2>
            <Field name="name" label="Imię">
              <input
                id="name"
                name="name"
                type="text"
                minLength={1}
                maxLength={60}
                required
                value={newDog.name}
                onChange={(e) => setNewDog({ ...newDog, name: e.target.value })}
                placeholder="np. Pola"
              />
            </Field>
            <Field name="breed" label="Rasa">
              <input
                id="breed"
                name="breed"
                type="text"
                maxLength={80}
                required
                value={newDog.breed}
                onChange={(e) => setNewDog({ ...newDog, breed: e.target.value })}
                placeholder="np. mops, kundel, owczarek"
              />
            </Field>
            <div className="form-grid">
              <Field name="age" label="Wiek (lata)">
                <input
                  id="age"
                  name="age"
                  type="number"
                  min={0}
                  max={30}
                  step={1}
                  required
                  value={newDog.age}
                  onChange={(e) => setNewDog({ ...newDog, age: e.target.value })}
                />
              </Field>
              <Field name="weight" label="Waga (kg)">
                <input
                  id="weight"
                  name="weight"
                  type="number"
                  min={1}
                  max={130}
                  step={0.1}
                  required
                  value={newDog.weight}
                  onChange={(e) => setNewDog({ ...newDog, weight: e.target.value })}
                />
              </Field>
            </div>
            <Field name="size" label="Wielkość psa">
              <select
                id="size"
                name="size"
                value={newDog.size}
                onChange={(e) =>
                  setNewDog({
                    ...newDog,
                    size: e.target.value as "SMALL" | "MEDIUM" | "LARGE",
                  })
                }
              >
                <option value="SMALL">Mały</option>
                <option value="MEDIUM">Średni</option>
                <option value="LARGE">Duży</option>
              </select>
            </Field>
            <Field name="temperament" label="Usposobienie" hint="Co opiekun powinien wiedzieć o zachowaniu psa?">
              <textarea
                id="temperament"
                name="temperament"
                rows={3}
                required
                value={newDog.temperament}
                onChange={(e) => setNewDog({ ...newDog, temperament: e.target.value })}
                placeholder="np. radosny, nieufny do obcych psów, lubi spacery"
              />
            </Field>
            <Field name="notes" label="Dodatkowe uwagi">
              <textarea
                id="notes"
                name="notes"
                rows={3}
                value={newDog.notes}
                onChange={(e) => setNewDog({ ...newDog, notes: e.target.value })}
                placeholder="np. nie może być sam dłużej niż 3 godziny"
              />
            </Field>
            {newError && (
              <p className="notice notice-error">{newError}</p>
            )}
            <button type="submit" disabled={busy} className="button button-dark" style={{ width: "auto" }}>
              {busy ? "Dodawanie…" : "Zapisz profil psa"}
            </button>
          </form>
        </div>
        <div className="panel surface">
          <h2
            style={{
              fontFamily: "Georgia,'Times New Roman',serif",
              fontWeight: 400,
              fontSize: 30,
              letterSpacing: "-.025em",
              color: "var(--deep)",
              margin: "0 0 19px",
            }}
          >
            Twoje psy
          </h2>
          {loading ? (
            <LoadState />
          ) : error ? (
            <ErrorState message={error} retry={reload} />
          ) : data?.dogs?.length ? (
            <ul className="list-row stack" style={{ gap: 14, padding: 0, borderBottom: 0 }}>
              {data.dogs.map((dog) => (
                <li key={dog.id} className="list-row" style={{ borderBottom: 0 }}>
                  <h3>{dog.name}</h3>
                  <div className="card-meta">
                    <span className="pill pill-neutral">{sizeLabel(dog.size)}</span>
                    {dog.breed && <span>· {dog.breed}</span>}
                    {dog.age != null && <span>· {dog.age} lat</span>}
                    {dog.weight != null && <span>· {dog.weight} kg</span>}
                    {dog.temperament && (
                      <p className="card-bottom" style={{ paddingTop: 0, borderTop: 0 }}>
                        {dog.temperament}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Nie masz jeszcze dodanego psa"
              description="Dodaj profil pupila po lewej, a potem wybierz go przy rezerwacji opieki."
            />
          )}
        </div>
      </div>
    </main>
  );
}
