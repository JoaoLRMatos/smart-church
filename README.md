# Front-end (React + Vite)

Interface administrativa, pública e de gestão para o sistema de agendamentos.

## Stack

- React 19 + Vite
- React Router DOM v7
- TailwindCSS (plugin @tailwindcss/vite)
- React Hook Form
- date-fns

## Estrutura Principal

`src/`

- pages/ (AdminPage, ManagerPage/ManagerDashboard, SuperAdmin, SchedulingPage pública, Login, etc.)
- components/ (modais, calendário, botões)
- context/AuthContext.jsx (auth + decodificação JWT)
- services/apiService.js (chamadas à API) & settingsService.js
- routes/routesConfig.(js|jsx)
- utils/dateUtils.js

## Execução

```powershell
cd front-end
npm install
npm run dev
```

Acesse: http://localhost:5173

## Variáveis de Ambiente (.env)

| Chave                   | Descrição                                                  |
| ----------------------- | ---------------------------------------------------------- |
| VITE_API_BASE_URL       | URL base da API backend (ex: http://localhost:3000)        |
| VITE_WHATSAPP_BASE_URL  | URL do microserviço WhatsApp                               |
| VITE_WHATSAPP_ADMIN_KEY | (Opcional) exibe funções admin de reconexão se configurado |

Exemplo `.env`:

```
VITE_API_BASE_URL=http://localhost:3000
VITE_WHATSAPP_BASE_URL=http://localhost:3030
```

## Fluxos de UI

1. Login -> guarda token em memória (contexto). (Sugestão futura: refresh token / storage seguro).
2. AdminPage: lista bookings com filtros (ticket, intervalo, busca).
3. ManagerDashboard: se tenant gestor, agrega bookings de assignments.
4. AdminSettingsPage: configura templates, toggles (ticketFieldEnabled), manager flag e assignments.
5. UsersManagementPage (superAdmin): lista usuários e altera roles.
6. Public SchedulingPage: mostra disponibilidade por slug (`/c/:slug`).

## Rotas Principais

| Path               | Descrição                               |
| ------------------ | --------------------------------------- |
| /login             | Autenticação                            |
| /admin             | Painel admin base                       |
| /manager           | Painel manager agregado (se habilitado) |
| /super-admin/users | Gestão de usuários (superAdmin)         |
| /c/:slug           | Página pública de agendamento           |

## Filtros (Bookings)

- ticket
- from / to (ISO ou 'YYYY-MM-DD')
- search (nome, email, telefone, ticket)

## Componentes Chave

- RegisterModal: criação de tenant + user (superAdmin) com initialUserRole, isManagerTenant e assignments.
- WhatsappQrCode: exibe status e QR do clientId (tenant slug ou id).
- Calendar / WeekView: seleção de slots.

## Estilo

Tailwind + utilitários (clsx, tailwind-merge). Ajuste em `App.css`, `index.css` e componentes específicos.

## Boas Práticas / TODO

- Persistir sessão (localStorage) com expiração.
- Loading e estados de erro uniformes (spinner centralizado + boundary).
- Paginação/virtualização para grandes listas de bookings.
- Testes (React Testing Library) para AuthContext e páginas críticas.

## Scripts

| Script          | Ação             |
| --------------- | ---------------- |
| npm run dev     | Dev server       |
| npm run build   | Build produção   |
| npm run preview | Preview do build |
| npm run lint    | Lint (ESLint)    |

## Deploy

1. Build (`npm run build`).
2. Servir pasta `dist/` via CDN ou serviço (ex: Vercel, Netlify, Nginx).
3. Configurar variável VITE_API_BASE_URL adequada ao ambiente.

## Próximos Passos Sugeridos

- Theme / dark-mode.
- Form de registro: validações mais robustas e UI de seleção de assignments.
- i18n (pt-BR / en-US).
- Tratamento unificado de erros de API (interceptor).

## Licença

Definir (MIT / Proprietária).
