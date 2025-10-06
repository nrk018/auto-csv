"use client";
import { useMemo, useState } from "react";
import { Trash2, Save, Download } from "lucide-react";
import { saveAs } from "file-saver";

type LeaderboardTabProps = {
  title: string;
  fileName: string;
  headers: string[];
  integerFields: string[];
};

type Row = Record<string, string | number>;

const DOMAIN_OPTIONS = [
  "Artificial Intelligence and data Science",
  "Robotics & Automation",
  "Research & Innovation",
  "Entrepreneurship & Startups",
  "Web & App Development",
];

export function LeaderboardTab({ title, fileName, headers, integerFields }: LeaderboardTabProps) {
  const [form, setForm] = useState<Record<string, string>>(
    Object.fromEntries(headers.map((h) => [h, ""]))
  );
  const [rows, setRows] = useState<Row[]>([]);
  const [message, setMessage] = useState<string>("");

  // Determine which field represents points for ranking (exclude rank itself)
  const pointsField = useMemo(() => {
    return integerFields.find((f) => f.toLowerCase() !== "rank") ?? "points";
  }, [integerFields]);

  // Sort rows by points descending for preview and export
  const sortedByPoints = useMemo(() => {
    const pf = pointsField;
    const copy = [...rows];
    copy.sort((a, b) => Number(b[pf] ?? 0) - Number(a[pf] ?? 0));
    return copy;
  }, [rows, pointsField]);

  function updateField(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validateAndNormalize(entry: Record<string, string>): Row | null {
    const normalized: Row = {};
    for (const h of headers) {
      let v = entry[h]?.trim?.() ?? "";
      if (integerFields.includes(h)) {
        // 'rank' is computed automatically; ignore any provided value
        if (h.toLowerCase() === "rank") {
          continue;
        }
        if (v === "") {
          v = "0";
        }
        const n = Number(v);
        if (!Number.isInteger(n)) return null;
        normalized[h] = n;
      } else {
        normalized[h] = v;
      }
    }
    return normalized;
  }

  function onAdd() {
    const valid = validateAndNormalize(form);
    if (!valid) return;
    setRows((r) => [...r, valid]);
    setForm(Object.fromEntries(headers.map((h) => [h, ""])));
  }

  function onDelete(index: number) {
    setRows((r) => r.filter((_, i) => i !== index));
  }

  function toCsv(): string {
    const headerLine = headers.join(",");
    const dataLines = sortedByPoints.map((row, idx) =>
      headers
        .map((h) => {
          if (h.toLowerCase() === "rank") {
            return String(idx + 1);
          }
          const v = row[h] ?? "";
          if (typeof v === "number") return String(v);
          const s = String(v);
          const needsWrap = s.includes(",") || s.includes("\n") || s.includes('"');
          const escaped = s.replaceAll('"', '""');
          return needsWrap ? `"${escaped}"` : escaped;
        })
        .join(",")
    );
    return [headerLine, ...dataLines].join("\n");
  }

  function onExport() {
    const csv = toCsv();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    saveAs(blob, fileName);
  }

  // CSV import (parse, validate headers, normalize integer fields, merge)
  function parseCsv(text: string): string[][] {
    const out: string[][] = [];
    let row: string[] = [];
    let field = "";
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          row.push(field);
          field = "";
        } else if (ch === '\n') {
          row.push(field);
          out.push(row);
          row = [];
          field = "";
        } else if (ch === '\r') {
          // skip CR
        } else {
          field += ch;
        }
      }
    }
    row.push(field);
    if (row.length > 1 || row[0] !== "") out.push(row);
    return out;
  }

  async function onImportFile(file: File) {
    setMessage("");
    const text = await file.text();
    const matrix = parseCsv(text);
    if (matrix.length === 0) {
      setMessage("CSV is empty.");
      return;
    }
    const fileHeaders = matrix[0];
    const expected = headers;
    const ok = fileHeaders.length === expected.length && fileHeaders.every((h, i) => h.trim() === expected[i]);
    if (!ok) {
      setMessage("CSV headers do not match expected format.");
      return;
    }
    const imported: Row[] = [];
    for (const line of matrix.slice(1)) {
      const record: Record<string, string> = {};
      for (let i = 0; i < expected.length; i++) record[expected[i]] = line[i] ?? "";
      const normalized = validateAndNormalize(record);
      if (normalized) imported.push(normalized);
    }
    setRows((prev) => [...prev, ...imported]);
    if (imported.length === 0) setMessage("No valid rows imported.");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        <div className="flex gap-2">
          <label className="inline-flex items-center gap-2 rounded-md border border-black/10 dark:border-white/10 px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer">
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImportFile(f);
                e.currentTarget.value = "";
              }}
            />
            Import CSV
          </label>
          <button
            onClick={onExport}
            className="inline-flex items-center gap-2 rounded-md border border-black/10 dark:border-white/10 px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5"
          >
            <Download size={16} /> Export CSV
          </button>
          <button
            onClick={() => {}}
            title="Optional: Save to Supabase (stub)"
            className="inline-flex items-center gap-2 rounded-md border border-black/10 dark:border-white/10 px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50"
            disabled
          >
            <Save size={16} /> Save to Supabase
          </button>
        </div>
      </div>
      {message && (
        <div className="text-sm text-black/70 dark:text-white/70">{message}</div>
      )}

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {headers.map((h) => (
          <label key={h} className="grid gap-1">
            <span className="text-sm text-black/70 dark:text-white/70 capitalize">{h}</span>
            {h.toLowerCase() === "rank" ? (
              <input
                value={String((rows.length ? rows.length : 0) + 1)}
                readOnly
                className="rounded-md border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 px-3 py-2 text-black/60 dark:text-white/60"
              />
            ) : h.toLowerCase() === "domain" ? (
              <select
                value={form[h] ?? ""}
                onChange={(e) => updateField(h, e.target.value)}
                className="rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 outline-none focus:ring-2 ring-black/10 dark:ring-white/10"
              >
                <option value="" disabled>
                  Select domain
                </option>
                {DOMAIN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={form[h] ?? ""}
                onChange={(e) => updateField(h, e.target.value)}
                type={integerFields.includes(h) ? "number" : "text"}
                placeholder={h}
                className="rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 outline-none focus:ring-2 ring-black/10 dark:ring-white/10"
              />
            )}
          </label>
        ))}
      </div>

      <div>
        <button
          onClick={onAdd}
          className="rounded-md bg-foreground text-background px-4 py-2 text-sm hover:opacity-90"
        >
          Add Entry
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border border-black/10 dark:border-white/10 rounded-md overflow-hidden">
          <thead className="bg-black/5 dark:bg-white/5">
            <tr>
              {headers.map((h) => (
                <th key={h} className="text-left px-3 py-2 capitalize">
                  {h}
                </th>
              ))}
              <th className="w-12"></th>
            </tr>
          </thead>
          <tbody>
            {sortedByPoints.map((row, i) => (
              <tr key={i} className="border-t border-black/10 dark:border-white/10">
                {headers.map((h) => {
                  const isRank = h.toLowerCase() === "rank";
                  const cell = isRank ? String(i + 1) : String(row[h] ?? "");
                  return (
                    <td key={h} className="px-3 py-2">
                      {cell}
                    </td>
                  );
                })}
                <td className="px-3 py-2 text-right">
                  <button
                    onClick={() => onDelete(i)}
                    className="inline-flex items-center justify-center rounded-md border border-black/10 dark:border-white/10 p-2 hover:bg-black/5 dark:hover:bg-white/5"
                    aria-label={`Delete row ${i + 1}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td className="px-3 py-6 text-center text-black/60 dark:text-white/60" colSpan={headers.length + 1}>
                  No entries yet. Add your first row above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


