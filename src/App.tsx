
import { useEffect, useMemo, useState } from "react";
import { PDFDownloadLink, PDFViewer, BlobProvider } from "@react-pdf/renderer";
import CandidateDocument from "./pdf/CandidateDocument";
import { getProfile, type ProfileMode } from "./services/anonymize";
import { candidatesToCsv, downloadCsv } from "./services/csvService";
import type { Candidate, CandidateData, BrandSettings } from "./types/candidate";

const STORAGE_KEY = "hr-export-studio-candidates";

const initialBrand: BrandSettings = {
  companyName: "NOVA HUMAN RESOURCES",
  logoText: "NOVA",
  primaryColor: "#2563eb"
};

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  city: "",
  country: "Türkiye",
  headline: "",
  summary: "",
  skills: "",
  languages: "",
  experience: "",
  education: "",
  certifications: ""
};

type CandidateForm = typeof emptyForm;

function parseLines(value: string) {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

export default function App() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [mode, setMode] = useState<ProfileMode>("named");
  const [brand, setBrand] = useState(initialBrand);
  const [showSettings, setShowSettings] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CandidateForm>(emptyForm);
  const [loaded, setLoaded] = useState(false);
  
const [showJsonEditor, setShowJsonEditor] = useState(false);
const [jsonText, setJsonText] = useState("");
const [jsonError, setJsonError] = useState("");
const [jsonSuccess, setJsonSuccess] = useState("");

  useEffect(() => {
    async function loadCandidates() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsed = JSON.parse(saved) as Candidate[];
          setCandidates(parsed);
          setSelectedId(parsed[0]?.id ?? "");
        } else {
          const response = await fetch(`${import.meta.env.BASE_URL}sample-candidates.json`);

          if (!response.ok) {
            throw new Error("Örnek aday verisi yüklenemedi.");
          }

          const data = (await response.json()) as CandidateData;
          setCandidates(data.candidates);
          setSelectedId(data.candidates[0]?.id ?? "");
        }
      } catch (error) {
        console.error("Adaylar yüklenemedi:", error);
      } finally {
        setLoaded(true);
      }
    }

    loadCandidates();
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(candidates));
    }
  }, [candidates, loaded]);
useEffect(() => {
  if (loaded) {
    setJsonText(JSON.stringify({ candidates }, null, 2));
  }
}, [candidates, loaded]);
  const selected = candidates.find((candidate) => candidate.id === selectedId);

  const profile = useMemo(
    () => selected ? getProfile(selected, mode) : null,
    [selected, mode]
  );

  const pdfDocument = profile
    ? <CandidateDocument
        candidate={profile}
        brand={brand}
        anonymous={mode === "anonymous"}
      />
    : null;
function applyJson() {
  setJsonError("");
  setJsonSuccess("");

  try {
    const parsed: unknown = JSON.parse(jsonText);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("candidates" in parsed) ||
      !Array.isArray(parsed.candidates)
    ) {
      throw new Error('JSON должен содержать массив "candidates".');
    }

    const data = parsed as CandidateData;

    for (const [index, candidate] of data.candidates.entries()) {
      if (
        !candidate ||
        typeof candidate.id !== "string" ||
        typeof candidate.firstName !== "string" ||
        typeof candidate.lastName !== "string" ||
        typeof candidate.headline !== "string" ||
        !Array.isArray(candidate.skills) ||
        !Array.isArray(candidate.languages) ||
        !Array.isArray(candidate.experience) ||
        !Array.isArray(candidate.education) ||
        !Array.isArray(candidate.certifications)
      ) {
        throw new Error(`Ошибка структуры кандидата №${index + 1}.`);
      }
    }

    const ids = data.candidates.map((candidate) => candidate.id);

    if (new Set(ids).size !== ids.length) {
      throw new Error("ID кандидатов должны быть уникальными.");
    }

    setCandidates(data.candidates);
    setSelectedId(data.candidates[0]?.id ?? "");
    setMode("named");
    setJsonSuccess("JSON başarıyla uygulandı. PDF güncellendi.");
  } catch (error) {
    setJsonError(
      error instanceof Error ? error.message : "Некорректный JSON."
    );
  }
}
async function uploadJson(event: React.ChangeEvent<HTMLInputElement>) {
  const file = event.target.files?.[0];
  if (!file) return;

  setJsonError("");
  setJsonSuccess("");

  try {
    const content = await file.text();
    const parsed: unknown = JSON.parse(content);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("candidates" in parsed) ||
      !Array.isArray(parsed.candidates)
    ) {
      throw new Error('Dosya, "candidates" dizisini içermelidir.');
    }

    setJsonText(JSON.stringify(parsed, null, 2));
   setJsonSuccess("JSON dosyası yüklendi. Değişiklikleri uygulamak için «JSON verilerini uygula» butonuna tıklayın.");
  } catch (error) {
    setJsonError(
      error instanceof Error ? error.message : "JSON dosyası okunamadı."
    );
  } finally {
    event.target.value = "";
  }
}

