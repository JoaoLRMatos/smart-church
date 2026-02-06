import { useState } from "react";
import { UserGroupIcon, SwatchIcon } from "@heroicons/react/24/outline";
import PersonList from "./PersonList";
import SectorList from "./SectorList";

export default function RosterSettings() {
  const [activeTab, setActiveTab] = useState("persons");

  const tabs = [
    { id: "persons", label: "Pessoas", icon: UserGroupIcon },
    { id: "sectors", label: "Setores", icon: SwatchIcon },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Configurações de Escalas
        </h1>
        <p className="text-gray-600 mt-1">
          Gerencie pessoas e setores do sistema
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm
                    ${
                      activeTab === tab.id
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }
                  `}
                >
                  <Icon
                    className={`
                      -ml-0.5 mr-2 h-5 w-5
                      ${
                        activeTab === tab.id
                          ? "text-blue-500"
                          : "text-gray-400 group-hover:text-gray-500"
                      }
                    `}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "persons" && <PersonList />}
        {activeTab === "sectors" && <SectorList />}
      </div>
    </div>
  );
}
