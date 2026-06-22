import React, { useState } from 'react';
import { Ticket, TicketActivity } from '../types';
import { aiTicketCoPilotData, genericAiCoPilot } from '../data';
import { 
  Sparkles, FileText, CheckCircle, Copy, Send, HelpCircle, AlertTriangle, TrendingUp, Info 
} from 'lucide-react';

interface AiAssistantProps {
  selectedTicket: Ticket | null;
  onUpdateTicket: (ticket: Ticket) => void;
  onClose: () => void;
  isOpen: boolean;
}

export default function AiAssistant({ selectedTicket, onUpdateTicket, onClose, isOpen }: AiAssistantProps) {
  const [copyStatus, setCopyStatus] = useState(false);
  const [transferStatus, setTransferStatus] = useState(false);

  if (!isOpen) return null;

  // Derive co-pilot response from database list
  const copilot = selectedTicket 
    ? (aiTicketCoPilotData[selectedTicket.id] || genericAiCoPilot)
    : genericAiCoPilot;

  // Handle Copy Draft
  const handleCopyDraft = () => {
    navigator.clipboard.writeText(copilot.suggestedResponse);
    setCopyStatus(true);
    setTimeout(() => setCopyStatus(false), 2000);
  };

  // Handle direct inject into selected ticket's comments thread!
  const handleInsertDraftIntoComments = () => {
    if (!selectedTicket) return;

    const newComment = {
      id: `CMMC-ai-${Date.now()}`,
      author: 'AI Co-Pilot Advisor',
      role: 'Sage Intel agent',
      content: copilot.suggestedResponse,
      timestamp: '2026-06-18 10:35'
    };

    const newActivity: TicketActivity = {
      id: `ACT-ai-${Date.now()}`,
      action: 'AI Suggested Reply Injected',
      user: 'Harshal Pawar',
      timestamp: '2026-06-18 10:35',
      details: 'Inserted pre-validated response'
    };

    const updated: Ticket = {
      ...selectedTicket,
      comments: [newComment, ...selectedTicket.comments],
      activities: [newActivity, ...selectedTicket.activities],
      lastUpdated: '2026-06-18 10:35'
    };

    onUpdateTicket(updated);
    setTransferStatus(true);
    setTimeout(() => setTransferStatus(false), 2000);
  };

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white border-l border-[#6D6E71]/25 z-40 flex flex-col font-sans text-xs select-none">
      
      {/* Title Header */}
      <div className="p-4 bg-gray-50 border-b border-gray-150 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1 px-2 bg-[#8BC53D] text-white rounded-sm font-extrabold text-[10px] flex items-center gap-1.5 tracking-wide">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>MySage Co-Pilot</span>
          </div>
          <span className="text-[10px] text-[#6D6E71] font-bold">v4.8</span>
        </div>
        <button
          onClick={onClose}
          className="text-[10px] font-bold text-[#6D6E71] hover:text-black border border-gray-200 p-0.5 px-2 rounded-sm"
        >
          Hide Panel
        </button>
      </div>

      {/* Main Insights Panel */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        {/* Helper Context */}
        <div className="p-3 bg-[#8BC53D]/10 border-l-4 border-l-[#8BC53D] rounded-sm text-[10px] text-[#476E2C] font-semibold flex gap-2">
          <Info className="w-4 h-4 shrink-0 text-[#8BC53D]" />
          <div>
            {selectedTicket ? (
              <span>Intel active for Ticket: <span className="font-mono font-bold text-gray-900">{selectedTicket.id}</span></span>
            ) : (
              <span>Select any live ticket in CRM/Ticketing to seed custom insights.</span>
            )}
          </div>
        </div>

        {/* 1. TICKET SUMMARY */}
        <div className="bg-white border border-gray-250 rounded-sm p-4.5 space-y-2">
          <h4 className="font-extrabold text-[#6D6E71] text-[9px] tracking-widest flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#8BC53D]" />
            Dynamic Ticket Summary
          </h4>
          <p className="text-gray-700 leading-relaxed font-semibold">
            {copilot.summary}
          </p>
        </div>

        {/* 2. SUGGESTED RESPONSE */}
        <div className="bg-white border border-gray-250 rounded-sm p-4.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold text-[#6D6E71] text-[9px] tracking-widest flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-[#00B0F0]" />
              Suggested Response
            </h4>
            
            <div className="flex gap-1.5 shrink-0">
              <button
                onClick={handleCopyDraft}
                title="Copy suggested response"
                className="p-1 hover:bg-slate-100 rounded-sm text-gray-400 hover:text-black transition-colors"
              >
                {copyStatus ? <span className="text-[8px] font-bold text-green-600">Copied</span> : <Copy className="w-3.5 h-3.5" />}
              </button>
              
              {selectedTicket && (
                <button
                  onClick={handleInsertDraftIntoComments}
                  title="Inject directly into Comments thread"
                  className="p-1 hover:bg-[#8BC53D]/15 rounded-sm text-gray-400 hover:text-[#8BC53D] transition-colors"
                >
                  {transferStatus ? <span className="text-[8px] font-bold text-[#8BC53D]">Sent</span> : <Send className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
          </div>
          
          <pre className="p-3 bg-slate-50 border border-gray-200 rounded-sm text-[10.5px] leading-relaxed text-slate-800 whitespace-pre-wrap font-sans overflow-x-auto min-h-[120px]">
            {copilot.suggestedResponse}
          </pre>
          
          {selectedTicket && (
            <button
              onClick={handleInsertDraftIntoComments}
              className="w-full py-1.5 bg-[#8BC53D] hover:bg-[#476E2C] text-white font-bold rounded-sm text-[9px] cursor-pointer text-center"
            >
              Transfer Reply Draft directly to Ticket
            </button>
          )}
        </div>

        {/* 3. KNOWLEDGE ASSISTANT */}
        <div className="bg-white border border-gray-250 rounded-sm p-4.5 space-y-2">
          <h4 className="font-extrabold text-[#6D6E71] text-[9px] tracking-widest flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-[#DAAAE4]" />
            Knowledge Assistant Articles
          </h4>
          <div className="space-y-2.5">
            {copilot.knowledgeBaseArticles.map((kb, idx) => (
              <div key={idx} className="border-b last:border-none pb-2 last:pb-0">
                <p className="font-bold text-slate-900 border-l-2 border-l-[#8BC53D] pl-2 hover:underline cursor-pointer">
                  {kb.title}
                </p>
                <p className="text-[10px] text-gray-500 pl-2 mt-0.5 leading-normal">
                  {kb.excerpt}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 4. CONTRACT REVIEW INSIGHTS */}
        <div className="bg-white border border-gray-250 rounded-sm p-4.5 space-y-2">
          <h4 className="font-extrabold text-[#6D6E71] text-[9px] tracking-widest flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#476E2C]" />
            Contract Review Insights
          </h4>
          <p className="text-gray-700 leading-relaxed font-semibold">
            {copilot.contractReviewInsights}
          </p>
        </div>

        {/* 5. CHURN RISK INDICATOR */}
        <div className="bg-white border border-gray-250 rounded-sm p-4.5 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold text-[#6D6E71] text-[9px] tracking-widest flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#EF3E20]" />
              Churn Risk Indicator
            </h4>
            <span className={`px-1.5 py-0.2 rounded-sm text-[8px] font-bold tracking-wider ${
              copilot.churnRisk.level === 'HIGH' ? 'bg-[#FAC5BC] text-[#EF3E20]' :
              copilot.churnRisk.level === 'MEDIUM' ? 'bg-[#FFF4B8] text-amber-700' : 'bg-[#C9E4A4] text-[#476E2C]'
            }`}>
              {copilot.churnRisk.level === 'HIGH' ? 'High' : copilot.churnRisk.level === 'MEDIUM' ? 'Medium' : 'Low'} Risk ({copilot.churnRisk.score}%)
            </span>
          </div>
          
          <div className="space-y-2">
            {/* Health representation loading line */}
            <div className="w-full h-2 bg-gray-150 rounded-full overflow-hidden">
              <div 
                className={`h-2 rounded-full ${
                  copilot.churnRisk.level === 'HIGH' ? 'bg-[#EF3E20]' :
                  copilot.churnRisk.level === 'MEDIUM' ? 'bg-[#F5A623]' : 'bg-[#8BC53D]'
                }`}
                style={{ width: `${copilot.churnRisk.score}%` }}
              />
            </div>
            
            <p className="text-slate-700 leading-relaxed">
              {copilot.churnRisk.details}
            </p>
          </div>
        </div>

        {/* 6. LEAD SCORE SUGGESTIONS */}
        <div className="bg-white border border-gray-250 rounded-sm p-4.5 space-y-2">
          <h4 className="font-extrabold text-[#6D6E71] text-[9px] tracking-widest flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-[#00B0F0]" />
            Expansion Opportunities & CRM Leads
          </h4>
          <p className="text-slate-800 leading-relaxed font-semibold">
            {copilot.leadScoreSuggestions}
          </p>
        </div>

      </div>

    </div>
  );
}
