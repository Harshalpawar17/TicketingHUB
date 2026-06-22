import React, { useState } from 'react';
import { SystemUser, SystemRole, SlaRule } from '../types';
import { 
  Users, Sliders, ShieldCheck, Settings, Plus, Play, Pause, Trash2, CheckCircle
} from 'lucide-react';

interface AdminModuleProps {
  users: SystemUser[];
  roles: SystemRole[];
  rules: SlaRule[];
  onUpdateUser: (u: SystemUser) => void;
  onUpdateSlaRule: (r: SlaRule) => void;
  onAddSlaRule: (r: SlaRule) => void;
  adminSubTab: 'users' | 'roles' | 'rules' | 'workflows';
}

export default function AdminModule({
  users,
  roles,
  rules,
  onUpdateUser,
  onUpdateSlaRule,
  onAddSlaRule,
  adminSubTab
}: AdminModuleProps) {

  // Rule addition logic
  const [showAddRuleForm, setShowAddRuleForm] = useState(false);
  const [ruleName, setRuleName] = useState('');
  const [rulePriority, setRulePriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('CRITICAL');
  const [ruleResponse, setRuleResponse] = useState(2);
  const [ruleResolution, setRuleResolution] = useState(8);

  const handleAddNewRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim()) return;

    const newRule: SlaRule = {
      id: `SLA-${Math.floor(100 + Math.random() * 900)}`,
      name: ruleName.trim(),
      priority: rulePriority,
      responseTimeHours: ruleResponse,
      resolutionTimeHours: ruleResolution
    };

    onAddSlaRule(newRule);
    setRuleName('');
    setShowAddRuleForm(false);
  };

  // Toggle user active status
  const handleToggleUserStatus = (usr: SystemUser) => {
    onUpdateUser({
      ...usr,
      status: usr.status === 'Active' ? 'Suspended' : 'Active'
    });
  };

  return (
    <div className="space-y-4 select-none font-sans text-xs">
      
      {/* 1. ADMINISTRATION: USERS */}
      {adminSubTab === 'users' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 animate-fade-in space-y-4">
          <div>
            <h4 className="font-bold text-[#6D6E71] text-[10px] tracking-widest mb-1.5 border-b border-gray-55 pb-1">
              Registered Internal Personnel
            </h4>
            <p className="text-[11px] text-gray-500">
              Manage internal operations routing representatives, billing leads, account managers, and system administrators.
            </p>
          </div>

          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 text-[9px] font-extrabold text-[#6D6E71] border-b border-gray-200">
                <th className="p-3">Personnel ID</th>
                <th className="p-3">Full Name</th>
                <th className="p-3">Email Address</th>
                <th className="p-3">System Role ID</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(usr => (
                <tr key={usr.id} className="hover:bg-gray-50/50">
                  <td className="p-3 font-mono font-bold text-gray-400">{usr.id}</td>
                  <td className="p-3 font-bold text-gray-800">{usr.name}</td>
                  <td className="p-3 font-mono text-gray-600">{usr.email}</td>
                  <td className="p-3 text-[#6D6E71]" style={{ fontSize: '10px' }}>{usr.role}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-sm text-[9px] font-extrabold ${
                      usr.status === 'Active' ? 'bg-[#8BC53D]/10 text-[#476E2C]' : 'bg-red-50 text-red-600 border border-red-100'
                    }`}>
                      {usr.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleToggleUserStatus(usr)}
                      className={`px-2.5 py-1 text-[9px] font-bold rounded-sm border cursor-pointer ${
                        usr.status === 'Active' 
                          ? 'border-red-200 text-red-600 hover:bg-red-50' 
                          : 'border-[#8BC53D]/30 text-[#476E2C] hover:bg-[#8BC53D]/10'
                      }`}
                    >
                      {usr.status === 'Active' ? 'Suspend Access' : 'Restore Access'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 2. ADMINISTRATION: ROLES */}
      {adminSubTab === 'roles' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 animate-fade-in space-y-4">
          <div>
            <h4 className="font-bold text-[#6D6E71] text-[10px] tracking-widest mb-1.5 border-b border-gray-55 pb-1">
              Security Permissions and System Authorization Scopes
            </h4>
            <p className="text-[11px] text-gray-500">
              Roles map security bounds and restrict sensitive clinical files or patient logs across the workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roles.map(role => (
              <div key={role.id} className="border border-gray-150 p-4 rounded-sm bg-white hover:border-[#6D6E71]/45 transition-colors">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-mono text-[9px] font-bold text-gray-400">{role.id}</span>
                  <span className="bg-[#00B0F0]/10 text-blue-700 font-bold px-1.5 py-0.5 rounded-sm text-[9px]">
                    {role.permissionsCount} Core Permissions
                  </span>
                </div>
                <h5 className="font-sans font-bold text-sm text-[#6D6E71]">{role.name}</h5>
                <p className="text-gray-600 leading-normal mt-1.5">{role.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. ADMINISTRATION: SLA RULES */}
      {adminSubTab === 'rules' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 animate-fade-in space-y-4">
          <div className="flex justify-between items-center border-b border-gray-100 pb-2">
            <div>
              <h4 className="font-bold text-[#6D6E71] text-[10px] tracking-widest block">
                SLA Rules Engine Configuration
              </h4>
              <p className="text-[10px] text-gray-500">
                Configure primary trigger margins for tickets when assigned to Support Representatives.
              </p>
            </div>

            <button
              onClick={() => setShowAddRuleForm(true)}
              className="px-3 py-1 bg-[#8BC53D] text-white font-bold rounded-sm text-[9px] hover:bg-[#8BC53D]/90 cursor-pointer"
            >
              Create New Bound Rule
            </button>
          </div>

          {showAddRuleForm && (
            <form onSubmit={handleAddNewRule} className="p-4 bg-[#8BC53D]/5 border border-[#8BC53D]/25 rounded-sm space-y-3">
              <h5 className="text-[10px] font-bold text-[#476E2C]">Create Rule Parameter</h5>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">Rule Title</label>
                  <input
                    type="text"
                    required
                    value={ruleName}
                    onChange={(e) => setRuleName(e.target.value)}
                    placeholder="e.g. VIP Diagnostic Service"
                    className="bg-white border border-gray-200 text-xs py-1 px-2.5 rounded-sm w-full focus:outline-none focus:border-[#8BC53D]"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">Trial Priority</label>
                  <select
                    value={rulePriority}
                    onChange={(e) => setRulePriority(e.target.value as any)}
                    className="bg-white border border-gray-200 text-xs py-1 px-2 rounded-sm w-full font-sans"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">Response Target (hours)</label>
                  <input
                    type="number"
                    min="1"
                    max="168"
                    value={ruleResponse}
                    onChange={(e) => setRuleResponse(parseInt(e.target.value))}
                    className="bg-white border border-gray-200 text-xs py-1 px-2 rounded-sm w-full"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 bg-[#8BC53D] hover:bg-[#476E2C] text-white font-bold rounded-sm cursor-pointer"
                  >
                    Activate Rule
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddRuleForm(false)}
                    className="px-2 py-1.5 border border-gray-200 hover:bg-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
              <div className="pt-2">
                <label className="block text-[8px] font-extrabold text-[#6D6E71] mb-1">Resolution Target (hours)</label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={ruleResolution}
                  onChange={(e) => setRuleResolution(parseInt(e.target.value))}
                  className="bg-white border border-gray-200 text-xs py-1 px-3.5 rounded-sm focus:outline-none focus:border-[#8BC53D]"
                />
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rules.map(rule => (
              <div key={rule.id} className="border border-gray-150 p-4 rounded-sm bg-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[9px] font-bold text-gray-400">ID: {rule.id} | Severity: {rule.priority === 'CRITICAL' ? 'Critical' : rule.priority === 'HIGH' ? 'High' : rule.priority === 'MEDIUM' ? 'Medium' : 'Low'}</span>
                  <span className="p-1 px-2 text-[9px] font-extrabold rounded-sm bg-[#8BC53D]/10 text-[#476E2C]">
                    Active Parameter
                  </span>
                </div>
                <h5 className="font-bold text-slate-800 text-[13px]">{rule.name}</h5>
                <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-gray-55 text-[11px]">
                  <div>
                    <span className="text-gray-500 block text-[8px]">Response SLA Target</span>
                    <span className="font-mono font-bold text-gray-800">{rule.responseTimeHours} Working Hours</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[8px]">Resolution SLA Target</span>
                    <span className="font-mono font-bold text-gray-800">{rule.resolutionTimeHours} Working Hours</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 mt-3 pt-3 border-t border-gray-100">
                  <span className="text-[9px] text-[#6D6E71]">Edit SLA Response Limit (hours):</span>
                  <input
                    type="number"
                    value={rule.responseTimeHours}
                    onChange={(e) => {
                      onUpdateSlaRule({
                        ...rule,
                        responseTimeHours: parseInt(e.target.value) || 1
                      });
                    }}
                    className="w-14 bg-slate-50 border border-gray-200 rounded-sm font-mono text-[10px] pl-1"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. ADMINISTRATION: WORKFLOWS CONFIG */}
      {adminSubTab === 'workflows' && (
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-4 animate-fade-in space-y-4">
          <div>
            <h4 className="font-bold text-[#6D6E71] text-[10px] tracking-widest mb-1.5 border-b border-gray-50 pb-1">
              Automated Operations Routing Engines
            </h4>
            <p className="text-[11px] text-gray-500">
              Set automated dispatch conditions for incoming partner tickets, triggering webhook queues and email alerts.
            </p>
          </div>

          <div className="border border-[#8BC53D]/30 bg-[#8BC53D]/5 p-4 rounded-sm flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-[#8BC53D] shrink-0" />
            <div>
              <h5 className="font-bold text-[#476E2C] text-[10px] mb-1">HL7 Integration Align Dispatcher</h5>
              <p className="text-gray-700 leading-normal">
                IF: Ticket Category equals 'Technical Support' AND 'HL7' matches subject keywords.<br/>
                THEN: Auto-reassign queue to Escalation Engineer Bravo AND trigger instant Slack/Webhook payload.
              </p>
              <span className="inline-flex items-center gap-1 text-[9px] bg-white border border-[#8BC53D]/30 text-[#476E2C] px-1.5 rounded-sm font-bold mt-2.5">
                Active Pipeline
              </span>
            </div>
          </div>

          <div className="border border-gray-250 bg-gray-50 p-4 rounded-sm flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-gray-400 shrink-0" />
            <div>
              <h5 className="font-bold text-[#6D6E71] text-[10px] mb-1 text-slate-800">Billing Value Threshold Dispatcher</h5>
              <p className="text-gray-650 leading-normal">
                IF: Ticket Category equals 'Billing Query' AND Contract Value ARR is greater than $500,000.<br/>
                THEN: Post warning to Account Manager and direct route copy to Billing Lead Charlie.
              </p>
              <span className="inline-flex items-center gap-1 text-[9px] bg-white border text-[#6D6E71] px-1.5 rounded-sm font-bold mt-2.5">
                On Dispatch Targets
              </span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
