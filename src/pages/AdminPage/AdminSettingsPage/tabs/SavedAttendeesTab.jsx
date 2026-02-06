import React, { useMemo, useState } from "react";

// Simple email validator
const isEmail = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/i.test((v || "").trim());

const emptyRow = () => ({ name: "", email: "" });

export default function SavedAttendeesTab({ items, onChange, onSave, saving }) {
  const [local, setLocal] = useState(() => (Array.isArray(items) ? items : []));
  const [filter, setFilter] = useState("");
  const [error, setError] = useState(null);

  React.useEffect(() => {
    setLocal(Array.isArray(items) ? items : []);
  }, [items]);

  const filtered = useMemo(() => {
    if (!filter) return local;
    const f = filter.toLowerCase();
    return local.filter(
      (i) =>
        (i.name || "").toLowerCase().includes(f) ||
        (i.email || "").toLowerCase().includes(f)
    );
  }, [local, filter]);

  const updateRow = (idx, key, val) => {
    setLocal((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, [key]: val } : r))
    );
  };

  const addRow = () => setLocal((prev) => [...prev, emptyRow()]);
  const removeRow = (idx) =>
    setLocal((prev) => prev.filter((_, i) => i !== idx));

  const handleSave = async () => {
    setError(null);
    // sanitize & validate
    const seen = new Set();
    const list = [];
    for (const r of local) {
      const email = (r.email || "").trim();
      const name = (r.name || "").trim();
      if (!email) continue; // ignore empties
      if (!isEmail(email)) {
        setError(`E-mail inválido: ${email}`);
        return;
      }
      const key = email.toLowerCase();
      if (seen.has(key)) continue; // dedupe
      seen.add(key);
      list.push({ email, name });
      if (list.length >= 500) break;
    }
    await onSave(list);
    onChange(list);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-blue-800 mb-1">
          Contatos pré-cadastrados
        </h2>
        <p className="text-sm text-blue-700">
          Cadastre nomes e e-mails de participantes frequentes para
          selecioná-los rapidamente ao adicionar um usuário a um evento.
        </p>
      </div>

      {error && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2">
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filtrar por nome ou e-mail"
          className="w-full md:max-w-xs border rounded px-3 py-2 text-sm"
        />
        <button
          onClick={addRow}
          className="px-3 py-2 text-sm rounded bg-blue-600 text-white hover:bg-blue-700"
        >
          Adicionar
        </button>
      </div>

      <div className="overflow-auto border rounded bg-white shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-blue-50 text-blue-900">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Nome</th>
              <th className="text-left px-3 py-2 font-medium">Email</th>
              <th className="text-left px-3 py-2 font-medium w-16">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, idx) => (
              <tr key={idx} className="border-t last:border-b">
                <td className="px-3 py-2">
                  <input
                    value={row.name || ""}
                    onChange={(e) => updateRow(idx, "name", e.target.value)}
                    className="w-full border rounded px-2 py-1"
                    placeholder="Ex.: Maria Silva"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    value={row.email || ""}
                    onChange={(e) => updateRow(idx, "email", e.target.value)}
                    className={`w-full border rounded px-2 py-1 ${
                      row.email && !isEmail(row.email) ? "border-red-300" : ""
                    }`}
                    placeholder="nome@empresa.com"
                  />
                </td>
                <td className="px-3 py-2 text-right">
                  <button
                    onClick={() => removeRow(idx)}
                    className="px-2 py-1 text-xs rounded border text-red-700 border-red-200 hover:bg-red-50"
                  >
                    Remover
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={3} className="px-3 py-4 text-center text-blue-700">
                  Nenhum contato. Clique em "Adicionar" para criar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end gap-2">
        <button
          onClick={handleSave}
          disabled={!!saving}
          className="px-4 py-2 text-sm rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
        >
          {saving ? "Salvando..." : "Salvar contatos"}
        </button>
      </div>
    </div>
  );
}
