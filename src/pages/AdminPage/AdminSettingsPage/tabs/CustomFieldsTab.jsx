import React, { useEffect, useMemo, useState } from "react";

function toSlug(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]+/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export default function CustomFieldsTab({ initialItems = [], onSave, saving }) {
  const [items, setItems] = useState([]);
  const [draft, setDraft] = useState({
    label: "",
    type: "text",
    required: false,
    enabled: true,
    options: "", // comma-separated for UI convenience
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    setItems(Array.isArray(initialItems) ? initialItems : []);
  }, [initialItems]);

  const canAdd = useMemo(() => draft.label.trim().length > 0, [draft.label]);

  const add = () => {
    setError(null);
    if (!canAdd) return;
    const label = draft.label.trim();
    if (label.length > 80) {
      setError("Máx. 80 caracteres para o rótulo");
      return;
    }
    const key = toSlug(label);
    if (!key) {
      setError("Rótulo inválido");
      return;
    }
    if (items.find((f) => f.key === key)) {
      setError("Já existe um campo com esse rótulo");
      return;
    }
    let opts = [];
    if (draft.type === "select") {
      opts = (draft.options || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (!opts.length) {
        setError("Informe ao menos uma opção para a lista");
        return;
      }
    }
    setItems((prev) => [
      ...prev,
      {
        key,
        label,
        type: draft.type,
        required: !!draft.required,
        enabled: draft.enabled !== false,
        options: opts,
      },
    ]);
    setDraft({
      label: "",
      type: "text",
      required: false,
      enabled: true,
      options: "",
    });
  };

  const remove = (key) => setItems((prev) => prev.filter((x) => x.key !== key));

  const toggle = (key, prop) =>
    setItems((prev) =>
      prev.map((x) => (x.key === key ? { ...x, [prop]: !x[prop] } : x))
    );

  const move = (from, to) => {
    if (to < 0 || to >= items.length) return;
    const next = items.slice();
    const [sp] = next.splice(from, 1);
    next.splice(to, 0, sp);
    setItems(next);
  };

  const save = () => onSave(items);

  return (
    <div
      className="bg-white/90 p-6 rounded-2xl shadow-lg border"
      style={{ borderColor: "#5170ff" }}
    >
      <h2 className="text-xl font-semibold mb-2" style={{ color: "#1801ad" }}>
        Campos personalizados
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        Crie campos extras para o formulário de agendamento. Tipos: texto,
        número ou lista.
      </p>

      <div className="grid md:grid-cols-5 gap-3 mb-2">
        <div className="md:col-span-2">
          <label className="text-xs text-slate-600">Rótulo</label>
          <input
            className="w-full border rounded px-3 py-2 text-sm"
            value={draft.label}
            onChange={(e) => setDraft({ ...draft, label: e.target.value })}
            placeholder="Ex.: Número da loja"
          />
        </div>
        <div>
          <label className="text-xs text-slate-600">Tipo</label>
          <select
            className="w-full border rounded px-3 py-2 text-sm"
            value={draft.type}
            onChange={(e) => setDraft({ ...draft, type: e.target.value })}
          >
            <option value="text">Texto</option>
            <option value="number">Número</option>
            <option value="select">Lista</option>
          </select>
        </div>
        {draft.type === "select" && (
          <div className="md:col-span-2">
            <label className="text-xs text-slate-600">
              Opções (separadas por vírgula)
            </label>
            <input
              className="w-full border rounded px-3 py-2 text-sm"
              value={draft.options}
              onChange={(e) => setDraft({ ...draft, options: e.target.value })}
              placeholder="Ex.: Bronze, Prata, Ouro"
            />
          </div>
        )}
      </div>
      <div className="flex items-center gap-4 mb-3">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={!!draft.required}
            onChange={() => setDraft({ ...draft, required: !draft.required })}
          />
          Obrigatório
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={draft.enabled !== false}
            onChange={() =>
              setDraft({ ...draft, enabled: !(draft.enabled !== false) })
            }
          />
          Ativo
        </label>
        <button
          className="px-4 py-2 rounded-md text-sm font-medium shadow bg-blue-600 text-white"
          type="button"
          onClick={add}
          disabled={!canAdd}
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
        <p className="text-sm text-slate-500">Nenhum campo criado.</p>
      ) : (
        <ul className="divide-y border rounded">
          {items.map((f, idx) => (
            <li
              key={f.key}
              className="px-3 py-2 flex items-center justify-between gap-2"
            >
              <div className="text-sm">
                <div className="font-medium text-blue-900">
                  {f.label} <span className="text-slate-500">[{f.type}]</span>
                </div>
                <div className="text-xs text-slate-500">
                  key: {f.key}
                  {f.required ? " • obrigatório" : ""}
                  {f.enabled === false ? " • inativo" : ""}
                </div>
                {f.type === "select" && (
                  <div className="text-xs text-slate-600">
                    Opções: {f.options?.join(", ")}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="px-2 py-1 border rounded text-xs"
                  onClick={() => move(idx, idx - 1)}
                >
                  ↑
                </button>
                <button
                  className="px-2 py-1 border rounded text-xs"
                  onClick={() => move(idx, idx + 1)}
                >
                  ↓
                </button>
                <button
                  className="px-2 py-1 border rounded text-xs"
                  onClick={() => toggle(f.key, "required")}
                >
                  {f.required ? "Tornar opcional" : "Tornar obrigatório"}
                </button>
                <button
                  className="px-2 py-1 border rounded text-xs"
                  onClick={() => toggle(f.key, "enabled")}
                >
                  {f.enabled === false ? "Ativar" : "Desativar"}
                </button>
                <button
                  className="px-2 py-1 bg-red-600 text-white rounded text-xs"
                  onClick={() => remove(f.key)}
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
          onClick={save}
          className="px-4 py-2 rounded text-sm font-semibold shadow"
          style={{ background: "#1801ad", color: "#fff" }}
        >
          {saving ? "Salvando..." : "Salvar campos"}
        </button>
      </div>
    </div>
  );
}