function downloadJson() {
  const blob = new Blob([jsonText], {
    type: "application/json;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "candidate-data.json";
  link.click();

  URL.revokeObjectURL(url);
}

async function resetDemo() {
  setJsonError("");
  setJsonSuccess("");

  try {
    const response = await fetch(
      `${import.meta.env.BASE_URL}sample-candidates.json`
    );

    if (!response.ok) {
      throw new Error("Demo verileri bulunamadı.");
    }

    const data = (await response.json()) as CandidateData;

    setCandidates(data.candidates);
    setSelectedId(data.candidates[0]?.id ?? "");
    setMode("named");
    setJsonSuccess("Demo verileri başarıyla geri yüklendi.");
  } catch (error) {
    setJsonError(
      error instanceof Error ? error.message : "Demo verileri geri yüklenirken bir hata oluştu."
    );
  }
}
  function updateBrand<K extends keyof BrandSettings>(
    key: K,
    value: BrandSettings[K]
  ) {
    setBrand((current) => ({ ...current, [key]: value }));
  }

  function updateForm(key: keyof CandidateForm, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function addCandidate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const candidate: Candidate = {
      id: globalThis.crypto?.randomUUID?.() ?? `candidate-${Date.now()}`,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      country: form.country.trim(),
      headline: form.headline.trim(),
      summary: form.summary.trim(),
      skills: form.skills.split(",").map((item) => item.trim()).filter(Boolean),
      languages: parseLines(form.languages).map((line) => {
        const [name = "", level = ""] = line.split("|");
        return { name: name.trim(), level: level.trim() };
      }),
      experience: parseLines(form.experience).map((line) => {
        const [role = "", company = "", period = "", ...details] = line.split("|");
        return {
          role: role.trim(),
          company: company.trim(),
          period: period.trim(),
          details: details.join("|").trim()
        };
      }),
      education: parseLines(form.education).map((line) => {
        const [degree = "", institution = "", period = ""] = line.split("|");
        return {
          degree: degree.trim(),
          institution: institution.trim(),
          period: period.trim()
        };
      }),
      certifications: parseLines(form.certifications)
    };

    setCandidates((current) => [...current, candidate]);
    setSelectedId(candidate.id);
    setMode("named");
    setForm(emptyForm);
    setShowForm(false);
  }

  function deleteCandidate() {
    if (!selected) return;

    const candidateName = `${selected.firstName} ${selected.lastName}`;
    const confirmed = window.confirm(
      `Aşağıdaki adayı silmek istediğinize emin misiniz?\n\n${candidateName}\n\nBu işlem geri alınamaz.`
    );

    if (!confirmed) return;

    const remaining = candidates.filter(
      (candidate) => candidate.id !== selectedId
    );

    setCandidates(remaining);
    setSelectedId(remaining[0]?.id ?? "");
  }

  if (!loaded) {
    return <div className="loading">Demo hazırlanıyor…</div>;
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark">HR</div>
          <div>
            <strong>HR Export Studio</strong>
            <span>Candidate profile generator</span>
          </div>
        </div>
        <div className="topbar-right">
          <span className="status-dot" /> Bağımsız demo
          <span className="version">v1.0</span>
        </div>
      </header>

      <section className="intro">
        <div>
          <div className="eyebrow">İNSAN KAYNAKLARI • DOKÜMAN OTOMASYONU</div>
          <h1>Aday profillerini<br /><em>tek tıkla</em> oluşturun.</h1>
          <p>
            JSON verilerinden kurumsal PDF profilleri ve düzenli CSV çıktıları
            üretin. İsimli veya anonim profil seçeneğiyle.
          </p>
        </div>
        <div className="intro-stat">
          <strong>PDF</strong>
          <span>A4 • Çok sayfalı</span>
          <i>↗</i>
        </div>
      </section>

      <section className="workspace">
        <aside className="sidebar">
          <div className="panel-heading">
            <div><span className="step">01</span><h2>Profil ayarları</h2></div>
            <span className="muted-label">KONTROL</span>
          </div>

          <div className="candidate-count">
            Toplam aday: <strong>{candidates.length}</strong>
          </div>
<div className="json-editor-panel">
  <button
    type="button"
    className="json-editor-toggle"
    onClick={() => setShowJsonEditor((value) => !value)}
  >
    <span>JSON Editor</span>
    <span>{showJsonEditor ? "−" : "+"}</span>
  </button>

  {showJsonEditor && (
    <div className="json-editor-content">
      <p>
        Aday verilerini JSON formatında düzenleyin ve PDF belgesini güncelleyin.
      </p>

      <textarea
        className="json-editor-textarea"
        value={jsonText}
        onChange={(event) => {
          setJsonText(event.target.value);
          setJsonError("");
          setJsonSuccess("");
        }}
        spellCheck={false}
      />

      {jsonError && (
        <div className="json-editor-error">{jsonError}</div>
      )}

      {jsonSuccess && (
        <div className="json-editor-success">{jsonSuccess}</div>
      )}

      <div className="json-editor-actions">
  <label className="json-editor-upload">
    ↑ Upload JSON
    <input
      type="file"
      accept=".json,application/json"
      onChange={uploadJson}
    />
  </label>

  <button
    type="button"
    className="json-editor-download"
    onClick={downloadJson}
  >
    ↓ Download JSON
  </button>

  <button
    type="button"
    className="json-editor-reset"
    onClick={resetDemo}
  >
    ↻ Reset Demo
  </button>
</div>

<button
  type="button"
  className="json-editor-apply"
  onClick={applyJson}
>
  JSON verilerini uygula
</button>
    </div>
  )}
</div>
          <button
            className="add-candidate-button"
            onClick={() => setShowForm((value) => !value)}
          >
            {showForm ? "− Formu kapat" : "+ Yeni aday ekle"}
          </button>

          {showForm && (
            <form className="candidate-form" onSubmit={addCandidate}>
              <h3>Yeni aday bilgileri</h3>

              <label className="field-label">Ad *</label>
              <input required value={form.firstName}
                onChange={(e) => updateForm("firstName", e.target.value)} />

              <label className="field-label">Soyad *</label>
              <input required value={form.lastName}
                onChange={(e) => updateForm("lastName", e.target.value)} />

              <label className="field-label">E-posta</label>
              <input type="email" value={form.email}
                onChange={(e) => updateForm("email", e.target.value)} />

              <label className="field-label">Telefon</label>
              <input value={form.phone}
                onChange={(e) => updateForm("phone", e.target.value)} />

              <label className="field-label">Şehir</label>
              <input value={form.city}
                onChange={(e) => updateForm("city", e.target.value)} />

              <label className="field-label">Ülke</label>
              <input value={form.country}
                onChange={(e) => updateForm("country", e.target.value)} />

              <label className="field-label">Pozisyon / Ünvan *</label>
              <input required value={form.headline}
                onChange={(e) => updateForm("headline", e.target.value)} />

              <label className="field-label">Profil özeti</label>
              <textarea rows={4} value={form.summary}
                onChange={(e) => updateForm("summary", e.target.value)} />

              <label className="field-label">Yetenekler</label>
              <input
                placeholder="React, TypeScript, Python"
                value={form.skills}
                onChange={(e) => updateForm("skills", e.target.value)}
              />

              <label className="field-label">Diller</label>
              <textarea rows={3}
                placeholder={"Türkçe | Ana dil\nİngilizce | B2"}
                value={form.languages}
                onChange={(e) => updateForm("languages", e.target.value)}
              />

              <label className="field-label">İş deneyimi</label>
              <textarea rows={4}
                placeholder={"Yazılım Uzmanı | ABC Ltd. | 2022-2025 | Web uygulamaları geliştirme"}
                value={form.experience}
                onChange={(e) => updateForm("experience", e.target.value)}
              />

              <label className="field-label">Eğitim</label>
              <textarea rows={3}
                placeholder={"Bilgisayar Mühendisliği | İstanbul Üniversitesi | 2018-2022"}
                value={form.education}
                onChange={(e) => updateForm("education", e.target.value)}
              />

              <label className="field-label">Sertifikalar</label>
              <textarea rows={3}
                placeholder={"React Developer\nProject Management"}
                value={form.certifications}
                onChange={(e) => updateForm("certifications", e.target.value)}
              />

              <button className="save-candidate-button" type="submit">
                ✓ Adayı kaydet
              </button>
            </form>
          )}

          <label className="field-label" htmlFor="candidate">Aday seçin</label>
          <select
            id="candidate"
            className="select-control"
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
            disabled={!candidates.length}
          >
            {candidates.length === 0 && (
              <option value="">Henüz aday yok</option>
            )}
            {candidates.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.firstName} {candidate.lastName} — {candidate.headline}
              </option>
            ))}
          </select>

         <button
  type="button"
  className="delete-candidate-button"
  onClick={deleteCandidate}
  disabled={!selected}
  title="Adayı sil"
  aria-label="Seçili adayı sil"
