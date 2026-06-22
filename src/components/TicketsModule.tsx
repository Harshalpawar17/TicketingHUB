import React, { useState } from 'react';
import { Ticket, TicketComment, TicketAttachment, TicketActivity } from '../types';
import { 
  Filter, Search, PlusCircle, Paperclip, ChevronRight, MessageSquare, 
  FileText, Calendar, ShieldAlert, ArrowLeft, Download, Plus, CheckCircle, Trash2, Inbox
} from 'lucide-react';

interface TicketsModuleProps {
  tickets: Ticket[];
  onAddTicket: (ticket: Ticket) => void;
  onUpdateTicket: (ticket: Ticket) => void;
  selectedTicket: Ticket | null;
  onSelectTicket: (ticket: Ticket | null) => void;
  viewFilter: 'all' | 'my' | 'escalated' | 'sla';
}

export default function TicketsModule({
  tickets,
  onAddTicket,
  onUpdateTicket,
  selectedTicket,
  onSelectTicket,
  viewFilter
}: TicketsModuleProps) {

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [assignedFilter, setAssignedFilter] = useState('ALL');
  const [assignedToMeFilter, setAssignedToMeFilter] = useState(false);

  // New Ticket form modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newCustomer, setNewCustomer] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newCategory, setNewCategory] = useState('Technical Support');
  const [newPriority, setNewPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('HIGH');
  const [newDescription, setNewDescription] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newUser, setNewUser] = useState('');

  // Right Side Detail Panel Tabs state: Overview, Comments, Internal Notes, Attachments, Activity Log
  const [detailTab, setDetailTab] = useState<'overview' | 'comments' | 'notes' | 'attachments' | 'activity'>('overview');
  
  // Interaction states for details
  const [newCommentText, setNewCommentText] = useState('');
  const [internalNotesText, setInternalNotesText] = useState('');
  const [isNotesSaved, setIsNotesSaved] = useState(false);
  const [newAttachmentName, setNewAttachmentName] = useState('');
  const [selectedCommentFile, setSelectedCommentFile] = useState<string | null>(null);

  // Temp selected assignment for detail panel save flow
  const [tempAssignedTo, setTempAssignedTo] = useState<string>('');
  const [lastSelectedId, setLastSelectedId] = useState<string | null>(null);

  if (selectedTicket && selectedTicket.id !== lastSelectedId) {
    setLastSelectedId(selectedTicket.id);
    setTempAssignedTo(selectedTicket.assignedTo);
  }

  // Categories list
  const categoriesList = ['Technical Support', 'Billing Query', 'Onboarding', 'Feature Request', 'Quality'];

  // Helper function to get valid roles based on Technical Category
  const getRolesForCategory = (category: string): string[] => {
    switch (category) {
      case 'Technical Support':
        return ['Technical Support', 'Technical Support Lead', 'Manager', 'QA'];
      case 'Billing Query':
        return ['Agent', 'Billing Lead', 'Manager'];
      case 'Onboarding':
        return ['Agent', 'Onboarding Specialist', 'Manager'];
      case 'Feature Request':
        return ['Product Manager', 'Agent', 'Manager', 'QA'];
      case 'Quality':
        return ['QA', 'QA Lead', 'Manager'];
      default:
        return [];
    }
  };

  // Helper function to get valid users based on Technical Category and Role
  const getUsersForCategoryAndRole = (category: string, role?: string): string[] => {
    if (!category) return [];

    const getAllUsersForCategory = (cat: string): string[] => {
      switch (cat) {
        case 'Technical Support':
          return [
            'Support Rep Alpha', 'Technical Support Lead', 'Integration Specialist', 'System Support Analyst',
            'Support Manager', 'Escalation Manager', 'Operations Manager',
            'QA Reviewer', 'Validation Specialist'
          ];
        case 'Billing Query':
          return ['Agent Alpha', 'Agent Beta', 'Billing Agent', 'Billing Lead Charlie', 'Operations Manager', 'Support Manager'];
        case 'Onboarding':
          return ['Agent Alpha', 'Agent Beta', 'Onboarding Agent', 'Onboarding Specialist', 'Operations Manager', 'Support Manager'];
        case 'Feature Request':
          return ['Product Manager', 'Feature Review Lead', 'Agent Alpha', 'Agent Beta', 'Operations Manager', 'Support Manager', 'QA Reviewer', 'Validation Specialist'];
        case 'Quality':
          return ['QA Reviewer', 'Validation Specialist', 'QA Lead', 'Operations Manager', 'Support Manager'];
        default:
          return [];
      }
    };

    if (!role || role === '') {
      return getAllUsersForCategory(category);
    }

    switch (role) {
      case 'Technical Support':
        return ['Support Rep Alpha', 'Integration Specialist', 'System Support Analyst'];
      case 'Technical Support Lead':
        return ['Technical Support Lead'];
      case 'Billing Lead':
        return ['Billing Lead Charlie'];
      case 'Onboarding Specialist':
        return ['Onboarding Specialist'];
      case 'Product Manager':
        return ['Product Manager', 'Feature Review Lead'];
      case 'Manager':
        return ['Operations Manager', 'Support Manager', 'Escalation Manager'];
      case 'QA':
        return ['QA Reviewer', 'Validation Specialist'];
      case 'QA Lead':
        return ['QA Lead'];
      case 'Agent':
        if (category === 'Billing Query') {
          return ['Agent Alpha', 'Agent Beta', 'Billing Agent'];
        } else if (category === 'Onboarding') {
          return ['Agent Alpha', 'Agent Beta', 'Onboarding Agent'];
        } else {
          return ['Agent Alpha', 'Agent Beta'];
        }
      default:
        return [];
    }
  };

  const handleCategoryChange = (val: string) => {
    setNewCategory(val);
    setNewRole('');
    setNewUser('');
  };

  const handleRoleChange = (val: string) => {
    setNewRole(val);
    setNewUser('');
  };

  // Handle Filtering
  const filteredTickets = tickets.filter(t => {
    // Left menu presets
    if (viewFilter === 'my' && t.assignedTo !== 'Support Rep Alpha') return false; 
    if (viewFilter === 'escalated' && t.status !== 'Escalated' && t.priority !== 'CRITICAL') return false;
    if (viewFilter === 'sla' && t.slaPercent < 50) return false; // Highlight risky SLAs

    // Assigned to me checkbox filter
    if (assignedToMeFilter && t.assignedTo !== 'Portal Admin') return false;

    // Column Filters
    if (categoryFilter !== 'ALL' && t.category !== categoryFilter) return false;
    if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
    if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
    if (assignedFilter !== 'ALL' && t.assignedTo !== assignedFilter) return false;

    // Search query
    const matchStr = `${t.id} ${t.customer} ${t.companyName} ${t.subject} ${t.description}`.toLowerCase();
    return matchStr.includes(searchTerm.toLowerCase());
  });

  // Handle Add comment
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || (!newCommentText.trim() && !selectedCommentFile)) return;

    let finalCommentText = newCommentText;
    const newAttachments = [...selectedTicket.attachments];

    if (selectedCommentFile) {
      finalCommentText = finalCommentText 
        ? `${finalCommentText}\n\n[Uploaded Document: ${selectedCommentFile}]` 
        : `[Uploaded Document: ${selectedCommentFile}]`;
      
      newAttachments.push({
        id: `A-${Date.now()}`,
        name: selectedCommentFile,
        size: '142 KB',
        uploadedBy: 'Harshal Pawar',
        uploadedAt: '2026-06-18_10:35'
      });
    }

    const newComment: TicketComment = {
      id: `CMMC-${Date.now()}`,
      author: 'Harshal Pawar',
      role: 'Portal Administrator',
      content: finalCommentText,
      timestamp: '2026-06-18 10:35'
    };

    const newActivity: TicketActivity = {
      id: `ACT-${Date.now()}`,
      action: selectedCommentFile ? 'Comment & Document Uploaded' : 'Comment Appended',
      user: 'Harshal Pawar',
      timestamp: '2026-06-18 10:35',
      details: selectedCommentFile 
        ? `Added public response with document: ${selectedCommentFile}` 
        : 'Added a public response comment.'
    };

    const updatedTicket: Ticket = {
      ...selectedTicket,
      comments: [newComment, ...selectedTicket.comments],
      attachments: newAttachments,
      activities: [newActivity, ...selectedTicket.activities],
      lastUpdated: '2026-06-18 10:35'
    };

    onUpdateTicket(updatedTicket);
    setNewCommentText('');
    setSelectedCommentFile(null);
  };

  // Handle Update internal notes
  const handleSaveInternalNotes = (notes: string) => {
    if (!selectedTicket) return;

    const newActivity: TicketActivity = {
      id: `ACT-${Date.now()}`,
      action: 'Internal Note Modification',
      user: 'Harshal Pawar',
      timestamp: '2026-06-18 10:35'
    };

    const updatedTicket: Ticket = {
      ...selectedTicket,
      internalNotes: notes,
      activities: [newActivity, ...selectedTicket.activities],
      lastUpdated: '2026-06-18 10:35'
    };

    onUpdateTicket(updatedTicket);
    setIsNotesSaved(true);
    setTimeout(() => setIsNotesSaved(false), 2000);
  };

  // Handle upload fake file
  const handleUploadFakeFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !newAttachmentName.trim()) return;

    const newAttach: TicketAttachment = {
      id: `ATT-${Date.now()}`,
      name: newAttachmentName.endsWith('.txt') || newAttachmentName.endsWith('.png') || newAttachmentName.endsWith('.pdf') 
        ? newAttachmentName 
        : `${newAttachmentName}.pdf`,
      size: '224 KB',
      uploadedBy: 'Harshal Pawar',
      uploadedAt: '2026-06-18'
    };

    const newActivity: TicketActivity = {
      id: `ACT-${Date.now()}`,
      action: 'Attachment Uploaded',
      user: 'Harshal Pawar',
      timestamp: '2026-06-18 10:35',
      details: `Uploaded secondary document: ${newAttach.name}`
    };

    const updatedTicket: Ticket = {
      ...selectedTicket,
      attachments: [...selectedTicket.attachments, newAttach],
      activities: [newActivity, ...selectedTicket.activities],
      lastUpdated: '2026-06-18 10:35'
    };

    onUpdateTicket(updatedTicket);
    setNewAttachmentName('');
  };

  // Handle Create Ticket
  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject || !newCustomer || !newCompany || !newDescription) return;

    // Assignment Logic Handler
    const determineAssignment = (category: string, role: string, user: string): string => {
      if (user && user !== '') {
        return user;
      }
      if (role && role !== '') {
        return `${role} group`;
      }
      
      switch (category) {
        case 'Technical Support':
          return 'All Technical Support';
        case 'Billing Query':
          return 'Billing Queue';
        case 'Onboarding':
          return 'Onboarding Queue';
        case 'Feature Request':
          return 'Product Review Queue';
        case 'Quality':
          return 'QA Queue';
        default:
          return 'All Technical Support';
      }
    };

    const assignedToVal = determineAssignment(newCategory, newRole, newUser);

    const newTicket: Ticket = {
      id: `TIC-${1000 + tickets.length + 1}`,
      customer: newCustomer,
      companyName: newCompany,
      category: newCategory,
      priority: newPriority,
      status: 'Open',
      assignedTo: assignedToVal,
      createdDate: '2026-06-18 10:35',
      lastUpdated: '2026-06-18 10:35',
      slaPercent: 100,
      slaStatus: 'COMPLIANT',
      slaHoursRemaining: 24,
      subject: newSubject,
      description: newDescription,
      comments: [
        {
          id: 'CMMC-init',
          author: newCustomer,
          role: 'Client Manager',
          content: 'Ticket created under operational intake. Awaiting secure support diagnostics.',
          timestamp: '2026-06-18 10:35'
        }
      ],
      internalNotes: '',
      attachments: [],
      activities: [
        { id: 'ACT-init', action: 'Ticket Provisioned', user: 'Harshal Pawar', timestamp: '2026-06-18 10:35' }
      ]
    };

    onAddTicket(newTicket);
    setShowAddModal(false);
    
    // Clear forms
    setNewSubject('');
    setNewCustomer('');
    setNewCompany('');
    setNewDescription('');
    setNewRole('');
    setNewUser('');

    // Open detail panel of newly added ticket
    onSelectTicket(newTicket);
  };

  // Toggle ticket status in drawer directly for interactive operations.
  const handleUpdateStatusInDrawer = (status: Ticket['status']) => {
    if (!selectedTicket) return;

    const newActivity: TicketActivity = {
      id: `ACT-${Date.now()}`,
      action: 'Status Modified',
      user: 'Harshal Pawar',
      timestamp: '2026-06-18 10:35',
      details: `Status modified from ${selectedTicket.status} to ${status}`
    };

    const updatedTicket: Ticket = {
      ...selectedTicket,
      status: status,
      activities: [newActivity, ...selectedTicket.activities],
      lastUpdated: '2026-06-18 10:35'
    };

    onUpdateTicket(updatedTicket);
  };

  // Re-assign in drawer
  const handleReassignInDrawer = (engineer: string) => {
    if (!selectedTicket) return;

    const newActivity: TicketActivity = {
      id: `ACT-${Date.now()}`,
      action: 'Assigned Engineer Shift',
      user: 'Harshal Pawar',
      timestamp: '2026-06-18 10:35',
      details: `Assigned Engineer shifted to ${engineer}`
    };

    const updatedTicket: Ticket = {
      ...selectedTicket,
      assignedTo: engineer,
      activities: [newActivity, ...selectedTicket.activities],
      lastUpdated: '2026-06-18 10:35'
    };

    onUpdateTicket(updatedTicket);
  };

  return (
    <div className="space-y-4 select-none">
      
      {/* Header and Filter Panel */}
      <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="font-sans font-bold text-xs text-[#6D6E71]/80 tracking-widest leading-none mb-1">
              {viewFilter === 'all' ? 'All Corporate Tickets' : 
               viewFilter === 'my' ? 'My Assigned Tickets' : 
               viewFilter === 'escalated' ? 'Escalated Firewalls' : 'Critical SLA Breach Watch'}
            </h3>
            <p className="text-[11px] text-[#6D6E71]">
              Manage diagnostics, agent delegation, response SLAs, and client health notes.
            </p>
          </div>
          <div className="flex items-center gap-4 self-start md:self-auto">
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-[#6D6E71] font-sans">
              <input
                type="checkbox"
                checked={assignedToMeFilter}
                onChange={(e) => setAssignedToMeFilter(e.target.checked)}
                className="w-4 h-4 rounded-sm border-gray-300 text-[#8BC53D] focus:ring-[#8BC53D] focus:ring-opacity-25 accent-[#8BC53D] cursor-pointer"
              />
              <span>Assigned to me</span>
            </label>
            <button
              id="btn-open-create-ticket"
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white text-xs font-bold rounded-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Ticket</span>
            </button>
          </div>
        </div>

        {/* Filter Selection Controls */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 pt-3 border-t border-gray-100">
          
          {/* SEARCH BOX */}
          <div className="col-span-2 md:col-span-2">
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Search Raw Description</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2">
                <Search className="h-3 w-3 text-gray-400" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Lookup patient, errors..."
                className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1 pl-7 pr-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
              />
            </div>
          </div>

          {/* CATEGORY FILTER */}
          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1 px-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
            >
              <option value="ALL">All Categories</option>
              {categoriesList.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* PRIORITY FILTER */}
          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Priority</label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1 px-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
            >
              <option value="ALL">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>

          {/* STATUS FILTER */}
          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1 px-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
            >
              <option value="ALL">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Pending">Pending</option>
              <option value="Escalated">Escalated</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          {/* ASSIGNED TO FILTER */}
          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Assigned To</label>
            <select
              value={assignedFilter}
              onChange={(e) => setAssignedFilter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1 px-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
            >
              <option value="ALL">All Representatives</option>
              <option value="Support Rep Alpha">Rep Alpha</option>
              <option value="Escalation Engineer Bravo">Eng Bravo</option>
              <option value="Billing Lead Charlie">Lead Charlie</option>
              <option value="Product Manager Delta">PM Delta</option>
            </select>
          </div>

        </div>
      </div>

      {/* Main Split Layout: Tickets Area vs. Selected Ticket Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        
        {/* Table List (Col-span depends on selection) */}
        <div className={`bg-white border border-[#6D6E71]/20 rounded-sm overflow-x-auto ${
          selectedTicket ? 'lg:col-span-7' : 'lg:col-span-12'
        }`}>
          <table className="w-full text-left font-sans text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-[#6D6E71]">
                <th className="p-3 font-extrabold text-[9px]">Ticket ID</th>
                <th className="p-3 font-extrabold text-[9px]">Customer</th>
                <th className="p-3 font-extrabold text-[9px]">Category</th>
                <th className="p-3 font-extrabold text-[9px]">Priority</th>
                <th className="p-3 font-extrabold text-[9px]">Status</th>
                <th className="p-3 font-extrabold text-[9px]">Assigned To</th>
                <th className="p-3 font-extrabold text-[9px] text-center">SLA %</th>
                <th className="p-3 font-extrabold text-[9px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.length > 0 ? (
                filteredTickets.map((ticket) => {
                  const isSelected = selectedTicket?.id === ticket.id;
                  
                  // Priority pill styles
                  const pColors = {
                    LOW: 'text-gray-500 bg-gray-50',
                    MEDIUM: 'text-[#00B0F0] bg-blue-50 border border-[#00B0F0]/10',
                    HIGH: 'text-[#F5A623] bg-orange-50 border border-[#F5A623]/20',
                    CRITICAL: 'text-[#EF3E20] bg-red-50 border border-[#EF3E20]/25 font-bold'
                  };

                  // Status Badge matching criteria exactly:
                  // Open: Light Sage background, In Progress: Blue (#00B0F0), Pending: Warning (#F5A623), Escalated: Error (#EF3E20), Closed: Sage Green (#8BC53D)
                  const sColors = {
                    Open: 'bg-[#C9E4A4] text-[#476E2C]',
                    'In Progress': 'bg-[#00B0F0] text-white',
                    Pending: 'bg-[#F5A623] text-white',
                    Escalated: 'bg-[#EF3E20] text-white font-bold',
                    Closed: 'bg-[#8BC53D] text-white'
                  };

                  return (
                    <tr 
                      key={ticket.id}
                      onClick={() => {
                        onSelectTicket(ticket);
                        setInternalNotesText(ticket.internalNotes);
                      }}
                      className={`hover:bg-slate-50 border-b border-gray-100 transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#C9E4A4]/10 border-l-4 border-l-[#8BC53D]' : ''
                      }`}
                    >
                      <td className="p-3 font-mono font-extrabold tracking-tight text-gray-800">
                        {ticket.id}
                      </td>
                      <td className="p-3 max-w-[120px]">
                        <p className="font-bold text-gray-900 truncate">{ticket.customer}</p>
                        <p className="text-[10px] text-gray-500 truncate">{ticket.companyName}</p>
                      </td>
                      <td className="p-3 text-[#6D6E71] font-semibold text-[11px] truncate">
                        {ticket.category}
                      </td>
                      <td className="p-3">
                        <span className={`inline-block min-w-[76px] text-center px-1.5 py-0.5 rounded-sm text-[9px] tracking-wide font-medium ${pColors[ticket.priority]}`}>
                          {ticket.priority === 'CRITICAL' ? 'Critical' : ticket.priority === 'HIGH' ? 'High' : ticket.priority === 'MEDIUM' ? 'Medium' : 'Low'}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`inline-block min-w-[76px] text-center px-2 py-0.5 rounded-sm text-[10px] font-bold tracking-wider ${sColors[ticket.status]}`}>
                          {ticket.status}
                        </span>
                      </td>
                      <td className="p-3 text-slate-700 truncate max-w-[100px]" title={ticket.assignedTo}>
                        {ticket.assignedTo}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <span className={`text-[10px] font-bold ${
                            ticket.slaPercent < 50 ? 'text-[#EF3E20]' : 'text-gray-700'
                          }`}>
                            {ticket.slaPercent}%
                          </span>
                          <div className="w-10 bg-gray-200 rounded-full h-1.5 hidden md:block">
                            <div 
                              className={`h-1.5 rounded-full ${
                                ticket.slaPercent < 40 ? 'bg-[#EF3E20]' : 
                                ticket.slaPercent < 80 ? 'bg-[#F5A623]' : 'bg-[#8BC53D]'
                              }`}
                              style={{ width: `${ticket.slaPercent}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-right">
                        <button className="p-1 px-2 hover:bg-slate-200 border border-gray-200 hover:border-gray-300 rounded-sm text-[10px] font-bold text-[#6D6E71] transition-transform">
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-gray-400 bg-white">
                    <Inbox className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    {assignedToMeFilter ? "No tickets assigned to you." : "No match filters found. Reset query metrics or lookup search parameters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Selected Ticket detail panel */}
        {selectedTicket && (
          <div className="lg:col-span-5 flex flex-col bg-white border border-[#6D6E71]/20 rounded-sm">
            
            {/* Drawer Header */}
            <div className="p-4 border-b border-gray-100 bg-[#6D6E71]/5 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-base font-extrabold text-slate-800">{selectedTicket.id}</span>
                  <span className="text-[10px] text-gray-500 font-bold">{selectedTicket.companyName}</span>
                </div>
                <h4 className="font-sans font-bold text-sm text-[#476E2C] leading-snug">
                  {selectedTicket.subject}
                </h4>
              </div>
              <button 
                onClick={() => onSelectTicket(null)}
                className="p-1 text-gray-400 hover:text-black rounded-sm border border-transparent hover:border-gray-200 cursor-pointer text-xs font-semibold"
              >
                Close
              </button>
            </div>

            {/* Quick action state shifts on selection panel */}
            <div className="p-3 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between gap-2 overflow-x-auto">
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-[9px] font-extrabold text-gray-500 pl-1 mr-1">Set Status:</span>
                {(['Open', 'In Progress', 'Pending', 'Escalated', 'Closed'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => handleUpdateStatusInDrawer(st)}
                    className={`px-1.5 py-0.5 text-[9px] font-bold rounded-sm border cursor-pointer transition-colors ${
                      selectedTicket.status === st 
                        ? 'bg-[#8BC53D] text-white border-[#8BC53D]' 
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Reassign select dropdown */}
            <div className="p-3 border-b border-gray-100 flex items-center justify-between">
              <span className="text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Assign To:</span>
              <div className="flex items-center gap-2">
                <select
                  value={tempAssignedTo}
                  onChange={(e) => setTempAssignedTo(e.target.value)}
                  className="bg-white border border-gray-200 text-xs py-1 px-2 rounded-sm font-sans focus:outline-none focus:border-[#8BC53D] cursor-pointer"
                >
                  <option value="Support Rep Alpha">Support Rep Alpha</option>
                  <option value="Escalation Engineer Bravo">Escalation Engineer Bravo</option>
                  <option value="Billing Lead Charlie">Billing Lead Charlie</option>
                  <option value="Product Manager Delta">Product Manager Delta</option>
                </select>
                <button
                  onClick={() => handleReassignInDrawer(tempAssignedTo)}
                  className="bg-[#8BC53D] text-white text-[10px] font-bold px-2.5 py-1 rounded-sm border border-[#8BC53D] hover:bg-[#476E2C] hover:border-[#476E2C] cursor-pointer transition-colors"
                >
                  Save
                </button>
              </div>
            </div>

            {/* Tabs for details */}
            <div className="flex border-b border-gray-100 text-xs">
              {(['overview', 'comments', 'notes', 'attachments', 'activity'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setDetailTab(tab)}
                  className={`flex-1 py-2.5 text-center font-bold tracking-wider text-[10px] border-b-2 cursor-pointer transition-all ${
                    detailTab === tab 
                      ? 'border-[#8BC53D] text-[#8BC53D] bg-[#8BC53D]/5' 
                      : 'border-transparent text-[#6D6E71] hover:bg-gray-50'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Tab content area */}
            <div className="p-4 min-h-[300px] max-h-[500px] overflow-y-auto">
              
              {/* TAB 1: OVERVIEW */}
              {detailTab === 'overview' && (
                <div className="space-y-4">
                  {/* Subject and Description Card */}
                  <div className="border border-gray-100 rounded-sm p-3 bg-white">
                    <h5 className="text-[10px] font-extrabold text-[#6D6E71] mb-1">Intake Description</h5>
                    <p className="text-xs text-gray-800 leading-relaxed whitespace-pre-wrap font-sans">
                      {selectedTicket.description}
                    </p>
                  </div>

                  {/* Informational matrices */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="border border-gray-100 rounded-sm p-3 bg-white">
                      <h5 className="text-[10px] font-extrabold text-[#6D6E71] mb-1">Customer Primary</h5>
                      <p className="font-bold text-gray-800">{selectedTicket.customer}</p>
                      <p className="text-[10px] text-[#6D6E71]/80 mt-1">Established Contact</p>
                    </div>

                    <div className="border border-gray-100 rounded-sm p-3 bg-white">
                      <h5 className="text-[10px] font-extrabold text-[#6D6E71] mb-1">SLA Hours Remaining</h5>
                      <span className={`font-bold font-mono text-sm ${
                        selectedTicket.slaHoursRemaining < 0 ? 'text-[#EF3E20]' : 'text-[#8BC53D]'
                      }`}>
                        {selectedTicket.slaHoursRemaining < 0 
                          ? `${Math.abs(selectedTicket.slaHoursRemaining)} Hours Overdue` 
                          : `${selectedTicket.slaHoursRemaining} Hours Target`}
                      </span>
                      <p className="text-[10px] text-[#6D6E71]/80 mt-1">SLA Compliance Index</p>
                    </div>

                    <div className="border border-gray-100 rounded-sm p-3 bg-white">
                      <h5 className="text-[10px] font-extrabold text-[#6D6E71] mb-1">Date Created</h5>
                      <p className="font-mono text-gray-800">{selectedTicket.createdDate}</p>
                    </div>

                    <div className="border border-gray-100 rounded-sm p-3 bg-white">
                      <h5 className="text-[10px] font-extrabold text-[#6D6E71] mb-1">Last Status Revision</h5>
                      <p className="font-mono text-gray-800">{selectedTicket.lastUpdated}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PUBLIC COMMENTS (CLIENT VISIBLE) */}
              {detailTab === 'comments' && (
                <div className="space-y-4">
                  {/* Comment box form */}
                  <form onSubmit={handleAddComment} className="flex flex-col gap-2">
                    <textarea
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      placeholder="Write a supportive diagnostic response..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-sm text-xs p-2 h-20 focus:outline-none focus:border-[#8BC53D] font-sans"
                    />
                    <div className="flex items-center justify-between gap-2 mt-1">
                      {/* Left: attachment preview */}
                      <div className="text-[11px] text-[#6D6E71] font-semibold truncate max-w-[200px]">
                        {selectedCommentFile ? (
                          <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-sm border">
                            <span className="truncate">📎 {selectedCommentFile}</span>
                            <button 
                              type="button" 
                              onClick={() => setSelectedCommentFile(null)} 
                              className="text-red-500 font-bold hover:text-red-700 ml-1 cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        ) : (
                          <span className="text-gray-400 italic">No document attached</span>
                        )}
                      </div>

                      {/* Right: triggers */}
                      <div className="flex gap-2 shrink-0">
                        <label className="px-3.5 py-1.5 bg-white border border-gray-300 hover:bg-slate-50 text-[#6D6E71] rounded-sm text-[10px] font-bold cursor-pointer transition-colors inline-block text-center select-none">
                          Upload Document
                          <input 
                            type="file" 
                            className="hidden" 
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setSelectedCommentFile(file.name);
                              }
                            }}
                          />
                        </label>
                        <button
                          type="submit"
                          className="px-3.5 py-1.5 bg-[#8BC53D] hover:bg-[#476E2C] text-white rounded-sm text-[10px] font-bold cursor-pointer transition-colors select-none"
                        >
                          Publish Response
                        </button>
                      </div>
                    </div>
                  </form>

                  <div className="h-[1px] bg-gray-100 my-2" />

                  {/* Comments lists */}
                  <div className="space-y-3">
                    {selectedTicket.comments.map((cm) => (
                      <div key={cm.id} className="border border-gray-100 rounded-sm p-3 bg-white">
                        <div className="flex items-center justify-between mb-1 border-b border-gray-55 pb-1">
                          <span className="font-bold text-gray-800 text-[11px] pr-2 truncate">{cm.author} ({cm.role})</span>
                          <span className="font-mono text-[9px] text-[#6D6E71] shrink-0">{cm.timestamp}</span>
                        </div>
                        <p className="text-gray-700 leading-normal text-xs whitespace-pre-wrap">
                          {cm.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: INTERNAL NOTES (INTERNAL TEAM ONLY) */}
              {detailTab === 'notes' && (
                <div className="space-y-4">
                  <div className="p-3 bg-[#FFF4B8]/30 border-l-4 border-l-[#F5A623] text-[10px] text-gray-700 font-bold">
                    Critical: Notes in this panel are completely hidden from physician portals and clients.
                  </div>

                  <div className="flex flex-col gap-2">
                    <textarea
                      value={internalNotesText}
                      onChange={(e) => setInternalNotesText(e.target.value)}
                      placeholder="Add secure diagnostic steps, connection logs or account status comments here..."
                      className="w-full bg-slate-50 border border-gray-300 rounded-sm text-xs p-2 h-44 focus:outline-none focus:border-[#F5A623] font-mono"
                    />
                    
                    <div className="flex items-center justify-between">
                      {isNotesSaved ? (
                        <span className="text-[10px] font-bold text-[#8BC53D] flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Securely Saved
                        </span>
                      ) : <span />}

                      <button
                        onClick={() => handleSaveInternalNotes(internalNotesText)}
                        className="px-4 py-1.5 bg-[#EA8000] hover:bg-[#C26B00] text-white rounded-sm text-[10px] font-bold transition-colors cursor-pointer"
                      >
                        Save Internal Worknotes
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: ATTACHMENTS */}
              {detailTab === 'attachments' && (
                <div className="space-y-4">
                  {/* Simulate attachment uploads */}
                  <form onSubmit={handleUploadFakeFile} className="flex gap-2">
                    <input
                      type="text"
                      value={newAttachmentName}
                      onChange={(e) => setNewAttachmentName(e.target.value)}
                      placeholder="Add secondary file name (e.g., config.json)..."
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-sm text-xs px-2 py-1 focus:outline-none focus:border-[#8BC53D] font-sans"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1 bg-[#6D6E71] hover:bg-black text-white text-[10px] font-bold rounded-sm transition-colors cursor-pointer"
                    >
                      Upload Link
                    </button>
                  </form>

                  {selectedTicket.attachments.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2">
                      {selectedTicket.attachments.map((file) => (
                        <div 
                          key={file.id}
                          className="border border-gray-200 hover:border-[#8BC53D]/40 rounded-sm p-3 flex items-center justify-between bg-white"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Paperclip className="w-4 h-4 text-[#8BC53D] shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-gray-800 truncate" title={file.name}>
                                {file.name}
                              </p>
                              <p className="text-[9px] text-[#6D6E71]/80 mt-0.5">
                                Size: {file.size} | By: {file.uploadedBy}
                              </p>
                            </div>
                          </div>
                          
                          <button 
                            type="button"
                            onClick={() => alert(`Simulated secure file download: ${file.name}`)}
                            className="p-1 text-gray-400 hover:text-[#8BC53D] hover:bg-slate-100 rounded-sm transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      Empty attachment registers. Upload error logs or receipts.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: ACTIVITY TIMELINE */}
              {detailTab === 'activity' && (
                <div className="space-y-4">
                  <div className="relative border-l border-gray-200 pl-4 ml-2 space-y-4">
                    {selectedTicket.activities.map((act) => (
                      <div key={act.id} className="relative">
                        {/* Dot indicator */}
                        <span className="absolute -left-[20.5px] top-[2px] bg-white border-2 border-[#8BC53D] rounded-full w-2.5 h-2.5" />
                        
                        <div className="text-xs">
                          <p className="font-bold text-gray-800 tracking-tight">
                            {act.action}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            Shifted by {act.user} at <span className="font-mono font-bold text-[9px]">{act.timestamp}</span>
                          </p>
                          {act.details && (
                            <p className="text-[10px] bg-slate-50 p-1 px-1.5 text-gray-700 rounded-sm mt-1 border border-gray-100">
                              {act.details}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </div>

      {/* CREATE NEW TICKET INTAKE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-fade-in">
          <div className="bg-white border-2 border-[#6D6E71]/40 rounded-sm max-w-xl w-full p-6 space-y-4 shadow-none">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <h4 className="font-sans font-bold text-sm text-[#8BC53D] tracking-wider">
                Intake Ticket Registration
              </h4>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-xs text-[#6D6E71] font-bold hover:text-black border border-gray-200 p-0.5 px-2 rounded-sm"
              >
                Back
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={newCustomer}
                    onChange={(e) => setNewCustomer(e.target.value)}
                    placeholder="e.g., Dr. Gregory House"
                    className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-3 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Company Entity *</label>
                  <input
                    type="text"
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="e.g., Princeton Diagnostics"
                    className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-3 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Technical Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
                  >
                    {categoriesList.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Priority Status</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Role</label>
                  <select
                    value={newRole}
                    disabled={!newCategory}
                    onChange={(e) => handleRoleChange(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans cursor-pointer disabled:opacity-50"
                  >
                    {newCategory ? (
                      <>
                        <option value="">Optional: Select role</option>
                        {getRolesForCategory(newCategory).map(roleOption => (
                          <option key={roleOption} value={roleOption}>{roleOption}</option>
                        ))}
                      </>
                    ) : (
                      <option value="">Select technical category first</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">User</label>
                  <select
                    value={newUser}
                    disabled={!newCategory}
                    onChange={(e) => setNewUser(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans cursor-pointer disabled:opacity-50"
                  >
                    {newCategory ? (
                      <>
                        <option value="">Optional: Select user</option>
                        {getUsersForCategoryAndRole(newCategory, newRole).map(userOption => (
                          <option key={userOption} value={userOption}>{userOption}</option>
                        ))}
                      </>
                    ) : (
                      <option value="">Select technical category first</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <p className="text-[10px] text-[#6D6E71] italic mt-1 leading-normal">
                  If no role or user is selected, the ticket will be assigned automatically based on the technical category.
                </p>
              </div>

              <div>
                <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Problem Report Overview *</label>
                <input
                  type="text"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="e.g., HL7 interface timed out on intake"
                  className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-3 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
                />
              </div>

              <div>
                <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Core Logs and Symptoms Details *</label>
                <textarea
                  required
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Provide precise network environment handshake errors or client logs..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-sm p-3 text-xs h-28 focus:outline-none focus:border-[#8BC53D] font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 text-xs font-bold rounded-sm hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white text-xs font-bold rounded-sm cursor-pointer"
                >
                  Register Intake
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
