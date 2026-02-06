import React, { useState, useEffect } from "react";
import {
  getAllTenants,
  superAdminUpdateTenantSlug,
  superAdminUpdateTenantPlan,
} from "../../../services/apiService";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import RegisterModal from "../../../components/RegisterModal/RegisterModal";
import {
  FaWhatsapp,
  FaGoogle,
  FaComments,
  FaPlug,
  FaHeadset,
  FaUsers,
  FaListAlt,
  FaEnvelope,
  FaCalendarAlt,
} from "react-icons/fa";

// Templates de planos pré-configurados
const PLAN_TEMPLATES = {
  basico: {
    name: "Básico",
    features: {
      whatsappEnabled: true,
      googleCalendarEnabled: true,
      googleChatEnabled: false,
      zapierEnabled: false,
      muvdeskEnabled: false,
      messagesEnabled: true,
      usersEnabled: false,
      customFieldsEnabled: false,
    },
  },
  profissional: {
    name: "Profissional",
    features: {
      whatsappEnabled: true,
      googleCalendarEnabled: true,
      googleChatEnabled: true,
      zapierEnabled: true,
      muvdeskEnabled: true,
      messagesEnabled: true,
      usersEnabled: true,
      customFieldsEnabled: true,
    },
  },
  empresarial: {
    name: "Empresarial",
    features: {
      whatsappEnabled: true,
      googleCalendarEnabled: true,
      googleChatEnabled: true,
      zapierEnabled: true,
      muvdeskEnabled: true,
      messagesEnabled: true,
      usersEnabled: true,
      customFieldsEnabled: true,
    },
  },
};

