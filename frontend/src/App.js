import { useState, useEffect, useRef } from "react";

// ─── Inline Styles ─────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display:ital@0;1&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #080d14;
    --surface: #0f1824;
    --surface2: #162032;
    --border: rgba(255,255,255,0.07);
    --border-bright: rgba(255,255,255,0.15);
    --text: #e8edf5;
    --text-dim: #6b7a8d;
    --text-mid: #a0aec0;
    --green: #00e5a0;
    --green-dim: rgba(0,229,160,0.12);
    --yellow: #ffd166;
    --yellow-dim: rgba(255,209,102,0.12);
    --red: #ff6b6b;
    --red-dim: rgba(255,107,107,0.12);
    --blue: #4facfe;
    --blue-dim: rgba(79,172,254,0.1);
    --radius: 12px;
    --radius-lg: 20px;
  }

  html { scroll-behavior: smooth; }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: 'DM Sans', sans-serif;
    min-height: 100vh;
    overflow-x: hidden;
  }

  /* Grid background */
  body::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(rgba(0,229,160,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,229,160,0.03) 1px, transparent 1px);
    background-size: 40px 40px;
    pointer-events: none;
    z-index: 0;
  }

  .app { position: relative; z-index: 1; max-width: 1100px; margin: 0 auto; padding: 0 24px 80px; }

  /* Header */
  .header {
    padding: 40px 0 32px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 40px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
  }

  .logo-group {}
  .logo-eyebrow {
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    color: var(--green);
    letter-spacing: 3px;
    text-transform: uppercase;
    margin-bottom: 8px;
  }

  .logo-title {
    font-family: 'DM Serif Display', serif;
    font-size: clamp(32px, 5vw, 52px);
    color: var(--text);
    line-height: 1;
    letter-spacing: -1px;
  }

  .logo-title span { color: var(--green); font-style: italic; }

  .header-badges { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
  .badge {
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    padding: 5px 12px;
    border-radius: 100px;
    letter-spacing: 1px;
    text-transform: uppercase;
  }
  .badge-green { background: var(--green-dim); color: var(--green); border: 1px solid rgba(0,229,160,0.2); }
  .badge-blue { background: var(--blue-dim); color: var(--blue); border: 1px solid rgba(79,172,254,0.2); }

  /* Layout */
  .layout { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  @media(max-width: 720px) { .layout { grid-template-columns: 1fr; } }

  /* Cards */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 28px;
    transition: border-color 0.2s;
  }
  .card:hover { border-color: var(--border-bright); }

  .card-title {
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    color: var(--text-dim);
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .card-title::before {
    content: '';
    display: inline-block;
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--green);
  }

  /* Search */
  .search-wrap { position: relative; margin-bottom: 16px; }
  .search-input {
    width: 100%;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 14px 16px 14px 44px;
    color: var(--text);
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .search-input:focus {
    border-color: var(--green);
    box-shadow: 0 0 0 3px rgba(0,229,160,0.08);
  }
  .search-input::placeholder { color: var(--text-dim); }
  .search-icon {
    position: absolute;
    left: 16px; top: 50%;
    transform: translateY(-50%);
    color: var(--text-dim);
    font-size: 16px;
  }

  /* Dropdown */
  .dropdown {
    position: absolute;
    top: calc(100% + 6px);
    left: 0; right: 0;
    background: var(--surface2);
    border: 1px solid var(--border-bright);
    border-radius: var(--radius);
    z-index: 100;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(0,0,0,0.5);
    max-height: 300px;
    overflow-y: auto;
  }
  .dropdown-item {
    padding: 12px 16px;
    cursor: pointer;
    transition: background 0.15s;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .dropdown-item:last-child { border-bottom: none; }
  .dropdown-item:hover { background: var(--green-dim); }
  .dropdown-item.selected { background: var(--green-dim); border-left: 2px solid var(--green); }
  .dropdown-name { font-size: 14px; font-weight: 500; color: var(--text); }
  .dropdown-cat {
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    color: var(--text-dim);
    white-space: nowrap;
  }

  /* Form Fields */
  .field { margin-bottom: 16px; }
  .field-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--text-dim);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 8px;
    display: block;
  }
  .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  .input-wrap { position: relative; }
  .field-input {
    width: 100%;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 13px 50px 13px 16px;
    color: var(--text);
    font-family: 'Space Mono', monospace;
    font-size: 16px;
    font-weight: 700;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    -moz-appearance: textfield;
  }
  .field-input::-webkit-outer-spin-button,
  .field-input::-webkit-inner-spin-button { -webkit-appearance: none; }
  .field-input:focus {
    border-color: var(--green);
    box-shadow: 0 0 0 3px rgba(0,229,160,0.08);
  }
  .input-unit {
    position: absolute;
    right: 14px; top: 50%;
    transform: translateY(-50%);
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    color: var(--text-dim);
    text-transform: uppercase;
  }

  /* Age tabs */
  .age-tabs { display: flex; gap: 6px; margin-bottom: 12px; flex-wrap: wrap; }
  .age-tab {
    padding: 6px 14px;
    border-radius: 100px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    background: var(--surface2);
    border: 1px solid var(--border);
    color: var(--text-dim);
    transition: all 0.15s;
  }
  .age-tab:hover { border-color: var(--border-bright); color: var(--text); }
  .age-tab.active { background: var(--green-dim); border-color: var(--green); color: var(--green); }

  /* Calculate Button */
  .calc-btn {
    width: 100%;
    padding: 16px;
    background: var(--green);
    color: #040a0a;
    font-family: 'Space Mono', monospace;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 2px;
    text-transform: uppercase;
    border: none;
    border-radius: var(--radius);
    cursor: pointer;
    transition: all 0.2s;
    margin-top: 8px;
    position: relative;
    overflow: hidden;
  }
  .calc-btn:hover { background: #00f0aa; transform: translateY(-1px); box-shadow: 0 8px 30px rgba(0,229,160,0.3); }
  .calc-btn:active { transform: translateY(0); }
  .calc-btn:disabled { background: var(--surface2); color: var(--text-dim); cursor: not-allowed; transform: none; box-shadow: none; }

  /* Results */
  .result-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    overflow: hidden;
    transition: all 0.3s;
    animation: slideUp 0.4s ease forwards;
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(16px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .result-header {
    padding: 20px 28px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }

  .result-medicine { font-size: 18px; font-weight: 600; color: var(--text); }
  .result-category { font-size: 12px; color: var(--text-dim); margin-top: 4px; }

  .safety-pill {
    padding: 6px 14px;
    border-radius: 100px;
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1px;
    white-space: nowrap;
  }
  .safety-safe { background: var(--green-dim); color: var(--green); border: 1px solid rgba(0,229,160,0.25); }
  .safety-caution { background: var(--yellow-dim); color: var(--yellow); border: 1px solid rgba(255,209,102,0.25); }
  .safety-warning { background: var(--red-dim); color: var(--red); border: 1px solid rgba(255,107,107,0.25); }

  .result-body { padding: 28px; }

  /* Big Dose Display */
  .dose-display {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 24px;
    margin-bottom: 24px;
    text-align: center;
    position: relative;
    overflow: hidden;
  }
  .dose-display::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
  }
  .dose-display.safe::before { background: linear-gradient(90deg, var(--green), transparent); }
  .dose-display.caution::before { background: linear-gradient(90deg, var(--yellow), transparent); }
  .dose-display.warning::before { background: linear-gradient(90deg, var(--red), transparent); }

  .dose-label {
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    color: var(--text-dim);
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-bottom: 8px;
  }
  .dose-value {
    font-family: 'Space Mono', monospace;
    font-size: 48px;
    font-weight: 700;
    line-height: 1;
    margin-bottom: 4px;
  }
  .dose-value.safe { color: var(--green); }
  .dose-value.caution { color: var(--yellow); }
  .dose-value.warning { color: var(--red); }
  .dose-unit { font-family: 'Space Mono', monospace; font-size: 16px; color: var(--text-dim); }

  .dose-cap-note {
    margin-top: 10px;
    font-size: 12px;
    color: var(--yellow);
    background: var(--yellow-dim);
    padding: 6px 14px;
    border-radius: 100px;
    display: inline-block;
  }

  /* Stats Grid */
  .stats-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 20px; }
  @media(max-width: 500px) { .stats-grid { grid-template-columns: 1fr 1fr; } }
  .stat-item {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 14px;
  }
  .stat-label { font-size: 11px; color: var(--text-dim); margin-bottom: 6px; font-weight: 500; }
  .stat-value { font-family: 'Space Mono', monospace; font-size: 16px; font-weight: 700; color: var(--text); }
  .stat-value small { font-size: 11px; color: var(--text-dim); font-weight: 400; }

  /* Safety Message */
  .safety-msg {
    border-radius: var(--radius);
    padding: 14px 16px;
    font-size: 13px;
    line-height: 1.5;
    margin-bottom: 16px;
  }
  .safety-msg.safe { background: var(--green-dim); border: 1px solid rgba(0,229,160,0.15); color: #a0f5d4; }
  .safety-msg.caution { background: var(--yellow-dim); border: 1px solid rgba(255,209,102,0.15); color: #ffe5a0; }
  .safety-msg.warning { background: var(--red-dim); border: 1px solid rgba(255,107,107,0.15); color: #ffb8b8; }

  /* Tags */
  .tags-section { margin-bottom: 16px; }
  .tags-label { font-size: 11px; color: var(--text-dim); margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; }
  .tag {
    padding: 4px 10px;
    border-radius: 100px;
    font-size: 11px;
    font-weight: 500;
  }
  .tag-red { background: var(--red-dim); color: var(--red); border: 1px solid rgba(255,107,107,0.15); }
  .tag-yellow { background: var(--yellow-dim); color: var(--yellow); border: 1px solid rgba(255,209,102,0.15); }

  .notes-box {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 14px 16px;
    font-size: 13px;
    line-height: 1.6;
    color: var(--text-mid);
  }

  /* Interaction Checker */
  .interaction-section {
    margin-top: 24px;
    padding-top: 24px;
    border-top: 1px solid var(--border);
  }

  .interaction-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
  .interaction-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    cursor: pointer;
    transition: all 0.15s;
    justify-content: space-between;
  }
  .interaction-item:hover { border-color: var(--border-bright); }
  .interaction-item.selected { border-color: var(--blue); background: var(--blue-dim); }
  .interaction-name { font-size: 14px; font-weight: 500; }
  .interaction-cat { font-size: 11px; color: var(--text-dim); }
  .check-btn {
    width: 100%;
    padding: 13px;
    background: transparent;
    color: var(--blue);
    font-family: 'Space Mono', monospace;
    font-size: 12px;
    letter-spacing: 1px;
    text-transform: uppercase;
    border: 1px solid rgba(79,172,254,0.3);
    border-radius: var(--radius);
    cursor: pointer;
    transition: all 0.2s;
    margin-top: 12px;
  }
  .check-btn:hover { background: var(--blue-dim); border-color: var(--blue); }
  .check-btn:disabled { opacity: 0.4; cursor: not-allowed; }

  .interaction-result {
    margin-top: 12px;
    padding: 14px;
    background: var(--surface2);
    border-radius: var(--radius);
    animation: slideUp 0.3s ease;
  }
  .interaction-found {
    border: 1px solid rgba(255,107,107,0.2);
    background: var(--red-dim);
  }
  .interaction-clear {
    border: 1px solid rgba(0,229,160,0.2);
    background: var(--green-dim);
  }
  .interaction-result-title { font-weight: 600; font-size: 14px; margin-bottom: 8px; }
  .interaction-pair {
    font-size: 12px;
    color: var(--text-mid);
    padding: 8px;
    background: rgba(255,107,107,0.1);
    border-radius: 8px;
    margin-top: 6px;
  }

  /* Empty state */
  .empty-result {
    background: var(--surface);
    border: 1px dashed var(--border);
    border-radius: var(--radius-lg);
    padding: 48px;
    text-align: center;
    color: var(--text-dim);
  }
  .empty-icon { font-size: 40px; margin-bottom: 16px; opacity: 0.5; }
  .empty-title { font-size: 16px; font-weight: 500; color: var(--text-mid); margin-bottom: 8px; }
  .empty-desc { font-size: 14px; line-height: 1.5; }

  /* Loading */
  .loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 40px;
    color: var(--text-dim);
    font-size: 14px;
  }
  .spinner {
    width: 20px; height: 20px;
    border: 2px solid var(--border);
    border-top-color: var(--green);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* Error */
  .error-box {
    background: var(--red-dim);
    border: 1px solid rgba(255,107,107,0.2);
    border-radius: var(--radius);
    padding: 14px 16px;
    font-size: 13px;
    color: var(--red);
    margin-top: 12px;
  }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border-bright); border-radius: 3px; }

  /* Footer */
  .footer {
    margin-top: 60px;
    padding-top: 24px;
    border-top: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
  }
  .footer-text { font-size: 12px; color: var(--text-dim); }
  .footer-disclaimer {
    font-size: 11px;
    color: var(--text-dim);
    background: var(--yellow-dim);
    border: 1px solid rgba(255,209,102,0.15);
    padding: 8px 14px;
    border-radius: var(--radius);
    max-width: 500px;
    line-height: 1.5;
  }
`;

// ─── Constants ─────────────────────────────────────────────────────────────────
const API_BASE = "http://localhost:8000";

const AGE_PRESETS = [
  { label: "Neonate", months: 0 },
  { label: "3 mo", months: 3 },
  { label: "1 yr", months: 12 },
  { label: "5 yr", months: 60 },
  { label: "10 yr", months: 120 },
  { label: "Adult", months: 300 },
];

// ─── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [medicines, setMedicines] = useState([]);
  const [searchQ, setSearchQ] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedMed, setSelectedMed] = useState(null);
  const [weight, setWeight] = useState("");
  const [ageMonths, setAgeMonths] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Interaction checker
  const [selectedForInteraction, setSelectedForInteraction] = useState([]);
  const [interactionResult, setInteractionResult] = useState(null);
  const [interactionLoading, setInteractionLoading] = useState(false);

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  // Inject CSS
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Load medicines
  useEffect(() => {
    fetch(`${API_BASE}/medicines`)
      .then(r => r.json())
      .then(setMedicines)
      .catch(() => {
        // Demo fallback data if backend isn't running
        setMedicines([
          { id: "paracetamol", name: "Paracetamol (Acetaminophen)", category: "Analgesic / Antipyretic", aliases: ["calpol", "crocin"] },
          { id: "ibuprofen", name: "Ibuprofen", category: "NSAID / Analgesic", aliases: ["brufen", "advil"] },
          { id: "amoxicillin", name: "Amoxicillin", category: "Antibiotic (Penicillin)", aliases: ["amoxil"] },
          { id: "azithromycin", name: "Azithromycin", category: "Antibiotic (Macrolide)", aliases: ["zithromax"] },
          { id: "adrenaline", name: "Adrenaline (Epinephrine)", category: "Emergency / Vasopressor", aliases: ["epinephrine"] },
          { id: "ondansetron", name: "Ondansetron", category: "Antiemetic", aliases: ["zofran"] },
          { id: "diazepam", name: "Diazepam", category: "Anticonvulsant", aliases: ["valium"] },
          { id: "morphine", name: "Morphine", category: "Opioid Analgesic", aliases: [] },
        ]);
      });
  }, []);

  // Filtered list
  const filtered = medicines.filter(m => {
    if (!searchQ) return true;
    const q = searchQ.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.aliases.some(a => a.toLowerCase().includes(q))
    );
  });

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!dropdownRef.current?.contains(e.target) && e.target !== searchRef.current) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selectMedicine = (med) => {
    setSelectedMed(med);
    setSearchQ(med.name);
    setShowDropdown(false);
    setResult(null);
    setError(null);
  };

  const calculate = async () => {
    if (!selectedMed || !weight || !ageMonths) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}/calculate-dose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          medicine_id: selectedMed.id,
          weight_kg: parseFloat(weight),
          age_months: parseInt(ageMonths),
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Calculation failed");
      }
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleInteraction = (med) => {
    setSelectedForInteraction(prev => {
      const exists = prev.find(m => m.id === med.id);
      if (exists) return prev.filter(m => m.id !== med.id);
      if (prev.length >= 5) return prev;
      return [...prev, med];
    });
    setInteractionResult(null);
  };

  const checkInteractions = async () => {
    if (selectedForInteraction.length < 2) return;
    setInteractionLoading(true);
    setInteractionResult(null);
    try {
      const res = await fetch(`${API_BASE}/check-interactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ medicine_ids: selectedForInteraction.map(m => m.id) }),
      });
      const data = await res.json();
      setInteractionResult(data);
    } catch (e) {
      setInteractionResult({ error: e.message });
    } finally {
      setInteractionLoading(false);
    }
  };

  const canCalculate = selectedMed && weight > 0 && ageMonths >= 0 && !loading;

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="logo-group">
          <div className="logo-eyebrow">Clinical Decision Support</div>
          <h1 className="logo-title">Medi<span>Dose</span></h1>
        </div>
        <div className="header-badges">
          <span className="badge badge-green">20 Medicines</span>
          <span className="badge badge-blue">Weight-Based</span>
          <span className="badge badge-green">Pediatric Safe</span>
        </div>
      </header>

      <div className="layout">
        {/* LEFT: Input */}
        <div>
          <div className="card">
            <div className="card-title">Patient & Medicine</div>

            {/* Medicine Search */}
            <div className="search-wrap">
              <span className="search-icon">⌕</span>
              <input
                ref={searchRef}
                className="search-input"
                placeholder="Search medicine or brand name..."
                value={searchQ}
                onChange={e => { setSearchQ(e.target.value); setShowDropdown(true); setSelectedMed(null); }}
                onFocus={() => setShowDropdown(true)}
              />
              {showDropdown && filtered.length > 0 && (
                <div className="dropdown" ref={dropdownRef}>
                  {filtered.map(m => (
                    <div
                      key={m.id}
                      className={`dropdown-item ${selectedMed?.id === m.id ? "selected" : ""}`}
                      onMouseDown={() => selectMedicine(m)}
                    >
                      <div>
                        <div className="dropdown-name">{m.name}</div>
                        <div style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 2 }}>
                          {m.aliases.slice(0, 3).join(" · ")}
                        </div>
                      </div>
                      <span className="dropdown-cat">{m.category}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Weight + Age */}
            <div className="field-row">
              <div className="field">
                <label className="field-label">Weight</label>
                <div className="input-wrap">
                  <input
                    type="number"
                    className="field-input"
                    placeholder="0"
                    value={weight}
                    onChange={e => setWeight(e.target.value)}
                    min="0" max="500"
                  />
                  <span className="input-unit">kg</span>
                </div>
              </div>
              <div className="field">
                <label className="field-label">Age</label>
                <div className="input-wrap">
                  <input
                    type="number"
                    className="field-input"
                    placeholder="0"
                    value={ageMonths}
                    onChange={e => setAgeMonths(e.target.value)}
                    min="0"
                  />
                  <span className="input-unit">mo</span>
                </div>
              </div>
            </div>

            {/* Age presets */}
            <div className="age-tabs">
              {AGE_PRESETS.map(p => (
                <button
                  key={p.label}
                  className={`age-tab ${ageMonths == p.months ? "active" : ""}`}
                  onClick={() => setAgeMonths(p.months)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {error && <div className="error-box">⚠ {error}</div>}

            <button
              className="calc-btn"
              onClick={calculate}
              disabled={!canCalculate}
            >
              {loading ? "Calculating..." : "→ Calculate Safe Dose"}
            </button>
          </div>

          {/* Interaction Checker */}
          <div className="card" style={{ marginTop: 24 }}>
            <div className="card-title">Drug Interaction Check</div>
            <p style={{ fontSize: 13, color: "var(--text-dim)", marginBottom: 12, lineHeight: 1.5 }}>
              Select 2–5 medicines to check for interactions.
            </p>

            <div className="interaction-list">
              {medicines.slice(0, 8).map(m => (
                <div
                  key={m.id}
                  className={`interaction-item ${selectedForInteraction.find(s => s.id === m.id) ? "selected" : ""}`}
                  onClick={() => toggleInteraction(m)}
                >
                  <div>
                    <div className="interaction-name">{m.name}</div>
                    <div className="interaction-cat">{m.category}</div>
                  </div>
                  {selectedForInteraction.find(s => s.id === m.id) && (
                    <span style={{ color: "var(--blue)", fontSize: 18 }}>✓</span>
                  )}
                </div>
              ))}
            </div>

            <button
              className="check-btn"
              onClick={checkInteractions}
              disabled={selectedForInteraction.length < 2 || interactionLoading}
            >
              {interactionLoading
                ? "Checking..."
                : `Check Interactions (${selectedForInteraction.length} selected)`}
            </button>

            {interactionResult && !interactionResult.error && (
              <div
                className={`interaction-result ${
                  interactionResult.interaction_count > 0 ? "interaction-found" : "interaction-clear"
                }`}
              >
                <div className="interaction-result-title">
                  {interactionResult.interaction_count > 0
                    ? `⚠ ${interactionResult.interaction_count} Interaction(s) Found`
                    : "✅ No Known Interactions"}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-mid)" }}>{interactionResult.message}</div>
                {interactionResult.interactions_found?.map((ix, i) => (
                  <div key={i} className="interaction-pair">
                    <strong>{ix.drug_a}</strong> + <strong>{ix.drug_b}</strong>: {ix.interaction}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Results */}
        <div>
          {loading && (
            <div className="loading">
              <div className="spinner" />
              Calculating dose...
            </div>
          )}

          {!loading && !result && (
            <div className="empty-result">
              <div className="empty-icon">⚕</div>
              <div className="empty-title">Ready to Calculate</div>
              <div className="empty-desc">
                Select a medicine, enter patient weight and age,<br />then press Calculate.
              </div>
            </div>
          )}

          {!loading && result && (
            <div className="result-card">
              <div className="result-header">
                <div>
                  <div className="result-medicine">{result.medicine_name}</div>
                  <div className="result-category">{result.category} · {result.route} · {result.age_label}</div>
                </div>
                <span className={`safety-pill safety-${result.safety_level}`}>
                  {result.safety_level.toUpperCase()}
                </span>
              </div>

              <div className="result-body">
                {/* Big Dose */}
                <div className={`dose-display ${result.safety_level}`}>
                  <div className="dose-label">Single Dose</div>
                  <div className={`dose-value ${result.safety_level}`}>
                    {result.final_dose_mg}
                    <span className="dose-unit"> mg</span>
                  </div>
                  <div style={{ fontSize: 13, color: "var(--text-dim)", marginTop: 8 }}>
                    {result.dose_per_kg} mg/kg × {result.weight_kg} kg = {result.calculated_dose_mg} mg
                  </div>
                  {result.was_capped && (
                    <div className="dose-cap-note">⚡ Capped — {result.cap_reason}</div>
                  )}
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-label">Frequency</div>
                    <div className="stat-value">
                      Q{result.frequency_hours}h
                      <small style={{ display: "block", marginTop: 2 }}>every {result.frequency_hours} hrs</small>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-label">Doses / Day</div>
                    <div className="stat-value">
                      {result.doses_per_day}×
                      <small style={{ display: "block", marginTop: 2 }}>per day</small>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-label">Daily Total</div>
                    <div className="stat-value">
                      {result.total_daily_dose_mg}
                      <small> mg/day</small>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-label">Max Single</div>
                    <div className="stat-value">
                      {result.max_single_dose_mg}
                      <small> mg</small>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-label">Max Daily</div>
                    <div className="stat-value">
                      {result.max_daily_dose_mg}
                      <small> mg/day</small>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-label">Patient</div>
                    <div className="stat-value">
                      {result.weight_kg}
                      <small> kg</small>
                    </div>
                  </div>
                </div>

                {/* Safety Message */}
                <div className={`safety-msg ${result.safety_level}`}>
                  {result.safety_message}
                </div>

                {/* Contraindications */}
                {result.contraindications.length > 0 && (
                  <div className="tags-section">
                    <div className="tags-label">⛔ Contraindications</div>
                    <div className="tags">
                      {result.contraindications.map((c, i) => (
                        <span key={i} className="tag tag-red">{c}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactions */}
                {result.interactions.length > 0 && (
                  <div className="tags-section">
                    <div className="tags-label">⚡ Known Interactions</div>
                    <div className="tags">
                      {result.interactions.map((ix, i) => (
                        <span key={i} className="tag tag-yellow">{ix}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div className="notes-box">
                  <strong style={{ fontSize: 11, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    Clinical Notes
                  </strong>
                  <p style={{ marginTop: 6 }}>{result.notes}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="footer">
        <div className="footer-text">MediDose v1.0 · Built for Medical Professionals</div>
        <div className="footer-disclaimer">
          ⚠ For clinical decision support only. Always verify doses against current guidelines and institutional protocols. Not a substitute for clinical judgment.
        </div>
      </footer>
    </div>
  );
}