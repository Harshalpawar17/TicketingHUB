import React, { useState, useTransition } from 'react';
import { 
  ticketsData, 
  tasksData, 
  companiesData, 
  contactsData, 
  opportunitiesData, 
  contractsData, 
  qbrData, 
  surveyData, 
  initialUsers, 
  initialRoles, 
  initialRules 
} from './data';
import { Ticket, Task, Company, Contact, Opportunity, Contract, QBRSession, SurveyResponse, SystemUser, SystemRole, SlaRule } from './types';

// Import subcomponents
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import KpiCards from './components/KpiCards';
import DashboardModule from './components/DashboardModule';
import TicketsModule from './components/TicketsModule';
import CrmModule from './components/CrmModule';
import ContractsModule from './components/ContractsModule';
import TasksModule from './components/TasksModule';
import CustomerSuccessModule from './components/CustomerSuccessModule';
import ReportsModule from './components/ReportsModule';
import AdminModule from './components/AdminModule';
import AiAssistant from './components/AiAssistant';
import SlaMonitoringModule from './components/SlaMonitoringModule';
import TaskSlaMonitoringModule from './components/TaskSlaMonitoringModule';

// Import specialized role-based workspaces
import TechSupportWorkspace from './components/TechSupportWorkspace';
import AgentWorkspace from './components/AgentWorkspace';
import ManagerWorkspace from './components/ManagerWorkspace';
import ClinicPortal from './components/ClinicPortal';
import QaWorkspace from './components/QaWorkspace';

import { Sparkles, ShieldCheck, Mail, Lock } from 'lucide-react';

