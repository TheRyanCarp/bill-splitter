"use client";

import { useState } from "react";
import ThemeToggle from "./theme-toggle";

const TIP_PRESETS = [0, 15, 18, 20, 25];

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// Parse a user-entered amount into whole cents (invalid or negative -> 0).
function toCents(value: string): number {
  const n = parseFloat(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
}

// Split cents evenly; leftover pennies go to the first people in the list,
// so the shares always add up to the exact total.
function splitCents(total: number, people: number): number[] {
  const base = Math.floor(total / people);
  const remainder = total - base * people;
  return Array.from({ length: people }, (_, i) => base + (i < remainder ? 1 : 0));
}

export default function BillSplitter() {
  const [subtotal, setSubtotal] = useState("");
  const [tax, setTax] = useState("");
  const [tipPercent, setTipPercent] = useState(18);
  const [people, setPeople] = useState<string[]>(["", ""]);

  const subtotalCents = toCents(subtotal);
  const taxCents = toCents(tax);
  const tipCents = Math.round((subtotalCents * tipPercent) / 100);
  const totalCents = subtotalCents + taxCents + tipCents;
  const shares = splitCents(totalCents, people.length);

  function renamePerson(index: number, name: string) {
    setPeople((list) => list.map((p, i) => (i === index ? name : p)));
  }

  function removePerson(index: number) {
    setPeople((list) => list.filter((_, i) => i !== index));
  }

  function reset() {
    setSubtotal("");
    setTax("");
    setTipPercent(18);
    setPeople(["", ""]);
  }

  return (
    <>
      <header>
        <div>
          <h1>Bill Splitter</h1>
          <p className="subtitle">Split the bill, tax and tip evenly.</p>
        </div>
        <div className="actions">
          <ThemeToggle />
          <button onClick={reset}>Reset</button>
        </div>
      </header>

      <section className="card">
        <h2>Bill</h2>
        <div className="row">
          <div className="field">
            <label htmlFor="subtotal">Subtotal ($)</label>
            <input
              id="subtotal"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={subtotal}
              onChange={(e) => setSubtotal(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="tax">Tax ($)</label>
            <input
              id="tax"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={tax}
              onChange={(e) => setTax(e.target.value)}
            />
          </div>
        </div>

        <label htmlFor="tip">Tip (% of subtotal)</label>
        <input
          id="tip"
          type="number"
          min="0"
          step="1"
          value={tipPercent}
          onChange={(e) => setTipPercent(Math.max(0, Number(e.target.value) || 0))}
        />
        <div className="chips">
          {TIP_PRESETS.map((pct) => (
            <button
              key={pct}
              aria-pressed={tipPercent === pct}
              onClick={() => setTipPercent(pct)}
            >
              {pct}%
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>People ({people.length})</h2>
        {people.map((name, i) => (
          <div className="person" key={i}>
            <input
              aria-label={`Person ${i + 1} name`}
              placeholder={`Person ${i + 1}`}
              value={name}
              onChange={(e) => renamePerson(i, e.target.value)}
            />
            <button
              aria-label={`Remove person ${i + 1}`}
              disabled={people.length <= 1}
              onClick={() => removePerson(i)}
            >
              Remove
            </button>
          </div>
        ))}
        <button className="primary" onClick={() => setPeople((l) => [...l, ""])}>
          + Add person
        </button>
      </section>

      <section className="card totals">
        <h2>Summary</h2>
        <div>
          <span>Subtotal</span>
          <span>{money.format(subtotalCents / 100)}</span>
        </div>
        <div>
          <span>Tax</span>
          <span>{money.format(taxCents / 100)}</span>
        </div>
        <div>
          <span>Tip ({tipPercent}%)</span>
          <span>{money.format(tipCents / 100)}</span>
        </div>
        <div className="grand">
          <span>Total</span>
          <span>{money.format(totalCents / 100)}</span>
        </div>
      </section>

      <section className="card">
        <h2>Each person pays</h2>
        {people.map((name, i) => (
          <div className="share" key={i}>
            <span>{name.trim() || `Person ${i + 1}`}</span>
            <strong>{money.format(shares[i] / 100)}</strong>
          </div>
        ))}
        {totalCents % people.length !== 0 && (
          <p className="note">
            The total doesn&apos;t divide evenly, so the first few people pay one
            extra cent.
          </p>
        )}
      </section>
    </>
  );
}
