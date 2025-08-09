import React, { useState, useEffect, useRef } from "react";


function useLocalStorage(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch (e) {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (e) {}
  }, [key, state]);
  return [state, setState];
}

function Header({ onOpenAdmin }) {
  return (
    <header className="bg-gradient-to-r from-indigo-600 to-violet-500 text-white p-6 rounded-b-2xl">
      <div className="container mx-auto flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold">BrandHub</h1>
          <p className="mt-1 opacity-90">Showcase your brand · Upload marketing materials · Accept applications</p>
        </div>
        <div className="flex gap-2">
          <button onClick={onOpenAdmin} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded">Admin</button>
        </div>
      </div>
    </header>
  );
}

function Showcase({ brand }) {
  return (
    <section className="mt-6 container mx-auto grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 bg-white shadow rounded p-6">
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
            {brand.logo ? (
              <img src={brand.logo} alt="logo" className="object-contain w-full h-full" />
            ) : (
              <span className="text-gray-400">Logo</span>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold">{brand.name || "Your Business"}</h2>
            <p className="mt-1 text-gray-600">{brand.tagline || "Your short tagline goes here."}</p>
          </div>
        </div>

        <div className="mt-6 border-t pt-4 text-gray-700">
          <h3 className="font-semibold">About</h3>
          <p className="mt-2 whitespace-pre-line">{brand.about || "Add an about section for your business here."}</p>
        </div>
      </div>

      <div className="bg-white shadow rounded p-6">
        <h3 className="font-semibold">Quick Links</h3>
        <ul className="mt-3 space-y-2 text-sm text-gray-600">
          <li>Upload marketing materials</li>
          <li>Apply for services or partnerships</li>
          <li>Manage applicants (Admin)</li>
        </ul>
      </div>
    </section>
  );
}

function Materials({ materials, onUpload, onRemove }) {
  const fileRef = useRef();

  function handleFiles(e) {
    const files = Array.from(e.target.files);
    onUpload(files);
    e.target.value = null;
  }

  return (
    <section className="container mx-auto mt-6 bg-white p-6 rounded shadow">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">Marketing Materials</h3>
        <label className="cursor-pointer">
          <input ref={fileRef} type="file" multiple onChange={handleFiles} className="hidden" />
          <div className="px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Upload</div>
        </label>
      </div>

      <div className="mt-4 grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {materials.length === 0 && <div className="text-gray-500">No materials uploaded yet.</div>}
        {materials.map((m) => (
          <div key={m.id} className="border rounded p-3 flex flex-col">
            {m.type.startsWith("image/") ? (
              <img src={m.data} alt={m.name} className="h-40 object-contain rounded" />
            ) : (
              <div className="h-40 flex items-center justify-center border-dashed rounded">{m.name}</div>
            )}
            <div className="mt-2 flex items-center justify-between text-sm">
              <div className="truncate max-w-xs">{m.name}</div>
              <div className="flex gap-2">
                <a href={m.data} download={m.name} className="text-indigo-600">Download</a>
                <button onClick={() => onRemove(m.id)} className="text-red-500">Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ApplicationForm({ onSubmit }) {
  const [form, setForm] = useState({ name: "", email: "", company: "", type: "service", message: "", file: null });
  const [error, setError] = useState("");

  function update(k, v) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  function handleUploadFile(e) {
    const f = e.target.files[0];
    update("file", f);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email) return setError("Name and email are required.");
    onSubmit(form).then(() => {
      setForm({ name: "", email: "", company: "", type: "service", message: "", file: null });
    });
  }

  return (
    <section className="container mx-auto mt-6 bg-white p-6 rounded shadow">
      <h3 className="font-semibold text-lg">Apply for Services / Partnership</h3>
      <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Full name" className="p-2 border rounded" />
        <input value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="Email" className="p-2 border rounded" />
        <input value={form.company} onChange={(e) => update("company", e.target.value)} placeholder="Company (optional)" className="p-2 border rounded" />
        <select value={form.type} onChange={(e) => update("type", e.target.value)} className="p-2 border rounded">
          <option value="service">Service Request</option>
          <option value="partnership">Partnership</option>
        </select>

        <textarea value={form.message} onChange={(e) => update("message", e.target.value)} placeholder="Tell us what you're looking for..." className="p-2 border rounded md:col-span-2" rows={4} />

        <div className="flex items-center gap-4 md:col-span-2">
          <label className="cursor-pointer">
            <input type="file" onChange={handleUploadFile} className="hidden" />
            <div className="px-3 py-2 bg-gray-100 rounded">Attach file (optional)</div>
          </label>
          <div className="text-sm text-gray-500">{form.file ? form.file.name : "No file attached"}</div>
          <div className="ml-auto">
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Submit Application</button>
          </div>
        </div>
        {error && <div className="text-red-500 text-sm">{error}</div>}
      </form>
    </section>
  );
}

function AdminPanel({ applicants, materials, onClear, onExportCSV, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-start justify-center p-6">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full overflow-auto p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Admin</h3>
          <div className="flex gap-2">
            <button onClick={onExportCSV} className="px-3 py-2 bg-green-600 text-white rounded">Export CSV</button>
            <button onClick={onClear} className="px-3 py-2 bg-red-600 text-white rounded">Clear All</button>
            <button onClick={onClose} className="px-3 py-2 bg-gray-200 rounded">Close</button>
          </div>
        </div>

        <div className="mt-4">
          <h4 className="font-semibold">Applicants ({applicants.length})</h4>
          <div className="mt-2 grid gap-2">
            {applicants.length === 0 && <div className="text-gray-500">No applicants yet.</div>}
            {applicants.map((a) => (
              <div key={a.id} className="border rounded p-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold">{a.name} — {a.type}</div>
                    <div className="text-sm text-gray-600">{a.email} • {a.company}</div>
                    <div className="mt-2 whitespace-pre-line">{a.message}</div>
                  </div>
                  <div className="text-right">
                    {a.file ? <a href={a.file} download className="text-indigo-600">Download attachment</a> : <div className="text-sm text-gray-400">No attachment</div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <h4 className="font-semibold">Uploaded Materials ({materials.length})</h4>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {materials.map((m) => (
              <div key={m.id} className="border rounded p-2 flex items-center justify-between">
                <div className="truncate">{m.name}</div>
                <a href={m.data} download className="text-indigo-600">Download</a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Utility helpers
function uid(prefix = "id") {
  return ${prefix}_${Math.random().toString(36).slice(2, 9)};
}

async function fileToDataURL(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(reader.result);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
}

export default function BusinessPortalApp() {
  const [brand, setBrand] = useLocalStorage("bh_brand", { name: "", tagline: "", about: "", logo: null });
  const [materials, setMaterials] = useLocalStorage("bh_materials", []);
  const [applicants, setApplicants] = useLocalStorage("bh_applicants", []);
  const [showAdmin, setShowAdmin] = useState(false);

  // Upload handler for marketing materials
  async function handleUpload(files) {
    const items = await Promise.all(
      files.map(async (f) => {
        const data = await fileToDataURL(f);
        return { id: uid("mat"), name: f.name, type: f.type, data, uploadedAt: Date.now() };
      })
    );
    setMaterials((s) => [...items, ...s]);
  }

  function handleRemoveMaterial(id) {
    setMaterials((s) => s.filter((m) => m.id !== id));
  }

  // Application submit
  async function handleApplicationSubmit(form) {
    // If a file is attached, convert to data URL
    let fileData = null;
    if (form.file) fileData = await fileToDataURL(form.file);
    const entry = {
      id: uid("app"),
      name: form.name,
      email: form.email,
      company: form.company,
      type: form.type,
      message: form.message,
      file: fileData,
      createdAt: Date.now(),
    };
    setApplicants((s) => [entry, ...s]);
    return Promise.resolve();
  }

  function handleExportCSV() {
    const rows = ["id,name,email,company,type,message,createdAt"].concat(
      applicants.map((a) => [a.id, escapeCsv(a.name), escapeCsv(a.email), escapeCsv(a.company), a.type, escapeCsv(a.message), new Date(a.createdAt).toISOString()].join(","))
    );
    const csv = rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "applicants.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function escapeCsv(text) {
    if (!text && text !== 0) return "";
    const s = String(text);
    if (s.includes(",") || s.includes('"') || s.includes("\n")) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function handleClearAll() {
    if (!confirm("Clear all data? This will remove materials and applicants from localStorage.")) return;
    setMaterials([]);
    setApplicants([]);
  }

  // Simple UI to edit brand
  function BrandEditor() {
    const [local, setLocal] = useState(brand);
    useEffect(() => setLocal(brand), [brand]);
    async function handleLogo(e) {
      const f = e.target.files[0];
      if (!f) return;
      const data = await fileToDataURL(f);
      setLocal((s) => ({ ...s, logo: data }));
    }
    return (
      <section className="container mx-auto mt-6 bg-white p-6 rounded shadow">
        <h3 className="font-semibold">Edit Brand</h3>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input value={local.name} onChange={(e) => setLocal((s) => ({ ...s, name: e.target.value }))} placeholder="Business name" className="p-2 border rounded" />
          <input value={local.tagline} onChange={(e) => setLocal((s) => ({ ...s, tagline: e.target.value }))} placeholder="Tagline" className="p-2 border rounded" />
          <textarea value={local.about} onChange={(e) => setLocal((s) => ({ ...s, about: e.target.value }))} placeholder="About your business" className="p-2 border rounded md:col-span-2" rows={4} />
          <div className="flex items-center gap-4 md:col-span-2">
            <label className="cursor-pointer">
              <input type="file" onChange={handleLogo} className="hidden" />
              <div className="px-3 py-2 bg-gray-100 rounded">Upload logo</div>
            </label>
            <div>
              {local.logo ? <img src={local.logo} className="h-14 object-contain" alt="logo" /> : <div className="text-gray-400">No logo</div>}
            </div>
            <div className="ml-auto">
              <button onClick={() => setBrand(local)} className="px-4 py-2 bg-indigo-600 text-white rounded">Save Brand</button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto">
        <Header onOpenAdmin={() => setShowAdmin(true)} />

        <BrandEditor />

        <Showcase brand={brand} />

        <Materials materials={materials} onUpload={handleUpload} onRemove={handleRemoveMaterial} />

        <ApplicationForm onSubmit={handleApplicationSubmit} />

        {showAdmin && (
          <AdminPanel
            applicants={applicants}
            materials={materials}
            onClear={handleClearAll}
            onExportCSV={handleExportCSV}
            onClose={() => setShowAdmin(false)}
          />
        )}

        <footer className="container mx-auto mt-8 text-center text-sm text-gray-500">Made with ♥ — BrandHub demo</footer>
      </div>
    </div>
  );
}