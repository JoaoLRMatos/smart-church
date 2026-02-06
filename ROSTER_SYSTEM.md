# Sistema de Escalas - Frontend

Sistema completo de gerenciamento de escalas/rosters para igrejas e ONGs, integrado ao sistema de agendamentos existente.

## 📋 Estrutura de Páginas

### 1. Dashboard (`/rosters`)

**Arquivo:** `src/pages/roster/RosterDashboard.jsx`

**Funcionalidades:**

- Cards de estatísticas (escalas próximas, pessoas ativas, setores ativos)
- Lista de próximas escalas (7 dias)
- Alertas de escalas incompletas
- Ações rápidas para navegação

**Componentes:**

- Estatísticas em cards coloridos
- Lista de escalas com indicadores visuais
- Botões de ação rápida

### 2. Gerenciamento de Pessoas (`/rosters/persons`)

**Arquivo:** `src/pages/roster/PersonManagement.jsx`

**Funcionalidades:**

- Listagem com paginação
- Busca por nome, email ou telefone
- Filtros por status e habilidades
- Modal de criação/edição com:
  - Dados básicos (nome, email, telefone)
  - Gerenciamento de habilidades
  - Matriz de disponibilidade (dias x horários)
  - Observações
- Desativação de pessoas
- Visualização de escalas da pessoa

**Validações:**

- Email único por tenant
- Telefone em formato E.164
- Campos obrigatórios

### 3. Gerenciamento de Setores (`/rosters/sectors`)

**Arquivo:** `src/pages/roster/SectorManagement.jsx`

**Funcionalidades:**

- Cards visuais com cor do setor
- Modal de criação/edição com:
  - Nome e descrição
  - Seletor de cor
  - Líder do setor
  - Mínimo e ideal de pessoas
  - Habilidades necessárias
  - Configurações (substituição automática, dias/horários típicos)
- Desativação de setores

**Características:**

- Interface visual com cores
- Indicadores de capacidade (mínimo/ideal)
- Tags de habilidades

### 4. Calendário de Escalas (`/rosters/calendar`)

**Arquivo:** `src/pages/roster/RosterCalendar.jsx`

**Funcionalidades:**

- Visualização mensal
- Navegação entre meses
- Indicadores visuais:
  - Cor do setor
  - Quantidade de escalas por dia
  - Escalas incompletas (⚠️)
- Modal de detalhes do dia
- Navegação para criação de escala

**Características:**

- Interface tipo calendário
- Cores do setor nas escalas
- Botão "Hoje" para navegação rápida

### 5. Atribuição de Escalas (`/rosters/assignment` e `/rosters/assignment/:id`)

**Arquivo:** `src/pages/roster/RosterAssignment.jsx`

**Funcionalidades:**

- Criação/edição de escala
- Formulário com:
  - Setor, data, horário
  - Observações
- Atribuição de pessoas:
  - Lista de pessoas disponíveis
  - Verificação de conflitos
  - Indicadores de disponibilidade
- Informações do setor (mínimo/ideal)
- Barra de progresso de cobertura
- Alertas de conflitos de horário

**Lógica de Negócio:**

- Apenas pessoas disponíveis são mostradas
- Conflitos detectados automaticamente
- Indicadores visuais de cobertura (incompleta/ideal)

### 6. Detalhes da Escala (`/rosters/:id`)

**Arquivo:** `src/pages/roster/RosterDetail.jsx`

**Funcionalidades:**

- Visualização completa da escala
- Cards de status e cobertura
- Lista de pessoas atribuídas
- Botão de substituição por pessoa
- Histórico de substituições
- Ações: editar e cancelar

**Componentes:**

- Cards informativos
- Barra de progresso de cobertura
- Modal de solicitação de substituição

### 7. Relatórios (`/rosters/reports`)

**Arquivo:** `src/pages/roster/RosterReports.jsx`

**Funcionalidades:**

**Aba 1 - Participação Individual:**

- Filtros: pessoa, período
- Estatísticas:
  - Total de participações
  - Setores diferentes
  - Média por mês
- Breakdown por setor
- Lista detalhada de escalas
- Exportação CSV

**Aba 2 - Cobertura por Setor:**

- Filtros: setor (opcional), período
- Por setor:
  - Escalas completas/incompletas
  - Pessoas únicas
  - Média de pessoas por escala
  - Percentual de cobertura média
- Exportação CSV

## 🔧 Serviços API

