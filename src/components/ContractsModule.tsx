import React, { useState } from 'react';
import { Contract } from '../types';
import { FileText, AlertTriangle, Calendar, CheckSquare, Search, RefreshCw, Layers } from 'lucide-react';

interface ContractsModuleProps {
  contracts: Contract[];
  onUpdateContract: (contract: Contract) => void;
}

export default function ContractsModule({ contracts, onUpdateContract }: ContractsModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [renewalFilter, setRenewalFilter] = useState('ALL');

  // Handle Contract Renewal simulation (updates status back to "Active" and "Active" renewal status)
  const handleRenewContract = (contract: Contract) => {
    const updated: Contract = {
      ...contract,
      status: 'Active',
      renewalStatus: 'Active',
      startDate: '2026-06-18', // renew starting from today
      endDate: '2028-06-18',   // 2-year license extension
      contractValue: Math.round(contract.contractValue * 1.08) // simulate an 8% expansion uplift upon renewal!
    };
    onUpdateContract(updated);
  };

  const filtered = contracts.filter(c => {
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    if (renewalFilter !== 'ALL' && c.renewalStatus !== renewalFilter) return false;
    
    return c.customer.toLowerCase().includes(searchTerm.toLowerCase()) || 
           c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
           c.accountManager.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-4 select-none font-sans text-xs">
      
      {/* Upper overview stats */}
      <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4">
        <h3 className="font-sans font-bold text-xs text-[#6D6E71]/80 tracking-widest block mb-2">
          Contract Management & SLA Auditing
        </h3>
        <p className="text-[11px] text-[#6D6E71]">
          Audit recurring ARR licensing schedules, trigger customized renewals negotiations, and approve custom pricing requests.
        </p>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-4 pt-3 border-t border-gray-100">
          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Search Accounts or Codes</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="e.g. SageCare, CONR-..."
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1 px-2.5 text-xs focus:outline-none focus:border-[#8BC53D]"
            />
          </div>

          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Contract Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1 px-2 text-xs focus:outline-none focus:border-[#8BC53D]"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Expired">Expired</option>
              <option value="Pending Review">Pending Review</option>
            </select>
          </div>

          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1">Renewal Timeframe</label>
            <select
              value={renewalFilter}
              onChange={(e) => setRenewalFilter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1 px-2 text-xs focus:outline-none focus:border-[#8BC53D]"
            >
              <option value="ALL">All Renewals</option>
              <option value="Active">Secured Active</option>
              <option value="90 Days">90 Days</option>
              <option value="60 Days">60 Days</option>
              <option value="30 Days">30 Days</option>
            </select>
          </div>

          <div className="flex items-end">
            <div className="p-1 px-3 bg-red-50 text-[#EF3E20] rounded-sm font-bold tracking-wider text-[10px] w-full text-center border border-red-200">
              {contracts.filter(c => c.renewalStatus === '30 Days').length} immediate renewals pending
            </div>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white border border-[#6D6E71]/20 rounded-sm overflow-x-auto">
        <table className="w-full text-left text-xs font-sans">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-[#6D6E71] text-[9px] font-extrabold tracking-wider">
              <th className="p-3">Contract ID</th>
              <th className="p-3">Customer Company</th>
              <th className="p-3">Status</th>
              <th className="p-3">Annual Revenue (ARR)</th>
              <th className="p-3 font-mono">Start Date</th>
              <th className="p-3 font-mono">End Date</th>
              <th className="p-3 text-center">Renewal Status</th>
              <th className="p-3">Account Manager</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length > 0 ? (
              filtered.map((con) => {
                
                // Color formatting matching criteria:
                // Renewal status colors: 90 Days -> Warning (Yellow #F5A623), 60 Days -> Orange (#F5A623), 30 Days -> Red (#EF3E20), Active -> Green (#8BC53D)
                // We will use precise inline hex colors or custom tailwind mapping!
                
                let renewalBadgeColor = 'bg-[#8BC53D] text-white'; // Default Active green
                
                if (con.renewalStatus === '90 Days') {
                  renewalBadgeColor = 'bg-[#FFF4B8] text-[#F5A623] border border-[#F5A623]/25';
                } else if (con.renewalStatus === '60 Days') {
                  renewalBadgeColor = 'bg-[#FFF4B8]/70 text-[#EA8000] border border-[#EA8000]/25';
                } else if (con.renewalStatus === '30 Days') {
                  renewalBadgeColor = 'bg-[#FAC5BC] text-[#EF3E20] border border-[#EF3E20]/25';
                }

                return (
                  <tr key={con.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-3 font-mono font-extrabold text-gray-800">
                      {con.id}
                    </td>
                    <td className="p-3 font-bold text-gray-900">
                      {con.customer}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-sm text-[10px] font-extrabold ${
                        con.status === 'Active' ? 'bg-[#8BC53D]/10 text-[#476E2C]' :
                        con.status === 'Draft' ? 'bg-slate-100 text-slate-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {con.status}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-[#6D6E71]">
                      ${con.contractValue.toLocaleString()}
                    </td>
                    <td className="p-3 font-mono text-gray-600">
                      {con.startDate}
                    </td>
                    <td className="p-3 font-mono text-gray-600">
                      {con.endDate}
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded-sm text-[9px] font-bold ${renewalBadgeColor}`}>
                        {con.renewalStatus}
                      </span>
                    </td>
                    <td className="p-3 font-medium text-gray-700">
                      {con.accountManager}
                    </td>
                    <td className="p-3 text-right">
                      {con.renewalStatus !== 'Active' ? (
                        <button
                          onClick={() => handleRenewContract(con)}
                          className="px-2 py-1 bg-[#8BC53D] hover:bg-[#476E2C] text-white font-bold text-[9px] rounded-sm cursor-pointer transition-colors"
                        >
                          Renew (ARR Expansion)
                        </button>
                      ) : (
                        <span className="text-[10px] text-gray-400 font-bold pr-2">
                          Secure Locked
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={9} className="p-8 text-center text-gray-400">
                  No contracts match filters. Audit database values.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