export default function App() {
  const [isPending, startTransition] = useTransition();

  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true); 
  const [loginEmail, setLoginEmail] = useState('portaladministrator@gmail.com');
  const [loginPassword, setLoginPassword] = useState('pass@123');
  const [loginError, setLoginError] = useState('');
  const [currentUser, setCurrentUser] = useState({ 
    name: 'Portal Admin', 
    email: 'portaladministrator@gmail.com', 
    role: 'Portal Administrator' 
  });

  // Primary Workspace States
  const [currentView, setView] = useState<string>('dashboard');
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [isAiOpen, setIsAiOpen] = useState<boolean>(false);
  const [notificationsCount, setNotificationsCount] = useState<number>(3);

  // Database States
  const [tickets, setTickets] = useState<Ticket[]>(ticketsData);
  const [tasks, setTasks] = useState<Task[]>(tasksData);
  const [companies, setCompanies] = useState<Company[]>(companiesData);
  const [contacts, setContacts] = useState<Contact[]>(contactsData);
  const [opportunities, setOpportunities] = useState<Opportunity[]>(opportunitiesData);
  const [contracts, setContracts] = useState<Contract[]>(contractsData);
  const [qbrSessions, setQbrSessions] = useState<QBRSession[]>(qbrData);
  const [surveys, setSurveys] = useState<SurveyResponse[]>(surveyData);
  const [systemUsers, setSystemUsers] = useState<SystemUser[]>(initialUsers);
  const [systemRoles, setSystemRoles] = useState<SystemRole[]>(initialRoles);
  const [slaRules, setSlaRules] = useState<SlaRule[]>(initialRules);

  // Currently focused Ticket ID (for detailed panels and AI context)
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(ticketsData[0]?.id || null);

  // Demo Credentials Database
  const demoUsers = [
    { email: 'portaladministrator@gmail.com', password: 'pass@123', name: 'Portal Admin', role: 'Portal Administrator', route: 'dashboard' },
    { email: 'administrator@gmail.com', password: 'pass@123', name: 'System Admin', role: 'Administrator', route: 'dashboard' },
    { email: 'technicalsupport@gmail.com', password: 'pass@123', name: 'Tech Lead', role: 'Technical Support', route: 'tech-dashboard' },
    { email: 'agent@gmail.com', password: 'pass@123', name: 'Agent Star', role: 'Agent', route: 'agent-dashboard' },
    { email: 'manager@gmail.com', password: 'pass@123', name: 'Operations Manager', role: 'Manager', route: 'manager-dashboard' },
    { email: 'clinic@gmail.com', password: 'pass@123', name: 'Dr. Arthur Pendelton', role: 'Clinic', route: 'clinic-dashboard' },
    { email: 'qa@gmail.com', password: 'pass@123', name: 'QA Specialist', role: 'QA', route: 'qa-dashboard' }
  ];

  // Authentication Handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setLoginError('Invalid email or password.');
      return;
    }

    // Prefill user compatibility fallback
    if (loginEmail === 'pawarharshal2110@gmail.com' && loginPassword === 'MySageEnterpriseRoot') {
      setCurrentUser({ name: 'Portal Admin', email: 'portaladministrator@gmail.com', role: 'Portal Administrator' });
      setIsLoggedIn(true);
      setView('dashboard');
      setLoginError('');
      return;
    }

    const found = demoUsers.find(
      u => u.email.toLowerCase() === loginEmail.toLowerCase().trim() && u.password === loginPassword.trim()
    );

    if (found) {
      setCurrentUser({ name: found.name, email: found.email, role: found.role });
      setIsLoggedIn(true);
      setView(found.route);
      setLoginError('');
    } else {
      setLoginError('Invalid email or password.');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setView('dashboard');
    setIsAiOpen(false);
  };

  // State handlers to modify state across all cards:
  const handleAddTicket = (newT: Ticket) => {
    setTickets(prev => [newT, ...prev]);
    setNotificationsCount(prev => prev + 1);
  };

  const handleUpdateTicket = (updatedT: Ticket) => {
    setTickets(prev => prev.map(t => t.id === updatedT.id ? updatedT : t));
  };

  const handleAddTask = (newTk: Task) => {
    setTasks(prev => [newTk, ...prev]);
  };

  const handleUpdateTask = (updatedTk: Task) => {
    setTasks(prev => prev.map(tk => tk.id === updatedTk.id ? updatedTk : tk));
  };

  const handleUpdateCompany = (updatedC: Company) => {
    setCompanies(prev => prev.map(c => c.id === updatedC.id ? updatedC : c));
  };

  const handleUpdateContract = (updatedC: Contract) => {
    setContracts(prev => prev.map(c => c.id === updatedC.id ? updatedC : c));
    
    // Recalculate company metrics associated with the contracts
    const matchedComp = companies.find(comp => comp.name === updatedC.customer);
    if (matchedComp) {
      handleUpdateCompany({
        ...matchedComp,
        activeContracts: contracts.filter(c => c.customer === updatedC.customer && c.status === 'Active').length
      });
    }
  };

  const handleAddQbr = (newQ: QBRSession) => {
    setQbrSessions(prev => [newQ, ...prev]);
  };

  const handleAddSurvey = (newS: SurveyResponse) => {
    setSurveys(prev => [newS, ...prev]);
  };

  const handleUpdateUser = (updatedU: SystemUser) => {
    setSystemUsers(prev => prev.map(u => u.id === updatedU.id ? updatedU : u));
  };

  const handleUpdateSlaRule = (updatedR: SlaRule) => {
    setSlaRules(prev => prev.map(r => r.id === updatedR.id ? updatedR : r));
  };

  const handleAddSlaRule = (newR: SlaRule) => {
    setSlaRules(prev => [newR, ...prev]);
  };

  // Get matching Ticket object
  const selectedTicketObj = tickets.find(t => t.id === selectedTicketId) || null;

  // Header Page titles mapping
  const getHeaderTitle = (view: string) => {
    if (view === 'dashboard') return 'Customer Operations Dashboard';
    if (view === 'tasks-sla') return 'Task SLA Monitoring';
    if (view.startsWith('tickets-')) return 'Ticket Management';
    if (view.startsWith('tasks-')) return 'Task Management Grid';
    if (view.startsWith('crm-')) return 'CRM Operations Customer 360';
    if (view.startsWith('contracts-')) return 'Licensing & Renewals Ledger';
    if (view.startsWith('cs-')) return 'Customer Success Suite';
    if (view.startsWith('reports-exec')) return 'Executive Performance Dashboard';
    if (view.startsWith('reports-support')) return 'Operations Support Dashboard';
    if (view.startsWith('reports-contract')) return 'ARR Licensing Analytics Dashboard';
    if (view.startsWith('admin-')) return 'Portal Configuration Settings';
    return 'Ticketing Hub Gateway';
  };

  // Wrapper function to shift views using React transitions
  const triggerSetView = (view: string) => {
    let targetView = view;
    if (currentUser.role === 'Portal Administrator') {
      if (view === 'tickets-my' || view === 'tickets-escalated') {
        targetView = 'tickets-all';
      }
    }
    startTransition(() => {
      setView(targetView);
    });
  };

  // Login Screen Return (if unauthenticated)
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col justify-between items-center p-6 relative select-none">
        
        {/* Top Spacer / decorative leaf */}
        <div className="absolute top-8 left-8 flex items-center gap-2">
          <svg className="w-6 h-6 text-[#8BC53D]" viewBox="0 0 100 100" fill="currentColor">
            <path d="M50,15 C68,15 80,35 80,55 C80,75 62,85 50,85 C38,85 20,75 20,55 C20,35 32,15 50,15 Z" fill="#8BC53D" opacity="0.15" />
            <path d="M50,15 C50,15 52,40 28,52 C28,52 46,54 50,85 C50,85 52,56 70,52 C70,52 52,42 50,15 Z" fill="#8BC53D" />
          </svg>
          <span className="font-sans font-extrabold text-sm tracking-tight text-[#6D6E71]">
            My<span className="text-[#8BC53D]">Sage</span>
          </span>
        </div>

        {/* Outer Login Shell */}
        <div className="flex-1 flex flex-col items-center justify-center w-full max-w-sm space-y-6">
          
          {/* Logo Center Head */}
          <div className="flex flex-col items-center text-center">
            <svg className="w-16 h-16 text-[#8BC53D] mb-2" viewBox="0 0 100 100" fill="currentColor">
              <path d="M50,15 C68,15 80,35 80,55 C80,75 62,85 50,85 C38,85 20,75 20,55 C20,35 32,15 50,15 Z" fill="#8BC53D" opacity="0.15" />
              <path d="M50,15 C50,15 52,40 28,52 C28,52 46,54 50,85 C50,85 52,56 70,52 C70,52 52,42 50,15 Z" fill="#8BC53D" />
              <circle cx="50" cy="50" r="4" fill="#6D6E71" />
            </svg>
            <p className="text-[10px] tracking-[0.25em] font-extrabold text-[#6D6E71]">
              MySage Operations Portal
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-white border-2 border-gray-150 rounded-sm w-full p-8 space-y-5">
            <div className="text-center">
              <h2 className="font-sans font-extrabold text-sm text-[#6D6E71] tracking-[0.1em]">
                Ticketing Hub
              </h2>
            </div>

            {loginError && (
              <p className="p-2.5 bg-red-50 text-[10px] text-[#EF3E20] font-bold text-center border border-red-200 uppercase">
                {loginError}
              </p>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[9px] font-extrabold text-[#6D6E71] tracking-wider mb-1.5 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  Email Address
                </label>
                <input
                  id="email-field"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="e.g. support@mysage.com"
                  className="w-full bg-white border border-gray-300 rounded-sm py-2 px-3 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
                />
              </div>

              <div>
                <label className="block text-[9px] font-extrabold text-[#6D6E71] tracking-wider mb-1.5 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-gray-400" />
                  Password
                </label>
                <input
                  id="password-field"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••••••••"
                  className="w-full bg-white border border-gray-300 rounded-sm py-2 px-3 text-xs focus:outline-none focus:border-[#8BC53D] font-mono"
                />
              </div>

              <button
                id="btn-login-submit"
                type="submit"
                className="w-full py-2.5 bg-[#8BC53D] hover:bg-[#476E2C] text-white text-xs font-bold rounded-sm transition-colors cursor-pointer text-center"
              >
                Login System
              </button>
            </form>
          </div>

        </div>

        {/* Footer */}
        <footer className="text-[10px] text-[#6D6E71] mt-8 text-center select-none font-semibold">
          © 2014–2026 HubOne Systems Inc. All rights reserved
        </footer>
      </div>
    );
  }

  // Logged In Base Shell Dashboard
  return (
    <div className="flex h-screen bg-white overflow-hidden text-slate-900 font-sans">
      
      {/* 1. Left Sidebar Navigation */}
      <Sidebar 
        currentView={currentView} 
        setView={triggerSetView} 
        onLogout={handleLogout} 
        currentUser={currentUser}
      />

      {/* 2. Main Content Container Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white relative">
        
        {/* Dynamic transition loading banner */}
        {isPending && (
          <div className="absolute top-16 left-0 right-0 z-50 h-[3px] bg-sky-200 overflow-hidden">
            <div className="h-full bg-sky-500 animate-pulse w-2/3" />
          </div>
        )}

        {/* Top Header Controls bar */}
        <Header 
          pageTitle={getHeaderTitle(currentView)} 
          globalSearch={globalSearch}
          setGlobalSearch={setGlobalSearch}
          onOpenAiHelp={() => setIsAiOpen(prev => !prev)}
          notificationsCount={notificationsCount}
          currentUser={currentUser}
        />

        {/* Scrollable Layout Context */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Conditional Router for Specialized Roles */}
          {currentUser.role === 'Technical Support' && (
            <TechSupportWorkspace
              currentView={currentView}
              tickets={tickets}
              tasks={tasks}
              onUpdateTicket={handleUpdateTicket}
              onUpdateTask={handleUpdateTask}
              currentUser={currentUser}
              onSelectView={triggerSetView}
            />
          )}

          {currentUser.role === 'Agent' && (
            <AgentWorkspace
              currentView={currentView}
              tickets={tickets}
              tasks={tasks}
              onUpdateTicket={handleUpdateTicket}
              onUpdateTask={handleUpdateTask}
              currentUser={currentUser}
              onSelectView={triggerSetView}
            />
          )}

          {currentUser.role === 'Manager' && (
            <ManagerWorkspace
              currentView={currentView}
              tickets={tickets}
              tasks={tasks}
              onUpdateTicket={handleUpdateTicket}
              currentUser={currentUser}
              onSelectView={triggerSetView}
            />
          )}

          {currentUser.role === 'Clinic' && (
            <ClinicPortal
              currentView={currentView}
              tickets={tickets}
              onAddTicket={handleAddTicket}
              onUpdateTicket={handleUpdateTicket}
              currentUser={currentUser}
              onSelectView={triggerSetView}
            />
          )}

          {currentUser.role === 'QA' && (
            <QaWorkspace
              currentView={currentView}
              tickets={tickets}
              onUpdateTicket={handleUpdateTicket}
              currentUser={currentUser}
              onSelectView={triggerSetView}
            />
          )}

          {/* Standard Suite for Portal Administrators and Administrators */}
          {(currentUser.role === 'Portal Administrator' || currentUser.role === 'Administrator') && (
            <>
              {/* Dashboard specific banner or widgets */}
              {currentView === 'dashboard' && (
                <div className="border border-[#8BC53D]/30 bg-[#8BC53D]/5 p-4 rounded-sm flex items-start gap-3.5 select-none animate-fade-in">
                  <div className="p-2 bg-[#8BC53D] text-white rounded-sm shrink-0">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-sans font-bold text-xs text-[#476E2C] tracking-widest leading-none mb-1">
                      MySage Clinical Operations Desk Overview
                    </h3>
                    <p className="text-[11px] text-gray-700 leading-normal">
                      Welcome back, Administrator. There are <span className="font-bold text-[#EF3E20]">{tickets.filter(t => t.status !== 'Closed' && t.priority === 'CRITICAL').length} critical HL7 portal malfunctions</span> active and {contracts.filter(c => c.renewalStatus === '30 Days').length} ARR contracts awaiting direct renewal locks. Move to specific workspaces in the Sidebar to proceed with dispatch assignments.
                    </p>
                  </div>
                </div>
              )}

              {/* Primary Top KPI panel - Shown only on Dashboard, Tickets views, and CS Core to preserve high fidelity data density */}
              {(currentView === 'dashboard' || currentView.startsWith('tickets-') || currentView.startsWith('cs-')) && (
                <KpiCards 
                  tickets={tickets} 
                  tasks={tasks} 
                  companies={companies} 
                  contracts={contracts} 
                  isDashboard={currentView === 'dashboard'}
                  isTicketsAllPage={currentView === 'tickets-all'}
                />
              )}

              {/* MODULE 1: CUSTOMER OPERATIONS DASHBOARD */}
              {currentView === 'dashboard' && (
                <DashboardModule
                  tickets={tickets}
                  tasks={tasks}
                  companies={companies}
                  contracts={contracts}
                  onSelectTicket={(t) => {
                    setSelectedTicketId(t.id);
                    triggerSetView('tickets-all');
                  }}
                  onSelectView={triggerSetView}
                />
              )}

              {/* MODULE 2: TICKET MANAGEMENT SCREEN */}
              {currentView === 'tickets-sla' && (currentUser.role === 'Portal Administrator' || currentUser.role === 'Administrator') ? (
                <SlaMonitoringModule tickets={tickets} />
              ) : currentView.startsWith('tickets-') && (
                <TicketsModule
                  tickets={tickets}
                  onAddTicket={handleAddTicket}
                  onUpdateTicket={handleUpdateTicket}
                  selectedTicket={selectedTicketObj}
                  onSelectTicket={(t) => setSelectedTicketId(t ? t.id : null)}
                  viewFilter={
                    currentUser.role === 'Portal Administrator' ? 'all' :
                    currentView === 'tickets-my' ? 'my' :
                    currentView === 'tickets-escalated' ? 'escalated' :
                    currentView === 'tickets-sla' ? 'sla' : 'all'
                  }
                />
              )}

              {/* MODULE 3: CRM / CUSTOMER 360 */}
              {currentView.startsWith('crm-') && (
                <CrmModule
                  contacts={contacts}
                  companies={companies}
                  opportunities={opportunities}
                  tickets={tickets}
                  contracts={contracts}
                  tasks={tasks}
                  onSelectTicket={(t) => {
                    setSelectedTicketId(t.id);
                    triggerSetView('tickets-all');
                  }}
                  onUpdateCompany={handleUpdateCompany}
                />
              )}

              {/* MODULE 4: CONTRACTS & RENEWALS */}
              {currentView.startsWith('contracts-') && (
                <ContractsModule
                  contracts={contracts}
                  onUpdateContract={handleUpdateContract}
                />
              )}

              {/* MODULE 5: TASK MANAGEMENT */}
              {currentView === 'tasks-tracker' || currentView === 'tasks-sla' ? (
                <TaskSlaMonitoringModule />
              ) : currentView.startsWith('tasks-') && (
                <TasksModule
                  tasks={tasks}
                  onAddTask={handleAddTask}
                  onUpdateTask={handleUpdateTask}
                />
              )}

              {/* MODULE 6: CUSTOMER SUCCESS SUITE */}
              {currentView.startsWith('cs-') && (
                <CustomerSuccessModule
                  companies={companies}
                  qbrSessions={qbrSessions}
                  surveys={surveys}
                  onAddQbr={handleAddQbr}
                  onUpdateCompany={handleUpdateCompany}
                  onAddSurvey={handleAddSurvey}
                />
              )}

              {/* MODULE 7: REPORTS MODULE */}
              {currentView === 'reports-exec' && (
                <ReportsModule tickets={tickets} companies={companies} contracts={contracts} />
              )}
              {currentView === 'reports-support' && (
                <ReportsModule tickets={tickets} companies={companies} contracts={contracts} />
              )}
              {currentView === 'reports-contract' && (
                <ReportsModule tickets={tickets} companies={companies} contracts={contracts} />
              )}

              {/* MODULE 8: ADMINISTRATION SETUP */}
              {currentView.startsWith('admin-') && (
                <AdminModule
                  users={systemUsers}
                  roles={systemRoles}
                  rules={slaRules}
                  onUpdateUser={handleUpdateUser}
                  onUpdateSlaRule={handleUpdateSlaRule}
                  onAddSlaRule={handleAddSlaRule}
                  adminSubTab={
                    currentView === 'admin-users' ? 'users' :
                    currentView === 'admin-roles' ? 'roles' :
                    currentView === 'admin-rules' ? 'rules' : 'workflows'
                  }
                />
              )}
            </>
          )}

        </main>
      </div>

      {/* 3. Right Slideout AI Assistant Panel */}
      <AiAssistant 
        selectedTicket={selectedTicketObj}
        onUpdateTicket={handleUpdateTicket}
        onClose={() => setIsAiOpen(false)}
        isOpen={isAiOpen} 
      />
      
    </div>
  );
}
