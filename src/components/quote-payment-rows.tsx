"use client";

import { useState } from "react";
import { Input, Select, Button } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/quotes";

type Row = { key: number; method?: string; value?: number; detail?: string | null };

export function QuotePaymentRows({
  initialPayments,
}: {
  initialPayments?: { method: string; value: number; detail: string | null }[];
}) {
  const [rows, setRows] = useState<Row[]>(
    (initialPayments ?? []).map((p, i) => ({ key: i, ...p })),
  );
  const [nextKey, setNextKey] = useState(rows.length);
  const [values, setValues] = useState<Record<number, number>>(() =>
    Object.fromEntries(rows.map((r) => [r.key, r.value ?? 0])),
  );

  function addRow() {
    setRows((r) => [...r, { key: nextKey }]);
    setNextKey((k) => k + 1);
  }

  function removeRow(key: number) {
    setRows((r) => r.filter((row) => row.key !== key));
    setValues((v) => {
      const rest = { ...v };
      delete rest[key];
      return rest;
    });
  }

  const sum = rows.reduce((acc, r) => acc + (values[r.key] || 0), 0);

  return (
    <div className="flex flex-col gap-2">
      {rows.length === 0 && (
        <p className="text-xs text-foreground-muted">
          Sem divisão: o orçamento mostra as formas de pagamento padrão da empresa.
        </p>
      )}
      {rows.length > 0 && (
        <div className="hidden gap-2 text-xs font-medium text-foreground-muted sm:grid sm:grid-cols-[170px_1fr_130px_auto]">
          <span>Forma</span>
          <span>Detalhe (opcional)</span>
          <span>Valor (R$)</span>
          <span />
        </div>
      )}
      {rows.map((row) => {
        const method = row.method ?? "Dinheiro";
        const isCustom = !PAYMENT_METHODS.includes(method);
        return (
          <div
            key={row.key}
            className="flex flex-col gap-2 rounded-lg border border-border p-3 sm:grid sm:grid-cols-[170px_1fr_130px_auto] sm:items-start sm:border-0 sm:p-0"
          >
            <Select name="paymentMethod" defaultValue={method}>
              {isCustom && <option value={method}>{method}</option>}
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
            <Input
              name="paymentDetail"
              placeholder="Ex: 3x sem juros, na entrada"
              defaultValue={row.detail ?? ""}
            />
            <div className="flex items-center gap-2 sm:contents">
              <Input
                name="paymentValue"
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                defaultValue={row.value}
                required
                className="flex-1 sm:flex-none"
                onChange={(e) =>
                  setValues((v) => ({ ...v, [row.key]: Number(e.target.value) || 0 }))
                }
              />
              <Button
                type="button"
                variant="secondary"
                className="shrink-0 px-3"
                onClick={() => removeRow(row.key)}
              >
                ✕
              </Button>
            </div>
          </div>
        );
      })}
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <Button type="button" variant="secondary" onClick={addRow}>
          + Adicionar forma de pagamento
        </Button>
        {rows.length > 0 && (
          <span className="text-sm text-foreground-muted">
            Soma: <strong className="text-foreground">{formatCurrency(sum)}</strong>{" "}
            (deve bater com o total do orçamento)
          </span>
        )}
      </div>
    </div>
  );
}
