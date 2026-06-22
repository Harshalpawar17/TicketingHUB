import React, { useState } from 'react';
import { Ticket, TicketComment, TicketAttachment } from '../types';
import { 
  PlusCircle, LayoutDashboard, Ticket as TicketIcon, CheckSquare, 
  HelpCircle, Send, Paperclip, Clipboard, ArrowLeft, RefreshCw,
  Bell, AlertCircle, Sparkles, Check, Clock
} from 'lucide-react';

interface ClinicPortalProps {
  currentView: string;
  tickets: Ticket[];
  onAddTicket: (ticket: Ticket) => void;
  onUpdateTicket: (updated: Ticket) => void;
  currentUser: { name: string; email: string; role: string };
  onSelectView?: (view: string) => void;
}

export default function ClinicPortal({
  currentView,
  tickets,
  onAddTicket,
  onUpdateTicket,
  currentUser,
  onSelectView
}: ClinicPortalProps) {
  // Let's bind the demo Clinic to 'SageCare Medical Group'
  const myClinicName = 'SageCare Medical Group';
  const myContactName = 'Dr. Arthur Pendelton';
  const myEmailStr = 'clinic@gmail.com';
  const myPhoneStr = '+1 (555) 302-9921';

  // State for creating ticket
  const [formCategory, setFormCategory] = useState('Technical Issue');
  const [formPriority, setFormPriority] = useState('MEDIUM');
  const [formSubject, setFormSubject] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formAttachment, setFormAttachment] = useState('');
  const [isSuccessAlert, setIsSuccessAlert] = useState(false);

  // Detail panel state
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // 1. "View their own tickets only"
  const myTickets = tickets.filter(t => t.companyName === myClinicName);
  
  const totalMyTickets = myTickets.length;
  const openMyTickets = myTickets.filter(t => t.status !== 'Closed').length;
  const pendingMyTickets = myTickets.filter(t => t.status === 'Pending').length;
  const resolvedMyTickets = myTickets.filter(t => t.status === 'Closed').length;
  const awaitingResponseMy = myTickets.filter(t => t.status === 'Pending').length;
  const avgResponseTime = '1.2h';

  // Filters based on navigation:
  let filteredTicketsList = [...myTickets];
  if (currentView === 'clinic-resolved') {
    filteredTicketsList = myTickets.filter(t => t.status === 'Closed');
  } else if (currentView === 'clinic-pending') {
    filteredTicketsList = myTickets.filter(t => t.status === 'Pending');
  }

  const activeId = selectedTicketId || (filteredTicketsList[0]?.id || null);
  const activeTicket = tickets.find(t => t.id === activeId) || null;

  // Handle Create Ticket Form
  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSubject.trim() || !formDescription.trim()) return;

    // Create attachments collection if supplied
    const files: TicketAttachment[] = [];
    if (formAttachment.trim()) {
      files.push({
        id: `A-${Date.now()}`,
        name: formAttachment,
        size: '1.2 MB',
        uploadedBy: myContactName,
        uploadedAt: new Date().toISOString().split('T')[0]
      });
    }

    const newTicket: Ticket = {
      id: `TIC-${1000 + tickets.length + 1}`,
      customer: myContactName,
      companyName: myClinicName,
      category: formCategory,
      priority: formPriority as any,
      status: 'Open',
      assignedTo: 'Support Dispatcher', // Initial Support Desk assignment
      createdDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      slaPercent: 100,
      slaStatus: 'COMPLIANT',
      slaHoursRemaining: 12,
      subject: formSubject,
      description: formDescription,
      internalNotes: '', // "Clinic should not see internal notes"
      attachments: files,
      comments: [
        {
          id: `C-${Date.now()}-0`,
          author: myContactName,
          role: 'Client Clinician',
          content: `Initial inquiry submitted through Clinic Portal: ${formDescription}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
        }
      ],
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Ticket Created',
          user: myContactName,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: 'Ticket launched in Clinic Portal'
        }
      ]
    };

    onAddTicket(newTicket);
    setIsSuccessAlert(true);
    setFormSubject('');
    setFormDescription('');
    setFormAttachment('');
    
    setTimeout(() => {
      setIsSuccessAlert(false);
      onSelectView?.('clinic-my-tickets'); // Route to My Tickets grid
    }, 2000);
  };

  const handlePostReply = (ticket: Ticket) => {
    if (!replyText.trim()) return;

    const comment: TicketComment = {
      id: `C-${Date.now()}`,
      author: myContactName,
      role: 'Client Clinician',
      content: replyText,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    const updated: Ticket = {
      ...ticket,
      comments: [...ticket.comments, comment],
      // If clinic replies to a pending ticket, trigger status change back to In Progress
      status: ticket.status === 'Pending' ? 'In Progress' : ticket.status,
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Clinic Comment Appended',
          user: myContactName,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: 'SLA timer resumed post clinical client reply'
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
    setReplyText('');
  };

  const handleReopenTicket = (ticket: Ticket) => {
    const updated: Ticket = {
      ...ticket,
      status: 'Open',
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Ticket Reopened',
          user: myContactName,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: 'Client reopened previously resolved incident for continued support'
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      
      {/* ----------------- CLINIC DASHBOARD VIEW ----------------- */}
      {currentView === 'clinic-dashboard' && (
        <>
          {/* Welcome Alert */}
          <div className="border border-[#8BC53D]/30 bg-[#8BC53D]/5 p-4 rounded-sm flex items-start gap-3.5 text-left select-none animate-fade-in">
            <div className="p-2 bg-[#8BC53D] text-white rounded-sm shrink-0">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-xs text-[#476E2C] tracking-widest leading-none mb-1">
                SageCare Clinical Customer Portal
              </h3>
              <p className="text-[11px] text-gray-700 leading-normal">
                Welcome back, <strong>{myContactName}</strong>. Submitting a request logs a clinical tracking ticket directly with our engineering SLA center. Please use the sidebar to file new requests or monitor pending milestones.
              </p>
            </div>
          </div>

          {/* KPI Cards (6 specific) */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 select-none">
            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Total Tickets</span>
                <div className="p-1.5 rounded-sm bg-gray-100 text-[#6D6E71]"><TicketIcon className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-[#6D6E71]">{totalMyTickets}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold">Portfolios filed</p>
              </div>
            </div>

            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest font-sans">Open Tickets</span>
                <div className="p-1.5 rounded-sm bg-orange-50 text-[#F5A623]"><CheckSquare className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-[#F5A623]">{openMyTickets}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold">Active helpdesk queues</p>
              </div>
            </div>

            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Pending Tickets</span>
                <div className="p-1.5 rounded-sm bg-blue-50 text-blue-500"><Clock className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-blue-500">{pendingMyTickets}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold">Triage replies pending</p>
              </div>
            </div>

            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Resolved Tickets</span>
                <div className="p-1.5 rounded-sm bg-[#8BC53D]/10 text-[#476E2C]"><Check className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-slate-800">{resolvedMyTickets}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold">Completed resolutions</p>
              </div>
            </div>

            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Awaiting Response</span>
                <div className="p-1.5 rounded-sm bg-red-50 text-[#EF3E20]"><AlertCircle className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-[#EF3E20]">{awaitingResponseMy}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold font-sans">Requires clinical input</p>
              </div>
            </div>

            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Average Response</span>
                <div className="p-1.5 rounded-sm bg-gray-100 text-[#476E2C]"><Clock className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-slate-800">{avgResponseTime}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold">Our current portal speed</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start text-left">
            <div className="bg-white border border-gray-200 rounded-sm p-4 space-y-3">
              <h4 className="font-sans font-bold text-xs text-[#6D6E71] border-b pb-2 flex justify-between items-center">
                <span>Clinical Notification Alerts</span>
                <Bell className="w-4 h-4 text-[#8BC53D]" />
              </h4>
              <div className="p-3 bg-[#8BC53D]/5 border border-[#8BC53D]/25 rounded-sm text-xs space-y-1">
                <p className="font-bold text-slate-700">HL7 Integration Handshake Alert resolved!</p>
                <p className="text-gray-600">The platform engineer has verified the firewall parameters for Acura and set the gate open. Please verify endpoints.</p>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-sm p-4 space-y-3">
              <h4 className="font-sans font-bold text-xs text-[#6D6E71] border-b pb-2">Active Clinical Incidents</h4>
              <div className="divide-y text-xs">
                {myTickets.slice(0, 3).map(tick => (
                  <div key={tick.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-mono text-[9px] px-1 bg-gray-100 rounded-sm text-gray-600 mr-2">{tick.id}</span>
                      <strong className="text-slate-800">{tick.subject}</strong>
                      <p className="text-[10px] text-gray-500">Last update issued: {tick.lastUpdated}</p>
                    </div>
                    <span className="text-[10px] font-extrabold text-[#476E2C]">{tick.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ----------------- CREATE TICKET VIEW ----------------- */}
      {currentView === 'clinic-create-ticket' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6 text-left max-w-2xl mx-auto space-y-6">
          <div className="border-b pb-3">
            <h3 className="font-sans font-bold text-sm text-[#6D6E71] uppercase tracking-wider mb-1">Create Support Ticket</h3>
            <p className="text-xs text-gray-500">File a secure ticket directly with the clinical systems helpdesk queue.</p>
          </div>

          {isSuccessAlert && (
            <div className="p-3 bg-green-50 text-green-700 text-xs font-bold rounded-sm border border-green-200 text-center animate-fade-in uppercase">
              Success: Ticket submitted successfully! Routing to workspace...
            </div>
          )}

          <form onSubmit={handleSubmitTicket} className="space-y-4 text-xs font-sans">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-[#6D6E71] uppercase mb-1">Clinic Name</label>
                <input type="text" readOnly value={myClinicName} className="w-full bg-gray-50 border px-3 py-2 rounded-sm focus:outline-none" />
              </div>
              
              <div>
                <label className="block text-[10px] font-bold text-[#6D6E71] uppercase mb-1">Contact Name</label>
                <input type="text" readOnly value={myContactName} className="w-full bg-gray-50 border px-3 py-2 rounded-sm focus:outline-none" />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#6D6E71] uppercase mb-1">Registered Email</label>
                <input type="email" readOnly value={myEmailStr} className="w-full bg-gray-50 border px-3 py-2 rounded-sm focus:outline-none" />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#6D6E71] uppercase mb-1">Phone Number</label>
                <input type="text" readOnly value={myPhoneStr} className="w-full bg-gray-50 border px-3 py-2 rounded-sm focus:outline-none" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-[#6D6E71] uppercase mb-1">Ticket Category</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-sm px-3 py-2"
                >
                  <option value="Technical Issue">Technical Issue</option>
                  <option value="Login Issue">Login Issue</option>
                  <option value="Billing Question">Billing Question</option>
                  <option value="Data Issue">Data Issue</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Contract Question">Contract Question</option>
                  <option value="General Support">General Support</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#6D6E71] uppercase mb-1">Priority Selection</label>
                <select
                  value={formPriority}
                  onChange={(e) => setFormPriority(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-sm px-3 py-2"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical / Severe Outage</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#6D6E71] uppercase mb-1">Subject Title</label>
              <input
                type="text"
                required
                value={formSubject}
                onChange={(e) => setFormSubject(e.target.value)}
                placeholder="Brief summary of clinical issue or lockout error..."
                className="w-full bg-white border border-gray-300 rounded-sm px-3 py-2 focus:outline-none focus:border-[#8BC53D]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#6D6E71] uppercase mb-1">Detailed Symptoms Description</label>
              <textarea
                required
                rows={4}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Describe what error codes appear, who is locked out, or volume issues..."
                className="w-full bg-white border border-gray-300 rounded-sm px-3 py-2 focus:outline-none focus:border-[#8BC53D] font-sans"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#6D6E71] uppercase mb-1">Simulated Attachment Upload</label>
              <input
                type="text"
                value={formAttachment}
                onChange={(e) => setFormAttachment(e.target.value)}
                placeholder="Type file name (e.g. clinical_screencap.png)..."
                className="w-full bg-white border border-gray-300 rounded-sm px-3 py-2 focus:outline-none"
              />
              <p className="text-[10px] text-gray-400 mt-1">Upload error output captures or log files to assist triage.</p>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white font-bold rounded-sm text-xs uppercase tracking-wider cursor-pointer font-sans"
            >
              Submit Clinical Request
            </button>
          </form>
        </div>
      )}

      {/* ----------------- MY TICKETS / RESOLVED / PENDING TICKETS LIST VIEW ----------------- */}
      {(currentView === 'clinic-my-tickets' || currentView === 'clinic-resolved' || currentView === 'clinic-pending') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
          
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border rounded-sm p-4">
              <h3 className="font-sans font-bold text-xs text-[#6D6E71] uppercase border-b pb-2 mb-3">
                {currentView === 'clinic-resolved' ? 'My Resolved Tickets Ledger' :
                 currentView === 'clinic-pending' ? 'My Pending Action Tickets' : 'My Clinical Incident Ledger'}
              </h3>

              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {filteredTicketsList.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicketId(t.id)}
                    className={`p-3 border rounded-sm transition-all cursor-pointer ${
                      activeId === t.id ? 'bg-[#C9E4A4]/40 border-[#8BC53D]' : 'bg-white border-gray-200'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-2 mb-1.5">
                      <span className="font-mono text-[9px] text-[#6D6E71] font-bold">{t.id}</span>
                      <span className={`text-[8.5px] font-bold px-1.5 py-0.2 rounded-sm ${
                        t.status === 'Closed' ? 'bg-green-100 text-green-800' : 'bg-orange-50 text-[#F5A623]'
                      }`}>{t.status}</span>
                    </div>
                    <strong className="text-slate-800 line-clamp-1 block text-xs leading-snug mb-1">{t.subject}</strong>
                    <div className="flex justify-between text-[9px] text-gray-500 pt-1.5 border-t">
                      <span>Category: {t.category}</span>
                      <span>Priority: {t.priority}</span>
                    </div>
                  </div>
                ))}
                {filteredTicketsList.length === 0 && (
                  <p className="p-12 text-center text-xs text-gray-400">No tickets matching filtering found.</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {activeTicket ? (
              <div className="bg-white border border-gray-200 rounded-sm p-5 space-y-6 text-slate-850 text-xs">
                
                <div className="border-b pb-4 space-y-2">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">{activeTicket.id} • Registered to SageCare</span>
                    {activeTicket.status === 'Closed' && (
                      <button
                        onClick={() => handleReopenTicket(activeTicket)}
                        className="px-3 py-1 bg-[#F5A623] text-white hover:bg-[#F5A623]/90 rounded-sm text-[10px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Reopen Incident</span>
                      </button>
                    )}
                  </div>
                  
                  <h3 className="font-sans font-bold text-sm text-slate-800 leading-snug">{activeTicket.subject}</h3>
                  <div className="flex flex-wrap gap-4 text-[10px] text-gray-500">
                    <span>Priority: <strong>{activeTicket.priority}</strong></span>
                    <span>•</span>
                    <span>Triage Status: <strong>{activeTicket.status}</strong></span>
                    <span>•</span>
                    <span>Last Tech Contact: <strong>{activeTicket.assignedTo}</strong></span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Symptoms Filed</h4>
                  <p className="p-3 bg-gray-50 rounded-sm border leading-relaxed font-sans text-[#6D6E71]">{activeTicket.description}</p>
                </div>

                {/* Responses ledger - Clinic can see */}
                <div className="space-y-3.5">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Support Communications & Chat</h4>
                  
                  <div className="space-y-2.5 max-h-48 overflow-y-auto">
                    {activeTicket.comments.map(c => (
                      <div key={c.id} className="p-3 border rounded-sm bg-gray-50">
                        <div className="flex justify-between text-[10px] font-extrabold mb-1">
                          <span>{c.author} ({c.role})</span>
                          <span className="font-mono text-[#6D6E71] font-normal">{c.timestamp}</span>
                        </div>
                        <p className="text-[#6D6E71] leading-relaxed">{c.content}</p>
                      </div>
                    ))}
                  </div>

                  {activeTicket.status !== 'Closed' && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Type clinic response or reply..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="flex-1 border px-3 py-1.5 rounded-sm focus:outline-none"
                      />
                      <button
                        onClick={() => handlePostReply(activeTicket)}
                        className="px-4 py-1.5 bg-[#8BC53D] text-white hover:bg-[#8BC53D]/90 rounded-sm font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3w h-3" />
                        <span>Send Reply</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Attachments Section */}
                {activeTicket.attachments.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Clinical Files Attached</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px]">
                      {activeTicket.attachments.map(file => (
                        <div key={file.id} className="p-2 border rounded-sm flex justify-between bg-gray-50 text-slate-500">
                          <span className="font-mono truncate">{file.name}</span>
                          <strong>({file.size})</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <div className="bg-white border text-center border-dashed border-gray-300 py-24 text-gray-400 text-xs rounded-sm">
                Select clinical incident from the ledger array.
              </div>
            )}
          </div>

        </div>
      )}

      {/* ----------------- ATTACHMENTS VIEW ----------------- */}
      {currentView === 'clinic-attachments' && (
        <div className="bg-white border rounded-sm p-5 text-left space-y-4">
          <h3 className="font-sans font-bold text-xs text-[#6D6E71] uppercase tracking-wider">Our Clinical Documents Envelope</h3>
          <p className="text-xs text-gray-55">An aggregated overview of files uploaded within all filed tickets from your medical group portfolio:</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myTickets.flatMap(t => t.attachments.map(f => ({ ...f, ticketId: t.id }))).map((att) => (
              <div key={att.id} className="p-3 border rounded-sm flex items-center justify-between text-xs bg-gray-50">
                <div className="flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-[#8BC53D]" />
                  <div>
                    <strong className="block font-sans text-slate-800">{att.name}</strong>
                    <span className="text-[10px] text-gray-500">Linked to: {att.ticketId} • Size: {att.size}</span>
                  </div>
                </div>
                <span className="text-[10px] text-[#6D6E71] font-semibold">{att.uploadedAt}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ----------------- NOTIFICATIONS VIEW ----------------- */}
      {currentView === 'clinic-notifications' && (
        <div className="bg-white border rounded-sm p-5 text-left space-y-4">
          <h3 className="font-sans font-bold text-xs text-[#6D6E71] uppercase tracking-wider">Clinic Notifications Center</h3>
          
          <div className="space-y-2 text-xs">
            <div className="p-3 bg-green-50 border border-green-250 rounded-sm">
              <strong className="text-[#476E2C] block">Ticket TIC-1001 assigned to Tech L. and SLA compliant.</strong>
              <p className="text-slate-700 mt-1">Lead network operator is looking at handshakes on SageCare clinic database firewall.</p>
            </div>

            <div className="p-3 border rounded-sm bg-gray-50">
              <strong className="text-slate-800 block">Incident TIC-1005 archived as Closed.</strong>
              <p className="text-gray-600 mt-0.5">The CSS styling roadmap expansion conversion has been scheduled for version 4.8.</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