>
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
  </svg>
</button>

          <div className="field-label">Profil görünümü</div>
          <div className="mode-switch">
            <button
              className={mode === "named" ? "mode-option active" : "mode-option"}
              onClick={() => setMode("named")}
              disabled={!selected}
            >
              <span className="mode-icon">◎</span>
              <span><b>İsimli profil</b><small>İletişim bilgileri dahil</small></span>
            </button>
            <button
              className={mode === "anonymous" ? "mode-option active" : "mode-option"}
              onClick={() => setMode("anonymous")}
              disabled={!selected}
            >
              <span className="mode-icon">◉</span>
              <span><b>Anonim profil</b><small>Kişisel bilgiler gizli</small></span>
            </button>
          </div>

          <button className="settings-toggle" onClick={() => setShowSettings((value) => !value)}>
            <span>⚙</span> Kurumsal kimlik
            <span className="chevron">{showSettings ? "−" : "+"}</span>
          </button>

          {showSettings && (
            <div className="settings-box">
              <label className="field-label" htmlFor="company">Firma adı</label>
              <input id="company" value={brand.companyName}
                onChange={(event) => updateBrand("companyName", event.target.value)} />

              <label className="field-label" htmlFor="logo">Logo metni</label>
              <input id="logo" maxLength={8} value={brand.logoText}
                onChange={(event) => updateBrand("logoText", event.target.value)} />

              <label className="field-label" htmlFor="color">Kurumsal renk</label>
              <div className="color-row">
                <input id="color" type="color" value={brand.primaryColor}
                  onChange={(event) => updateBrand("primaryColor", event.target.value)} />
                <span>{brand.primaryColor.toUpperCase()}</span>
              </div>
            </div>
          )}

          <div className="privacy-note">
            <span>✓</span>
            <div>
              <b>Gizlilik odaklı</b>
              <small>Anonim modda iletişim ve doğrudan kimlik bilgileri çıktıdan çıkarılır.</small>
            </div>
          </div>

          <div className="export-area">
            <div className="field-label">DIŞA AKTAR</div>

            {pdfDocument && (
              <PDFDownloadLink
                document={pdfDocument}
                fileName={`aday-profili-${mode}.pdf`}
                className="primary-button"
              >
                {({ loading }) => (
                  <>{loading ? "PDF hazırlanıyor…" : "↓ PDF indir"} <small>A4 • PDF</small></>
                )}
              </PDFDownloadLink>
            )}

            <button
              className="secondary-button"
              onClick={() => downloadCsv(candidatesToCsv(
                candidates.map((candidate) => getProfile(candidate, mode))
              ))}
              disabled={!candidates.length}
            >
              <span>▤</span> CSV dışa aktar <small>.csv</small>
            </button>
            <p className="export-hint">CSV çıktısı mevcut profil görünümüne göre hazırlanır.</p>
          </div>
        </aside>

        <section className="preview-area">
          <div className="preview-heading">
            <div><span className="step">02</span><h2>PDF önizleme</h2></div>
            <div className="preview-meta">
              <span className="live-dot" /> CANLI ÖNİZLEME
              <span className="a4-badge">A4</span>
            </div>
          </div>

         <div className="pdf-frame">
  {pdfDocument ? (
    <>
      {/* Просмотр для компьютера */}
      <div className="pdf-desktop-preview">
        <PDFViewer
          key={`${selectedId}-${mode}-${brand.primaryColor}-${brand.companyName}-${brand.logoText}`}
          width="100%"
          height="100%"
          showToolbar
        >
          {pdfDocument}
        </PDFViewer>
      </div>

      {/* Открытие PDF на телефоне */}
      <div className="pdf-mobile-preview">
        <BlobProvider document={pdfDocument}>
          {({ url, loading, error }) => {
            if (loading) {
              return <p>PDF hazırlanıyor…</p>;
            }

            if (error || !url) {
              return <p>PDF oluşturulamadı. Lütfen tekrar deneyin.</p>;
            }

            return (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="mobile-pdf-open"
              >
                PDF'yi aç
              </a>
            );
          }}
        </BlobProvider>
      </div>
    </>
  ) : (
    <div className="empty-preview">
      Henüz aday bulunmuyor. Yeni aday ekleyerek başlayın.
    </div>
  )}
</div>
        </section>
      </section>

      <footer className="footer">
        <span>HR EXPORT STUDIO</span>
        <span>React + TypeScript · PDF & CSV Module Demo</span>
        <span>Örnek veriler kullanılmıştır</span>
      </footer>
    </main>
  );
}