**Arquivo:** `src/services/rosterService.js`

### Pessoas (7 endpoints)

- `getPersons(params)` - Listar com filtros
- `getPersonById(id)` - Detalhes
- `createPerson(data)` - Criar
- `updatePerson(id, data)` - Atualizar
- `deletePerson(id)` - Desativar
- `getSkillsList()` - Lista de habilidades
- `getPersonSchedule(id, params)` - Escalas da pessoa

### Setores (5 endpoints)

- `getSectors(params)` - Listar
- `getSectorById(id)` - Detalhes
- `createSector(data)` - Criar
- `updateSector(id, data)` - Atualizar
- `deleteSector(id)` - Desativar

### Escalas (13 endpoints)

- `getRosters(params)` - Listar com filtros
- `getRosterById(id)` - Detalhes
- `getRostersDashboard()` - Dashboard
- `getRostersCalendar(params)` - Calendário
- `getAvailablePeople(params)` - Pessoas disponíveis
- `checkConflicts(params)` - Verificar conflitos
- `createRoster(data)` - Criar
- `updateRoster(id, data)` - Atualizar
- `deleteRoster(id)` - Cancelar
- `assignPersonToRoster(rosterId, data)` - Atribuir pessoa
- `removePersonFromRoster(rosterId, personId)` - Remover pessoa
- `replacePersonInRoster(rosterId, data)` - Substituir pessoa

### Relatórios (4 endpoints)

- `getParticipationReport(params)` - Relatório de participação
- `getSectorCoverageReport(params)` - Relatório de cobertura
- `exportParticipationReport(personId, params)` - Exportar CSV participação
- `exportSectorCoverageReport(params)` - Exportar CSV cobertura

## 🎨 Componentes UI

### Modais

- `PersonModal` - Criação/edição de pessoa
- `SectorModal` - Criação/edição de setor
- `DayDetailModal` - Detalhes do dia no calendário
- `ReplaceModal` - Solicitação de substituição

### Features

- Tabelas com paginação
- Filtros avançados
- Busca em tempo real
- Indicadores visuais de status
- Barras de progresso
- Tags de habilidades
- Matriz de disponibilidade
- Exportação CSV

## 📱 Navegação

```
/rosters                    → Dashboard
/rosters/persons            → Gerenciamento de Pessoas
/rosters/sectors            → Gerenciamento de Setores
/rosters/calendar           → Calendário
/rosters/assignment         → Nova Escala
/rosters/assignment/:id     → Editar Escala
/rosters/:id                → Detalhes da Escala
/rosters/reports            → Relatórios
```

## 🔐 Permissões

Todas as rotas do sistema de escalas requerem role `admin` (ou superior).

## 🎯 Recursos Implementados

✅ CRUD completo de pessoas
✅ CRUD completo de setores
✅ CRUD completo de escalas
✅ Dashboard com métricas
✅ Calendário visual
✅ Atribuição inteligente de pessoas
✅ Detecção de conflitos
✅ Sistema de substituições
✅ Relatórios detalhados
✅ Exportação CSV
✅ Filtros e busca
✅ Indicadores visuais
✅ Responsivo

## 📦 Dependências

- React 19
- React Router v7
- Axios
- Heroicons
- date-fns
- date-fns/locale (pt-BR)

## 🚀 Como Usar

1. **Primeiro Acesso:**
   - Cadastre setores em `/rosters/sectors`
   - Cadastre pessoas em `/rosters/persons`
   - Configure disponibilidades e habilidades

2. **Criar Escala:**
   - Acesse `/rosters/assignment`
   - Selecione setor, data e horário
   - Salve a escala
   - Atribua pessoas disponíveis

3. **Gerenciar:**
   - Use o calendário para visualização geral
   - Dashboard mostra escalas próximas e alertas
   - Detalhes da escala para ações específicas

4. **Relatórios:**
   - Acompanhe participação individual
   - Monitore cobertura dos setores
   - Exporte dados em CSV

## 🔄 Integrações Backend

Todas as ações estão integradas com o backend que envia:

- Notificações de email (15d, 5d, 1d antes)
- Notificações de WhatsApp
- Integrações Google Calendar
- Arquivos .ics por email

## 📝 Notas de Desenvolvimento

- Componentes modulares e reutilizáveis
- Estado local com React hooks
- Validações no frontend e backend
- Feedback visual consistente
- Tratamento de erros
- Loading states
- Confirmações antes de ações destrutivas
