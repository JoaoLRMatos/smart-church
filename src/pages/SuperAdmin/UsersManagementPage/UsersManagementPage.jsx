import React, { useEffect, useState } from "react";
import { listAllUsers, updateUserRole } from "../../../services/apiService";

const roleOptions = ["member", "manager", "admin"];

const UsersManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await listAllUsers();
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

  const changeRole = async (userId, role) => {
    try {
      setUpdating(userId);
      await updateUserRole(userId, role);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role } : u))
      );
    } catch (e) {
      alert(e.message || "Falha ao atualizar role");
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return <p className="p-6">Carregando usuários...</p>;
  if (error) return <p className="p-6 text-red-500">Erro: {error}</p>;

  return (
    <div className="p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Usuários</h1>
        <button
          onClick={load}
          className="px-3 py-1 text-sm rounded bg-blue-600 text-white"
        >
          Recarregar
        </button>
      </header>
      <div className="overflow-x-auto border rounded">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-2">Nome</th>
              <th className="p-2">Email</th>
              <th className="p-2">Role</th>
              <th className="p-2">Tenant</th>
              <th className="p-2">Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t">
                <td className="p-2">{u.name}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2 capitalize">{u.role}</td>
                <td className="p-2">{u.tenantId}</td>
                <td className="p-2">
                  <div className="flex gap-2 flex-wrap">
                    {roleOptions.map((r) => (
                      <button
                        key={r}
                        disabled={u.role === r || updating === u._id}
                        onClick={() => changeRole(u._id, r)}
                        className={`px-2 py-1 rounded text-xs border ${
                          u.role === r
                            ? "bg-blue-600 text-white"
                            : "bg-white hover:bg-blue-50"
                        } disabled:opacity-50`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && (
          <p className="p-4 text-center text-xs text-gray-500">
            Nenhum usuário encontrado.
          </p>
        )}
      </div>
    </div>
  );
};

export default UsersManagementPage;
