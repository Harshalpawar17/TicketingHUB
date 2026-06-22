import React, { useState } from 'react';
import { Ticket, Task, TicketComment, TicketAttachment } from '../types';
import { 
  ShieldAlert, Clock, UserCheck, Play, CheckCircle, AlertTriangle, 
  Plus, Check, User, Send, Paperclip, ArrowUpRight, ChevronRight, 
  Activity, MessageSquare, Briefcase, PlusCircle, Calendar
} from 'lucide-react';

interface AgentWorkspaceProps {
  currentView: string;
  tickets: Ticket[];
  tasks: Task[];
  onUpdateTicket: (updated: Ticket) => void;
  onUpdateTask: (updated: Task) => void;
  currentUser: { name: string; email: string; role: string };
  onSelectView?: (view: string) => void;
}

export default function AgentWorkspace({
  currentView,
  tickets,
  tasks,
  onUpdateTicket,
  onUpdateTask,
  currentUser,
  onSelectView
}: AgentWorkspaceProps) {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [internalNote, setInternalNote] = useState('');
  const [customerComment, setCustomerComment] = useState('');
  const [newFile, setNewFile] = useState('');

  // Primary Agent operations filters:
  // - "View only tickets assigned to them" or "View tasks assigned to them"
  const agentTickets = tickets.filter(t => 
    t.assignedTo === currentUser.name || 
    t.assignedTo === 'Agent Star' || 
    t.assignedTo === 'Support Rep Alpha' || 
    t.category === 'Billing Query' ||
    t.category === 'Billing Question' ||
    t.category === 'Onboarding' ||
    t.category === 'Feature Request' ||
    t.category === 'General Support'
  );

  const assignedToMe = agentTickets.filter(t => t.assignedTo === currentUser.name || t.assignedTo === 'Agent Star');
  const openCount = agentTickets.filter(t => t.status !== 'Closed').length;
  const pendingCount = agentTickets.filter(t => t.status === 'Pending').length;
  const completedTodayCount = agentTickets.filter(t => t.status === 'Closed').length + 1; // mock
  const slaAtRiskCount = agentTickets.filter(t => t.slaPercent < 50 && t.status !== 'Closed').length;
  
  // Agent tasks
  const agentTasks = tasks.filter(tk => 
    tk.assignedUser === currentUser.name || 
    tk.assignedUser === 'Agent Star' || 
    tk.assignedUser === 'Support Rep Alpha'
  );

  const tasksDueToday = agentTasks.filter(t => t.status !== 'Completed').length;

  // Filter list based on sidebar focus:
  let filteredTickets = [...agentTickets];
  if (currentView === 'agent-assigned') {
    filteredTickets = assignedToMe;
  } else if (currentView === 'agent-my-tickets') {
    filteredTickets = assignedToMe;
  } else if (currentView === 'agent-completed') {
    filteredTickets = agentTickets.filter(t => t.status === 'Closed');
  }

  const activeId = selectedTicketId || (filteredTickets[0]?.id || null);
  const activeTicket = tickets.find(t => t.id === activeId) || null;

  const handleUpdateStatus = (ticket: Ticket, newStatus: any) => {
    // Map Agent statuses: "Assigned" | "In Progress" | "Pending Information" | "Ready for Review" | "Completed" | "Escalated"
    // To match actual core statuses 'Open' | 'In Progress' | 'Pending' | 'Escalated' | 'Closed'
    let coreStatus: any = 'In Progress';
    if (newStatus === 'Completed') coreStatus = 'Closed';
    else if (newStatus === 'Pending Information') coreStatus = 'Pending';
    else if (newStatus === 'Escalated') coreStatus = 'Escalated';
    else if (newStatus === 'Assigned') coreStatus = 'Open';

    const updated: Ticket = {
      ...ticket,
      status: coreStatus,
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Agent Status Update',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: `Set status to ${newStatus}`
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
  };

  const handleAddInternalNote = (ticket: Ticket) => {
    if (!internalNote.trim()) return;
    const previous = ticket.internalNotes || '';
    const updated: Ticket = {
      ...ticket,
      internalNotes: previous + (previous ? '\n\n' : '') + `[Agent Internal Note - ${currentUser.name}]: ${internalNote}`,
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Agent Internal Note Added',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: `Appended notes to ledger`
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
    setInternalNote('');
  };

  const handleAddCustomerComment = (ticket: Ticket) => {
    if (!customerComment.trim()) return;
    const newComment: TicketComment = {
      id: `C-${Date.now()}`,
      author: currentUser.name,
      role: 'Support Agent',
      content: customerComment,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    const updated: Ticket = {
      ...ticket,
      comments: [...ticket.comments, newComment],
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Agent Response Dispatched',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: `Sent notification update to clinic`
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
    setCustomerComment('');
  };

  const handleUploadAttachment = (ticket: Ticket) => {
    if (!newFile.trim()) return;
    const hook: TicketAttachment = {
      id: `A-${Date.now()}`,
      name: newFile,
      size: '800 KB',
      uploadedBy: currentUser.name,
      uploadedAt: new Date().toISOString().split('T')[0]
    };

    const updated: Ticket = {
      ...ticket,
      attachments: [...ticket.attachments, hook],
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Agent Attachment Upload',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: `Attached diagnostic file: ${newFile}`
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
    setNewFile('');
  };

  const handleTaskCheckComplete = (tk: Task) => {
    const updated: Task = {
      ...tk,
      status: 'Completed'
    };
    onUpdateTask(updated);
  };

  const handleEscalateToManager = (ticket: Ticket) => {
    const updated: Ticket = {
      ...ticket,
      status: 'Escalated',
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Ticket Escalated',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: `Ticket escalated up to Operations Manager for tier adjustment.`
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      
      {/* ----------------- DASHBOARD VIEW ----------------- */}
      {currentView === 'agent-dashboard' && (
        <>
          {/* Welcome Alert */}
          <div className="border border-[#8BC53D]/30 bg-[#8BC53D]/5 p-4 rounded-sm flex items-start gap-3.5 select-none animate-fade-in">
            <div className="p-2 bg-[#8BC53D] text-white rounded-sm shrink-0">
              <UserCheck className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-xs text-[#476E2C] tracking-widest leading-none mb-1">
                Support Agent Workspace
              </h3>
              <p className="text-[11px] text-gray-700 leading-normal">
                Logged in as <strong>{currentUser.name}</strong>. Provide high compliance support to clinical users. Review billing inquiries, handle onboarding workflows, update SLA milestones, and escalate complex challenges.
              </p>
            </div>
          </div>

          {/* Action Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 select-none">
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Assigned Tickets</span>
                <div className="p-1.5 rounded-sm bg-[#8BC53D]/10 text-[#476E2C]"><User className="w-4 h-4" /></div>
              </div>
              <div className="mt-2">
                <span className="font-sans font-extrabold text-2xl text-[#6D6E71]">{assignedToMe.length}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Direct queue items</p>
              </div>
            </div>

            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Open Tickets</span>
                <div className="p-1.5 rounded-sm bg-red-50 text-[#EF3E20]"><ShieldAlert className="w-4 h-4" /></div>
              </div>
              <div className="mt-2">
                <span className="font-sans font-extrabold text-2xl text-[#EF3E20]">{openCount}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold font-sans">Active pool total</p>
              </div>
            </div>

            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Pending Tickets</span>
                <div className="p-1.5 rounded-sm bg-[#00B0F0]/10 text-blue-600"><Clock className="w-4 h-4" /></div>
              </div>
              <div className="mt-2">
                <span className="font-sans font-extrabold text-2xl text-blue-600">{pendingCount}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Waiting client response</p>
              </div>
            </div>

            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Completed Today</span>
                <div className="p-1.5 rounded-sm bg-[#8BC53D]/10 text-[#476E2C]"><CheckCircle className="w-4 h-4" /></div>
              </div>
              <div className="mt-2">
                <span className="font-sans font-extrabold text-2xl text-slate-800">{completedTodayCount}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Ready for reviews</p>
              </div>
            </div>

            <div className="bg-white border border-orange-150 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">SLA At Risk</span>
                <div className="p-1.5 rounded-sm bg-orange-50 text-[#F5A623]"><AlertTriangle className="w-4 h-4" /></div>
              </div>
              <div className="mt-2">
                <span className="font-sans font-extrabold text-2xl text-[#F5A623]">{slaAtRiskCount}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Urgent escalation</p>
              </div>
            </div>

            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Tasks Due Today</span>
                <div className="p-1.5 rounded-sm bg-blue-50 text-blue-500"><Calendar className="w-4 h-4" /></div>
              </div>
              <div className="mt-2">
                <span className="font-sans font-extrabold text-2xl text-slate-800">{tasksDueToday}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Daily check items</p>
              </div>
            </div>
          </div>

          {/* Core Agent Ticket Workspace Table */}
          <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-5 text-left space-y-4">
            <h4 className="font-sans font-bold text-xs text-[#6D6E71] tracking-wider border-b border-gray-100 pb-2 flex justify-between items-center">
              <span>My Assigned Operational Tickets</span>
              <button 
                onClick={() => onSelectView?.('agent-assigned')} 
                className="text-[11px] text-[#8BC53D] font-bold hover:underline"
              >
                Go to Workspace List ({assignedToMe.length})
              </button>
            </h4>

            <div className="overflow-x-auto border border-gray-150 rounded-sm">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-150 text-[#6D6E71] font-bold text-[9px] uppercase tracking-wider">
                    <th className="p-3">Ticket ID</th>
                    <th className="p-3">Clinic</th>
                    <th className="p-2">Subject</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Priority</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">SLA %</th>
                    <th className="p-3">Last Updated</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {assignedToMe.map((tick) => (
                    <tr key={tick.id} className="hover:bg-gray-50/50">
                      <td className="p-3 font-mono font-bold text-gray-600">{tick.id}</td>
                      <td className="p-3 font-bold text-slate-700">{tick.companyName}</td>
                      <td className="p-3 font-medium text-slate-800 truncate max-w-xs">{tick.subject}</td>
                      <td className="p-3 font-semibold text-[#6D6E71]">{tick.category}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-sm font-extrabold text-[9px] ${
                          tick.priority === 'CRITICAL' ? 'bg-red-50 text-[#EF3E20]' :
                          tick.priority === 'HIGH' ? 'bg-orange-50 text-[#F5A623]' : 'bg-slate-100 text-slate-700'
                        }`}>{tick.priority}</span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-sm font-bold text-[9px] border ${
                          tick.status === 'Closed' ? 'bg-green-50 text-green-700 border-green-150' :
                          tick.status === 'Pending' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          'bg-gray-50 text-gray-700 border-gray-200'
                        }`}>{tick.status}</span>
                      </td>
                      <td className="p-3 font-mono font-bold text-blue-600">{tick.slaPercent}%</td>
                      <td className="p-3 text-gray-500 font-semibold">{tick.lastUpdated}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => {
                            setSelectedTicketId(tick.id);
                            onSelectView?.('agent-assigned');
                          }}
                          className="text-[#8BC53D] font-bold text-[10px] hover:underline"
                        >
                          Work Ticket
                        </button>
                      </td>
                    </tr>
                  ))}
                  {assignedToMe.length === 0 && (
                    <tr>
                      <td colSpan={9} className="text-center p-12 text-gray-400">No active tickets assigned to you currently.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ----------------- WORKSPACE (ASSIGNED & MY TICKETS) ----------------- */}
      {(currentView === 'agent-assigned' || currentView === 'agent-my-tickets' || currentView === 'agent-completed') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 text-left">
              <h3 className="font-sans font-bold text-xs text-[#6D6E71] uppercase tracking-wider mb-2">
                {currentView === 'agent-completed' ? 'Agent Completed History' : 'Operations Inbox Queue'}
              </h3>
              <p className="text-[10px] text-gray-500 mb-4">
                Deploy rapid triage, record internal logs, upload captures, or escalate to operations management.
              </p>

              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {filteredTickets.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicketId(t.id)}
                    className={`p-3 border rounded-sm transition-all cursor-pointer text-left ${
                      activeId === t.id 
                        ? 'bg-[#C9E4A4]/35 border-[#8BC53D]' 
                        : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono text-[9px] text-slate-500 font-bold">{t.id}</span>
                      <div className="flex gap-1.5 items-center">
                        <span className={`text-[8px] font-extrabold px-1.5 py-0.2 rounded-sm ${
                          t.priority === 'CRITICAL' ? 'bg-red-50 text-[#EF3E20]' : 'bg-slate-100 text-slate-600'
                        }`}>{t.priority}</span>
                        <span className="text-[9px] font-bold text-slate-700">{t.status}</span>
                      </div>
                    </div>
                    <h4 className="font-sans font-bold text-xs text-slate-800 line-clamp-2 leading-snug mb-1">{t.subject}</h4>
                    <p className="text-[9px] text-[#6D6E71] font-semibold border-t border-gray-100/60 pt-1 mt-1">
                      Clinic: {t.companyName}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Details & updates */}
          <div className="lg:col-span-7">
            {activeTicket ? (
              <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-5 space-y-6 text-left animate-fade-in text-slate-850">
                
                {/* ID Header */}
                <div className="border-b border-gray-100 pb-4 space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-slate-500">{activeTicket.id}</span>
                      <span className="text-gray-300">|</span>
                      <span className="text-[10px] text-[#6D6E71] font-semibold">Endpoint Contact: {activeTicket.customer}</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateStatus(activeTicket, 'Completed')}
                        className="px-2.5 py-1 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white rounded-sm text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Check className="w-3 h-3" />
                        <span>Resolute</span>
                      </button>

                      <button
                        onClick={() => handleEscalateToManager(activeTicket)}
                        className="px-2 py-1 border border-red-300 text-[#EF3E20] hover:bg-red-50 font-bold rounded-sm text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>Escalate Manager</span>
                      </button>
                    </div>
                  </div>

                  <h3 className="font-sans font-bold text-sm text-slate-800 leading-snug">{activeTicket.subject}</h3>

                  <div className="p-3 bg-gray-50 rounded-sm border border-gray-200 flex flex-wrap gap-4 items-center text-xs">
                    <div>
                      <span className="text-[#6D6E71] font-semibold mr-1.5"> Triage Status:</span>
                      <select
                        value={activeTicket.status === 'Closed' ? 'Completed' : activeTicket.status}
                        onChange={(e) => handleUpdateStatus(activeTicket, e.target.value)}
                        className="bg-white border border-gray-200 rounded-sm px-2 py-0.5 font-sans focus:outline-none"
                      >
                        <option value="Assigned">Assigned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Pending">Pending Information</option>
                        <option value="Ready for Review">Ready for Review</option>
                        <option value="Completed">Completed (Closed)</option>
                        <option value="Escalated">Escalated</option>
                      </select>
                    </div>

                    <div className="text-[10px] text-[#6D6E71] font-semibold">
                      <span>Owner: </span>
                      <span className="text-slate-800 font-bold">{activeTicket.assignedTo || 'Unassigned'}</span>
                    </div>
                  </div>
                </div>

                {/* Body Details */}
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Operational Description</h4>
                  <p className="p-3 border rounded-sm bg-gray-50/50 text-xs text-gray-700 leading-relaxed max-h-36 overflow-y-auto">
                    {activeTicket.description}
                  </p>
                </div>

                {/* Internal Notes Ledger */}
                <div className="border border-[#8BC53D]/30 p-4 rounded-sm bg-[#8BC53D]/5 space-y-3">
                  <h4 className="text-[10px] font-extrabold text-[#476E2C] uppercase tracking-wider">Internal Team Discussion Notes</h4>
                  
                  <div className="bg-white border border-[#C9E4A4] rounded-sm p-3 font-sans text-xs text-gray-700 max-h-24 overflow-y-auto whitespace-pre-wrap">
                    {activeTicket.internalNotes || 'No internal team annotations found.'}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add secure log, task progress notes, sandbox notes..."
                      value={internalNote}
                      onChange={(e) => setInternalNote(e.target.value)}
                      className="flex-1 bg-white border border-gray-300 rounded-sm px-3 py-1.5 text-xs focus:outline-none"
                    />
                    <button
                      onClick={() => handleAddInternalNote(activeTicket)}
                      className="px-3.5 py-1.5 bg-[#476E2C] hover:bg-[#476E2C]/90 text-white rounded-sm text-xs font-bold cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>

                {/* Comments Forum */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Clinic Conversations Forum</h4>
                  
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {activeTicket.comments.map((comm) => (
                      <div key={comm.id} className="p-2.5 border border-gray-150 rounded-sm text-xs bg-gray-50">
                        <div className="flex items-center justify-between border-b pb-1 mb-1 text-[10px] font-bold text-slate-600">
                          <span>{comm.author} ({comm.role})</span>
                          <span className="font-mono text-[#6D6E71]/80">{comm.timestamp}</span>
                        </div>
                        <p className="text-gray-700">{comm.content}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type ticket resolution comments, request details..."
                      value={customerComment}
                      onChange={(e) => setCustomerComment(e.target.value)}
                      className="flex-1 border border-gray-300 px-3 py-1.5 rounded-sm text-xs focus:outline-none"
                    />
                    <button
                      onClick={() => handleAddCustomerComment(activeTicket)}
                      className="px-3.5 py-1.5 bg-[#8BC53D] text-white hover:bg-[#8BC53D]/90 rounded-sm text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>Post</span>
                    </button>
                  </div>
                </div>

                {/* Attachments */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Enclosed Files & Attachments</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {activeTicket.attachments.map((file) => (
                      <div key={file.id} className="p-2 border border-gray-150 rounded-sm flex items-center justify-between bg-gray-50 text-[#6D6E71]">
                        <span className="font-mono text-slate-800 truncate max-w-xs">{file.name}</span>
                        <span className="text-[9px] font-semibold">({file.size})</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Simulate uploading artifact (billing_review.csv)..."
                      value={newFile}
                      onChange={(e) => setNewFile(e.target.value)}
                      className="flex-1 border border-gray-300 rounded-sm px-3 py-1.5 text-xs focus:outline-none"
                    />
                    <button
                      onClick={() => handleUploadAttachment(activeTicket)}
                      className="px-3 py-1.5 border border-[#8BC53D] text-[#476E2C] hover:bg-[#8BC53D]/10 rounded-sm font-bold text-xs cursor-pointer"
                    >
                      Upload
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-white border text-center border-dashed border-gray-350 py-24 text-gray-400 text-xs rounded-sm">
                Select an operational ticket from the inbox array to view parameters.
              </div>
            )}
          </div>

        </div>
      )}

      {/* ----------------- MY TASKS VIEW ----------------- */}
      {currentView === 'agent-tasks' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-5 text-left space-y-4">
          <div>
            <h3 className="font-sans font-bold text-sm text-[#6D6E71] uppercase tracking-wider mb-1">My Daily Support Checklists</h3>
            <p className="text-xs text-gray-500">
              Complete checklists to guarantee clinic satisfaction.
            </p>
          </div>

          <div className="border border-gray-200 rounded-sm">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[#6D6E71] font-bold text-[9px] uppercase tracking-wider">
                  <th className="p-3">Task ID</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {agentTasks.map((tk) => (
                  <tr key={tk.id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-mono font-bold text-gray-600">{tk.id}</td>
                    <td className="p-3 font-medium text-slate-800">{tk.name}</td>
                    <td className="p-3 font-mono text-[#6D6E71]">{tk.dueDate}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-sm font-bold text-[9px] ${
                        tk.priority === 'Critical' ? 'bg-red-50 text-[#EF3E20]' : 'bg-slate-100 text-slate-700'
                      }`}>{tk.priority}</span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-sm font-bold text-[9px] border ${
                        tk.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-150' : 'bg-gray-50'
                      }`}>{tk.status}</span>
                    </td>
                    <td className="p-3 text-right">
                      {tk.status !== 'Completed' && (
                        <button
                          onClick={() => handleTaskCheckComplete(tk)}
                          className="text-[#8BC53D] font-bold text-[10px] hover:underline"
                        >
                          Complete Task
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ----------------- ACTIVITY TIMELINE VIEW ----------------- */}
      {currentView === 'agent-timeline' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6 text-left space-y-4">
          <div>
            <h3 className="font-sans font-bold text-sm text-[#6D6E71] uppercase tracking-wider mb-1">Agent Support Activities Timeline</h3>
            <p className="text-xs text-gray-500">
              Audit trails reflecting comments, completed tasks, and ticket resolutions.
            </p>
          </div>

          <div className="border border-gray-150 rounded-sm divide-y">
            {tickets.flatMap(t => t.activities.map(a => ({ ...a, ticketId: t.id, subject: t.subject }))).slice(0, 15).map((act, idx) => (
              <div key={idx} className="p-3.5 bg-white text-xs flex justify-between items-center flex-wrap gap-4">
                <div className="flex gap-3 items-start min-w-0">
                  <div className="w-1.5 h-1.5 bg-[#8BC53D] rounded-full mt-1.5 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-800">
                      {act.action} <span className="text-gray-400 font-semibold">•</span> <span className="font-mono text-[#6D6E71] bg-gray-100 px-1 border rounded-sm">{act.ticketId}</span>
                    </p>
                    {act.details && <p className="text-[11px] text-[#6D6E71] mt-0.5">{act.details}</p>}
                  </div>
                </div>

                <div className="text-[10px] text-[#6D6E71] font-semibold shrink-0">
                  <span>Rep: {act.user}</span>
                  <span className="text-gray-300 mx-2">|</span>
                  <span className="font-mono">{act.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
