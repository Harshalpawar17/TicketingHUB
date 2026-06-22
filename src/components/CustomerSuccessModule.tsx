import React, { useState } from 'react';
import { Company, QBRSession, SurveyResponse } from '../types';
import { Heart, CalendarDays, ClipboardCheck, Plus, Check, Star, Smile, Sparkles } from 'lucide-react';

interface CustomerSuccessModuleProps {
  companies: Company[];
  qbrSessions: QBRSession[];
  surveys: SurveyResponse[];
  onAddQbr: (qbr: QBRSession) => void;
  onUpdateCompany: (company: Company) => void;
  onAddSurvey: (survey: SurveyResponse) => void;
}

export default function CustomerSuccessModule({
  companies,
  qbrSessions,
  surveys,
  onAddQbr,
  onUpdateCompany,
  onAddSurvey
}: CustomerSuccessModuleProps) {
  // Support internal selected tab: 'health' | 'qbr' | 'surveys'
  const [csTab, setCsTab] = useState<'health' | 'qbr' | 'surveys'>('health');

  // QBR addition states
  const [showQbrForm, setShowQbrForm] = useState(false);
  const [qbrCompany, setQbrCompany] = useState('');
  const [qbrDate, setQbrDate] = useState('2026-07-20');
  const [qbrFacilitator, setQbrFacilitator] = useState('Sarah Jenkins');
  const [qbrNotes, setQbrNotes] = useState('');

  // Survey addition states
  const [showSurveyForm, setShowSurveyForm] = useState(false);
  const [srvCompany, setSrvCompany] = useState('');
  const [srvNps, setSrvNps] = useState(9);
  const [srvCsat, setSrvCsat] = useState<'Very Satisfied' | 'Satisfied' | 'Neutral' | 'Unsatisfied'>('Very Satisfied');
  const [srvFeedback, setSrvFeedback] = useState('');

  // Handle QBR creation
  const handleCreateQbr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qbrCompany) return;

    const newQbr: QBRSession = {
      id: `QBR-${Math.floor(100 + Math.random() * 900)}`,
      company: qbrCompany,
      scheduledDate: qbrDate,
      status: 'Scheduled',
      facilitator: qbrFacilitator,
      notes: qbrNotes
    };

    onAddQbr(newQbr);
    setQbrNotes('');
    setShowQbrForm(false);
  };

  // Handle Survey creation
  const handleCreateSurvey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvCompany || !srvFeedback.trim()) return;

    const newSrv: SurveyResponse = {
      id: `SRV-${Math.floor(100 + Math.random() * 900)}`,
      company: srvCompany,
      contactName: 'Internal Customer Champion',
      nps: srvNps,
      csat: srvCsat,
      feedback: srvFeedback.trim(),
      date: '2026-06-18'
    };

    onAddSurvey(newSrv);
    setSrvFeedback('');

    // Dynamically adjust company health score upward slightly if positive feedback!
    const targetComp = companies.find(c => c.name === srvCompany);
    if (targetComp) {
      const scaleNpsOffset = srvNps >= 9 ? 3 : srvNps <= 5 ? -6 : 0;
      const updatedHealth = Math.min(100, Math.max(10, targetComp.healthScore + scaleNpsOffset));
      onUpdateCompany({
        ...targetComp,
        healthScore: updatedHealth
      });
    }

    setShowSurveyForm(false);
  };

  return (
    <div className="space-y-4 select-none font-sans text-xs">
      
      {/* Module Overview */}
      <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-sans font-bold text-xs text-[#6D6E71]/80 tracking-widest leading-none mb-1">
              Customer Success Control Room
            </h3>
            <p className="text-[11px] text-[#6D6E71]">
              Analyze net health indexes, schedule alignment milestones, and record physician feedback profiles.
            </p>
          </div>

          <div className="flex gap-2">
            {(['health', 'qbr', 'surveys'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setCsTab(tab)}
                className={`px-3 py-1.5 border rounded-sm font-bold transition-colors text-[10px] cursor-pointer ${
                  csTab === tab 
                    ? 'bg-[#C9E4A4] text-[#476E2C] border-[#8BC53D]' 
                    : 'bg-white text-[#6D6E71] border-gray-200 hover:bg-slate-50'
                }`}
              >
                {tab === 'health' ? 'Health Dashboard' : 
                 tab === 'qbr' ? 'QBR Scheduling' : 'MD & Client Surveys'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 1. HEALTH SCORING SUB TAB */}
      {csTab === 'health' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 space-y-4 animate-fade-in">
          <div>
            <h4 className="font-bold text-[#6D6E71] text-[10px] tracking-widest mb-2 border-b border-gray-50 pb-1.5">
              Enterprise Customer Health Indexes
            </h4>
            <p className="text-[11px] text-gray-500">
              Interactively adjust health metrics or assign priority reviews to accounts with indicators falling below standard limits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {companies.map(comp => {
              const borderStyles = comp.healthScore >= 85 ? 'border-l-4 border-l-[#8BC53D]' :
                                   comp.healthScore >= 60 ? 'border-l-4 border-l-[#F5A623]' : 'border-l-4 border-l-[#EF3E20]';
              
              return (
                <div key={comp.id} className={`border border-gray-150 p-3.5 rounded-sm bg-white ${borderStyles} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] font-bold text-gray-400">{comp.id}</span>
                    <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-sm ${
                      comp.healthScore >= 85 ? 'bg-[#8BC53D]/10 text-[#476E2C]' :
                      comp.healthScore >= 60 ? 'bg-[#FFF4B8] text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                      Score: {comp.healthScore}/100
                    </span>
                  </div>

                  <h5 className="font-sans font-bold text-sm text-slate-800">{comp.name}</h5>
                  
                  {/* Slider to interactively adjust health score to prove 100% functionality */}
                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-4">
                    <span className="text-[9px] text-[#6D6E71] font-bold shrink-0">Adjust Rating:</span>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={comp.healthScore}
                      onChange={(e) => {
                        onUpdateCompany({
                          ...comp,
                          healthScore: parseInt(e.target.value)
                        });
                      }}
                      className="flex-1 accent-[#8BC53D] h-1"
                    />
                  </div>

                  <p className="text-[10px] text-[#6D6E71] mt-1.5">
                    Account executive {comp.accountManager} oversees this portfolio.
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. QBR MANAGEMENT SUB TAB */}
      {csTab === 'qbr' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 space-y-4 animate-fade-in">
          <div className="flex justify-between items-center border-b border-gray-50 pb-2">
            <div>
              <h4 className="font-bold text-[#6D6E71] text-[10px] tracking-widest block">
                Quarterly Business Review (QBR) Tracking
              </h4>
              <p className="text-[10px] text-gray-500">
                Log scheduled customer performance alignments or review notes from historical audits.
              </p>
            </div>

            <button
              onClick={() => {
                setShowQbrForm(true);
                setQbrCompany(companies[0]?.name || '');
              }}
              className="px-3 py-1 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white rounded-sm font-bold text-[9px] transition-colors cursor-pointer"
            >
              Schedule QBR
            </button>
          </div>

          {/* New QBR form inline dropdown */}
          {showQbrForm && (
            <div className="p-4 border border-[#8BC53D]/30 bg-[#8BC53D]/5 rounded-sm space-y-3">
              <h5 className="font-bold text-[#476E2C] text-[10px]">Add Upcoming Alignment Session</h5>
              <form onSubmit={handleCreateQbr} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">Company Entity</label>
                  <select
                    value={qbrCompany}
                    onChange={(e) => setQbrCompany(e.target.value)}
                    className="bg-white border border-gray-200 text-xs py-1 px-2 rounded-sm w-full"
                  >
                    {companies.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">Date Aligned</label>
                  <input
                    type="date"
                    required
                    value={qbrDate}
                    onChange={(e) => setQbrDate(e.target.value)}
                    className="bg-white border border-gray-200 text-xs py-1 px-2 rounded-sm w-full"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">Facilitator</label>
                  <select
                    value={qbrFacilitator}
                    onChange={(e) => setQbrFacilitator(e.target.value)}
                    className="bg-white border border-gray-200 text-xs py-1 px-2 rounded-sm w-full"
                  >
                    <option value="Sarah Jenkins">Sarah Jenkins</option>
                    <option value="David Vance">David Vance</option>
                    <option value="Elena Rostova">Elena Rostova</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 bg-[#8BC53D] hover:bg-[#476E2C] text-white font-bold rounded-sm cursor-pointer"
                  >
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQbrForm(false)}
                    className="px-2 py-1.5 border border-gray-200 rounded-sm hover:bg-white"
                  >
                    Cancel
                  </button>
                </div>
              </form>
              <div className="pt-2">
                <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">Session Focus Objectives</label>
                <input
                  type="text"
                  value={qbrNotes}
                  onChange={(e) => setQbrNotes(e.target.value)}
                  placeholder="e.g. system usage trends and billing expansion logs..."
                  className="bg-white border border-gray-200 text-xs py-1 px-3 rounded-sm w-full focus:outline-none focus:border-[#8BC53D]"
                />
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="bg-gray-50 text-[9px] font-extrabold text-[#6D6E71] border-b border-gray-250">
                  <th className="p-3">Session ID</th>
                  <th className="p-3">Company Partner</th>
                  <th className="p-3">Scheduled Date</th>
                  <th className="p-3">Lead Facilitator</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Meeting Notes / Objectives</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {qbrSessions.map(session => (
                  <tr key={session.id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-mono font-bold text-gray-500">{session.id}</td>
                    <td className="p-3 font-bold text-gray-900">{session.company}</td>
                    <td className="p-3 font-mono text-gray-600">{session.scheduledDate}</td>
                    <td className="p-3 text-gray-700">{session.facilitator}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-sm font-extrabold text-[9px] ${
                        session.status === 'Completed' ? 'bg-[#8BC53D]/10 text-[#476E2C]' :
                        session.status === 'Scheduled' ? 'bg-[#00B0F0]/10 text-blue-700' : 'bg-slate-100 text-slate-750'
                      }`}>
                        {session.status}
                      </span>
                    </td>
                    <td className="p-3 text-[#6D6E71] max-w-[320px] truncate" title={session.notes}>
                      {session.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. SURVEYS SUB TAB */}
      {csTab === 'surveys' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 space-y-4 animate-fade-in">
          <div className="flex justify-between items-center border-b border-gray-50 pb-2">
            <div>
              <h4 className="font-bold text-[#6D6E71] text-[10px] tracking-widest block">
                Net Promoter Score (NPS) and CSAT Records
              </h4>
              <p className="text-[10px] text-gray-500">
                Submit physician reviews directly to compute the composite customer success score.
              </p>
            </div>

            <button
              onClick={() => {
                setShowSurveyForm(true);
                setSrvCompany(companies[0]?.name || '');
              }}
              className="px-3 py-1 bg-[#8BC53D] hover:bg-[#8BC53D]/90 text-white rounded-sm font-bold text-[9px] transition-colors cursor-pointer"
            >
              Log MD Survey Feedback
            </button>
          </div>

          {/* New Survey Input form dropdown */}
          {showSurveyForm && (
            <div className="p-4 border border-[#8BC53D]/30 bg-[#8BC53D]/5 rounded-sm space-y-3">
              <h5 className="font-bold text-[#476E2C] text-[10px] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Intake Feedback Metrics
              </h5>
              <form onSubmit={handleCreateSurvey} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">Client Company</label>
                    <select
                      value={srvCompany}
                      onChange={(e) => setSrvCompany(e.target.value)}
                      className="bg-white border border-gray-200 text-xs py-1 px-2 rounded-sm w-full"
                    >
                      {companies.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">Net Promoter Score (0-10)</label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      required
                      value={srvNps}
                      onChange={(e) => setSrvNps(parseInt(e.target.value))}
                      className="bg-white border border-gray-200 text-xs py-1 px-2 rounded-sm w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">CSAT Satisfaction Level</label>
                    <select
                      value={srvCsat}
                      onChange={(e) => setSrvCsat(e.target.value as any)}
                      className="bg-white border border-gray-200 text-xs py-1 px-2 rounded-sm w-full"
                    >
                      <option value="Very Satisfied">Very Satisfied</option>
                      <option value="Satisfied">Satisfied</option>
                      <option value="Neutral">Neutral</option>
                      <option value="Unsatisfied">Unsatisfied</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">Testimonial Verbatim Feedback *</label>
                  <textarea
                    required
                    value={srvFeedback}
                    onChange={(e) => setSrvFeedback(e.target.value)}
                    placeholder="Enter verbatim response details..."
                    className="bg-white border border-gray-200 text-xs p-2.5 rounded-sm w-full h-16 focus:outline-none focus:border-[#8BC53D]"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSurveyForm(false)}
                    className="px-3 py-1 border border-gray-200 rounded-sm text-[9px] font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1 bg-[#8BC53D] hover:bg-[#476E2C] text-white rounded-sm font-bold text-[9px] cursor-pointer"
                  >
                    Log Survey Feedback
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Surveys Table */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {surveys.map(srv => {
              const ratingOutline = srv.nps >= 9 ? 'border-[#8BC53D] bg-[#8BC53D]/5' :
                                    srv.nps >= 7 ? 'border-[#00B0F0] bg-blue-50/20' : 'border-[#EF3E20] bg-red-50/20';
              return (
                <div key={srv.id} className={`border p-3.5 rounded-sm flex flex-col justify-between ${ratingOutline}`}>
                  <div>
                    <div className="flex items-center justify-between border-b border-gray-200/50 pb-1.5 mb-2">
                      <span className="font-bold text-gray-900 truncate max-w-[150px]">{srv.company}</span>
                      <span className="flex items-center gap-0.5 font-bold font-mono text-[10px] bg-white border px-1.5 rounded-sm text-gray-700">
                        NPS: {srv.nps}
                      </span>
                    </div>

                    <p className="italic text-gray-700 leading-normal mb-3 font-sans">
                      "{srv.feedback}"
                    </p>
                  </div>

                  <div className="text-[9px] text-gray-500 flex items-center justify-between pt-1 border-t border-gray-100/30 font-semibold">
                    <span>CSAT: {srv.csat}</span>
                    <span className="font-mono">{srv.date}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
