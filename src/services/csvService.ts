import Papa from "papaparse";
import type { Candidate } from "../types/candidate";

function safeCell(value: unknown): string {
  const text = Array.isArray(value) ? value.join("; ") : String(value ?? "");
  // Neutralize spreadsheet formulas in cells that begin with formula characters.
  return /^[\s\u0000-\u001f]*[=+\-@]/.test(text) ? `'${text}` : text;
}

export function candidatesToCsv(candidates: Candidate[]): string {
  const rows = candidates.map((candidate) => ({
    "Aday": `${candidate.firstName} ${candidate.lastName}`.trim(),
    "Pozisyon": candidate.headline,
    "Şehir": candidate.city,
    "Ülke": candidate.country,
    "E-posta": candidate.email,
    "Telefon": candidate.phone,
    "Özet": candidate.summary,
    "Yetenekler": candidate.skills.join("; "),
    "Deneyim": candidate.experience.map((item) =>
      `${item.role} - ${item.company} (${item.period})`
    ).join(" | "),
    "Eğitim": candidate.education.map((item) =>
      `${item.degree} - ${item.institution} (${item.period})`
    ).join(" | "),
    "Diller": candidate.languages.map((item) =>
      `${item.name}: ${item.level}`
    ).join("; ")
  }));

  const safeRows = rows.map((row) =>
    Object.fromEntries(Object.entries(row).map(([key, value]) => [key, safeCell(value)]))
  );
  return "\uFEFF" + Papa.unparse(safeRows, { delimiter: ";", newline: "\r\n" });
}

export function downloadCsv(csv: string, filename = "aday-profilleri.csv") {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}