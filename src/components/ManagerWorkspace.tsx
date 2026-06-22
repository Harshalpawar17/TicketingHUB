import React, { useState } from 'react';
import { Ticket, Task } from '../types';
import { 
  ShieldAlert, Clock, BarChart3, Users, Zap, Check, AlertCircle,
  HelpCircle, RefreshCw, Send, ShieldCheck, TrendingUp, Plus, User, FileText
} from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface ManagerWorkspaceProps {
  currentView: string;
  tickets: Ticket[];
  tasks: Task[];
  onUpdateTicket: (updated: Ticket) => void;
  currentUser: { name: string; email: string; role: string };
  onSelectView?: (view: string) => void;
}

export default function ManagerWorkspace({
  currentView,
  tickets,
  tasks,
  onUpdateTicket,
  currentUser,
  onSelectView
}: ManagerWorkspaceProps) {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [targetAgent, setTargetAgent] = useState('');
  const [managerNote, setManagerNote] = useState('');

  // Manager metrics (Team context)
  const teamOpen = tickets.filter(t => t.status !== 'Closed').length;
  const escalatedCount = tickets.filter(t => t.status === 'Escalated').length;
  const slaBreached = tickets.filter(t => t.status !== 'Closed' && t.slaPercent < 30).length;
  const resolvedMeToday = tickets.filter(t => t.status === 'Closed').length;
  
  // Workload (Outstanding tickets assigned count)
  const agentStarWorkload = tickets.filter(t => t.status !== 'Closed' && t.assignedTo === 'Agent Star').length;
  const techLeadWorkload = tickets.filter(t => t.status !== 'Closed' && t.assignedTo === 'Tech Lead').length;
  const adminWorkload = tickets.filter(t => t.status !== 'Closed' && t.assignedTo === 'System Admin').length;

  const pendingManagerReview = tickets.filter(t => t.status !== 'Closed' && t.priority === 'CRITICAL').length;

  // Selected ticket
  let displayedTickets = [...tickets];
  if (currentView === 'manager-escalations') {
    displayedTickets = tickets.filter(t => t.status === 'Escalated');
  }

  const activeId = selectedTicketId || (displayedTickets[0]?.id || null);
  const selectedObj = tickets.find(t => t.id === activeId) || null;

  // Re-assign Ticket Handler
  const handleReassignAgent = (ticket: Ticket) => {
    if (!targetAgent) return;
    const updated: Ticket = {
      ...ticket,
      assignedTo: targetAgent,
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Ticket Reassigned',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: `Reassigned from ${ticket.assignedTo || 'Unassigned'} to ${targetAgent}`
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
    setTargetAgent('');
  };

  const handleManagerApproveClosure = (ticket: Ticket) => {
    const updated: Ticket = {
      ...ticket,
      status: 'Closed',
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Closure Approved',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: 'Manager approved complete investigation closure'
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
  };

  const handleAddManagerNote = (ticket: Ticket) => {
    if (!managerNote.trim()) return;
    const previous = ticket.internalNotes || '';
    const updated: Ticket = {
      ...ticket,
      internalNotes: previous + (previous ? '\n\n' : '') + `[Manager Directive Note - ${currentUser.name}]: ${managerNote}`,
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Manager Note Appended',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: 'Logged operational manager directive'
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
    setManagerNote('');
  };

  const handleEscalateToPortalAdmin = (ticket: Ticket) => {
    const updated: Ticket = {
      ...ticket,
      status: 'Escalated',
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Escalated Higher',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: 'Escalated to Portal Administrator systems executive override.'
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
  };

  // List of active support team professionals
  const supportStaff = [
    { name: 'Tech Lead', role: 'Technical Support', activeTicketsCount: techLeadWorkload, email: 'technicalsupport@gmail.com' },
    { name: 'Agent Star', role: 'Support Agent', activeTicketsCount: agentStarWorkload, email: 'agent@gmail.com' },
    { name: 'System Admin', role: 'Administrator', activeTicketsCount: adminWorkload, email: 'administrator@gmail.com' }
  ];

  // Reports Chart Metrics
  const statusChartData = [
    { name: 'Open', value: tickets.filter(t => t.status === 'Open').length },
    { name: 'In Progress', value: tickets.filter(t => t.status === 'In Progress').length },
    { name: 'Pending', value: tickets.filter(t => t.status === 'Pending').length },
    { name: 'Closed', value: tickets.filter(t => t.status === 'Closed').length },
    { name: 'Escalated', value: tickets.filter(t => t.status === 'Escalated').length }
  ];

  const slaByStaff = [
    { name: 'Tech Lead', SLA: 94 },
    { name: 'Agent Star', SLA: 88 },
    { name: 'System Admin', SLA: 91 }
  ];

  const resolutionTimeTrend = [
    { date: '06-12', hours: 3.5 },
    { date: '06-14', hours: 2.8 },
    { date: '06-16', hours: 2.1 },
    { date: '06-18', hours: 2.4 },
    { date: '06-20', hours: 1.8 }
  ];

  const escalationTrend = [
    { date: '06-12', Escalated: 2 },
    { date: '06-14', Escalated: 4 },
    { date: '06-16', Escalated: 1 },
    { date: '06-18', Escalated: 3 },
    { date: '06-20', Escalated: 2 }
  ];

  const categoryBreakdown = [
    { name: 'Technical Support', value: tickets.filter(t => t.category === 'Technical Support').length },
    { name: 'Billing Query', value: tickets.filter(t => t.category === 'Billing Query' || t.category === 'Billing Question').length },
    { name: 'Login Issue', value: tickets.filter(t => t.category === 'Login Issue').length },
    { name: 'Onboarding', value: tickets.filter(t => t.category === 'Onboarding').length },
    { name: 'Feature Request', value: tickets.filter(t => t.category === 'Feature Request').length }
  ];

  const COLORS = ['#8BC53D', '#00B0F0', '#F5A623', '#EF3E20', '#6D6E71'];

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">

      {/* ----------------- DASHBOARD VIEW ----------------- */}
      {currentView === 'manager-dashboard' && (
        <>
          {/* Top Info Banner */}
          <div className="border border-[#8BC53D]/30 bg-[#8BC53D]/5 p-4 rounded-sm flex items-start gap-3.5 select-none text-left">
            <div className="p-2 bg-[#8BC53D] text-white rounded-sm shrink-0">
              <Users className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-xs text-[#476E2C] tracking-widest leading-none mb-1">
                Clinical Helpdesk Management Office
              </h3>
              <p className="text-[11px] text-gray-700 leading-normal">
                Logged in as <strong>{currentUser.name}</strong>. Oversee company helpdesk volume, review critical SLA breaches, reassign tasks, approve ticket closures, and monitor agent load distributions.
              </p>
            </div>
          </div>

          {/* KPI Dashboard Cards (6 Cards) */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 select-none">
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Team Open Tickets</span>
                <div className="p-1.5 rounded-sm bg-red-50 text-[#EF3E20]"><ShieldAlert className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-[#EF3E20]">{teamOpen}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Outstanding issues</p>
              </div>
            </div>

            <div className="bg-white border border-red-200 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest font-sans">Escalated Tickets</span>
                <div className="p-1.5 rounded-sm bg-orange-50 text-[#F5A623]"><Clock className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-[#F5A623]">{escalatedCount}</span>
                <p className="text-[10px] text-[#6D6E71] mt-1 font-semibold">Awaiting intervention</p>
              </div>
            </div>

            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">SLA Breaches</span>
                <div className="p-1.5 rounded-sm bg-red-50 text-[#EF3E20]"><AlertCircle className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-red-600">{slaBreached}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Under 30% remainder</p>
              </div>
            </div>

            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Resolved Today</span>
                <div className="p-1.5 rounded-sm bg-[#8BC53D]/10 text-[#476E2C]"><Check className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-slate-800">{resolvedMeToday}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Total closed tickets</p>
              </div>
            </div>

            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Team Workload</span>
                <div className="p-1.5 rounded-sm bg-blue-50 text-blue-500"><Users className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-slate-800">
                  {supportStaff.reduce((acc, s) => acc + s.activeTicketsCount, 0)}
                </span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Assigned active items</p>
              </div>
            </div>

            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Pending Review</span>
                <div className="p-1.5 rounded-sm bg-[#8BC53D]/5 text-[#476E2C]"><Check className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-slate-800">{pendingManagerReview}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Critical checks active</p>
              </div>
            </div>
          </div>

          {/* Layout Columns: Team list and active queue */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left items-start">
            
            {/* Active team workload cards */}
            <div className="lg:col-span-5 bg-white border border-[#6D6E71]/20 rounded-sm p-4 space-y-4">
              <h4 className="font-sans font-bold text-xs text-[#6D6E71] tracking-wider border-b border-gray-100 pb-2">Staff Distribution Ledger</h4>
              <div className="space-y-3">
                {supportStaff.map((staff) => (
                  <div key={staff.name} className="p-3 border border-gray-200 rounded-sm flex justify-between items-center bg-gray-50/50">
                    <div>
                      <h5 className="font-bold text-xs text-slate-800">{staff.name}</h5>
                      <span className="text-[10px] text-[#6D6E71] font-semibold">{staff.role} • {staff.email}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-sans font-extrabold text-sm text-slate-800">{staff.activeTicketsCount}</span>
                      <span className="text-[9px] font-bold text-gray-500">Tickets active</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Escalated review lists */}
            <div className="lg:col-span-7 bg-white border border-[#6D6E71]/20 rounded-sm p-4 space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h4 className="font-sans font-bold text-xs text-[#6D6E71] tracking-wider">Escalated Tickets Awaiting Triage</h4>
                <button 
                  onClick={() => onSelectView?.('manager-escalations')} 
                  className="text-[10px] text-[#8BC53D] font-bold"
                >
                  View All ({escalatedCount})
                </button>
              </div>

              <div className="divide-y divide-gray-100">
                {tickets.filter(t => t.status === 'Escalated').slice(0, 3).map((tick) => (
                  <div key={tick.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="font-mono text-[9px] px-1 bg-gray-150 rounded-sm text-[#6D6E71]">{tick.id}</span>
                      <span className="/text-xs font-bold text-slate-800 block truncate mt-0.5">{tick.subject}</span>
                      <span className="text-[10px] text-gray-500 font-semibold">Assigned To: {tick.assignedTo || 'Unassigned'}</span>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedTicketId(tick.id);
                        onSelectView?.('manager-escalations');
                      }}
                      className="px-2.5 py-1.5 border border-[#8BC53D] text-[#476E2C] text-[10px] font-bold rounded-sm cursor-pointer hover:bg-[#8BC53D]/10"
                    >
                      Audit
                    </button>
                  </div>
                ))}
                {escalatedCount === 0 && (
                  <p className="text-center py-6 text-xs text-gray-400">All escalated gates cleared.</p>
                )}
              </div>
            </div>

          </div>
        </>
      )}

      {/* ----------------- TEAM TICKETS & ESCALATED DETAILS WORKSPACE ----------------- */}
      {(currentView === 'manager-team-tickets' || currentView === 'manager-escalations') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
          
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4">
              <h3 className="font-sans font-bold text-xs text-[#6D6E71] uppercase tracking-wider mb-2">Team Ticket Management Ledger</h3>
              <p className="text-[10px] text-gray-55 mb-4">Click any ticket in the team pool below to reassign staff, add management directives, or approve closure.</p>
              
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {displayedTickets.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicketId(t.id)}
                    className={`p-3 border rounded-sm transition-all cursor-pointer ${
                      activeId === t.id ? 'bg-[#C9E4A4]/40 border-[#8BC53D]' : 'bg-white border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-[9.5px] text-gray-600 font-semibold">{t.id}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-sm ${
                        t.status === 'Escalated' ? 'bg-red-50 text-[#EF3E20]' : 'bg-gray-150 text-slate-800'
                      }`}>{t.status}</span>
                    </div>
                    <h4 className="font-sans font-bold text-xs text-slate-800 line-clamp-1 truncate">{t.subject}</h4>
                    <div className="flex justify-between items-center text-[9px] text-[#6D6E71] pt-1.5 border-t border-gray-100 mt-2">
                      <span>Owner: {t.assignedTo || 'Unassigned'}</span>
                      <span>Category: {t.category}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {selectedObj ? (
              <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-5 space-y-6 text-slate-850">
                <div className="border-b pb-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-xs font-bold text-[#6D6E71]">{selectedObj.id} • SLA Compliance {selectedObj.slaPercent}%</span>
                    
                    <div className="flex gap-2">
                      {selectedObj.status !== 'Closed' && (
                        <button
                          onClick={() => handleManagerApproveClosure(selectedObj)}
                          className="px-2.5 py-1 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white rounded-sm text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve Closure</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleEscalateToPortalAdmin(selectedObj)}
                        className="px-2 py-1 bg-[#6D6E71] text-white hover:bg-[#6D6E71]/90 rounded-sm text-[10px] font-bold cursor-pointer"
                      >
                        Escalate Portal Admin
                      </button>
                    </div>
                  </div>

                  <h3 className="font-sans font-bold text-sm text-slate-800 leading-snug">{selectedObj.subject}</h3>
                  <p className="text-[10px] text-gray-500">Current Assigned Professional: <strong className="text-[#6D6E71]">{selectedObj.assignedTo || 'Unassigned'}</strong></p>
                </div>

                {/* Body details */}
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Detailed Subject Symptoms</h4>
                  <p className="p-3 bg-gray-50 text-xs rounded-sm border leading-relaxed">{selectedObj.description}</p>
                </div>

                {/* Workload Assignment Panel */}
                <div className="p-4 border border-[#8BC53D]/30 bg-[#8BC53D]/5 rounded-sm space-y-3">
                  <h4 className="text-[10px] font-bold text-[#476E2C] tracking-wide uppercase">Operational Assignment Matrix</h4>
                  <p className="text-[10px] text-gray-600">Reassign this clinical incident to a different engineering queue immediately:</p>
                  
                  <div className="flex gap-2">
                    <select
                      value={targetAgent}
                      onChange={(e) => setTargetAgent(e.target.value)}
                      className="bg-white border rounded-sm py-1.5 px-3 text-xs w-full max-w-sm focus:outline-none"
                    >
                      <option value="">-- Choose Target Agent --</option>
                      {supportStaff.map(s => (
                        <option key={s.name} value={s.name}>{s.name} ({s.role} - Active: {s.activeTicketsCount})</option>
                      ))}
                    </select>
                    
                    <button
                      onClick={() => handleReassignAgent(selectedObj)}
                      disabled={!targetAgent}
                      className="px-4 py-1.5 bg-[#476E2C] hover:bg-[#476E2C]/90 text-white rounded-sm text-xs font-bold disabled:opacity-50 cursor-pointer"
                    >
                      Deploy Triage
                    </button>
                  </div>
                </div>

                {/* Manager Directive Annotations */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Manager Directives Ledger</h4>
                  <div className="p-3 bg-gray-50 border rounded-sm font-sans text-xs whitespace-pre-wrap max-h-24 overflow-y-auto">
                    {selectedObj.internalNotes || 'No internal annotations recorded currently.'}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add high-level managerial instructions or audit directives..."
                      value={managerNote}
                      onChange={(e) => setManagerNote(e.target.value)}
                      className="flex-1 border text-xs py-1.5 px-3 focus:outline-none rounded-sm"
                    />
                    <button
                      onClick={() => handleAddManagerNote(selectedObj)}
                      className="px-3 py-1.5 bg-[#6D6E71] text-white rounded-sm font-bold text-xs cursor-pointer"
                    >
                      Log Directive
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-white border text-center border-dashed border-gray-300 py-24 text-gray-400 text-xs rounded-sm">
                Select a ticket from the team management ledger block to begin triaging.
              </div>
            )}
          </div>

        </div>
      )}

      {/* ----------------- REPORTS VIEW ----------------- */}
      {currentView === 'manager-reports' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6 text-left space-y-6">
          <div>
            <h3 className="font-sans font-bold text-sm text-[#6D6E71] uppercase tracking-wider">Interactive Team Performance Reporting</h3>
            <p className="text-xs text-gray-500">Analyze incident resolution timelines, metric deviations, volume, and categorization.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Chart 1: Volume by Status */}
            <div className="p-4 border rounded-sm space-y-2">
              <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Ticket Volume Count by Status</h4>
              <div className="h-48 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ fontSize: 11 }} />
                    <Bar dataKey="value" fill="#8BC53D" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: SLA compliance by Staff */}
            <div className="p-4 border rounded-sm space-y-2">
              <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">SLA Compliance Rate by Engineer %</h4>
              <div className="h-48 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={slaByStaff}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ fontSize: 11 }} />
                    <Bar dataKey="SLA" fill="#00B0F0" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 3: Avg Resolution Trend */}
            <div className="p-4 border rounded-sm space-y-2">
              <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Avg Incident Resolution Speed trend (hours)</h4>
              <div className="h-48 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={resolutionTimeTrend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ fontSize: 11 }} />
                    <Area type="monotone" dataKey="hours" stroke="#8BC53D" fill="#8BC53D" fillOpacity={0.15} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 4: Incident Category Breakdown */}
            <div className="p-4 border rounded-sm space-y-2">
              <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Helpdesk Incidents Category Distribution</h4>
              <div className="h-48 pt-2 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: 10 }} />
                  </PieChart>
                </ResponsiveContainer>
                
                {/* Custom Legend */}
                <div className="text-[9.5px] space-y-1 font-semibold text-[#6D6E71] pr-3 shrink-0">
                  {categoryBreakdown.map((item, idx) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="truncate">{item.name} ({item.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ----------------- SLA MONITORING & STAFF WORKLOAD ----------------- */}
      {(currentView === 'manager-sla' || currentView === 'manager-performance') && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6 text-left space-y-6">
          <div>
            <h3 className="font-sans font-bold text-sm text-[#6D6E71] uppercase tracking-wider mb-2">Service Level Agreement Monitoring Dash</h3>
            <p className="text-xs text-gray-500">Audit logs analyzing real-time helpdesk turnaround metrics against clinical partner obligations.</p>
          </div>

          <div className="border rounded-sm overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-150 text-[#6D6E71] font-bold text-[9px] uppercase tracking-wider">
                  <th className="p-3">Ticket ID</th>
                  <th className="p-3">Partner Clinic</th>
                  <th className="p-3">Triage Priority</th>
                  <th className="p-3">SLA Compliance %</th>
                  <th className="p-3">SLA Status</th>
                  <th className="p-3 text-right">Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y bg-white">
                {tickets.map((tick) => (
                  <tr key={tick.id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-mono font-bold text-slate-500">{tick.id}</td>
                    <td className="p-3 font-bold text-slate-800">{tick.companyName}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-sm font-extrabold text-[9px] ${
                        tick.priority === 'CRITICAL' ? 'bg-red-50 text-[#EF3E20]' : 'bg-slate-100 text-slate-700'
                      }`}>{tick.priority}</span>
                    </td>
                    <td className="p-3 font-mono font-bold text-blue-600">{tick.slaPercent}%</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-sm font-bold text-[9px] border ${
                        tick.slaPercent < 45 ? 'bg-red-50 text-[#EF3E20] border-red-200' : 'bg-green-50 text-[#476E2C] border-emerald-250'
                      }`}>{tick.slaPercent < 45 ? 'BREACHED' : 'COMPLIANT'}</span>
                    </td>
                    <td className="p-3 text-right font-semibold text-[#6D6E71]">{tick.assignedTo || 'Unassigned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
