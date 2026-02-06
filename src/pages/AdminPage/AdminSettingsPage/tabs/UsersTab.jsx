import React, { useEffect, useState } from "react";
import {
  adminListMyUsers,
  adminCreateUser,
  adminAssignByEmail,
} from "../../../../services/apiService";

const UsersTab = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "member",
  });
  const [assignForm, setAssignForm] = useState({
    memberEmail: "",
    managerEmail: "",
  });
  const [feedback, setFeedback] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await adminListMyUsers();
      setUsers(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };
  const handleAssignChange = (e) => {
    const { name, value } = e.target;
    setAssignForm((f) => ({ ...f, [name]: value }));
  };
  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    setFeedback(null);
    try {
      await adminCreateUser(form);
      setForm({ name: "", email: "", password: "", role: "member" });
      setFeedback({ type: "success", msg: "Usuário criado." });
      load();
    } catch (e) {
      setFeedback({ type: "error", msg: e.message });
    } finally {
      setCreating(false);
    }
  };
  const handleAssign = async (e) => {
    e.preventDefault();
    setAssigning(true);
    setFeedback(null);
    try {
      await adminAssignByEmail(assignForm);
      setAssignForm({ memberEmail: "", managerEmail: "" });
      setFeedback({ type: "success", msg: "Vínculo atualizado." });
      load();
    } catch (e) {
      setFeedback({ type: "error", msg: e.message });
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-blue-800 mb-2">Usuários</h2>
        <p className="text-sm text-blue-700 mb-4">
          Admin pode criar managers e members. Vincule membros a um gestor via
          e-mail.
        </p>
        {feedback && (
          <div
            className={`p-2 rounded text-sm ${
              feedback.type === "success"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-700"
            }`}
          >
            {feedback.msg}
          </div>
        )}
      </div>
      <div className="grid md:grid-cols-2 gap-8">
        <form
          onSubmit={handleCreate}
          className="p-4 border rounded-lg bg-white shadow-sm space-y-3"
        >
          <h3 className="font-semibold text-blue-900">Criar Usuário</h3>
          <div>
            <label className="block text-xs font-medium mb-1">Nome</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Senha</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Role</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 text-sm"
            >
              <option value="member">Member</option>
              <option value="manager">Manager</option>
            </select>
          </div>
          <button
            disabled={creating}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded py-2 text-sm font-medium disabled:opacity-60"
          >
            {creating ? "Criando..." : "Criar"}
          </button>
        </form>
        <form
          onSubmit={handleAssign}
          className="p-4 border rounded-lg bg-white shadow-sm space-y-3"
        >
          <h3 className="font-semibold text-blue-900">
            Vincular Member → Manager
          </h3>
          <div>
            <label className="block text-xs font-medium mb-1">
              Email do Member
            </label>
            <input
              name="memberEmail"
              type="email"
              value={assignForm.memberEmail}
              onChange={handleAssignChange}
              required
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              Email do Manager
            </label>
            <input
              name="managerEmail"
              type="email"
              value={assignForm.managerEmail}
              onChange={handleAssignChange}
              required
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
          <button
            disabled={assigning}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded py-2 text-sm font-medium disabled:opacity-60"
          >
            {assigning ? "Salvando..." : "Vincular"}
          </button>
        </form>
      </div>
      <div>
        <h3 className="font-semibold text-blue-900 mb-2">Lista</h3>
        {loading && <p className="text-sm text-blue-700">Carregando...</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        {!loading && !error && (
          <div className="overflow-auto border rounded-lg bg-white shadow-sm">
            <table className="min-w-full text-sm">
              <thead className="bg-blue-50 text-blue-900">
                <tr>
                  <th className="text-left px-3 py-2 font-medium">Nome</th>
                  <th className="text-left px-3 py-2 font-medium">Email</th>
                  <th className="text-left px-3 py-2 font-medium">Role</th>
                  <th className="text-left px-3 py-2 font-medium">Manager</th>
                  <th className="text-left px-3 py-2 font-medium">Criado Em</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-t last:border-b">
                    <td className="px-3 py-1">{u.name}</td>
                    <td className="px-3 py-1">{u.email}</td>
                    <td className="px-3 py-1">{u.role}</td>
                    <td className="px-3 py-1">{u.managerName || "-"}</td>
                    <td className="px-3 py-1">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-3 py-4 text-center text-blue-700"
                    >
                      Nenhum usuário.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UsersTab;