const TenantManagementPage = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState({});
  const [saving, setSaving] = useState({});
  const [planEditing, setPlanEditing] = useState({});
  const [expandedTenant, setExpandedTenant] = useState(null);

  const fetchTenants = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllTenants();
      if (Array.isArray(data)) {
        setTenants(data);
      } else {
        setTenants([]);
        setError("Ocorreu um erro ao carregar os dados dos clientes.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const applyPlanTemplate = (tenantId, templateKey) => {
    const template = PLAN_TEMPLATES[templateKey];
    if (!template) return;

    setPlanEditing((prev) => ({
      ...prev,
      [tenantId]: {
        planName: template.name,
        ...template.features,
      },
    }));
  };

  const saveTenantPlan = async (tenant) => {
    const edited = planEditing[tenant._id] || {};
    try {
      setSaving((s) => ({ ...s, [tenant._id]: true }));
      const res = await superAdminUpdateTenantPlan(tenant._id, {
        planName:
          edited.planName !== undefined
            ? edited.planName
            : tenant.settings?.planName || "",
        features: {
          whatsappEnabled:
            edited.whatsappEnabled !== undefined
              ? edited.whatsappEnabled
              : tenant.settings?.features?.whatsappEnabled !== false,
          googleCalendarEnabled:
            edited.googleCalendarEnabled !== undefined
              ? edited.googleCalendarEnabled
              : tenant.settings?.features?.googleCalendarEnabled !== false,
          googleChatEnabled:
            edited.googleChatEnabled !== undefined
              ? edited.googleChatEnabled
              : tenant.settings?.features?.googleChatEnabled !== false,
          zapierEnabled:
            edited.zapierEnabled !== undefined
              ? edited.zapierEnabled
              : tenant.settings?.features?.zapierEnabled !== false,
          muvdeskEnabled:
            edited.muvdeskEnabled !== undefined
              ? edited.muvdeskEnabled
              : tenant.settings?.features?.muvdeskEnabled !== false,
          messagesEnabled:
            edited.messagesEnabled !== undefined
              ? edited.messagesEnabled
              : tenant.settings?.features?.messagesEnabled !== false,
          usersEnabled:
            edited.usersEnabled !== undefined
              ? edited.usersEnabled
              : tenant.settings?.features?.usersEnabled !== false,
          customFieldsEnabled:
            edited.customFieldsEnabled !== undefined
              ? edited.customFieldsEnabled
              : tenant.settings?.features?.customFieldsEnabled !== false,
        },
      });

      // Atualiza estado local
      setTenants((list) =>
        list.map((t) =>
          t._id === tenant._id
            ? {
                ...t,
                settings: {
                  ...t.settings,
                  planName: res.planName,
                  features: res.features,
                },
              }
            : t
        )
      );
      setPlanEditing((prev) => ({
        ...prev,
        [tenant._id]: {
          planName: res.planName || "",
          ...res.features,
        },
      }));
      alert("Plano/recursos atualizados com sucesso!");
    } catch (e) {
      alert(e.message || "Falha ao atualizar plano.");
    } finally {
      setSaving((s) => ({ ...s, [tenant._id]: false }));
    }
  };

  // eslint-disable-next-line no-unused-vars
  const FeatureToggle = ({ icon: IconComponent, label, checked, onChange, color }) => (
    <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
      <input type="checkbox" checked={checked} onChange={onChange} className="w-4 h-4" />
      <IconComponent className={`${color} text-lg`} />
      <span className="text-sm">{label}</span>
    </label>
  );

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg">Carregando clientes...</p>
      </div>
    );
  if (error)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500 text-lg">Erro: {error}</p>
      </div>
    );

  return (
    <>
      <div className="container mx-auto p-4 md:p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Gerenciamento de Clientes</h1>
            <p className="text-slate-600 mt-1">
              Configure planos e funcionalidades para cada tenant
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            Adicionar Novo Cliente
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
          {Array.isArray(tenants) && tenants.length > 0 ? (
            tenants.map((tenant) => {
              const isExpanded = expandedTenant === tenant._id;
              const features = tenant.settings?.features || {};
              const currentEditing = planEditing[tenant._id] || {};

              return (
                <Card key={tenant._id} className="shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                    <CardTitle className="flex items-center justify-between">
                      <div>
                        <div className="text-xl font-bold text-slate-800">{tenant.companyName}</div>
                        <div className="text-xs text-slate-500 mt-1">
                          Plano: {tenant.settings?.planName || "Personalizado"}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setExpandedTenant(isExpanded ? null : tenant._id)
                        }
                      >
                        {isExpanded ? "Recolher" : "Expandir"}
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    {/* Slug */}
                    <div className="mb-4">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Slug (URL)
                      </label>
                      <div className="flex gap-2">
                        <input
                          className="border rounded px-3 py-2 text-sm flex-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          value={editing[tenant._id] ?? tenant.slug}
                          onChange={(e) =>
                            setEditing((prev) => ({
                              ...prev,
                              [tenant._id]: e.target.value,
                            }))
                          }
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={saving[tenant._id]}
                          onClick={async () => {
                            const desired = editing[tenant._id] ?? tenant.slug;
                            if (!desired || desired === tenant.slug) return;
                            if (
                              !window.confirm(
                                "Alterar o slug irá invalidar o link antigo e exigir novo pareamento do WhatsApp local. Continuar?"
                              )
                            )
                              return;
                            try {
                              setSaving((s) => ({ ...s, [tenant._id]: true }));
                              await superAdminUpdateTenantSlug(tenant._id, {
                                newSlug: desired,
                                disconnectOldWhatsapp: true,
                              });
                              await fetchTenants();
                              alert("Slug atualizado com sucesso!");
                            } catch (e) {
                              alert(e.message || "Falha ao atualizar slug.");
                            } finally {
                              setSaving((s) => ({ ...s, [tenant._id]: false }));
                            }
                          }}
                        >
                          Atualizar
                        </Button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="space-y-4 border-t pt-4">
                        {/* Templates rápidos */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-2">
                            Templates de Plano
                          </label>
                          <div className="flex gap-2 flex-wrap">
                            {Object.entries(PLAN_TEMPLATES).map(([key, template]) => (
                              <Button
                                key={key}
                                variant="outline"
                                size="sm"
                                onClick={() => applyPlanTemplate(tenant._id, key)}
                                className="text-xs"
                              >
                                {template.name}
                              </Button>
                            ))}
                          </div>
                        </div>

                        {/* Nome do Plano */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Nome do Plano Personalizado
                          </label>
                          <input
                            className="border rounded px-3 py-2 text-sm w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Ex: Premium, VIP, Custom"
                            value={currentEditing.planName ?? tenant.settings?.planName ?? ""}
                            onChange={(e) =>
                              setPlanEditing((prev) => ({
                                ...prev,
                                [tenant._id]: {
                                  ...(prev[tenant._id] || {}),
                                  planName: e.target.value,
                                },
                              }))
                            }
                          />
                        </div>

                        {/* Integrações */}
                        <div>
                          <div className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2 flex items-center gap-2">
                            <FaPlug className="text-blue-600" />
                            Integrações
                          </div>
                          <div className="grid grid-cols-1 gap-1 bg-slate-50 p-3 rounded-lg">
                            <FeatureToggle
                              icon={FaWhatsapp}
                              label="WhatsApp"
                              color="text-green-600"
                              checked={
                                currentEditing.whatsappEnabled !== undefined
                                  ? currentEditing.whatsappEnabled
                                  : features.whatsappEnabled !== false
                              }
                              onChange={(e) =>
                                setPlanEditing((prev) => ({
                                  ...prev,
                                  [tenant._id]: {
                                    ...(prev[tenant._id] || {}),
                                    whatsappEnabled: e.target.checked,
                                  },
                                }))
                              }
                            />
                            <FeatureToggle
                              icon={FaCalendarAlt}
                              label="Google Calendar"
                              color="text-blue-600"
                              checked={
                                currentEditing.googleCalendarEnabled !== undefined
                                  ? currentEditing.googleCalendarEnabled
                                  : features.googleCalendarEnabled !== false
                              }
                              onChange={(e) =>
                                setPlanEditing((prev) => ({
                                  ...prev,
                                  [tenant._id]: {
                                    ...(prev[tenant._id] || {}),
                                    googleCalendarEnabled: e.target.checked,
                                  },
                                }))
                              }
                            />
                            <FeatureToggle
                              icon={FaComments}
                              label="Google Chat"
                              color="text-yellow-600"
                              checked={
                                currentEditing.googleChatEnabled !== undefined
                                  ? currentEditing.googleChatEnabled
                                  : features.googleChatEnabled !== false
                              }
                              onChange={(e) =>
                                setPlanEditing((prev) => ({
                                  ...prev,
                                  [tenant._id]: {
                                    ...(prev[tenant._id] || {}),
                                    googleChatEnabled: e.target.checked,
                                  },
                                }))
                              }
                            />
                            <FeatureToggle
                              icon={FaPlug}
                              label="Zapier"
                              color="text-orange-600"
                              checked={
                                currentEditing.zapierEnabled !== undefined
                                  ? currentEditing.zapierEnabled
                                  : features.zapierEnabled !== false
                              }
                              onChange={(e) =>
                                setPlanEditing((prev) => ({
                                  ...prev,
                                  [tenant._id]: {
                                    ...(prev[tenant._id] || {}),
                                    zapierEnabled: e.target.checked,
                                  },
                                }))
                              }
                            />
                            <FeatureToggle
                              icon={FaHeadset}
                              label="Muvdesk"
                              color="text-purple-600"
                              checked={
                                currentEditing.muvdeskEnabled !== undefined
                                  ? currentEditing.muvdeskEnabled
                                  : features.muvdeskEnabled !== false
                              }
                              onChange={(e) =>
                                setPlanEditing((prev) => ({
                                  ...prev,
                                  [tenant._id]: {
                                    ...(prev[tenant._id] || {}),
                                    muvdeskEnabled: e.target.checked,
                                  },
                                }))
                              }
                            />
                          </div>
                        </div>

                        {/* Funcionalidades */}
                        <div>
                          <div className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2 flex items-center gap-2">
                            <FaListAlt className="text-indigo-600" />
                            Funcionalidades
                          </div>
                          <div className="grid grid-cols-1 gap-1 bg-slate-50 p-3 rounded-lg">
                            <FeatureToggle
                              icon={FaEnvelope}
                              label="Templates de Mensagens"
                              color="text-teal-600"
                              checked={
                                currentEditing.messagesEnabled !== undefined
                                  ? currentEditing.messagesEnabled
                                  : features.messagesEnabled !== false
                              }
                              onChange={(e) =>
                                setPlanEditing((prev) => ({
                                  ...prev,
                                  [tenant._id]: {
                                    ...(prev[tenant._id] || {}),
                                    messagesEnabled: e.target.checked,
                                  },
                                }))
                              }
                            />
                            <FeatureToggle
                              icon={FaUsers}
                              label="Gestão de Usuários"
                              color="text-pink-600"
                              checked={
                                currentEditing.usersEnabled !== undefined
                                  ? currentEditing.usersEnabled
                                  : features.usersEnabled !== false
                              }
                              onChange={(e) =>
                                setPlanEditing((prev) => ({
                                  ...prev,
                                  [tenant._id]: {
                                    ...(prev[tenant._id] || {}),
                                    usersEnabled: e.target.checked,
                                  },
                                }))
                              }
                            />
                            <FeatureToggle
                              icon={FaListAlt}
                              label="Campos Personalizados"
                              color="text-cyan-600"
                              checked={
                                currentEditing.customFieldsEnabled !== undefined
                                  ? currentEditing.customFieldsEnabled
                                  : features.customFieldsEnabled !== false
                              }
                              onChange={(e) =>
                                setPlanEditing((prev) => ({
                                  ...prev,
                                  [tenant._id]: {
                                    ...(prev[tenant._id] || {}),
                                    customFieldsEnabled: e.target.checked,
                                  },
                                }))
                              }
                            />
                          </div>
                        </div>

                        {/* Botão Salvar */}
                        <Button
                          className="w-full bg-blue-600 hover:bg-blue-700"
                          disabled={saving[tenant._id]}
                          onClick={() => saveTenantPlan(tenant)}
                        >
                          {saving[tenant._id] ? "Salvando..." : "💾 Salvar Configurações"}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-slate-500">Nenhum cliente encontrado.</p>
            </div>
          )}
        </div>
      </div>

      <RegisterModal
        isOpen={isModalOpen}
        closeModal={() => setIsModalOpen(false)}
        onTenantRegistered={fetchTenants}
      />
    </>
  );
};

export default TenantManagementPage;
