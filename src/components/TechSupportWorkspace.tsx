import React, { useState } from 'react';
import { Ticket, Task, TicketComment, TicketAttachment, TicketActivity } from '../types';
import { 
  ShieldAlert, Clock, Code, Play, CheckCircle, AlertTriangle, 
  Plus, Check, User, Send, Paperclip, ArrowUpRight, BookOpen, 
  HelpCircle, ChevronRight, Activity, MessageSquare, PlusCircle
} from 'lucide-react';

interface TechSupportWorkspaceProps {
  currentView: string;
  tickets: Ticket[];
  tasks: Task[];
  onUpdateTicket: (updated: Ticket) => void;
  onUpdateTask?: (updated: Task) => void;
  currentUser: { name: string; email: string; role: string };
  onSelectView?: (view: string) => void;
}

export default function TechSupportWorkspace({
  currentView,
  tickets,
  tasks,
  onUpdateTicket,
  onUpdateTask,
  currentUser,
  onSelectView
}: TechSupportWorkspaceProps) {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [techNoteText, setTechNoteText] = useState('');
  const [commentText, setCommentText] = useState('');
  const [newAttachmentName, setNewAttachmentName] = useState('');
  const [newAttachmentSize, setNewAttachmentSize] = useState('1.5 MB');

  // Filter technical support tickets:
  // - "View only tickets assigned to them" or "View technical tickets created by Portal Administrator, Administrator, Manager, Agent, or Clinic"
  const techTickets = tickets.filter(t => 
    t.assignedTo === currentUser.name || 
    t.category === 'Technical Support' || 
    t.category === 'Technical Issue' ||
    t.category === 'Login Issue' ||
    t.category === 'Data Issue'
  );

  const assignedToMe = techTickets.filter(t => t.assignedTo === currentUser.name || t.assignedTo === 'Tech Lead');
  const criticalCount = techTickets.filter(t => t.priority === 'CRITICAL' && t.status !== 'Closed').length;
  const inProgressMe = assignedToMe.filter(t => t.status === 'In Progress').length;
  const resolvedMeCount = techTickets.filter(t => t.status === 'Closed' && t.assignedTo === 'Tech Lead').length + 1; // plus mock resolved
  const slaAtRiskCount = techTickets.filter(t => t.slaPercent < 50 && t.status !== 'Closed').length;

  // Filtered tickets based on active view clicked in sidebar:
  let displayedTickets = [...techTickets];
  if (currentView === 'tech-assigned') {
    displayedTickets = assignedToMe;
  } else if (currentView === 'tech-queue') {
    displayedTickets = techTickets.filter(t => t.status !== 'Closed');
  } else if (currentView === 'tech-resolved') {
    displayedTickets = techTickets.filter(t => t.status === 'Closed');
  }

  // Selected Ticket object
  const activeTicketId = selectedTicketId || (displayedTickets[0]?.id || null);
  const selectedTicket = tickets.find(t => t.id === activeTicketId) || null;

  const handleAcceptTicket = (ticket: Ticket) => {
    const updated: Ticket = {
      ...ticket,
      status: 'In Progress',
      assignedTo: currentUser.name,
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Ticket Accepted',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: `Accepted by Technical Support Lead ${currentUser.name}`
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
  };

  const handleUpdateStatus = (ticket: Ticket, newStatus: any) => {
    const updated: Ticket = {
      ...ticket,
      status: newStatus === 'Resolved' || newStatus === 'Completed' ? 'Closed' : newStatus, // Sync with core API
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Status Updated',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: `Status set to ${newStatus}`
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
  };

  const handleAddTechnicalNote = (ticket: Ticket) => {
    if (!techNoteText.trim()) return;
    const notesStr = ticket.internalNotes 
      ? `${ticket.internalNotes}\n\n[Tech Note ${new Date().toLocaleDateString()} by ${currentUser.name}]: ${techNoteText}`
      : `[Tech Note ${new Date().toLocaleDateString()} by ${currentUser.name}]: ${techNoteText}`;

    const updated: Ticket = {
      ...ticket,
      internalNotes: notesStr,
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Technical Note Added',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: 'Updated internal investigation ledger'
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
    setTechNoteText('');
  };

  const handleAddCustomerComment = (ticket: Ticket) => {
    if (!commentText.trim()) return;
    const newComment: TicketComment = {
      id: `C-${Date.now()}`,
      author: currentUser.name,
      role: currentUser.role,
      content: commentText,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    const updated: Ticket = {
      ...ticket,
      comments: [...ticket.comments, newComment],
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Comment Appended',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: 'Added response to partner portal'
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
    setCommentText('');
  };

  const handleAddAttachment = (ticket: Ticket) => {
    if (!newAttachmentName.trim()) return;
    const attachment: TicketAttachment = {
      id: `A-${Date.now()}`,
      name: newAttachmentName,
      size: newAttachmentSize,
      uploadedBy: currentUser.name,
      uploadedAt: new Date().toISOString().split('T')[0]
    };

    const updated: Ticket = {
      ...ticket,
      attachments: [...ticket.attachments, attachment],
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Attachment Uploaded',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: `Uploaded diagnostic file: ${newAttachmentName}`
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
    setNewAttachmentName('');
  };

  const handleEscalateTicket = (ticket: Ticket, target: 'Administrator' | 'Portal Administrator') => {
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
          details: `Ticket escalated back to ${target} for administrative oversight.`
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
  };

  // KB Articles List
  const kbArticles = [
    { id: 'KB-01', title: 'FHIR Client Endpoint Authorization handshakes', category: 'Authentication', readTime: '5 min read' },
    { id: 'KB-02', title: 'HL7 parsing error 502 troubleshooting guide', category: 'Integrations', readTime: '8 min read' },
    { id: 'KB-03', title: 'Resolving database Spanner transaction lock timeouts', category: 'Infrastructure', readTime: '12 min read' },
    { id: 'KB-04', title: 'SSO federated provider assertion failures', category: 'Identity', readTime: '6 min read' }
  ];

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      
      {/* ----------------- DASHBOARD VIEW ----------------- */}
      {currentView === 'tech-dashboard' && (
        <>
          {/* Welcome alert */}
          <div className="border border-[#8BC53D]/30 bg-[#8BC53D]/5 p-4 rounded-sm flex items-start gap-3.5 select-none animate-fade-in">
            <div className="p-2 bg-[#8BC53D] text-white rounded-sm shrink-0">
              <Code className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-xs text-[#476E2C] tracking-widest leading-none mb-1">
                Technical Support Workspace
              </h3>
              <p className="text-[11px] text-gray-700 leading-normal">
                Logged in as <strong>{currentUser.name}</strong>. Here you can diagnose deep integration logs, update technical parameters, accept tickets, or escalate HL7 protocol discrepancies.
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
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Ready for diagnostics</p>
              </div>
            </div>

            <div className="bg-white border border-red-150 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Critical Tickets</span>
                <div className="p-1.5 rounded-sm bg-red-50 text-[#EF3E20]"><ShieldAlert className="w-4 h-4" /></div>
              </div>
              <div className="mt-2">
                <span className="font-sans font-extrabold text-2xl text-[#EF3E20]">{criticalCount}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">SLA breach threat</p>
              </div>
            </div>

            <div className="bg-white border border-blue-150 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">In Progress</span>
                <div className="p-1.5 rounded-sm bg-[#00B0F0]/10 text-blue-600"><Play className="w-4 h-4" /></div>
              </div>
              <div className="mt-2">
                <span className="font-sans font-extrabold text-2xl text-blue-600">{inProgressMe}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Active investigations</p>
              </div>
            </div>

            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Resolved Today</span>
                <div className="p-1.5 rounded-sm bg-[#8BC53D]/10 text-[#476E2C]"><CheckCircle className="w-4 h-4" /></div>
              </div>
              <div className="mt-2">
                <span className="font-sans font-extrabold text-2xl text-slate-800">{resolvedMeCount}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Completed targets</p>
              </div>
            </div>

            <div className="bg-white border border-orange-150 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">SLA At Risk</span>
                <div className="p-1.5 rounded-sm bg-orange-50 text-[#F5A623]"><Clock className="w-4 h-4" /></div>
              </div>
              <div className="mt-2">
                <span className="font-sans font-extrabold text-2xl text-[#F5A623]">{slaAtRiskCount}</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Under 50% remainder</p>
              </div>
            </div>

            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Avg Resolution</span>
                <div className="p-1.5 rounded-sm bg-[#6D6E71]/10 text-[#6D6E71]"><AlertTriangle className="w-4 h-4" /></div>
              </div>
              <div className="mt-2">
                <span className="font-sans font-extrabold text-2xl text-[#6D6E71]">2.4h</span>
                <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">Operational target standard</p>
              </div>
            </div>
          </div>

          {/* Quick Work Queues and Recent Tasks dashboard sections */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white border border-[#6D6E71]/20 rounded-sm p-4 space-y-4">
              <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                <h4 className="font-sans font-bold text-xs text-[#6D6E71] tracking-wider">Urgent Technical Task Queue</h4>
                <button 
                  onClick={() => onSelectView?.('tech-assigned')} 
                  className="text-[11px] text-[#8BC53D] font-bold hover:underline"
                >
                  View All ({assignedToMe.length})
                </button>
              </div>
              <div className="divide-y divide-gray-100">
                {assignedToMe.slice(0, 3).map((tick) => (
                  <div key={tick.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-[9px] px-1 bg-gray-100 border text-[#6D6E71] font-bold rounded-sm">{tick.id}</span>
                        <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-sm ${
                          tick.priority === 'CRITICAL' ? 'bg-red-50 text-[#EF3E20]' :
                          tick.priority === 'HIGH' ? 'bg-orange-50 text-[#F5A623]' : 'bg-gray-150 text-gray-700'
                        }`}>{tick.priority}</span>
                        <span className="text-[10px] text-gray-500 font-semibold">{tick.companyName}</span>
                      </div>
                      <h5 className="font-sans font-bold text-xs text-slate-800 truncate">{tick.subject}</h5>
                    </div>
                    <button 
                      onClick={() => {
                        setSelectedTicketId(tick.id);
                        onSelectView?.('tech-assigned');
                      }} 
                      className="px-2 py-1 bg-gray-100 hover:bg-[#C9E4A4] hover:text-[#476E2C] rounded-sm text-[10px] font-bold text-[#6D6E71] flex items-center gap-1 transition-all"
                    >
                      <span>Diagnose</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {assignedToMe.length === 0 && (
                  <div className="py-6 text-center text-xs text-gray-400">No active tickets assigned to you currently.</div>
                )}
              </div>
            </div>

            {/* Side tools */}
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 space-y-4">
              <h4 className="font-sans font-bold text-xs text-[#6D6E71] tracking-wider border-b border-gray-100 pb-2">Technical Knowledge Base</h4>
              <div className="space-y-3">
                {kbArticles.map((art) => (
                  <div key={art.id} className="p-2.5 border border-gray-100 hover:border-[#8BC53D]/30 transition-all rounded-sm flex items-start gap-2.5 bg-gray-50/50">
                    <BookOpen className="w-4 h-4 text-[#8BC53D] shrink-0 mt-0.5" />
                    <div>
                      <h5 className="font-bold text-[11px] text-slate-700 hover:text-slate-900 cursor-pointer">{art.title}</h5>
                      <div className="flex gap-2 text-[9px] text-[#6D6E71] font-semibold mt-0.5">
                        <span>{art.category}</span>
                        <span>•</span>
                        <span>{art.readTime}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ----------------- ASSIGNED / QUEUE / RESOLVED LIST VIEWS ----------------- */}
      {(currentView === 'tech-assigned' || currentView === 'tech-queue' || currentView === 'tech-resolved') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Main List Container */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4">
              <h3 className="font-sans font-bold text-xs text-[#6D6E71] uppercase tracking-wider mb-2">
                {currentView === 'tech-assigned' ? 'My Assigned Tickets' :
                 currentView === 'tech-queue' ? 'Clinical Systems Technical Queue' : 'Historical Resolved Tickets'}
              </h3>
              <p className="text-[10px] text-gray-500 mb-4">
                Select a ticket below to deploy diagnostic code, post responses, upload captures, or escalate.
              </p>

              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {displayedTickets.map((t) => {
                  const isSelected = activeTicketId === t.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTicketId(t.id)}
                      className={`p-3 border rounded-sm transition-all cursor-pointer text-left ${
                        isSelected 
                          ? 'bg-[#C9E4A4]/35 border-[#8BC53D]' 
                          : 'bg-white border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-[9px] text-slate-600 font-bold">{t.id}</span>
                        <div className="flex gap-1 items-center">
                          <span className={`text-[8px] font-extrabold px-1.5 py-0.2 rounded-sm ${
                            t.priority === 'CRITICAL' ? 'bg-red-50 text-[#EF3E20]' :
                            t.priority === 'HIGH' ? 'bg-orange-50 text-[#F5A623]' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {t.priority}
                          </span>
                          <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded-sm border ${
                            t.status === 'Closed' ? 'bg-green-50 text-green-700 border-green-200' :
                            t.status === 'In Progress' ? 'bg-[#00B0F0]/10 text-blue-700 border-[#00B0F0]/20' : 
                            'bg-gray-50 text-gray-600 border-gray-200'
                          }`}>
                            {t.status}
                          </span>
                        </div>
                      </div>
                      <h4 className="font-sans font-bold text-xs text-slate-800 line-clamp-2 leading-snug mb-1">{t.subject}</h4>
                      <div className="flex justify-between text-[9px] text-[#6D6E71] font-semibold pt-1 border-t border-gray-100/50">
                        <span>Clinic: {t.companyName}</span>
                        <span>SLA: {t.slaPercent}%</span>
                      </div>
                    </div>
                  );
                })}
                {displayedTickets.length === 0 && (
                  <div className="p-12 text-center text-xs text-gray-400">Empty workspace. No tickets match your filter.</div>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Details Pane */}
          <div className="lg:col-span-7">
            {selectedTicket ? (
              <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-5 space-y-6 animate-fade-in text-left">
                
                {/* ID Header Panel */}
                <div className="border-b border-gray-100 pb-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-slate-500">{selectedTicket.id}</span>
                      <span className="text-gray-300">|</span>
                      <span className="text-[10px] text-[#6D6E71] font-semibold">Clinician Portal Lead: {selectedTicket.customer}</span>
                    </div>
                    
                    <div className="flex gap-2">
                      {/* Ticket Accept Action */}
                      {selectedTicket.assignedTo !== currentUser.name && selectedTicket.status !== 'Closed' && (
                        <button
                          onClick={() => handleAcceptTicket(selectedTicket)}
                          className="px-2.5 py-1 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white rounded-sm text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Check className="w-3 h-3" />
                          <span>Accept Ticket</span>
                        </button>
                      )}

                      {/* Escalation Button */}
                      {selectedTicket.status !== 'Closed' && (
                        <button
                          onClick={() => handleEscalateTicket(selectedTicket, 'Administrator')}
                          className="px-2 py-1 border border-red-200 text-[#EF3E20] hover:bg-red-50 rounded-sm text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <ArrowUpRight className="w-3 h-3" />
                          <span>Escalate Admin</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <h2 className="font-sans font-bold text-sm text-slate-850 leading-snug">{selectedTicket.subject}</h2>

                  {/* Status update selector dropdown */}
                  <div className="pt-2 flex flex-wrap gap-4 items-center bg-gray-50 p-2.5 rounded-sm text-xs border border-gray-200">
                    <div>
                      <span className="text-[#6D6E71] font-semibold mr-2">Triage Status:</span>
                      <select
                        value={selectedTicket.status === 'Closed' ? 'Resolved' : selectedTicket.status}
                        onChange={(e) => handleUpdateStatus(selectedTicket, e.target.value)}
                        className="bg-white border rounded-sm px-2 py-1 text-xs focus:outline-none focus:border-[#8BC53D] font-medium"
                      >
                        <option value="Open">New / Open</option>
                        <option value="Accepted">Accepted</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Pending">Waiting for Clinic</option>
                        <option value="Waiting for Internal Team">Waiting for Internal Team</option>
                        <option value="Resolved">Resolved (Closed)</option>
                        <option value="Escalated">Escalated</option>
                      </select>
                    </div>

                    <div className="text-[10px] text-[#6D6E71] font-semibold">
                      <span>Assigned Engineer: </span>
                      <span className="font-bold text-slate-700">{selectedTicket.assignedTo || 'Unassigned'}</span>
                    </div>

                    <div className="text-[10px] text-gray-500 font-semibold ml-auto">
                      <span>SLA Compliance: </span>
                      <span className="font-mono font-bold text-blue-600">{selectedTicket.slaPercent}% ({selectedTicket.slaStatus})</span>
                    </div>
                  </div>
                </div>

                {/* Description Body */}
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Symptoms & Ticket Details</h4>
                  <p className="text-xs text-gray-700 leading-normal p-3 bg-gray-50 border border-gray-150 rounded-sm white-space-pre-wrap font-sans">
                    {selectedTicket.description}
                  </p>
                </div>

                {/* Technical Developer Ledger (Internal Notes) */}
                <div className="space-y-2 border border-[#8BC53D]/20 p-4 rounded-sm bg-[#8BC53D]/5">
                  <div className="flex justify-between items-center">
                    <h4 className="text-[10px] font-extrabold text-[#476E2C] uppercase tracking-wider">Internal Research & Diagnostic Ledger</h4>
                    <span className="text-[9px] text-[#6D6E71] font-semibold">Confidential</span>
                  </div>
                  
                  <div className="text-xs text-gray-700 bg-white border border-[#C9E4A4]/50 p-2.5 rounded-sm font-sans max-h-36 overflow-y-auto mb-3 whitespace-pre-wrap">
                    {selectedTicket.internalNotes || 'No tech diagnostics logged on the ledger for this ticket.'}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add system coordinates, TLS logs, or stack observations..."
                      value={techNoteText}
                      onChange={(e) => setTechNoteText(e.target.value)}
                      className="flex-1 bg-white border border-gray-300 rounded-sm py-1.5 px-3 text-xs focus:outline-none"
                    />
                    <button
                      onClick={() => handleAddTechnicalNote(selectedTicket)}
                      className="px-3.5 py-1.5 bg-[#476E2C] hover:bg-[#476E2C]/90 text-white font-bold rounded-sm text-xs cursor-pointer"
                    >
                      Log Note
                    </button>
                  </div>
                </div>

                {/* Attachments Section */}
                <div className="space-y-2.5">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Session Attachments & PCAP Captures</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {selectedTicket.attachments.map((file) => (
                      <div key={file.id} className="p-2 border border-gray-150 rounded-sm flex items-center justify-between text-xs bg-gray-50">
                        <div className="flex items-center gap-2 min-w-0">
                          <Paperclip className="w-3.5 h-3.5 text-[#6D6E71]" />
                          <span className="font-mono text-slate-700 truncate" title={file.name}>{file.name}</span>
                          <span className="text-[9px] text-[#6D6E71] font-semibold shrink-0">({file.size})</span>
                        </div>
                        <span className="text-[9px] text-gray-400 font-semibold">{file.uploadedAt}</span>
                      </div>
                    ))}
                    {selectedTicket.attachments.length === 0 && (
                      <p className="text-[11px] text-gray-400 col-span-2">No attachments found in the envelope.</p>
                    )}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      placeholder="Attach log file (e.g., debug_session_auth.log)..."
                      value={newAttachmentName}
                      onChange={(e) => setNewAttachmentName(e.target.value)}
                      className="flex-1 border border-gray-300 rounded-sm py-1.5 px-3 text-xs focus:outline-none"
                    />
                    <button
                      onClick={() => handleAddAttachment(selectedTicket)}
                      className="px-3 py-1.5 border border-[#8BC53D] text-[#476E2C] hover:bg-[#8BC53D]/10 font-bold rounded-sm text-xs cursor-pointer"
                    >
                      Upload File
                    </button>
                  </div>
                </div>

                {/* Comment Ledger & Customer Responses */}
                <div className="space-y-3.5">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Clinic & Operator Communications</h4>
                  
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {selectedTicket.comments.map((comment) => (
                      <div key={comment.id} className="p-3 border border-gray-100 rounded-sm bg-gray-50/50">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-1 mb-1 text-[10px]">
                          <span className="font-extrabold text-slate-700">{comment.author} ({comment.role})</span>
                          <span className="font-mono text-[#6D6E71]">{comment.timestamp}</span>
                        </div>
                        <p className="text-xs text-gray-600 font-sans whitespace-pre-wrap">{comment.content}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Draft a customer-facing comment response..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="flex-1 border border-gray-300 rounded-sm py-1.5 px-3 text-xs focus:outline-none"
                    />
                    <button
                      onClick={() => handleAddCustomerComment(selectedTicket)}
                      className="px-3.5 py-1.5 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white font-bold rounded-sm text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Respond</span>
                    </button>
                  </div>
                </div>

                {/* Activity trail audit */}
                <div className="border-t border-gray-150 pt-4 space-y-2">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[#8BC53D]" />
                    <span>Audit Session Activity Trail</span>
                  </h4>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {selectedTicket.activities.map((act) => (
                      <div key={act.id} className="flex gap-2.5 text-[10px] py-1 border-l-2 border-gray-200 pl-3">
                        <span className="font-bold text-slate-700 shrink-0">{act.action}</span>
                        <span className="text-[#6D6E71]">by {act.user}</span>
                        {act.details && <span className="text-gray-400 truncate" title={act.details}>({act.details})</span>}
                        <span className="ml-auto font-mono text-[9px] text-[#6D6E71] shrink-0">{act.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-white border text-center border-dashed border-gray-350 py-24 text-gray-400 text-xs rounded-sm">
                Please select a clinical technical support ticket in the list array layout to view deep parameters.
              </div>
            )}
          </div>

        </div>
      )}

      {/* ----------------- KNOWLEDGE BASE VIEW ----------------- */}
      {currentView === 'tech-kb' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6 text-left space-y-6">
          <div>
            <h3 className="font-sans font-bold text-sm text-[#6D6E71] uppercase tracking-wider mb-1">Clinic Operations Technical Reference Library</h3>
            <p className="text-xs text-gray-500">
              Access common code remedies, cryptographic logs troubleshooting processes, and database transaction maps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border border-gray-200 rounded-sm space-y-4 bg-gray-50/50">
              <span className="text-[10px] font-extrabold text-[#476E2C] bg-[#8BC53D]/10 px-2 py-0.5 rounded-sm uppercase tracking-wider">Authentication & OAuth2</span>
              <h4 className="font-bold text-xs text-slate-800">FHIR Client Handshake failures under TLS 1.3</h4>
              <p className="text-xs text-gray-600 leading-normal">
                Older clinic local gateway environments fail post TLS 1.3 deployment on our intake servers. Always confirm client firewall TLS payload inspection settings. Request client to download our updated SSL certificates package.
              </p>
              <div className="text-[10px] text-gray-500 font-semibold">Updated 3 days ago | Author: Technical Lead</div>
            </div>

            <div className="p-4 border border-gray-200 rounded-sm space-y-4 bg-gray-50/50">
              <span className="text-[10px] font-extrabold text-blue-800 bg-[#00B0F0]/10 px-2 py-0.5 rounded-sm uppercase tracking-wider">Integrations & HL7</span>
              <h4 className="font-bold text-xs text-slate-800">Auto HL7 Patient lookup timeout resolution guide</h4>
              <p className="text-xs text-gray-600 leading-normal">
                If automated patient mapping timeouts spike, it indicates database locking cycles on SQL databases. Execute connection pooling health checks using Admin console to verify load indices.
              </p>
              <div className="text-[10px] text-gray-500 font-semibold">Updated 1 week ago | Author: Portal Architect</div>
            </div>

            <div className="p-4 border border-gray-200 rounded-sm space-y-4 bg-gray-50/50">
              <span className="text-[10px] font-extrabold text-[#F5A623] bg-orange-50 px-2 py-0.5 rounded-sm uppercase tracking-wider">Infrastructure</span>
              <h4 className="font-bold text-xs text-slate-800">Relational Database Spanner starvation metrics</h4>
              <p className="text-xs text-gray-600 leading-normal">
                Connection starvation can occur during morning check-in loads (08:00 - 10:00 EST). The platform is pre-optimized to auto-increment read replicas, but manually review query metrics if alerts fire.
              </p>
              <div className="text-[10px] text-gray-500 font-semibold">Updated 4 days ago | Author: Ops Manager</div>
            </div>

            <div className="p-4 border border-gray-200 rounded-sm space-y-4 bg-gray-50/50">
              <span className="text-[10px] font-extrabold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-sm uppercase tracking-wider">General Rules</span>
              <h4 className="font-bold text-xs text-slate-800">Support Desk response and SLA priority timetables</h4>
              <p className="text-xs text-gray-600 leading-normal">
                Critical outages have a strict 1-hour response mandate. High priority has 4 hours, and medium covers 8 hours. Escalate tickets back to Administrator if billing or account management alignment is required.
              </p>
              <div className="text-[10px] text-gray-500 font-semibold">Updated 2 weeks ago | Author: Portal Admin</div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- ACTIVITY LOG VIEW ----------------- */}
      {currentView === 'tech-activity' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6 text-left space-y-4">
          <div>
            <h3 className="font-sans font-bold text-sm text-[#6D6E71] uppercase tracking-wider mb-1">Technical Support Activities Audit</h3>
            <p className="text-xs text-gray-500">
              Historic audit stream of all technician actions, diagnostic updates, and client portal comments.
            </p>
          </div>

          <div className="border border-gray-200 rounded-sm divide-y divide-gray-150 max-h-[500px] overflow-y-auto">
            {tickets.flatMap(t => t.activities.map(a => ({ ...a, ticketId: t.id, subject: t.subject }))).sort((x, y) => y.timestamp.localeCompare(x.timestamp)).map((act, index) => (
              <div key={index} className="p-3 bg-white text-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-2 h-2 rounded-full bg-[#8BC53D] mt-1.5 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-slate-700">{act.action}</span>
                      <span className="text-gray-400 font-bold">•</span>
                      <span className="font-mono bg-gray-100 border text-[10px] px-1 rounded-sm text-[#6D6E71]">{act.ticketId}</span>
                      <span className="text-[10px] text-gray-500 italic truncate max-w-xs">{act.subject}</span>
                    </div>
                    {act.details && <p className="text-[11px] text-[#6D6E71] mt-0.5">{act.details}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-5 md:ml-0 text-[10px] text-[#6D6E71] font-semibold">
                  <span>Rep: {act.user}</span>
                  <span className="text-gray-300">|</span>
                  <span className="font-mono">{act.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ----------------- MY TASKS VIEW ----------------- */}
      {currentView === 'tech-tasks' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-5 text-left space-y-4">
          <div>
            <h3 className="font-sans font-bold text-sm text-[#6D6E71] uppercase tracking-wider mb-1">My Daily Operational Tasks</h3>
            <p className="text-xs text-gray-500">
              Internal tasks list and checklist protocols. Mark items completed to keep internal SLA dashboards healthy.
            </p>
          </div>

          <div className="border border-gray-150 rounded-sm overflow-hidden">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[#6D6E71] font-extrabold text-[9px] uppercase">
                  <th className="p-3">Task ID</th>
                  <th className="p-3">Task Name</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {tasks.map((tk) => (
                  <tr key={tk.id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-mono font-bold text-gray-600">{tk.id}</td>
                    <td className="p-3 font-medium text-slate-800">{tk.name}</td>
                    <td className="p-3 font-mono text-[#6D6E71]">{tk.dueDate}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-sm font-bold text-[9px] ${
                        tk.priority === 'Critical' ? 'bg-red-50 text-[#EF3E20]' :
                        tk.priority === 'High' ? 'bg-orange-50 text-[#F5A623]' : 'bg-slate-50 text-slate-700'
                      }`}>
                        {tk.priority}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-sm font-bold text-[9px] border ${
                        tk.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-150' : 'bg-gray-50 text-gray-600 border-gray-200'
                      }`}>
                        {tk.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {tk.status !== 'Completed' && (
                        <span className="text-[#8BC53D] font-bold text-[10px] cursor-pointer hover:underline">Complete Task</span>
                      )}
                    </td>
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
