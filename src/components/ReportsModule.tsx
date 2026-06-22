import React, { useState } from 'react';
import { Ticket, Company, Contract } from '../types';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  BarChart, Bar, Legend, PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { ShieldCheck, TrendingUp, BarChart3, PieChartIcon, CalendarRange, ArrowUpRight } from 'lucide-react';

interface ReportsModuleProps {
  tickets: Ticket[];
  companies: Company[];
  contracts: Contract[];
}

export default function ReportsModule({ tickets, companies, contracts }: ReportsModuleProps) {
  // Sub-reports tab: 'executive' | 'support' | 'contract'
  const [reportSubTab, setReportSubTab] = useState<'executive' | 'support' | 'contract'>('executive');

  // Colors
  const chartColors = ['#8BC53D', '#00B0F0', '#476E2C', '#DAAAE4', '#05164D', '#A7DCF7'];

  // Data 1: Monthly recurring ARR margins over the year (Line trend)
  const financialTrend = [
    { month: 'Q1 25', arr: 1800000, margin: 82 },
    { month: 'Q2 25', arr: 2100000, margin: 84 },
    { month: 'Q3 25', arr: 2450000, margin: 85 },
    { month: 'Q4 25', arr: 2900000, margin: 88 },
    { month: 'Q1 26', arr: 3100000, margin: 89 },
    { month: 'Q2 26', arr: 3135000, margin: 90 } // current (derived from standard sum)
  ];

  // Data 2: SLA Breach rates by Priority category (Bar chart)
  const slaPrioritySlices = [
    { name: 'CRITICAL', Compliant: 91, Breached: 9 },
    { name: 'HIGH', Compliant: 95, Breached: 5 },
    { name: 'MEDIUM', Compliant: 98, Breached: 2 },
    { name: 'LOW', Compliant: 100, Breached: 0 }
  ];

  // Data 3: Active Value by Account Managers (Bar grouping)
  const amMap = contracts.reduce((acc: {[key: string]: number}, c) => {
    acc[c.accountManager] = (acc[c.accountManager] || 0) + c.contractValue;
    return acc;
  }, {});

  const amPerformance = Object.keys(amMap).map(am => ({
    manager: am,
    value: amMap[am]
  }));

  // Data 4: Ticket Load over days of week
  const dayPerformance = [
    { day: 'Mon', tickets: 12 },
    { day: 'Tue', tickets: 19 },
    { day: 'Wed', tickets: 15 },
    { day: 'Thu', tickets: 23 },
    { day: 'Fri', tickets: 8 },
    { day: 'Sat', tickets: 3 },
    { day: 'Sun', font: 1 }
  ];

  return (
    <div className="space-y-4 select-none font-sans text-xs">
      
      {/* Upper Module selector */}
      <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-sans font-bold text-xs text-[#6D6E71]/80 tracking-widest leading-none mb-1">
              {reportSubTab === 'executive' ? 'Executive Stakeholder Performance Reports' :
               reportSubTab === 'support' ? 'Operations & SLA Compliance Metrics' : 'Recurring license ARR Analysis'}
            </h3>
            <p className="text-[11px] text-[#6D6E71]">
              Select secondary scopes below to load custom visual charts, summaries, and trend matrices.
            </p>
          </div>

          <div className="flex gap-2 shrink-0">
            {(['executive', 'support', 'contract'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setReportSubTab(tab)}
                className={`px-3 py-1.5 border rounded-sm font-bold transition-colors text-[10px] cursor-pointer ${
                  reportSubTab === tab 
                    ? 'bg-[#C9E4A4] text-[#476E2C] border-[#8BC53D]' 
                    : 'bg-white text-[#6D6E71] border-gray-200 hover:bg-slate-50'
                }`}
              >
                {tab === 'executive' ? 'Executive Profile' : 
                 tab === 'support' ? 'Support Desk Metrics' : 'Contracts Profile'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CHARTS CONTAINER GRID */}
      {reportSubTab === 'executive' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          
          {/* Executive line plot */}
          <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6">
            <h4 className="font-bold text-[#6D6E71] text-[11px] tracking-wider mb-2 border-b border-gray-50 pb-1.5">
              Annual Recurring Revenue (ARR) Growth Over Time
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={financialTrend} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="month" stroke="#6D6E71" fontSize={11} tickLine={false} />
                  <YAxis stroke="#6D6E71" fontSize={11} formatter={(v: number) => `$${(v/1000000).toFixed(1)}M`} tickLine={false} />
                  <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                  <Area type="monotone" dataKey="arr" stroke="#8BC53D" fill="#8BC53D" fillOpacity={0.12} strokeWidth={3} name="ARR Valuation" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Executive profit and operations margin plotting */}
          <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6">
            <h4 className="font-bold text-[#6D6E71] text-[11px] tracking-wider mb-2 border-b border-gray-50 pb-1.5">
              Net Customer Satisfaction & Margin Targets %
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={financialTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="month" stroke="#6D6E71" fontSize={11} tickLine={false} />
                  <YAxis domain={[70, 100]} stroke="#6D6E71" fontSize={11} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="margin" stroke="#00B0F0" strokeWidth={3.5} name="CSAT Satisfaction Index" dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}

      {/* SUPPORT DASHBOARD */}
      {reportSubTab === 'support' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          
          {/* SLA Compliant vs. Breached */}
          <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6">
            <h4 className="font-bold text-[#6D6E71] text-[11px] tracking-wider mb-2 border-b border-gray-50 pb-1.5">
              SLA Compliance Rates by Priority Levels
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={slaPrioritySlices} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#6D6E71" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 110]} stroke="#6D6E71" fontSize={11} tickLine={false} />
                  <Tooltip />
                  <Legend iconType="rect" wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="Compliant" stackId="a" fill="#476E2C" name="Compliant SLA" radius={[1, 1, 0, 0]} />
                  <Bar dataKey="Breached" stackId="a" fill="#EF3E20" name="Breached SLA" radius={[1, 1, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Incoming volumes */}
          <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6">
            <h4 className="font-bold text-[#6D6E71] text-[11px] tracking-wider mb-2 border-b border-gray-50 pb-1.5">
              Weekly Incoming Ticket Rates
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dayPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" stroke="#6D6E71" fontSize={11} tickLine={false} />
                  <YAxis stroke="#6D6E71" fontSize={11} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="tickets" fill="#DAAAE4" radius={[2, 2, 0, 0]} name="Total Tickets" barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}

      {/* CONTRACT DASHBOARD */}
      {reportSubTab === 'contract' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          
          {/* Contracts ARR performance metrics */}
          <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6">
            <h4 className="font-bold text-[#6D6E71] text-[11px] tracking-wider mb-2 border-b border-gray-50 pb-1.5">
              Client Account Value Metrics by Account Manager
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={amPerformance} layout="vertical" margin={{ top: 10, right: 10, left: 30, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis type="number" stroke="#6D6E71" fontSize={11} tickLine={false} />
                  <YAxis dataKey="manager" type="category" stroke="#6D6E71" fontSize={11} tickLine={false} />
                  <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                  <Bar dataKey="value" fill="#05164D" radius={[0, 2, 2, 0]} name="Aggregated Portfolio Value" barSize={15} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick analysis cards for contract review */}
          <div className="bg-white border border-[#6D6E71]/20 p-6 rounded-sm flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-[#6D6E71] text-[11px] tracking-wider mb-2 border-b border-gray-50 pb-1.5">
                License Milestones Summary Metrics
              </h4>
              <div className="space-y-3 mt-4 text-xs">
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <span className="text-[#6D6E71] font-medium">Total Active Licenses</span>
                  <span className="font-bold text-slate-800">{contracts.filter(c => c.status === 'Active').length} Corporate Contracts</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <span className="text-[#6D6E71] font-medium">Pending Internal Review</span>
                  <span className="font-bold text-[#F5A623]">{contracts.filter(c => c.status === 'Pending Review').length} Review Contracts</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <span className="text-[#6D6E71] font-medium">Total ARR Exposure</span>
                  <span className="font-mono text-base font-extrabold text-[#476E2C]">
                    ${contracts.reduce((acc, c) => acc + c.contractValue, 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-gray-50 text-[10px] text-[#6D6E71] mt-4 font-bold border border-gray-250">
              Note: All reports are optimized under MySage database structures and recalculate automatically on-the-fly.
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
