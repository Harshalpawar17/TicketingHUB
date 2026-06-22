import React, { useState } from 'react';
import { Ticket, Task, Company, Contract } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { AlertCircle, ArrowUpRight, CheckCircle2, Clock, ShieldCheck, HardDrive, Inbox, ListTodo } from 'lucide-react';

interface DashboardModuleProps {
  tickets: Ticket[];
  tasks: Task[];
  companies: Company[];
  contracts: Contract[];
  onSelectTicket: (t: Ticket) => void;
  onSelectView: (view: string) => void;
}

export default function DashboardModule({ 
  tickets, 
  tasks, 
  companies, 
  contracts,
  onSelectTicket,
  onSelectView
}: DashboardModuleProps) {

  const [viewType, setViewType] = useState<'Weekly' | 'Monthly'>('Monthly');
  const [periodRange, setPeriodRange] = useState<string>('All');
  const [selectedDept, setSelectedDept] = useState<string>('Technical Support');

  // Approved colors
  const chartColors = ['#8BC53D', '#00B0F0', '#476E2C', '#DAAAE4', '#05164D', '#A7DCF7'];

  // Data for Chart 1: Ticket Compliances
  const monthlyMockData = [
    { period: 'January', 'Tickets Raised': 18, 'Tickets Closed': 12, 'Tickets In Progress': 6 },
    { period: 'February', 'Tickets Raised': 22, 'Tickets Closed': 16, 'Tickets In Progress': 6 },
    { period: 'March', 'Tickets Raised': 28, 'Tickets Closed': 19, 'Tickets In Progress': 9 },
    { period: 'April', 'Tickets Raised': 24, 'Tickets Closed': 20, 'Tickets In Progress': 4 },
    { period: 'May', 'Tickets Raised': 30, 'Tickets Closed': 22, 'Tickets In Progress': 8 },
    { period: 'June', 'Tickets Raised': 26, 'Tickets Closed': 18, 'Tickets In Progress': 8 },
  ];

  const weeklyMockData = [
    { period: 'Week 1', 'Tickets Raised': 8, 'Tickets Closed': 5, 'Tickets In Progress': 3 },
    { period: 'Week 2', 'Tickets Raised': 12, 'Tickets Closed': 8, 'Tickets In Progress': 4 },
    { period: 'Week 3', 'Tickets Raised': 10, 'Tickets Closed': 7, 'Tickets In Progress': 3 },
    { period: 'Week 4', 'Tickets Raised': 14, 'Tickets Closed': 9, 'Tickets In Progress': 5 },
    { period: 'Week 5', 'Tickets Raised': 9, 'Tickets Closed': 6, 'Tickets In Progress': 3 },
  ];

  const activeChartData = (viewType === 'Weekly' ? weeklyMockData : monthlyMockData).filter(
    item => periodRange === 'All' || item.period === periodRange
  );

  // Data for Chart 2: Contract Segment Donut Chart
  const contractSegmentData = [
    { name: 'Contract Renewal Percentage', value: 58, color: '#8BC53D' },
    { name: 'Coming Soon Contracts', value: 22, color: '#F5A623' },
    { name: 'Pending Contracts', value: 12, color: '#A5A5A5' },
    { name: 'Urgently Renew Contracts', value: 8, color: '#EF3E20' },
  ];

  // Data for Department Wise Support Distribution
  const departmentMockData: {
    [key: string]: {
      completionRate: string;
      totalPending: number;
      ticketsAssigned: number;
      tasksAssigned: number;
    }
  } = {
    'Technical Support': { completionRate: '78%', totalPending: 6, ticketsAssigned: 18, tasksAssigned: 12 },
    'Quality': { completionRate: '84%', totalPending: 4, ticketsAssigned: 12, tasksAssigned: 10 },
    'Billing Query': { completionRate: '72%', totalPending: 8, ticketsAssigned: 16, tasksAssigned: 9 },
    'Onboarding': { completionRate: '88%', totalPending: 3, ticketsAssigned: 10, tasksAssigned: 14 },
    'Feature Request': { completionRate: '64%', totalPending: 9, ticketsAssigned: 14, tasksAssigned: 7 },
  };

  const selectedDeptData = departmentMockData[selectedDept] || departmentMockData['Technical Support'];

  const departmentChartData = [
    { name: 'Technical Support', 'Tickets Assigned': 18, 'Tasks Assigned': 12 },
    { name: 'Quality', 'Tickets Assigned': 12, 'Tasks Assigned': 10 },
    { name: 'Billing Query', 'Tickets Assigned': 16, 'Tasks Assigned': 9 },
    { name: 'Onboarding', 'Tickets Assigned': 10, 'Tasks Assigned': 14 },
    { name: 'Feature Request', 'Tickets Assigned': 14, 'Tasks Assigned': 7 },
  ];

  // Get active and urgent items for dashboard lists
  const urgentTickets = tickets
    .filter(t => t.status !== 'Closed')
    .sort((a, b) => {
      const pMap = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
      return (pMap[b.priority] || 0) - (pMap[a.priority] || 0);
    })
    .slice(0, 4);

  const activeTasks = tasks
    .filter(t => t.status !== 'Completed')
    .slice(0, 4);

  const handleViewTypeChange = (type: 'Weekly' | 'Monthly') => {
    setViewType(type);
    setPeriodRange('All');
  };

  return (
    <div className="space-y-6 select-none">
      
      {/* Grid of Analytical charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Ticket Compliances */}
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 border-b border-gray-100 pb-3 gap-2">
              <div>
                <h3 className="font-sans font-bold text-sm text-[#6D6E71] tracking-wider">
                  Ticket Compliances
                </h3>
                <p className="text-[11px] text-[#6D6E71]/80 mt-0.5">
                  Track tickets raised, closed, and in progress by selected week or month.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex flex-col">
                  <span className="text-[9px] text-gray-500 font-bold mb-0.5">View Type</span>
                  <select 
                    value={viewType}
                    onChange={(e) => handleViewTypeChange(e.target.value as 'Weekly' | 'Monthly')}
                    className="text-[11px] text-[#6D6E71] border border-gray-200 rounded-sm px-2 py-1 bg-white focus:outline-none focus:border-[#8BC53D]/50 cursor-pointer"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Weekly">Weekly</option>
                  </select>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] text-gray-500 font-bold mb-0.5">Period Range</span>
                  <select 
                    value={periodRange}
                    onChange={(e) => setPeriodRange(e.target.value)}
                    className="text-[11px] text-[#6D6E71] border border-gray-200 rounded-sm px-2 py-1 bg-white focus:outline-none focus:border-[#8BC53D]/50 cursor-pointer"
                  >
                    <option value="All">All {viewType === 'Weekly' ? 'Weeks' : 'Months'}</option>
                    {viewType === 'Weekly' ? (
                      <>
                        <option value="Week 1">Week 1</option>
                        <option value="Week 2">Week 2</option>
                        <option value="Week 3">Week 3</option>
                        <option value="Week 4">Week 4</option>
                        <option value="Week 5">Week 5</option>
                      </>
                    ) : (
                      <>
                        <option value="January">January</option>
                        <option value="February">February</option>
                        <option value="March">March</option>
                        <option value="April">April</option>
                        <option value="May">May</option>
                        <option value="June">June</option>
                      </>
                    )}
                  </select>
                </div>
              </div>
            </div>

            <div className="h-64 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activeChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="period" stroke="#6D6E71" fontSize={11} tickLine={false} />
                  <YAxis stroke="#6D6E71" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '2px', border: '1px solid #e1e1e1' }}
                    labelClassName="font-bold text-xs"
                    itemStyle={{ fontSize: '11px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="Tickets Raised" fill="#00B0F0" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="Tickets Closed" fill="#8BC53D" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="Tickets In Progress" fill="#F5A623" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Chart 2: Contract Segment */}
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-sans font-bold text-sm text-[#6D6E71] tracking-wider">
                  Contract Segment
                </h3>
                <p className="text-[11px] text-[#6D6E71]/80 mt-0.5">
                  Overview of contract renewal status by segment.
                </p>
              </div>
            </div>

            <div className="h-64 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={contractSegmentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {contractSegmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val: number) => `${val}%`}
                      contentStyle={{ backgroundColor: '#ffffff', borderRadius: '2px', border: '1px solid #e1e1e1' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-col justify-center space-y-3.5 pr-2 select-none">
                {contractSegmentData.map((segment, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: segment.color }} />
                    <span className="text-[11px] font-semibold text-[#6D6E71] leading-none">
                      {segment.name} — <span className="text-gray-900 font-extrabold">{segment.value}%</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Row 3: Department Wise Support Distribution */}
      <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 border-b border-gray-100 pb-2.5 gap-2">
          <div>
            <h3 className="font-sans font-bold text-sm text-[#6D6E71] tracking-wider">
              Department Wise Support Distribution
            </h3>
            <p className="text-[11px] text-[#6D6E71]/80 mt-0.5">
              Track ticket and task workload by department.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-[#6D6E71]">Filter Department:</span>
            <select 
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="text-[11px] text-[#6D6E71] border border-gray-200 rounded-sm px-2 py-1 bg-white focus:outline-none focus:border-[#8BC53D]/50 cursor-pointer"
            >
              <option value="Technical Support">Technical Support</option>
              <option value="Quality">Quality</option>
              <option value="Billing Query">Billing Query</option>
              <option value="Onboarding">Onboarding</option>
              <option value="Feature Request">Feature Request</option>
            </select>
          </div>
        </div>

        {/* Four Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5 select-none text-left">
          <div className="bg-[#476E2C]/5 border border-[#476E2C]/20 rounded-sm p-4 flex flex-col justify-between">
            <span className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Completion Rate</span>
            <span className="text-2xl font-extrabold text-[#476E2C] mt-2">{selectedDeptData.completionRate}</span>
          </div>
          <div className="bg-[#F5A623]/5 border border-[#F5A623]/25 rounded-sm p-4 flex flex-col justify-between">
            <span className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Total Pending</span>
            <span className="text-2xl font-extrabold text-[#F5A623] mt-2">{selectedDeptData.totalPending}</span>
          </div>
          <div className="bg-[#00B0F0]/5 border border-[#00B0F0]/20 rounded-sm p-4 flex flex-col justify-between">
            <span className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Tickets Assigned</span>
            <span className="text-2xl font-extrabold text-[#00B0F0] mt-2">{selectedDeptData.ticketsAssigned}</span>
          </div>
          <div className="bg-[#8BC53D]/5 border border-[#8BC53D]/25 rounded-sm p-4 flex flex-col justify-between">
            <span className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Tasks Assigned</span>
            <span className="text-2xl font-extrabold text-[#8BC53D] mt-2">{selectedDeptData.tasksAssigned}</span>
          </div>
        </div>

        {/* Grouped Bar Chart Comparing Tickets vs Tasks */}
        <div className="h-64 mt-4 select-none">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={departmentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="name" stroke="#6D6E71" fontSize={11} tickLine={false} />
              <YAxis stroke="#6D6E71" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '2px', border: '1px solid #e1e1e1' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="Tickets Assigned" fill="#00B0F0" radius={[2, 2, 0, 0]}>
                {departmentChartData.map((entry, index) => (
                  <Cell 
                    key={`cell-tickets-${index}`} 
                    fill="#00B0F0" 
                    fillOpacity={entry.name === selectedDept ? 1.0 : 0.35} 
                  />
                ))}
              </Bar>
              <Bar dataKey="Tasks Assigned" fill="#8BC53D" radius={[2, 2, 0, 0]}>
                {departmentChartData.map((entry, index) => (
                  <Cell 
                    key={`cell-tasks-${index}`} 
                    fill="#8BC53D" 
                    fillOpacity={entry.name === selectedDept ? 1.0 : 0.35} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Lists Section: Urgent Work Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Urgent Unresolved Tickets */}
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-5">
          <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2">
            <div>
              <h4 className="font-sans font-bold text-xs text-[#6D6E71] tracking-widest">
                Urgent Active Tickets
              </h4>
              <p className="text-[10px] text-[#6D6E71]/80 mt-0.5">
                High or critical priority technical support tasks.
              </p>
            </div>
            <button 
              onClick={() => onSelectView('tickets-all')}
              className="text-[10px] font-bold text-[#8BC53D] hover:text-[#476E2C]"
            >
              View All Tickets
            </button>
          </div>
          
          <div className="space-y-2">
            {urgentTickets.map(ticket => {
              const borderColors = {
                CRITICAL: 'border-l-[#EF3E20]',
                HIGH: 'border-l-[#F5A623]',
                MEDIUM: 'border-l-[#00B0F0]',
                LOW: 'border-l-[#6D6E71]'
              };
              const bgColors = {
                CRITICAL: 'bg-red-50/55',
                HIGH: 'bg-orange-50/55',
                MEDIUM: 'bg-blue-50/30',
                LOW: 'bg-gray-50/50'
              };
              return (
                <div 
                  key={ticket.id}
                  onClick={() => onSelectTicket(ticket)}
                  className={`border border-[#6D6E71]/10 ${borderColors[ticket.priority]} border-l-4 ${bgColors[ticket.priority]} hover:border-[#6D6E71]/30 rounded-sm p-3 flex items-start justify-between cursor-pointer transition-all`}
                >
                  <div className="min-w-0 pr-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-[10px] font-extrabold text-[#6D6E71]">
                        {ticket.id}
                      </span>
                      <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-sm tracking-wide bg-white border border-gray-200">
                        {ticket.priority === 'CRITICAL' ? 'Critical' : ticket.priority === 'HIGH' ? 'High' : ticket.priority === 'MEDIUM' ? 'Medium' : 'Low'}
                      </span>
                      <span className="text-[9px] text-[#6D6E71] truncate">
                        {ticket.companyName}
                      </span>
                    </div>
                    <h5 className="font-sans text-xs text-slate-800 font-bold truncate">
                      {ticket.subject}
                    </h5>
                    <p className="text-[10px] text-gray-500 truncate mt-0.5">
                      {ticket.description}
                    </p>
                  </div>
                  <div className="text-right flex flex-col justify-between h-11 items-end shrink-0">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm ${
                      ticket.status === 'Escalated' ? 'bg-[#EF3E20] text-white' :
                      ticket.status === 'Pending' ? 'bg-[#FFF4B8] text-[#F5A623]' :
                      ticket.status === 'In Progress' ? 'bg-[#00B0F0]/10 text-[#00B0F0] border border-[#00B0F0]/20' :
                      'bg-[#C9E4A4]/30 text-[#476E2C]'
                    }`}>
                      {ticket.status}
                    </span>
                    <span className="text-[9px] font-mono text-[#6D6E71]/80 mt-1">
                      SLA: {ticket.slaPercent}% left
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Current Active Tasks */}
        <div className="bg-white border border-[#6D6E71]/20 rounded-sm p-5">
          <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2">
            <div>
              <h4 className="font-sans font-bold text-xs text-[#6D6E71] tracking-widest">
                Outstanding Tasks
              </h4>
              <p className="text-[10px] text-[#6D6E71]/80 mt-0.5">
                Critical execution tasks currently on rotation.
              </p>
            </div>
            <button 
              onClick={() => onSelectView('tasks-my')}
              className="text-[10px] font-bold text-[#8BC53D] hover:text-[#476E2C]"
            >
              View All Tasks
            </button>
          </div>

          <div className="space-y-2">
            {activeTasks.map(task => {
              const priorityTextColor = {
                Critical: 'text-[#EF3E20] bg-red-50 border border-[#EF3E20]/20',
                High: 'text-[#F5A623] bg-orange-50 border border-[#F5A623]/20',
                Medium: 'text-[#00B0F0] bg-[#00B0F0]/10 border border-[#00B0F0]/20',
                Low: 'text-[#6D6E71] bg-gray-50 border border-gray-200'
              };

              return (
                <div 
                  key={task.id}
                  className="border border-[#6D6E71]/10 bg-white hover:border-[#6D6E71]/30 rounded-sm p-3 flex items-center justify-between"
                >
                  <div className="min-w-0 pr-4 flex items-center gap-3">
                    <div className="pt-0.5">
                      <Clock className="w-4 h-4 text-[#6D6E71]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono text-[9px] font-bold text-[#6D6E71] bg-slate-100 px-1 rounded-sm">
                          {task.id}
                        </span>
                        <span className={`text-[8px] font-extrabold px-1 rounded-sm ${priorityTextColor[task.priority]}`}>
                          {task.priority}
                        </span>
                        <span className="text-[9px] font-bold text-[#6D6E71]/85">
                          {task.assignedUser}
                        </span>
                      </div>
                      <p className="font-sans text-xs font-bold text-gray-800 truncate">
                        {task.name}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-mono font-bold text-slate-500">
                      Due: {task.dueDate === '2026-06-18' ? 'Today' : task.dueDate}
                    </span>
                    <p className="text-[9px] font-extrabold text-[#6D6E71]/80 mt-1">
                      Status: {task.status}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
