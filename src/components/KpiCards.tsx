import React from 'react';
import { Ticket, Task, Company, Contract } from '../types';
import { 
  Clock, 
  FileWarning, 
  Calendar, 
  Heart, 
  DollarSign,
  TrendingDown,
  ShieldAlert,
  ListTodo,
  Inbox
} from 'lucide-react';

interface KpiCardsProps {
  tickets: Ticket[];
  tasks: Task[];
  companies: Company[];
  contracts: Contract[];
  isDashboard?: boolean;
  isTicketsAllPage?: boolean;
}

export default function KpiCards({ tickets, tasks, companies, contracts, isDashboard, isTicketsAllPage }: KpiCardsProps) {
  // Derive dynamic metrics
  const openTickets = tickets.filter(t => t.status !== 'Closed').length;
  
  // Avg SLA Compliance (tickets with slaPercent)
  const ticketsWithSLA = tickets.filter(t => t.status !== 'Closed');
  const slaAvg = ticketsWithSLA.length 
    ? Math.round(ticketsWithSLA.reduce((acc, t) => acc + t.slaPercent, 0) / ticketsWithSLA.length) 
    : 100;

  // Contracts Expiring (those expiring in 30, 60 or 90 days)
  const expiringContractsCount = contracts.filter(c => c.status === 'Active' && c.renewalStatus !== 'Active').length;

  // Tasks due today (2026-06-18 context)
  const tasksDueTodayCount = tasks.filter(t => t.status !== 'Completed' && t.dueDate === '2026-06-18').length;

  // Avg customer health score
  const avgHealth = companies.length 
    ? Math.round(companies.reduce((acc, c) => acc + c.healthScore, 0) / companies.length) 
    : 80;

  // Total annual recurring revenue
  const totalARR = contracts.reduce((acc, c) => acc + c.contractValue, 0);

  // Format currencies nicely
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const kpis = isTicketsAllPage ? [
    {
      label: 'Total Tickets',
      value: 48,
      icon: Inbox,
      color: 'text-[#00B0F0]',
      bgColor: 'bg-[#00B0F0]/10',
      borderColor: 'border-[#00B0F0]/20',
      subtitle: '32 active, 16 closed'
    },
    {
      label: 'Urgent Tickets',
      value: 6,
      icon: ShieldAlert,
      color: 'text-[#EF3E20]',
      bgColor: 'bg-red-50',
      borderColor: 'border-[#EF3E20]/20',
      subtitle: '3 critical, 3 high priority'
    },
    {
      label: 'Ticket Completion Rate',
      value: '76%',
      icon: ListTodo,
      color: 'text-[#8BC53D]',
      bgColor: 'bg-[#8BC53D]/10',
      borderColor: 'border-[#8BC53D]/20',
      subtitle: '16 closed of 21 completed targets'
    },
    {
      label: 'Open Tickets',
      value: 4,
      icon: ShieldAlert,
      color: 'text-[#F5A623]',
      bgColor: 'bg-orange-50',
      borderColor: 'border-[#F5A623]/20',
      subtitle: '1 critical outage'
    },
    {
      label: 'SLA Compliance %',
      value: '55%',
      icon: Clock,
      color: 'text-[#EF3E20]',
      bgColor: 'bg-red-50',
      borderColor: 'border-[#EF3E20]/20',
      subtitle: 'Below target 90%'
    },
    {
      label: 'Contracts Expiring',
      value: 4,
      icon: FileWarning,
      color: 'text-[#F5A623]',
      bgColor: 'bg-orange-50',
      borderColor: 'border-[#F5A623]/20',
      subtitle: '2 due within 30 days'
    }
  ] : [
    {
      label: 'Open Tickets',
      value: openTickets,
      icon: ShieldAlert,
      color: 'text-[#EF3E20]',
      bgColor: 'bg-red-50',
      borderColor: 'border-[#EF3E20]/20',
      subtitle: `${tickets.filter(t => t.priority === 'CRITICAL' && t.status !== 'Closed').length} Critical Outages`
    },
    {
      label: 'SLA Compliance %',
      value: `${slaAvg}%`,
      icon: Clock,
      color: 'text-[#8BC53D]',
      bgColor: 'bg-[#8BC53D]/10',
      borderColor: 'border-[#8BC53D]/20',
      subtitle: slaAvg < 85 ? 'Below Target (90%)' : 'SLA Target Exceeded'
    },
    {
      label: 'Contracts Expiring',
      value: expiringContractsCount,
      icon: FileWarning,
      color: 'text-[#F5A623]',
      bgColor: 'bg-orange-50',
      borderColor: 'border-[#F5A623]/20',
      subtitle: `${contracts.filter(c => c.renewalStatus === '30 Days').length} due within 30 days`
    },
    {
      label: 'Tasks Due Today',
      value: tasksDueTodayCount,
      icon: ListTodo,
      color: 'text-[#00B0F0]',
      bgColor: 'bg-[#00B0F0]/10',
      borderColor: 'border-[#00B0F0]/20',
      subtitle: `${tasks.filter(t => t.status === 'In Progress').length} tasks in progress`
    },
    isDashboard ? {
      label: 'Total Tickets',
      value: 48,
      icon: Inbox,
      color: 'text-[#00B0F0]',
      bgColor: 'bg-[#00B0F0]/10',
      borderColor: 'border-[#00B0F0]/20',
      subtitle: '32 open, 16 closed'
    } : {
      label: 'Customer Health',
      value: `${avgHealth}/100`,
      icon: Heart,
      color: avgHealth < 70 ? 'text-[#EF3E20]' : avgHealth < 85 ? 'text-[#F5A623]' : 'text-[#8BC53D]',
      bgColor: avgHealth < 70 ? 'bg-red-50' : avgHealth < 85 ? 'bg-orange-50' : 'bg-[#8BC53D]/10',
      borderColor: 'border-[#6D6E71]/20',
      subtitle: `${companies.filter(c => c.healthScore < 60).length} at Churn Risk`
    },
    isDashboard ? {
      label: 'Total Tasks',
      value: 26,
      icon: ListTodo,
      color: 'text-[#8BC53D]',
      bgColor: 'bg-[#8BC53D]/10',
      borderColor: 'border-[#8BC53D]/20',
      subtitle: '14 pending, 12 completed'
    } : {
      label: 'Contract Value / ARR',
      value: formatCurrency(totalARR),
      icon: DollarSign,
      color: 'text-[#476E2C]',
      bgColor: 'bg-[#476E2C]/10',
      borderColor: 'border-[#476E2C]/20',
      subtitle: `${contracts.filter(c => c.status === 'Active').length} Active Accounts`
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 select-none">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <div 
            key={idx} 
            className={`bg-white border ${kpi.borderColor} rounded-sm p-4 flex flex-col justify-between transition-all`}
          >
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-extrabold text-[#6D6E71] tracking-widest">
                {kpi.label}
              </span>
              <div className={`p-1.5 rounded-sm ${kpi.bgColor} ${kpi.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            
            <div className="mt-2">
              <span className="font-sans font-extrabold text-2xl text-[#6D6E71]">
                {kpi.value}
              </span>
              <p className="text-[10px] text-[#6D6E71]/80 mt-1 font-semibold">
                {kpi.subtitle}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
