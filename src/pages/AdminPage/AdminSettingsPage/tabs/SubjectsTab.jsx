import React, { useEffect, useState } from "react";

export default function SubjectsTab({ initialItems = [], onSave, saving }) {
  const [items, setItems] = useState([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    setItems(Array.isArray(initialItems) ? initialItems : []);
  }, [initialItems]);

  const add = () => {
    setError(null);
    const v = (input || "").trim();
    if (!v) return;
    if (v.length > 80) {
      setError("Máx. 80 caracteres por assunto");
      return;
    }
    const exists = items.find((x) => x.toLowerCase() === v.toLowerCase());
    if (exists) {
      setError("Assunto já existe");
      return;
    }
    setItems((prev) => [...prev, v]);
    setInput("");
  };

  const remove = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const move = (from, to) => {
    if (to < 0 || to >= items.length) return;
    const next = items.slice();
    const [spliced] = next.splice(from, 1);
    next.splice(to, 0, spliced);
    setItems(next);
  };

  return (
    <div
      className="bg-white/90 p-6 rounded-2xl shadow-lg border"
      style={{ borderColor: "#5170ff" }}
    >
      <h2 className="text-xl font-semibold mb-2" style={{ color: "#1801ad" }}>
        Assuntos do agendamento
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        Defina as opções que aparecerão no campo "Assunto" do modal de
        agendamento.
      </p>
      <div className="flex gap-2 items-end mb-3 flex-wrap">
        <div className="flex-1 min-w-[240px]">
          <label className="text-xs text-slate-600">Novo assunto</label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="Ex.: Dúvidas gerais"
          />
        </div>
        <button
          type="button"
          onClick={add}
          className="px-4 py-2 rounded-md text-sm font-medium shadow bg-blue-600 text-white"
        >
          Adicionar
        </button>
      </div>
      {error && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2 mb-2">
          {error}
        </div>
      )}
      {items.length === 0 ? (
        <p className="text-sm text-slate-500">Nenhum assunto cadastrado.</p>
      ) : (
        <ul className="divide-y border rounded">
          {items.map((it, idx) => (
            <li
              key={`${it}-${idx}`}
              className="flex items-center justify-between px-3 py-2"
            >
              <span className="text-sm text-blue-900">{it}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => move(idx, idx - 1)}
                  className="px-2 py-1 rounded border text-xs bg-white"
                  title="Mover para cima"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, idx + 1)}
                  className="px-2 py-1 rounded border text-xs bg-white"
                  title="Mover para baixo"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="px-2 py-1 rounded text-xs bg-red-600 text-white"
                >
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="flex justify-end mt-4">
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(items)}
          className="px-4 py-2 rounded text-sm font-semibold shadow"
          style={{ background: "#1801ad", color: "#fff" }}
        >
          {saving ? "Salvando..." : "Salvar Assuntos"}
        </button>
      </div>
    </div>
  );
}
