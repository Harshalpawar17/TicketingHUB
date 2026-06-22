import React, { useState } from 'react';
import { Contact, Company, Opportunity, Ticket, Contract, Task } from '../types';
import { 
  Building, Contact2, DollarSign, Heart, ShieldAlert, FileText, 
  Layers, Plus, Trash2, CalendarDays, Search, Check, Send, Clock
} from 'lucide-react';

interface CrmModuleProps {
  contacts: Contact[];
  companies: Company[];
  opportunities: Opportunity[];
  tickets: Ticket[];
  contracts: Contract[];
  tasks: Task[];
  onSelectTicket: (t: Ticket) => void;
  onUpdateCompany: (company: Company) => void;
}

export default function CrmModule({
  contacts,
  companies,
  opportunities,
  tickets,
  contracts,
  tasks,
  onSelectTicket,
  onUpdateCompany
}: CrmModuleProps) {

  // CRM Sub view state: 'companies' | 'contacts' | 'opportunities'
  const [crmSubView, setCrmSubView] = useState<'companies' | 'contacts' | 'opportunities'>('companies');
  
  // Selected Company for Customer 360 View
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(companies[0]?.id || '');

  // Search metrics
  const [crmSearch, setCrmSearch] = useState('');

  // 360 View Tabs: Overview, Timeline, Tickets, Tasks, Contracts, Notes
  const [active360Tab, setActive360Tab] = useState<'overview' | 'timeline' | 'tickets' | 'tasks' | 'contracts' | 'notes'>('overview');

  // Input states for 360 notes
  const [draftCompanyNote, setDraftCompanyNote] = useState('');
  const [storedCompanyNotes, setStoredCompanyNotes] = useState<{[companyId: string]: string[]}>({
    'COMP-001': [
      'Discussed API latency during last clinical audit. Dr. Pendelton remains high key on fast response times.',
      'Quarterly budget approval cycle is wrapping up soon. Sarah is following up on secondary client nodes.'
    ],
    'COMP-002': [
      'Acura feedback is affecting LifePulse due to co-joined path labs setups across the north segment.',
      'Awaiting clarification on Stripe API usage records mismatch.'
    ]
  });

  // Handle Note Submission
  const handleAddCompanyNote = (companyId: string) => {
    if (!draftCompanyNote.trim()) return;
    const currentNotes = storedCompanyNotes[companyId] || [];
    setStoredCompanyNotes({
      ...storedCompanyNotes,
      [companyId]: [draftCompanyNote.trim(), ...currentNotes]
    });
    setDraftCompanyNote('');
  };

  // Get selected company object
  const company360 = companies.find(c => c.id === selectedCompanyId) || companies[0];

  // Helper filters
  const filteredCompanies = companies.filter(c => 
    c.name.toLowerCase().includes(crmSearch.toLowerCase()) || 
    c.industry.toLowerCase().includes(crmSearch.toLowerCase()) || 
    c.accountManager.toLowerCase().includes(crmSearch.toLowerCase())
  );

  const filteredContacts = contacts.filter(con => 
    con.name.toLowerCase().includes(crmSearch.toLowerCase()) || 
    con.company.toLowerCase().includes(crmSearch.toLowerCase()) || 
    con.role.toLowerCase().includes(crmSearch.toLowerCase())
  );

  const filteredOpportunities = opportunities.filter(op => 
    op.name.toLowerCase().includes(crmSearch.toLowerCase()) || 
    op.company.toLowerCase().includes(crmSearch.toLowerCase())
  );

  // Linkages for 360 view
  const linkedTickets = tickets.filter(t => t.companyName === company360?.name);
  const linkedContracts = contracts.filter(c => c.customer === company360?.name);
  
  // Tasks for matched company contacts
  const matchedContactsNames = contacts.filter(con => con.company === company360?.name).map(n => n.name);
  // Also link support team tasks
  const linkedTasks = tasks.filter(task => 
    task.name.toLowerCase().includes(company360?.name.toLowerCase()) ||
    task.name.toLowerCase().includes(company360?.name.split(' ')[0].toLowerCase())
  );

  // Unified Timeline mock events: combined ticket creation, comments, contracts and account notes
  const timelineEvents = [
    { type: 'CONTRACT', title: 'Contract Renewal Initiated', desc: `Start date alignment for current Recurring Revenue agreement (${company360?.activeContracts} Active Contracts)`, time: 'Jun 15, 2026', user: company360?.accountManager },
    ...linkedTickets.map(t => ({
      type: 'TICKET',
      title: `Support Ticket: ${t.id}`,
      desc: `${t.subject} (Priority: ${t.priority})`,
      time: t.createdDate,
      user: t.customer
    })),
    ...(storedCompanyNotes[company360?.id] || []).map((n, idx) => ({
      type: 'NOTE',
      title: 'Corporate Note Saved',
      desc: n,
      time: 'Jun 18, 2026',
      user: 'Harshal Pawar'
    }))
  ].sort((a, b) => b.time.localeCompare(a.time));

  return (
    <div className="space-y-4 select-none">
      
      {/* Tab Navigators for sub components of CRM */}
      <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-2 flex items-center justify-between">
        <div className="flex gap-2">
          {(['companies', 'contacts', 'opportunities'] as const).map((subTab) => (
            <button
              key={subTab}
              onClick={() => {
                setCrmSubView(subTab);
                setCrmSearch('');
              }}
              className={`px-4 py-1.5 rounded-sm font-sans font-bold text-xs tracking-wider transition-colors cursor-pointer ${
                crmSubView === subTab 
                  ? 'bg-[#C9E4A4] text-[#476E2C]' 
                  : 'text-[#6D6E71] hover:bg-gray-100'
              }`}
            >
              {subTab === 'companies' ? 'Enterprise Core (Companies)' : 
               subTab === 'contacts' ? 'Contacts Register' : 'Opportunities Pipeline'}
            </button>
          ))}
        </div>

        {/* Search insideCRM */}
        <div className="relative w-64 mr-2">
          <span className="absolute inset-y-0 left-0 flex items-center pl-2">
            <Search className="h-3 w-3 text-gray-400" />
          </span>
          <input
            type="text"
            value={crmSearch}
            onChange={(e) => setCrmSearch(e.target.value)}
            placeholder={`Search ${crmSubView}...`}
            className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1 pl-7 pr-2 text-xs focus:outline-none focus:border-[#8BC53D] font-sans"
          />
        </div>
      </div>

      {/* RENDER CRM VIEWS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        
        {/* LEFT COLUMN: LISTS (Depends on what represents sub CRM view) */}
        <div className={`space-y-4 ${
          crmSubView === 'companies' ? 'lg:col-span-4' : 'lg:col-span-12'
        }`}>
          
          {/* 1. Companies Listing Card */}
          {crmSubView === 'companies' && (
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm max-h-[640px] overflow-y-auto">
              <div className="p-3 border-b border-gray-100 bg-gray-50/55">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest block mb-1">
                  Enterprise Customers
                </span>
                <p className="text-[10px] text-gray-500">
                  Select an account below to view the unified MySage Customer 360 Profile.
                </p>
              </div>

              <div className="divide-y divide-gray-100">
                {filteredCompanies.map((comp) => {
                  const isSelected = selectedCompanyId === comp.id;
                  
                  return (
                    <div
                      key={comp.id}
                      onClick={() => {
                        setSelectedCompanyId(comp.id);
                        setActive360Tab('overview');
                      }}
                      className={`p-3 cursor-pointer hover:bg-slate-50 transition-colors ${
                        isSelected ? 'bg-[#8BC53D]/10 border-r-4 border-r-[#8BC53D]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9px] font-mono font-extrabold text-[#6D6E71] bg-slate-100 px-1 rounded-sm">
                          {comp.id}
                        </span>
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-[9px] font-bold ${
                          comp.healthScore >= 85 ? 'bg-[#8BC53D]/15 text-[#476E2C]' :
                          comp.healthScore >= 60 ? 'bg-[#FFF4B8]/40 text-[#F5A623]' : 'bg-[#FAC5BC]/40 text-[#EF3E20]'
                        }`}>
                          Health: {comp.healthScore}%
                        </span>
                      </div>
                      <h4 className="font-sans font-bold text-xs text-gray-900 leading-snug">
                        {comp.name}
                      </h4>
                      <p className="text-[10px] text-gray-500 mt-1">
                        ARR: ${(comp.contractValue / 1000).toFixed(0)}k | AM: {comp.accountManager}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. Contacts Listing Card */}
          {crmSubView === 'contacts' && (
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm">
              <div className="p-3 border-b border-gray-100 bg-gray-50/55 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest block">
                    Registered Customer Contacts
                  </span>
                  <p className="text-[10px] text-gray-500">
                    Clinical advisors, procurement specialists, and IT network gatekeepers on Sage systems.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-[#6D6E71] text-[9px] font-extrabold">
                      <th className="p-3">ID</th>
                      <th className="p-3">Contact Name</th>
                      <th className="p-3">Organization</th>
                      <th className="p-3">Role Description</th>
                      <th className="p-3">Email Address</th>
                      <th className="p-3">Contact Phone</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredContacts.map(con => (
                      <tr key={con.id} className="hover:bg-gray-50">
                        <td className="p-3 font-mono font-bold text-gray-500">{con.id}</td>
                        <td className="p-3 font-bold text-gray-800">{con.name}</td>
                        <td className="p-3 font-semibold text-[#8BC53D]">{con.company}</td>
                        <td className="p-3 text-[#6D6E71]" style={{ fontSize: '10px' }}>{con.role}</td>
                        <td className="p-3 font-mono text-gray-600">{con.email}</td>
                        <td className="p-3 text-gray-600">{con.phone}</td>
                        <td className="p-3">
                          <span className="bg-[#C9E4A4]/50 text-[#476E2C] font-bold text-[9px] px-1.5 py-0.5 rounded-sm">
                            {con.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. Opportunities Pipeline */}
          {crmSubView === 'opportunities' && (
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm">
              <div className="p-3 border-b border-gray-100 bg-gray-50/55">
                <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest block">
                  Opportunities Pipeline
                </span>
                <p className="text-[10px] text-gray-500">
                  Track system capability expansion licensings and premium support contracts in development.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-[#6D6E71] text-[9px] font-extrabold">
                      <th className="p-3">ID</th>
                      <th className="p-3">Opportunity</th>
                      <th className="p-3">Company Entity</th>
                      <th className="p-3">Value (ARR)</th>
                      <th className="p-3">Pipeline Stage</th>
                      <th className="p-3">Expected Close Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredOpportunities.map(op => (
                      <tr key={op.id} className="hover:bg-gray-50">
                        <td className="p-3 font-mono font-bold text-gray-500">{op.id}</td>
                        <td className="p-3 font-bold text-gray-800">{op.name}</td>
                        <td className="p-3 font-semibold text-[#8BC53D]">{op.company}</td>
                        <td className="p-3 font-bold text-gray-700">${op.value.toLocaleString()}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-sm text-[9px] font-extrabold ${
                            op.stage === 'Closed Won' ? 'bg-[#8BC53D] text-white' :
                            op.stage === 'Negotiation' ? 'bg-[#F5A623] text-white' :
                            op.stage === 'Proposal' ? 'bg-[#00B0F0] text-white' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {op.stage}
                          </span>
                        </td>
                        <td className="p-3 font-mono">{op.closedDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: CUSTOMER 360 PROFILE (Only displays when viewing "companies" sub-map) */}
        {crmSubView === 'companies' && company360 && (
          <div className="lg:col-span-8 space-y-4">
            
            {/* 360 Header summary cards */}
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                {/* Brand coordinates */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-[#8BC53D]/10 text-[#8BC53D] rounded-sm">
                    <Building className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-sans font-extrabold text-lg text-slate-800">{company360.name}</h3>
                    <p className="text-[11px] text-[#6D6E71] tracking-wider font-bold">
                      {company360.industry} | ARR: ${company360.contractValue.toLocaleString()}
                    </p>
                    
                    {/* Inline edit AM support */}
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-[9px] font-extrabold text-gray-500">Account Manager:</span>
                      <select
                        value={company360.accountManager}
                        onChange={(e) => {
                          onUpdateCompany({
                            ...company360,
                            accountManager: e.target.value
                          });
                        }}
                        className="bg-gray-100 border-none text-[10px] font-bold py-0.5 px-2 rounded-sm focus:outline-none focus:bg-gray-200"
                      >
                        <option value="Sarah Jenkins">Sarah Jenkins</option>
                        <option value="David Vance">David Vance</option>
                        <option value="Marcus Brody">Marcus Brody</option>
                        <option value="Elena Rostova">Elena Rostova</option>
                      </select>
                    </div>

                  </div>
                </div>

                {/* KPI chips inside 360 view */}
                <div className="flex flex-wrap gap-4 select-none self-start md:self-auto shrink-0 font-sans text-xs">
                  
                  {/* Health score badge */}
                  <div className="border border-gray-100 rounded-sm p-2 w-24 text-center">
                    <span className="text-[8px] font-extrabold text-[#6D6E71] block">Health</span>
                    <span className={`text-base font-extrabold ${
                      company360.healthScore >= 85 ? 'text-[#8BC53D]' : 
                      company360.healthScore >= 60 ? 'text-[#F5A623]' : 'text-[#EF3E20]'
                    }`}>
                      {company360.healthScore}%
                    </span>
                  </div>

                  {/* Open Tickets */}
                  <div className="border border-gray-100 rounded-sm p-2 w-24 text-center">
                    <span className="text-[8px] font-extrabold text-[#6D6E71] block">Open Tickets</span>
                    <span className="text-base font-extrabold text-blue-500">{linkedTickets.length}</span>
                  </div>

                  {/* Active Contracts */}
                  <div className="border border-gray-100 rounded-sm p-2 w-24 text-center">
                    <span className="text-[8px] font-extrabold text-[#6D6E71] block">Contracts</span>
                    <span className="text-base font-extrabold text-[#476E2C]">{company360.activeContracts}</span>
                  </div>

                </div>

              </div>
            </div>

            {/* 360 Tab Headers */}
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-1 flex overflow-x-auto text-xs font-bold tracking-wider text-[#6D6E71]">
              {(['overview', 'timeline', 'tickets', 'tasks', 'contracts', 'notes'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => {
                    setActive360Tab(tab); 
                    setDraftCompanyNote('');
                  }}
                  className={`flex-1 py-1.5 text-center rounded-sm transition-all cursor-pointer text-[10px] ${
                    active360Tab === tab 
                      ? 'bg-[#C9E4A4] text-[#476E2C]' 
                      : 'hover:bg-gray-50'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* 360 TAB CONTENTS PANEL */}
            <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-5 min-h-[360px] max-h-[500px] overflow-y-auto">
              
              {/* TAB 1: OVERVIEW */}
              {active360Tab === 'overview' && (
                <div className="space-y-4 font-sans text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div className="border border-gray-100 p-3 rounded-sm bg-white col-span-1">
                      <h4 className="text-[10px] font-extrabold text-[#6D6E71] mb-2">Segmentation Details</h4>
                      <div className="space-y-1.5 justify-between">
                        <div className="flex justify-between">
                          <span className="text-[#6D6E71]">Company ID</span>
                          <span className="font-mono font-bold text-gray-800">{company360.id}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6D6E71]">Clinical Industry</span>
                          <span className="font-bold text-gray-800">{company360.industry}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6D6E71]">Estimated ARR</span>
                          <span className="font-bold text-gray-800">${company360.contractValue.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6D6E71]">Renewal Milestones</span>
                          <span className="font-mono font-bold text-[#F5A623]">{company360.renewalsDate}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border border-gray-100 p-3 rounded-sm bg-white col-span-1">
                      <h4 className="text-[10px] font-extrabold text-[#6D6E71] mb-2">Primary Contact Persons</h4>
                      <div className="space-y-2">
                        {contacts.filter(co => co.company === company360.name).map(co => (
                          <div key={co.id} className="border-b border-gray-55 pb-1.5 last:border-none">
                            <p className="font-bold text-gray-950">{co.name}</p>
                            <p className="text-[10px] text-[#6D6E71]">{co.role}</p>
                            <p className="text-[9px] font-mono text-gray-500">{co.email} | {co.phone}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                  <div className="border border-gray-100 p-3 rounded-sm bg-gray-50/50 flex-col">
                    <h4 className="text-[10px] font-extrabold text-[#6D6E71] mb-1">AI Co-Pilot Risk Evaluation</h4>
                    <p className="leading-relaxed">
                      {company360.healthScore < 60 ? (
                        <span className="text-[#EF3E20] font-bold">
                          Critical Decay: Health rating is below 60%. Highly escalated tickets and missing secure IP setups represent key contract drop dangers. Schedule alignment today.
                        </span>
                      ) : company360.healthScore < 85 ? (
                        <span className="text-[#F5A623] font-bold">
                          Warning Signals: Moderate rating. Financial queries regarding billing are unresolved. Priority support requires immediate SLA completions.
                        </span>
                      ) : (
                        <span className="text-[#476E2C] font-bold">
                          Healthy Core: Rating looks robust. Opportunities exist for premium database module expansions. Establish high score retention.
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 2: UNIFIED ACTIVITY TIMELINE */}
              {active360Tab === 'timeline' && (
                <div className="space-y-4">
                  <div className="relative border-l border-gray-200 pl-4 ml-2 space-y-4">
                    {timelineEvents.map((evt, idx) => (
                      <div key={idx} className="relative text-xs">
                        {/* Custom visual marker depending on tag */}
                        <span className={`absolute -left-[20px] top-[2px] w-2.5 h-2.5 rounded-full border-2 bg-white ${
                          evt.type === 'TICKET' ? 'border-amber-500' :
                          evt.type === 'NOTE' ? 'border-[#00B0F0]' : 'border-[#8BC53D]'
                        }`} />
                        <div>
                          <p className="font-bold text-gray-800 tracking-tight">{evt.title}</p>
                          <p className="text-[#6D6E71] text-[10px] mt-0.5">{evt.desc}</p>
                          <p className="text-[9px] font-mono text-gray-500 mt-1">
                            User: {evt.user} | Timestamp: {evt.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: LINKED TICKETS */}
              {active360Tab === 'tickets' && (
                <div className="space-y-2">
                  {linkedTickets.length > 0 ? (
                    linkedTickets.map(t => (
                      <div 
						key={t.id}
                        onClick={() => onSelectTicket(t)}
                        className="border border-gray-150 hover:border-[#8BC53D]/40 rounded-sm p-3 flex justify-between items-center cursor-pointer bg-white transition-all"
                      >
                        <div className="min-w-0 pr-4">
                          <p className="font-mono text-[9px] font-extrabold text-[#6D6E71]">{t.id} | {t.category}</p>
                          <h5 className="text-xs font-bold text-gray-900 truncate">{t.subject}</h5>
                          <p className="text-[10px] text-gray-500 truncate mt-0.5">Assigned To: {t.assignedTo}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm ${
                          t.status === 'Escalated' ? 'bg-[#EF3E20] text-white' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-center py-6 text-gray-400 text-xs">No active support requests registered.</p>
                  )}
                </div>
              )}

              {/* TAB 4: TASKS */}
              {active360Tab === 'tasks' && (
                <div className="space-y-2">
                  {linkedTasks.length > 0 ? (
                    linkedTasks.map(tk => (
                      <div key={tk.id} className="border border-gray-100 rounded-sm p-3 flex justify-between items-center bg-gray-50/40 text-xs">
                        <div>
                          <span className="font-mono text-[9px] font-bold bg-gray-150 px-1 rounded-sm text-gray-600 block w-max mb-1">{tk.id}</span>
                          <p className="font-bold text-gray-800">{tk.name}</p>
                          <p className="text-[10px] text-[#6D6E71] mt-0.5">Assigned Worker: {tk.assignedUser}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-[9px] font-bold text-gray-500">Due: {tk.dueDate}</span>
                          <p className="text-[9px] font-extrabold text-[#8BC53D] mt-1">Status: {tk.status}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center py-6 text-gray-400 text-xs">No linked execution tasks registered.</p>
                  )}
                </div>
              )}

              {/* TAB 5: CONTRACTS */}
              {active360Tab === 'contracts' && (
                <div className="space-y-2">
                  {linkedContracts.length > 0 ? (
                    linkedContracts.map(co => (
                      <div key={co.id} className="border border-gray-100 rounded-sm p-3 flex items-center justify-between bg-white text-xs">
                        <div>
                          <p className="font-mono text-[9px] font-bold text-gray-400 tracking-tight">{co.id}</p>
                          <p className="font-sans font-bold text-gray-900">ARR Agreement Signature</p>
                          <p className="text-[10px] text-gray-400 mt-1">
                            Span: {co.startDate} to {co.endDate}
                          </p>
                        </div>
                        <div className="text-right font-sans">
                          <span className="text-sm font-extrabold text-[#476E2C]">${co.contractValue.toLocaleString()}</span>
                          <p className="text-[9px] text-[#F5A623] font-bold mt-1">Status: {co.status}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center py-6 text-gray-400 text-xs">No corporate licenses linked.</p>
                  )}
                </div>
              )}

              {/* TAB 6: INTERNAL COLLABORATOR NOTES */}
              {active360Tab === 'notes' && (
                <div className="space-y-4 text-xs font-sans">
                  
                  {/* Note Intake entry */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={draftCompanyNote}
                      onChange={(e) => setDraftCompanyNote(e.target.value)}
                      placeholder="Add custom diagnostic note, client brief, or priority contact note..."
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-sm text-xs px-2.5 py-1.5 focus:outline-none focus:border-[#8BC53D]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddCompanyNote(company360.id)}
                      className="px-4 py-1.5 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white font-bold rounded-sm transition-colors cursor-pointer shrink-0"
                    >
                      Save Note
                    </button>
                  </div>

                  <div className="space-y-2">
                    {(storedCompanyNotes[company360.id] || []).map((n, idx) => (
                      <div key={idx} className="p-3 border border-gray-100 bg-amber-50/20 rounded-sm">
                        <p className="text-gray-800 leading-relaxed font-semibold">{n}</p>
                        <p className="text-[10px] text-gray-500 mt-1.5 font-mono">
                          Saved by: Harshal Pawar | Date: June 18, 2026
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </div>

    </div>
  );
}
