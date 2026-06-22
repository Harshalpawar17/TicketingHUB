import React, { useState } from 'react';
import { Ticket } from '../types';
import { 
  CheckCircle, XCircle, FileWarning, HelpCircle, Send, ClipboardCheck,
  AlertTriangle, Play, Check, ShieldAlert, ChevronRight, Activity, BarChart3, Clock
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface QaWorkspaceProps {
  currentView: string;
  tickets: Ticket[];
  onUpdateTicket: (updated: Ticket) => void;
  currentUser: { name: string; email: string; role: string };
  onSelectView?: (view: string) => void;
}

export default function QaWorkspace({
  currentView,
  tickets,
  onUpdateTicket,
  currentUser,
  onSelectView
}: QaWorkspaceProps) {
  // In-memory simulation of QA reviews since types don't declare native QA fields:
  // We can track qaStatuses and failedReasons in state
  const [qaStatusMap, setQaStatusMap] = useState<Record<string, { status: string; reason?: string; reviewer?: string; date?: string }>>({
    'TIC-1001': { status: 'In QA Review', reviewer: 'QA Specialist', date: '2026-06-18' },
    'TIC-1002': { status: 'Ready for QA', date: '2026-06-18' },
    'TIC-1003': { status: 'Ready for QA', date: '2026-06-18' },
    'TIC-1004': { status: 'QA Failed', reason: 'HL7 parsing is incomplete for sandbox VPN tests', reviewer: 'QA Specialist', date: '2026-06-17' },
    'TIC-1005': { status: 'Verified', reviewer: 'QA Specialist', date: '2026-06-15' }
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [qaNote, setQaNote] = useState('');

  // QA Tickets Queue (those we filter)
  const qaQueueTickets = tickets.filter(t => t.id !== 'TIC-1005'); // keep active ones

  // Derived dashboard metrics
  const reviewQueueCount = qaQueueTickets.filter(t => qaStatusMap[t.id]?.status === 'Ready for QA' || !qaStatusMap[t.id]).length;
  const assignedQaCount = qaQueueTickets.filter(t => qaStatusMap[t.id]?.reviewer === currentUser.name || qaStatusMap[t.id]?.status === 'In QA Review').length;
  const approvedTodayCount = (Object.values(qaStatusMap) as any[]).filter(v => v.status === 'Verified' || v.status === 'QA Approved').length;
  const failedQaCount = (Object.values(qaStatusMap) as any[]).filter(v => v.status === 'QA Failed').length;
  const reopenedCount = qaQueueTickets.filter(t => t.status === 'Open').length;
  const pendingValidationCount = reviewQueueCount + assignedQaCount;

  // Filter based on active sidebar tab
  let displayedTickets = [...qaQueueTickets];
  if (currentView === 'qa-review-queue') {
    displayedTickets = qaQueueTickets.filter(t => !qaStatusMap[t.id] || qaStatusMap[t.id].status === 'Ready for QA');
  } else if (currentView === 'qa-assigned-tickets') {
    displayedTickets = qaQueueTickets.filter(t => qaStatusMap[t.id]?.status === 'In QA Review');
  } else if (currentView === 'qa-failed') {
    displayedTickets = qaQueueTickets.filter(t => qaStatusMap[t.id]?.status === 'QA Failed');
  } else if (currentView === 'qa-approved-tickets') {
    displayedTickets = tickets.filter(t => qaStatusMap[t.id]?.status === 'Verified' || qaStatusMap[t.id]?.status === 'QA Approved');
  }

  const activeId = selectedId || (displayedTickets[0]?.id || null);
  const activeTicket = tickets.find(t => t.id === activeId) || null;

  const handleStartReview = (ticketId: string) => {
    setQaStatusMap(prev => ({
      ...prev,
      [ticketId]: { status: 'In QA Review', reviewer: currentUser.name, date: new Date().toISOString().split('T')[0] }
    }));
  };

  const handleApproveResolution = (ticket: Ticket) => {
    setQaStatusMap(prev => ({
      ...prev,
      [ticket.id]: { status: 'QA Approved', reviewer: currentUser.name, date: new Date().toISOString().split('T')[0] }
    }));

    // Update parent ticket to 'Closed' (Verified)
    const updated: Ticket = {
      ...ticket,
      status: 'Closed',
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'Verification Approved',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: 'QA verification approved. Closed incident successfully.'
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
  };

  const handleRejectResolution = (ticket: Ticket) => {
    if (!rejectReason.trim()) return;

    setQaStatusMap(prev => ({
      ...prev,
      [ticket.id]: { status: 'QA Failed', reason: rejectReason, reviewer: currentUser.name, date: new Date().toISOString().split('T')[0] }
    }));

    // Mark ticket status back to 'In Progress' / Sent Back to Agent / Support
    const updated: Ticket = {
      ...ticket,
      status: 'In Progress',
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      comments: [
        {
          id: `C-${Date.now()}`,
          author: currentUser.name,
          role: currentUser.role,
          content: `🚨 QA DISAGREEMENT REJECTION (Defect Tracked): ${rejectReason}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
        },
        ...ticket.comments
      ],
      activities: [
        {
          id: `ACT-${Date.now()}`,
          action: 'QA Review Rejected',
          user: currentUser.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          details: `Rejection justification code: ${rejectReason}`
        },
        ...ticket.activities
      ]
    };
    onUpdateTicket(updated);
    setRejectReason('');
  };

  // Add QA note
  const handleAddQaNote = (ticketId: string) => {
    if (!qaNote.trim()) return;
    setQaStatusMap(prev => {
      const existing = prev[ticketId] || { status: 'Ready for QA' };
      return {
        ...prev,
        [ticketId]: { 
          ...existing, 
          reason: existing.reason 
            ? `${existing.reason}\n\n[QA Note - ${currentUser.name}]: ${qaNote}`
            : `[QA Note - ${currentUser.name}]: ${qaNote}`
        }
      };
    });
    setQaNote('');
  };

  // Reports charts
  const testComplianceData = [
    { name: 'HL7 Parsing API', Approved: 92, Rejected: 8 },
    { name: 'SSO Federated', Approved: 85, Rejected: 15 },
    { name: 'Billing Volumes', Approved: 100, Rejected: 0 },
    { name: 'Patient Record EHR', Approved: 78, Rejected: 22 }
  ];

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      
      {/* ----------------- DASHBOARD VIEW ----------------- */}
      {currentView === 'qa-dashboard' && (
        <>
          {/* Welcome alert Banner */}
          <div className="border border-[#8BC53D]/30 bg-[#8BC53D]/5 p-4 rounded-sm flex items-start gap-3.5 text-left select-none animate-fade-in">
            <div className="p-2 bg-[#8BC53D] text-white rounded-sm shrink-0">
              <ClipboardCheck className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-xs text-[#476E2C] tracking-widest leading-none mb-1">
                Quality Assurance Workspace
              </h3>
              <p className="text-[11px] text-gray-700 leading-normal">
                Logged in as <strong>{currentUser.name}</strong>. Here you review resolved tickets, perform validation tests on HL7 pipelines, approve resolutions to close tickets, or reject them back to engineering queues with detailed logs.
              </p>
            </div>
          </div>

          {/* Action Metrics Cards (6 specific) */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 select-none">
            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest font-sans">QA Review Queue</span>
                <div className="p-1.5 rounded-sm bg-[#8BC53D]/10 text-[#476E2C]"><ClipboardCheck className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-[#6D6E71]">{reviewQueueCount}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold">Ready for QA reviews</p>
              </div>
            </div>

            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between font-sans">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Assigned QA Tickets</span>
                <div className="p-1.5 rounded-sm bg-[#00B0F0]/10 text-blue-500"><Play className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-blue-500">{assignedQaCount}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold">Active reviews</p>
              </div>
            </div>

            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Approved Today</span>
                <div className="p-1.5 rounded-sm bg-[#8BC53D]/10 text-[#476E2C]"><Check className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-[#476E2C]">{approvedTodayCount}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold">Verified closure gates</p>
              </div>
            </div>

            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Failed QA</span>
                <div className="p-1.5 rounded-sm bg-red-50 text-[#EF3E20]"><XCircle className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-[#EF3E20]">{failedQaCount}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold">Rejected items total</p>
              </div>
            </div>

            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Reopened Tickets</span>
                <div className="p-1.5 rounded-sm bg-orange-50 text-[#F5A623]"><AlertTriangle className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-[#F5A623]">{reopenedCount}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold">Incidents sent back</p>
              </div>
            </div>

            <div className="bg-white border rounded-sm p-4 flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">Pending Validation</span>
                <div className="p-1.5 rounded-sm bg-gray-100 text-[#6D6E71]"><Clock className="w-4 h-4" /></div>
              </div>
              <div className="mt-2 text-left">
                <span className="font-sans font-extrabold text-2xl text-slate-800">{pendingValidationCount}</span>
                <p className="text-[10px] text-gray-500 mt-1 font-semibold font-sans">Accumulated queue items</p>
              </div>
            </div>
          </div>

          {/* Quick status table */}
          <div className="bg-white border border-gray-200 rounded-sm p-5 text-left space-y-4">
            <h4 className="font-sans font-bold text-xs text-[#6D6E71] tracking-wider border-b pb-2 flex justify-between items-center">
              <span>Incidents Pending Quality Verification</span>
              <button 
                onClick={() => onSelectView?.('qa-review-queue')} 
                className="text-[10px] text-[#8BC53D] font-bold hover:underline"
              >
                View Full Queue ({reviewQueueCount})
              </button>
            </h4>

            <div className="overflow-x-auto border rounded-sm text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 border-b text-[#6D6E71] font-bold text-[9px] uppercase tracking-wider">
                    <th className="p-3">Ticket ID</th>
                    <th className="p-3">Partner Clinic</th>
                    <th className="p-3">Subject</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Resolved By (Owner)</th>
                    <th className="p-3">QA Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y bg-white">
                  {qaQueueTickets.slice(0, 4).map((tick) => {
                    const qaStVal = qaStatusMap[tick.id]?.status || 'Ready for QA';
                    return (
                      <tr key={tick.id} className="hover:bg-gray-50/50">
                        <td className="p-3 font-mono font-bold text-gray-600">{tick.id}</td>
                        <td className="p-3 font-bold text-slate-700">{tick.companyName}</td>
                        <td className="p-3 font-medium text-slate-800 truncate max-w-xs">{tick.subject}</td>
                        <td className="p-3 font-semibold text-[#6D6E71]">{tick.category}</td>
                        <td className="p-3 text-gray-600">{tick.assignedTo || 'Tech Lead'}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-sm font-bold text-[9px] border ${
                            qaStVal === 'QA Failed' ? 'bg-red-50 text-red-650 border-red-150' : 
                            qaStVal === 'In QA Review' ? 'bg-blue-50 text-blue-650 border-blue-200' :
                            'bg-[#8BC53D]/10 text-[#476E2C] border-[#8BC53D]/20'
                          }`}>{qaStVal}</span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => {
                              setSelectedId(tick.id);
                              onSelectView?.('qa-review-queue');
                            }}
                            className="text-[#8BC53D] font-bold hover:underline font-sans"
                          >
                            Diagnose QA
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ----------------- QUEUE / ASSIGNED / FAILED / APPROVED VIEWS ----------------- */}
      {(currentView === 'qa-review-queue' || currentView === 'qa-assigned-tickets' || currentView === 'qa-failed' || currentView === 'qa-approved-tickets') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
          
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border rounded-sm p-4">
              <h3 className="font-sans font-bold text-xs text-[#6D6E71] uppercase tracking-wider mb-2 border-b pb-2">
                {currentView === 'qa-review-queue' ? 'QA Queue' :
                 currentView === 'qa-assigned-tickets' ? 'My Assigned QA Reviews' :
                 currentView === 'qa-failed' ? 'Failed QA Ledger' : 'Approved Quality Tickets'}
              </h3>

              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {displayedTickets.map((t) => {
                  const qaSt = qaStatusMap[t.id]?.status || 'Ready for QA';
                  return (
                    <div
                      key={t.id}
                      onClick={() => setSelectedId(t.id)}
                      className={`p-3 border rounded-sm transition-all cursor-pointer ${
                        activeId === t.id ? 'bg-[#C9E4A4]/40 border-[#8BC53D]' : 'bg-white border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between items-center gap-2 mb-1.5">
                        <span className="font-mono text-[9px] text-[#6D6E71] font-bold">{t.id}</span>
                        <span className={`text-[8.5px] font-bold px-1.5 py-0.2 rounded-sm border ${
                          qaSt === 'QA Failed' ? 'bg-red-50 text-[#EF3E20] border-red-200' :
                          qaSt === 'In QA Review' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          'bg-green-50 text-green-700 border-green-200'
                        }`}>{qaSt}</span>
                      </div>
                      <strong className="text-slate-800 line-clamp-1 block text-xs truncate">{t.subject}</strong>
                      <div className="flex justify-between text-[9px] text-gray-500 pt-1.5 border-t mt-2">
                        <span>Clinic: {t.companyName}</span>
                        <span>Resolved by: {t.assignedTo || 'Tech Lead'}</span>
                      </div>
                    </div>
                  );
                })}
                {displayedTickets.length === 0 && (
                  <p className="p-12 text-center text-xs text-gray-400">All quality checks cleared.</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {activeTicket ? (
              <div className="bg-white border rounded-sm p-5 space-y-6 text-slate-850 text-xs">
                
                <div className="border-b pb-4 space-y-2">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500"> incident {activeTicket.id} • SLA Compliance {activeTicket.slaPercent}%</span>
                    
                    {(!qaStatusMap[activeTicket.id] || qaStatusMap[activeTicket.id].status === 'Ready for QA') && (
                      <button
                        onClick={() => handleStartReview(activeTicket.id)}
                        className="px-3 py-1 bg-[#8BC53D] text-white hover:bg-[#8BC53D]/90 rounded-sm text-[10px] font-bold cursor-pointer"
                      >
                        Start Review
                      </button>
                    )}
                  </div>

                  <h3 className="font-sans font-bold text-sm text-slate-800 leading-snug">{activeTicket.subject}</h3>
                  <p className="text-[10px] text-gray-500">QA State Status: <strong className="text-[#8BC53D]">{qaStatusMap[activeTicket.id]?.status || 'Ready for QA'}</strong></p>
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Filed Incident Description</h4>
                  <p className="p-3 bg-gray-50 rounded-sm border text-gray-600 leading-relaxed font-sans">{activeTicket.description}</p>
                </div>

                {/* Resolution review panel */}
                <div className="p-4 border border-[#8BC53D]/30 bg-[#8BC53D]/5 rounded-sm space-y-4">
                  <h4 className="text-[10px] font-bold text-[#476E2C] uppercase tracking-wider">Active Quality Verification Gate</h4>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApproveResolution(activeTicket)}
                      className="px-4 py-2 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white rounded-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Approve & Verify Closure</span>
                    </button>
                  </div>

                  <div className="border-t pt-3 space-y-2">
                    <p className="text-[10px] text-[#6D6E71] font-semibold">Reject resolution and send back to deployment/engineer queue:</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="State failed validation reasons or bug details..."
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        className="flex-1 bg-white border border-gray-300 rounded-sm px-3 py-1.5"
                      />
                      <button
                        onClick={() => handleRejectResolution(activeTicket)}
                        disabled={!rejectReason.trim()}
                        className="px-4 py-1.5 bg-[#EF3E20] hover:bg-opacity-90 text-white rounded-sm font-bold disabled:opacity-50 cursor-pointer"
                      >
                        Reject Fix
                      </button>
                    </div>
                  </div>
                </div>

                {/* QA Notes Diary */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Internal Quality Assurance Ledger Notes</h4>
                  
                  {qaStatusMap[activeTicket.id]?.reason && (
                    <div className="p-3 bg-red-50 text-red-700 rounded-sm border border-red-150 font-mono text-[10.5px] whitespace-pre-wrap">
                      <strong>Fail Reason Justification:</strong> {qaStatusMap[activeTicket.id]?.reason}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add system behavior notes, payload logs, sandbox checks..."
                      value={qaNote}
                      onChange={(e) => setQaNote(e.target.value)}
                      className="flex-1 border px-3 py-1.5 rounded-sm focus:outline-none"
                    />
                    <button
                      onClick={() => handleAddQaNote(activeTicket.id)}
                      className="px-4 py-1.5 bg-[#6D6E71] text-white rounded-sm font-bold cursor-pointer"
                    >
                      Save QA Note
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-white border text-center border-dashed border-gray-300 py-24 text-gray-400 text-xs rounded-sm animate-pulse">
                Select clinical incident from the list to view quality gates parameters.
              </div>
            )}
          </div>

        </div>
      )}

      {/* ----------------- REPORTS VIEW ----------------- */}
      {currentView === 'qa-reports' && (
        <div className="bg-white border rounded-sm p-6 text-left space-y-6">
          <div>
            <h3 className="font-sans font-bold text-sm text-[#6D6E71] uppercase tracking-wider mb-1">QA Compliance Reporting</h3>
            <p className="text-xs text-gray-500">Verify error regressions from client integrations.</p>
          </div>

          <div className="p-4 border rounded-sm space-y-2 max-w-xl">
            <h4 className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Verification Approvals Rate % by Clinical Pipeline</h4>
            <div className="h-56 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={testComplianceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9.5 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ fontSize: 10 }} />
                  <Bar dataKey="Approved" fill="#8BC53D" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="Rejected" fill="#EF3E20" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-4 text-[10px] font-bold text-[#6D6E71] pt-2 justify-center">
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-[#8BC53D] rounded-sm" />Approved Resolution</div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-[#EF3E20] rounded-sm" />Rejected Defect</div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
