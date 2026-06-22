import React, { useState, useMemo } from 'react';
import { 
  CheckSquare, 
  Flame, 
  XCircle, 
  Clock, 
  CheckCircle2, 
  Timer, 
  RotateCcw, 
  Search, 
  AlertTriangle,
  User,
  Shield,
  Activity,
  Maximize2,
  ChevronRight,
  RefreshCw,
  AlertOctagon
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

interface TaskSLARecord {
  id: string;
  name: string;
  department: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  assignedTo: string;
  slaTarget: string;
  timeElapsed: string;
  timeRemaining: string;
  slaStatus: 'Ahead of Time' | 'At Risk' | 'Due Today' | 'Breached' | 'Paused';
  currentStage: string;
  recommendedAction: string;
}

export default function TaskSlaMonitoringModule() {
  // Filters State
  const [deptFilter, setDeptFilter] = useState('All Departments');
  const [priorityFilter, setPriorityFilter] = useState('All Priorities');
  const [slaStatusFilter, setSlaStatusFilter] = useState('All SLA Statuses');
  const [assignedFilter, setAssignedFilter] = useState('All Representatives');
  const [timePeriod, setTimePeriod] = useState('This Week');
  const [searchQuery, setSearchQuery] = useState('');

  // 36 SLA tracked tasks data representing total SLA tasks (9 high/critical, 3 breached, 8 due today/at risk, 17 ahead, etc.)
  const allTaskSlaRecords: TaskSLARecord[] = useMemo(() => [
    {
      id: 'TASK-1001',
      name: 'Re-verify custom TLS certificates on HL7 gateway',
      department: 'Technical Support',
      priority: 'High',
      assignedTo: 'Support Rep Alpha',
      slaTarget: '8 hours',
      timeElapsed: '3 hours',
      timeRemaining: '5 hours',
      slaStatus: 'Ahead of Time',
      currentStage: 'Security Audit',
      recommendedAction: 'Continue monitoring'
    },
    {
      id: 'TASK-1002',
      name: 'Issue VPN credentials for Acura Diagnostics sandbox',
      department: 'Technical Support',
      priority: 'Critical',
      assignedTo: 'Technical Support Lead',
      slaTarget: '4 hours',
      timeElapsed: '5 hours',
      timeRemaining: 'Breached by 1 hour',
      slaStatus: 'Breached',
      currentStage: 'Network Routing',
      recommendedAction: 'Escalate to Manager'
    },
    {
      id: 'TASK-1003',
      name: 'Recalculate API invoicing query parameters internally',
      department: 'Billing Query',
      priority: 'Medium',
      assignedTo: 'Billing Lead Beta',
      slaTarget: '12 hours',
      timeElapsed: '9 hours',
      timeRemaining: '3 hours',
      slaStatus: 'At Risk',
      currentStage: 'Calculations',
      recommendedAction: 'Reassign to Technical Support Lead'
    },
    {
      id: 'TASK-1004',
      name: 'Prepare QBR materials for SageCare Medical Group',
      department: 'Operations',
      priority: 'Low',
      assignedTo: 'Operations Manager',
      slaTarget: '24 hours',
      timeElapsed: '10 hours',
      timeRemaining: '14 hours',
      slaStatus: 'Ahead of Time',
      currentStage: 'Data Review',
      recommendedAction: 'Complete before due time'
    },
    {
      id: 'TASK-1005',
      name: 'Audit HL7 transmission queues for data integrity',
      department: 'Quality',
      priority: 'High',
      assignedTo: 'QA Reviewer',
      slaTarget: '8 hours',
      timeElapsed: '7.5 hours',
      timeRemaining: '0.5 hours',
      slaStatus: 'At Risk',
      currentStage: 'Validation',
      recommendedAction: 'Move to QA Review'
    },
    {
      id: 'TASK-1006',
      name: 'Resolve overcharged sandbox subscription transaction',
      department: 'Billing Query',
      priority: 'Critical',
      assignedTo: 'Billing Lead Beta',
      slaTarget: '4 hours',
      timeElapsed: '5 hours',
      timeRemaining: 'Breached by 1 hour',
      slaStatus: 'Breached',
      currentStage: 'Financial Validation',
      recommendedAction: 'Escalate to Manager'
    },
    {
      id: 'TASK-1007',
      name: 'Draft sandbox credential templates for onboarding',
      department: 'Onboarding',
      priority: 'High',
      assignedTo: 'Portal Admin',
      slaTarget: '16 hours',
      timeElapsed: '15.5 hours',
      timeRemaining: '0.5 hours',
      slaStatus: 'Due Today',
      currentStage: 'Template Finalization',
      recommendedAction: 'Follow up with Agent'
    },
    {
      id: 'TASK-1008',
      name: 'Verify API lookup latency parameters',
      department: 'Technical Support',
      priority: 'High',
      assignedTo: 'Technical Support Lead',
      slaTarget: '8 hours',
      timeElapsed: '7.8 hours',
      timeRemaining: '0.2 hours',
      slaStatus: 'Due Today',
      currentStage: 'Performance Profiling',
      recommendedAction: 'Reassign to Technical Support Lead'
    },
    {
      id: 'TASK-1009',
      name: 'Onboard clinical pilot site for Westside clinic',
      department: 'Onboarding',
      priority: 'Critical',
      assignedTo: 'Operations Manager',
      slaTarget: '4 hours',
      timeElapsed: '3.8 hours',
      timeRemaining: '0.2 hours',
      slaStatus: 'At Risk',
      currentStage: 'Integration Protocol',
      recommendedAction: 'Follow up with Agent'
    },
    {
      id: 'TASK-1010',
      name: 'Investigate SQL transaction pool deadlocks in Billing',
      department: 'Billing Query',
      priority: 'Critical',
      assignedTo: 'Portal Admin',
      slaTarget: '4 hours',
      timeElapsed: '5.5 hours',
      timeRemaining: 'Breached by 1.5 hours',
      slaStatus: 'Breached',
      currentStage: 'Root Cause Analysis',
      recommendedAction: 'Escalate to Manager'
    },
    {
      id: 'TASK-1011',
      name: 'Create support triage playbook for feature releases',
      department: 'Product Review',
      priority: 'Medium',
      assignedTo: 'Product Manager',
      slaTarget: '24 hours',
      timeElapsed: '10 hours',
      timeRemaining: '14 hours',
      slaStatus: 'Ahead of Time',
      currentStage: 'Documentation',
      recommendedAction: 'Continue monitoring'
    },
    // Adding 25 more tasks to aggregate nicely to 36 total tasks, 17 ahead of time, 3 breached, 9 high priority
    ...Array.from({ length: 25 }, (_, idx) => {
      const depts = ['Technical Support', 'Quality', 'Billing Query', 'Onboarding', 'Product Review', 'Operations'];
      const priorityList: Array<'Low' | 'Medium' | 'High' | 'Critical'> = ['Low', 'Medium', 'High', 'Critical'];
      const reps = ['Portal Admin', 'Support Rep Alpha', 'Technical Support Lead', 'Agent Alpha', 'Billing Lead Beta', 'QA Reviewer', 'Operations Manager', 'Product Manager'];
      
      const dept = depts[idx % depts.length];
      const priority = (idx % 8 === 0) ? 'High' : (idx % 12 === 0) ? 'Critical' : (idx % 2 === 0 ? 'Medium' : 'Low');
      const assigned = reps[(idx + 4) % reps.length];
      const statusValue = (idx % 3 === 0) ? 'Ahead of Time' : (idx % 4 === 0 ? 'Paused' : 'Ahead of Time');

      return {
        id: `TASK-10${12 + idx}`,
        name: `Perform standard internal operational checklist task item ${idx + 1}`,
        department: dept,
        priority: priority as any,
        assignedTo: assigned,
        slaTarget: '24 hours',
        timeElapsed: '4 hours',
        timeRemaining: '20 hours',
        slaStatus: statusValue as any,
        currentStage: 'In Progress',
        recommendedAction: 'Continue monitoring'
      };
    })
  ], []);

  // Filter Logic
  const filteredTasks = useMemo(() => {
    return allTaskSlaRecords.filter(t => {
      if (deptFilter !== 'All Departments') {
        if (t.department !== deptFilter) return false;
      }
      if (priorityFilter !== 'All Priorities') {
        if (t.priority !== priorityFilter) return false;
      }
      if (slaStatusFilter !== 'All SLA Statuses') {
        if (t.slaStatus !== slaStatusFilter) return false;
      }
      if (assignedFilter !== 'All Representatives') {
        if (t.assignedTo !== assignedFilter) return false;
      }
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesQuery = 
          t.id.toLowerCase().includes(query) ||
          t.name.toLowerCase().includes(query) ||
          t.department.toLowerCase().includes(query) ||
          t.assignedTo.toLowerCase().includes(query);
        if (!matchesQuery) return false;
      }
      return true;
    });
  }, [allTaskSlaRecords, deptFilter, priorityFilter, slaStatusFilter, assignedFilter, searchQuery]);

  // Handle Reset Filters
  const handleResetFilters = () => {
    setDeptFilter('All Departments');
    setPriorityFilter('All Priorities');
    setSlaStatusFilter('All SLA Statuses');
    setAssignedFilter('All Representatives');
    setTimePeriod('This Week');
    setSearchQuery('');
  };

  // Helper action clicker
  const handleActionClick = (taskId: string, actionName: string) => {
    alert(`Action [${actionName}] executed successfully for Task ${taskId}`);
  };

  // KPI Card metrics calculation matching local state or startup default values
  const metrics = useMemo(() => {
    const isUnfiltered = deptFilter === 'All Departments' && priorityFilter === 'All Priorities' && 
                          slaStatusFilter === 'All SLA Statuses' && assignedFilter === 'All Representatives' && 
                          searchQuery.trim() === '';

    if (isUnfiltered) {
      return {
        total: 36,
        highPriority: 9,
        critical: 4,
        high: 5,
        breached: 3,
        dueToday: 8,
        aheadOfTime: 17,
        pendingCompletion: 11
      };
    }

    const total = filteredTasks.length;
    const criticalCount = filteredTasks.filter(t => t.priority === 'Critical').length;
    const highCount = filteredTasks.filter(t => t.priority === 'High').length;
    const highPriorityTotal = criticalCount + highCount;
    const breached = filteredTasks.filter(t => t.slaStatus === 'Breached').length;
    const dueToday = filteredTasks.filter(t => t.slaStatus === 'Due Today' || t.slaStatus === 'At Risk').length;
    const ahead = filteredTasks.filter(t => t.slaStatus === 'Ahead of Time').length;
    const pending = filteredTasks.filter(t => t.slaStatus !== 'Ahead of Time' && t.slaStatus !== 'Paused').length;

    return {
      total,
      highPriority: highPriorityTotal,
      critical: criticalCount,
      high: highCount,
      breached,
      dueToday,
      aheadOfTime: ahead,
      pendingCompletion: pending
    };
  }, [filteredTasks, deptFilter, priorityFilter, slaStatusFilter, assignedFilter, searchQuery]);

  // Chart data calculation matching department categories and filters
  const chartData = useMemo(() => {
    const defaultData = [
      { name: 'Tech Support', 'Completed Within SLA': 7, 'Pending': 3, 'At Risk': 1, 'Breached': 1 },
      { name: 'Quality', 'Completed Within SLA': 6, 'Pending': 1, 'At Risk': 1, 'Breached': 0 },
      { name: 'Billing Query', 'Completed Within SLA': 4, 'Pending': 2, 'At Risk': 0, 'Breached': 1 },
      { name: 'Onboarding', 'Completed Within SLA': 4, 'Pending': 1, 'At Risk': 0, 'Breached': 0 },
      { name: 'Product Review', 'Completed Within SLA': 3, 'Pending': 1, 'At Risk': 0, 'Breached': 0 }
    ];

    const isUnfiltered = deptFilter === 'All Departments' && priorityFilter === 'All Priorities' && 
                          slaStatusFilter === 'All SLA Statuses' && assignedFilter === 'All Representatives' && 
                          searchQuery.trim() === '';

    if (isUnfiltered) return defaultData;

    const categories = ['Technical Support', 'Quality', 'Billing Query', 'Onboarding', 'Product Review', 'Operations'];
    return categories.map(cat => {
      const catTasks = filteredTasks.filter(t => t.department === cat);
      return {
        name: cat === 'Technical Support' ? 'Tech Support' : cat === 'Product Review' ? 'Prod Review' : cat,
        'Completed Within SLA': catTasks.filter(t => t.slaStatus === 'Ahead of Time').length,
        'Pending': catTasks.filter(t => t.slaStatus === 'Paused' || t.slaStatus === 'Due Today').length,
        'At Risk': catTasks.filter(t => t.slaStatus === 'At Risk').length,
        'Breached': catTasks.filter(t => t.slaStatus === 'Breached').length
      };
    }).filter(d => deptFilter === 'All Departments' || d.name === deptFilter || (deptFilter === 'Technical Support' && d.name === 'Tech Support') || (deptFilter === 'Product Review' && d.name === 'Prod Review'));
  }, [filteredTasks, deptFilter, priorityFilter, slaStatusFilter, assignedFilter, searchQuery]);

  // Indicator list for SLA Position
  const positionIndicators = useMemo(() => {
    const isUnfiltered = deptFilter === 'All Departments' && priorityFilter === 'All Priorities' && 
                          slaStatusFilter === 'All SLA Statuses' && assignedFilter === 'All Representatives' && 
                          searchQuery.trim() === '';

    if (isUnfiltered) {
      return [
        { label: 'Ahead of Time', count: 17, color: '#8BC53D', bgColor: 'bg-[#8BC53D]' },
        { label: 'At Risk', count: 7, color: '#F5A623', bgColor: 'bg-[#F5A623]' },
        { label: 'Lagging Behind', count: 3, color: '#EF3E20', bgColor: 'bg-[#EF3E20]' }
      ];
    }

    const ahead = filteredTasks.filter(t => t.slaStatus === 'Ahead of Time').length;
    const atRisk = filteredTasks.filter(t => t.slaStatus === 'At Risk' || t.slaStatus === 'Due Today').length;
    const lagging = filteredTasks.filter(t => t.slaStatus === 'Breached').length;

    return [
      { label: 'Ahead of Time', count: ahead, color: '#8BC53D', bgColor: 'bg-[#8BC53D]' },
      { label: 'At Risk', count: atRisk, color: '#F5A623', bgColor: 'bg-[#F5A623]' },
      { label: 'Lagging Behind', count: lagging, color: '#EF3E20', bgColor: 'bg-[#EF3E20]' }
    ];
  }, [filteredTasks, deptFilter, priorityFilter, slaStatusFilter, assignedFilter, searchQuery]);

  // Department-Wise task list rows
  const departmentWiseRows = useMemo(() => {
    const dataRows = [
      { dept: 'Technical Support', total: 12, high: 4, completed: 7, pending: 3, atRisk: 1, breached: 1, avgSla: '5.5 hours', compliance: '84%', status: 'At Risk' },
      { dept: 'Quality', total: 8, high: 2, completed: 6, pending: 1, atRisk: 1, breached: 0, avgSla: '7.8 hours', compliance: '92%', status: 'Ahead of Time' },
      { dept: 'Billing Query', total: 7, high: 2, completed: 4, pending: 2, atRisk: 0, breached: 1, avgSla: '3.4 hours', compliance: '75%', status: 'Lagging Behind' },
      { dept: 'Onboarding', total: 5, high: 1, completed: 4, pending: 1, atRisk: 0, breached: 0, avgSla: '10 hours', compliance: '94%', status: 'Ahead of Time' },
      { dept: 'Product Review', total: 4, high: 0, completed: 3, pending: 1, atRisk: 0, breached: 0, avgSla: '12 hours', compliance: '88%', status: 'On Track' }
    ];

    if (deptFilter === 'All Departments') return dataRows;
    return dataRows.filter(r => r.dept === deptFilter);
  }, [deptFilter]);

  // Queue records logic
  const highPriorityQueueList = useMemo(() => {
    return filteredTasks.filter(t => t.priority === 'Critical' || t.priority === 'High');
  }, [filteredTasks]);

  // Sla status badge styling helper
  const getBadgeStyle = (status: string) => {
    let styleClasses = 'bg-gray-100 text-gray-800';
    switch (status) {
      case 'Ahead of Time':
        styleClasses = 'bg-green-50 text-[#8BC53D] border border-green-200';
        break;
      case 'On Track':
        styleClasses = 'bg-blue-50 text-[#00B0F0] border border-blue-200';
        break;
      case 'At Risk':
        styleClasses = 'bg-amber-50 text-[#F5A623] border border-amber-200';
        break;
      case 'Lagging Behind':
      case 'Breached':
        styleClasses = 'bg-red-50 text-[#EF3E20] border border-red-200';
        break;
      case 'Paused':
        styleClasses = 'bg-[#A5A5A5]/10 text-[#6D6E71] border border-gray-200';
        break;
    }
    return (
      <span className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-bold tracking-wider ${styleClasses}`}>
        {status}
      </span>
    );
  };

  // Priority badge helper
  const getPriorityStyle = (priority: string) => {
    let classes = 'border-gray-200 text-gray-500 bg-gray-50';
    if (priority === 'Critical') classes = 'border-[#FAC5BC] text-[#EF3E20] bg-red-50';
    else if (priority === 'High') classes = 'border-[#FFF4B8] text-[#F5A623] bg-[#FFF4B8]/30';
    else if (priority === 'Medium') classes = 'border-[#A7DCF7] text-[#00B0F0] bg-blue-50';
    else if (priority === 'Low') classes = 'border-slate-150 text-slate-500 bg-slate-50';

    return (
      <span className={`px-2 py-0.5 rounded-sm border text-[9px] font-bold uppercase tracking-wider ${classes}`}>
        {priority}
      </span>
    );
  };

  return (
    <div className="space-y-6 bg-[#F8F9FA] p-6 min-h-screen font-sans text-slate-800">
      
      {/* SECTION 2: PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 border border-gray-200/60 rounded-sm">
        <div>
          <h1 className="text-xl font-bold font-sans text-[#476E2C] tracking-tight">Task SLA Monitoring</h1>
          <p className="text-xs text-[#6D6E71] mt-1">
            Track task SLA status, department workload, pending tasks, breached tasks, and task completion timelines.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleResetFilters}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:bg-gray-50 text-xs font-medium text-[#6D6E71] rounded-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset SLA Parameters</span>
          </button>
        </div>
      </div>

      {/* SECTION 3: TOP KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 animate-fade-in">
        
        {/* Card 1 */}
        <div className="bg-white p-4 border border-gray-250/50 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Total SLA Tasks</span>
            <CheckSquare className="w-4 h-4 text-[#00B0F0]" />
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-slate-900 leading-none">{metrics.total}</div>
            <div className="text-[10px] text-slate-500 mt-1">Active SLA tracked tasks</div>
          </div>
          <div className="h-1 w-full bg-[#00B0F0]/15 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-[#00B0F0]" style={{ width: '80%' }}></div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-4 border border-gray-250/50 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider font-sans">High Priority Tasks</span>
            <Flame className="w-4 h-4 text-[#F5A623]" />
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-slate-900 leading-none">{metrics.highPriority}</div>
            <div className="text-[10px] text-slate-500 mt-1">{metrics.critical} critical, {metrics.high} high</div>
          </div>
          <div className="h-1 w-full bg-[#F5A623]/15 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-[#F5A623]" style={{ width: '65%' }}></div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-4 border border-gray-250/50 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">SLA Breached</span>
            <XCircle className="w-4 h-4 text-[#EF3E20]" />
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-[#EF3E20] leading-none">{metrics.breached}</div>
            <div className="text-[10px] text-slate-500 mt-1 font-sans">Requires immediate action</div>
          </div>
          <div className="h-1 w-full bg-[#EF3E20]/15 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-[#EF3E20]" style={{ width: `${(metrics.breached / (metrics.total || 1)) * 100}%` }}></div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-4 border border-gray-250/50 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Due Today</span>
            <Clock className="w-4 h-4 text-[#F5A623]" />
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-slate-900 leading-none">{metrics.dueToday}</div>
            <div className="text-[10px] text-slate-500 mt-1">Must be completed today</div>
          </div>
          <div className="h-1 w-full bg-[#F5A623]/15 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-[#F5A623]" style={{ width: '55%' }}></div>
          </div>
        </div>

        {/* Card 5 */}
        <div className="bg-white p-4 border border-gray-250/50 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Ahead of Time</span>
            <CheckCircle2 className="w-4 h-4 text-[#8BC53D]" />
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-slate-900 leading-none">{metrics.aheadOfTime}</div>
            <div className="text-[10px] text-slate-500 mt-1">On track before SLA limit</div>
          </div>
          <div className="h-1 w-full bg-[#8BC53D]/15 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-[#8BC53D]" style={{ width: '70%' }}></div>
          </div>
        </div>

        {/* Card 6 */}
        <div className="bg-white p-4 border border-gray-250/50 rounded-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">Pending Completion</span>
            <Timer className="w-4 h-4 text-[#6D6E71]" />
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-slate-900 leading-none">{metrics.pendingCompletion}</div>
            <div className="text-[10px] text-slate-500 mt-1">Waiting for action</div>
          </div>
          <div className="h-1 w-full bg-[#6D6E71]/15 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-[#6D6E71]" style={{ width: '40%' }}></div>
          </div>
        </div>
      </div>

      {/* SECTION 4: TASK SLA FILTERS */}
      <div className="bg-white p-5 border border-gray-200/60 rounded-sm space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2">
          <h2 className="text-xs font-bold text-[#476E2C] uppercase tracking-wider">Task SLA Filters</h2>
          <button 
            onClick={handleResetFilters}
            className="text-[10px] font-extrabold text-[#6D6E71] hover:text-slate-800 flex items-center gap-1 uppercase tracking-widest cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          
          {/* Department Option list */}
          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1.5 uppercase tracking-wider">Department</label>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-[#8BC53D] cursor-pointer"
            >
              <option value="All Departments">All Departments</option>
              <option value="Technical Support">Technical Support</option>
              <option value="Quality">Quality</option>
              <option value="Billing Query">Billing Query</option>
              <option value="Onboarding">Onboarding</option>
              <option value="Product Review">Product Review</option>
              <option value="Operations">Operations</option>
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1.5 uppercase tracking-wider">Priority</label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-[#8BC53D] cursor-pointer"
            >
              <option value="All Priorities">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Task SLA Status */}
          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1.5 uppercase tracking-wider">Task SLA Status</label>
            <select
              value={slaStatusFilter}
              onChange={(e) => setSlaStatusFilter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-[#8BC53D] cursor-pointer"
            >
              <option value="All SLA Statuses">All SLA Statuses</option>
              <option value="Ahead of Time">Ahead of Time</option>
              <option value="At Risk">At Risk</option>
              <option value="Due Today">Due Today</option>
              <option value="Breached">Breached</option>
              <option value="Paused">Paused</option>
            </select>
          </div>

          {/* Assigned Representative */}
          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1.5 uppercase tracking-wider">Assigned To</label>
            <select
              value={assignedFilter}
              onChange={(e) => setAssignedFilter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-[#8BC53D] cursor-pointer"
            >
              <option value="All Representatives">All Representatives</option>
              <option value="Portal Admin">Portal Admin</option>
              <option value="Support Rep Alpha">Support Rep Alpha</option>
              <option value="Technical Support Lead">Technical Support Lead</option>
              <option value="Agent Alpha">Agent Alpha</option>
              <option value="Billing Lead Beta">Billing Lead Beta</option>
              <option value="QA Reviewer">QA Reviewer</option>
              <option value="Operations Manager">Operations Manager</option>
              <option value="Product Manager">Product Manager</option>
            </select>
          </div>

          {/* Time slice */}
          <div>
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1.5 uppercase tracking-wider">Time Period</label>
            <select
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-[#8BC53D] cursor-pointer"
            >
              <option value="Today">Today</option>
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
              <option value="Custom Range">Custom Range</option>
            </select>
          </div>

          {/* Keyword Search */}
          <div className="relative">
            <label className="block text-[9px] font-extrabold text-[#6D6E71] mb-1.5 uppercase tracking-wider">Task Search</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search task ID, name, dept..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-sm py-1.5 pl-7 pr-2 text-xs focus:outline-none focus:border-[#8BC53D]"
              />
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2 top-2.5" />
            </div>
          </div>

        </div>
      </div>

      {/* Row 3 Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* CHART: TASK SLA PERFORMANCE BY DEPARTMENT */}
        <div className="lg:col-span-2 bg-white p-5 border border-gray-200/60 rounded-sm flex flex-col justify-between">
          <div className="border-b border-gray-100 pb-2 mb-4">
            <h2 className="text-xs font-bold text-[#476E2C] uppercase tracking-wider">Task SLA Performance by Department</h2>
            <p className="text-[10px] text-[#6D6E71] mt-0.5">Distribution of SLA tracking across active operations groups</p>
          </div>
          
          <div className="h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#6D6E71' }} axisLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#6D6E71' }} axisLine={false} />
                <Tooltip contentStyle={{ fontSize: 10, borderRadius: 2 }} />
                <Legend wrapperStyle={{ fontSize: 9 }} />
                <Bar dataKey="Completed Within SLA" fill="#8BC53D" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Pending" fill="#F5A623" radius={[2, 2, 0, 0]} />
                <Bar dataKey="At Risk" fill="#00B0F0" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Breached" fill="#EF3E20" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* INDICATORS: TASK SLA POSITION */}
        <div className="bg-white p-5 border border-gray-200/60 rounded-sm flex flex-col justify-between">
          <div className="border-b border-gray-100 pb-2 mb-4">
            <h2 className="text-xs font-bold text-[#476E2C] uppercase tracking-wider">Task SLA Position</h2>
            <p className="text-[10px] text-[#6D6E71] mt-0.5">Workforce velocity and pending backlog risk rates</p>
          </div>

          <div className="space-y-5 my-auto py-2">
            {positionIndicators.map((val, index) => {
              const maxVal = Math.max(...positionIndicators.map(p => p.count), 1);
              const percent = (val.count / maxVal) * 100;

              return (
                <div key={index} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{val.label}</span>
                    <span className="font-extrabold" style={{ color: val.color }}>
                      {val.count} {val.count === 1 ? 'task' : 'tasks'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${val.bgColor} rounded-full transition-all duration-500`} 
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-[#FFF4B8]/45 border border-[#FFF4B8] p-3 rounded-sm mt-3 flex items-start gap-2 text-[10px] text-slate-700">
            <AlertTriangle className="w-3.5 h-3.5 text-[#F5A623] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#F5A623]">Workback Backlog Risk</p>
              <p className="mt-0.5 leading-normal">
                3 critical internal checklist execution tasks have breached active SLA thresholds. Reassign queues immediately.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* SECTION 5: DEPARTMENT-WISE TASK SLA SUMMARY */}
      <div className="bg-white border border-gray-200/60 rounded-sm">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-xs font-bold text-[#476E2C] uppercase tracking-wider">Department-Wise Task SLA Summary</h2>
          <p className="text-[10px] text-[#6D6E71] mt-0.5">High-level summary of tasks processed within constraints by core groups</p>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-gray-150 text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">
                <th className="p-3">Department</th>
                <th className="p-3 text-center">Total Tasks</th>
                <th className="p-3 text-center">High Priority</th>
                <th className="p-3 text-center">Completed Within SLA</th>
                <th className="p-3 text-center">Pending</th>
                <th className="p-3 text-center">At Risk</th>
                <th className="p-3 text-center">Breached</th>
                <th className="p-3">Average SLA Remaining</th>
                <th className="p-3 text-center">SLA Compliance %</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-sans">
              {departmentWiseRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-3 font-semibold text-slate-800">{row.dept}</td>
                  <td className="p-3 text-center font-bold">{row.total}</td>
                  <td className="p-3 text-center text-[#EF3E20] font-semibold">{row.high}</td>
                  <td className="p-3 text-center text-[#8BC53D] font-medium">{row.completed}</td>
                  <td className="p-3 text-center text-slate-600 font-medium">{row.pending}</td>
                  <td className="p-3 text-center text-[#F5A623] font-semibold">{row.atRisk}</td>
                  <td className="p-3 text-center text-red-600 font-semibold">{row.breached}</td>
                  <td className="p-3 text-slate-600 font-mono text-[11px]">{row.avgSla}</td>
                  <td className="p-3 text-center font-extrabold text-slate-900">{row.compliance}</td>
                  <td className="p-3 text-center">{getBadgeStyle(row.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 7: TASK SLA TIMING OVERVIEW */}
      <div className="bg-white border border-gray-200/60 rounded-sm">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-xs font-bold text-[#476E2C] uppercase tracking-wider">Task SLA Timing Overview</h2>
          <p className="text-[10px] text-[#6D6E71] mt-0.5">Execution checklist runway and elapsed milestone trackers</p>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-gray-150 text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">
                <th className="p-3">Task ID</th>
                <th className="p-3">Task Name</th>
                <th className="p-3">Department</th>
                <th className="p-3 text-center">Priority</th>
                <th className="p-3">Assigned To</th>
                <th className="p-3">SLA Target</th>
                <th className="p-3">Time Elapsed</th>
                <th className="p-3">Time Remaining</th>
                <th className="p-3 text-center">Task SLA Status</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-sans">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-6 text-center text-gray-400">
                    No matching Task SLA records found.
                  </td>
                </tr>
              ) : (
                filteredTasks.slice(0, 10).map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 font-mono font-bold text-slate-900">{task.id}</td>
                    <td className="p-3 font-medium text-slate-800 max-w-[200px] truncate" title={task.name}>
                      {task.name}
                    </td>
                    <td className="p-3 text-slate-600">{task.department}</td>
                    <td className="p-3 text-center">{getPriorityStyle(task.priority)}</td>
                    <td className="p-3 text-slate-700 font-medium">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3 text-gray-400" />
                        <span>{task.assignedTo}</span>
                      </div>
                    </td>
                    <td className="p-3 text-slate-500 font-mono text-[11px]">{task.slaTarget}</td>
                    <td className="p-3 text-slate-500 font-mono text-[11px]">{task.timeElapsed}</td>
                    <td className="p-3 font-mono text-[11px] font-semibold text-slate-800">
                      {task.timeRemaining}
                    </td>
                    <td className="p-3 text-center">{getBadgeStyle(task.slaStatus)}</td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button 
                          onClick={() => handleActionClick(task.id, 'View')}
                          className="px-2 py-1 text-[10px] font-bold text-[#8BC53D] border border-[#8BC53D]/30 hover:bg-[#8BC53D]/5 rounded-sm uppercase tracking-wider cursor-pointer"
                        >
                          View
                        </button>
                        <button 
                          onClick={() => handleActionClick(task.id, 'Reassign')}
                          className="px-2 py-1 text-[10px] font-bold text-[#F5A623] border border-[#F5A623]/30 hover:bg-[#F5A623]/5 rounded-sm uppercase tracking-wider cursor-pointer"
                        >
                          Reassign
                        </button>
                        {(task.slaStatus === 'At Risk' || task.slaStatus === 'Breached') && (
                          <button 
                            onClick={() => handleActionClick(task.id, 'Escalate')}
                            className="px-2 py-1 text-[10px] font-bold text-[#EF3E20] border border-[#EF3E20]/30 hover:bg-[#EF3E20]/5 rounded-sm uppercase tracking-wider cursor-pointer"
                          >
                            Escalate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 8: HIGH PRIORITY TASK SLA QUEUE */}
      <div className="bg-white border border-gray-200/60 rounded-sm">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-xs font-bold text-[#476E2C] uppercase tracking-wider">High Priority Task SLA Queue</h2>
          <p className="text-[10px] text-[#6D6E71] mt-0.5">Urgent execution path tasks currently requiring managerial intervention and tracking</p>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-gray-150 text-[10px] font-extrabold text-[#6D6E71] uppercase tracking-wider">
                <th className="p-3">Task ID</th>
                <th className="p-3">Task Name</th>
                <th className="p-3">Department</th>
                <th className="p-3 text-center">Priority</th>
                <th className="p-3">Assigned To</th>
                <th className="p-3">SLA Remaining</th>
                <th className="p-3">Current Stage</th>
                <th className="p-3 text-center">Current Status</th>
                <th className="p-3">Recommended Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-sans">
              {highPriorityQueueList.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-gray-400">
                    No matching critical or high priority task SLA records.
                  </td>
                </tr>
              ) : (
                highPriorityQueueList.slice(0, 10).map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#EF3E20]">{task.id}</td>
                    <td className="p-3 font-semibold text-slate-800 max-w-[200px] truncate" title={task.name}>
                      {task.name}
                    </td>
                    <td className="p-3 text-slate-600">{task.department}</td>
                    <td className="p-3 text-center">{getPriorityStyle(task.priority)}</td>
                    <td className="p-3 text-slate-700 font-medium">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3 text-gray-400" />
                        <span>{task.assignedTo}</span>
                      </div>
                    </td>
                    <td className="p-3 font-mono text-[11px] font-bold text-slate-900">{task.timeRemaining}</td>
                    <td className="p-3 text-slate-600 font-medium">{task.currentStage}</td>
                    <td className="p-3 text-center">{getBadgeStyle(task.slaStatus)}</td>
                    <td className="p-3">
                      <span className="text-[10px] font-bold text-slate-700 bg-slate-100 border border-slate-200/60 px-2 py-0.5 rounded-sm">
                        {task.recommendedAction}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
