import React from 'react';
import { 
  LayoutDashboard, 
  Ticket, 
  CheckSquare, 
  Users, 
  FileText, 
  ShieldAlert, 
  Eye, 
  User, 
  Sliders, 
  BarChart3, 
  LogOut, 
  ListTodo, 
  Kanban,
  Building2,
  Contact2,
  TrendingUp,
  Heart,
  CalendarDays,
  FileSpreadsheet,
  Settings,
  ShieldCheck,
  Zap,
  Activity,
  Clock,
  Bell
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  onLogout: () => void;
  currentUser?: { name: string; role: string; email: string };
}

export default function Sidebar({ currentView, setView, onLogout, currentUser }: SidebarProps) {
  const activeUser = currentUser || { name: 'Harshal Pawar', role: 'Portal Administrator', email: 'pawarharshal2110@gmail.com' };

  const getInitials = (na: string) => {
    return na.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  // Determine dynamic navigation groups depending on active role:
  let navigationItems: Array<{ group: string; items: Array<{ id: string; label: string; icon: React.ComponentType<any> }> }> = [];

  const role = activeUser.role;

  if (role === 'Portal Administrator') {
    navigationItems = [
      {
        group: 'Dashboard',
        items: [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        ]
      },
      {
        group: 'Ticket Management',
        items: [
          { id: 'tickets-all', label: 'All Tickets', icon: Ticket },
          { id: 'tickets-sla', label: 'SLA Monitoring', icon: Activity },
        ]
      },
      {
        group: 'Task Management',
        items: [
          { id: 'tasks-my', label: 'My Tasks', icon: ListTodo },
          { id: 'tasks-sla', label: 'Task SLA Monitoring', icon: Activity },
        ]
      },
      {
        group: 'CRM Operations',
        items: [
          { id: 'crm-contacts', label: 'CRM Contacts', icon: Contact2 },
          { id: 'crm-companies', label: 'CRM Companies', icon: Building2 },
          { id: 'crm-opportunities', label: 'Opportunities', icon: TrendingUp },
        ]
      },
      {
        group: 'Contracts',
        items: [
          { id: 'contracts-active', label: 'Active Contracts', icon: FileText },
          { id: 'contracts-renewals', label: 'Renewals', icon: FileSpreadsheet },
          { id: 'contracts-approvals', label: 'Approvals', icon: ShieldCheck },
        ]
      },
      {
        group: 'Customer Success',
        items: [
          { id: 'cs-health', label: 'Health Scores', icon: Heart },
          { id: 'cs-qbr', label: 'QBR Management', icon: CalendarDays },
          { id: 'cs-surveys', label: 'Surveys', icon: FileSpreadsheet },
        ]
      },
      {
        group: 'Reports Output',
        items: [
          { id: 'reports-exec', label: 'Executive Dashboard', icon: BarChart3 },
          { id: 'reports-support', label: 'Support Dashboard', icon: BarChart3 },
          { id: 'reports-contract', label: 'Contract Dashboard', icon: BarChart3 },
        ]
      },
      {
        group: 'Administration',
        items: [
          { id: 'admin-users', label: 'Users', icon: Users },
          { id: 'admin-roles', label: 'Roles', icon: Sliders },
          { id: 'admin-rules', label: 'SLA Rules', icon: Settings },
          { id: 'admin-workflows', label: 'Workflows', icon: Zap },
        ]
      }
    ];
  } else if (role === 'Administrator') {
    navigationItems = [
      {
        group: 'Dashboard',
        items: [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        ]
      },
      {
        group: 'Ticket Management',
        items: [
          { id: 'tickets-all', label: 'All Tickets', icon: Ticket },
          { id: 'tickets-my', label: 'My Tickets', icon: User },
          { id: 'tickets-escalated', label: 'Escalated Tickets', icon: ShieldAlert },
          { id: 'tickets-sla', label: 'SLA Monitoring', icon: Activity },
        ]
      },
      {
        group: 'Task Management',
        items: [
          { id: 'tasks-team', label: 'Team Tasks', icon: Users },
          { id: 'tasks-kanban', label: 'Kanban Board', icon: Kanban },
        ]
      },
      {
        group: 'Client CRM',
        items: [
          { id: 'crm-contacts', label: 'Contacts', icon: Contact2 },
          { id: 'crm-companies', label: 'Companies', icon: Building2 },
        ]
      },
      {
        group: 'Administration',
        items: [
          { id: 'admin-users', label: 'Users', icon: Users },
          { id: 'admin-roles', label: 'Categories', icon: Sliders },
        ]
      },
      {
        group: 'Metrics Reports',
        items: [
          { id: 'reports-exec', label: 'Reports', icon: BarChart3 },
        ]
      }
    ];
  } else if (role === 'Technical Support') {
    navigationItems = [
      {
        group: 'Dashboard',
        items: [
          { id: 'tech-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        ]
      },
      {
        group: 'Incident Queue',
        items: [
          { id: 'tech-assigned', label: 'Assigned Tickets', icon: Ticket },
          { id: 'tech-queue', label: 'Technical Queue', icon: Zap },
          { id: 'tech-resolved', label: 'Resolved Tickets', icon: ShieldCheck },
        ]
      },
      {
        group: 'Personal Checklists',
        items: [
          { id: 'tech-tasks', label: 'My Tasks', icon: ListTodo },
        ]
      },
      {
        group: 'Clinical Library',
        items: [
          { id: 'tech-kb', label: 'Knowledge Base', icon: FileText },
          { id: 'tech-activity', label: 'Activity Log', icon: Activity },
        ]
      }
    ];
  } else if (role === 'Agent') {
    navigationItems = [
      {
        group: 'Triage Overview',
        items: [
          { id: 'agent-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        ]
      },
      {
        group: 'Operational Tickets',
        items: [
          { id: 'agent-assigned', label: 'Assigned Tickets', icon: Ticket },
          { id: 'agent-my-tickets', label: 'My Tickets', icon: User },
          { id: 'agent-completed', label: 'Completed Tickets', icon: ShieldCheck },
        ]
      },
      {
        group: 'Operational Tasks',
        items: [
          { id: 'agent-tasks', label: 'My Tasks', icon: ListTodo },
        ]
      },
      {
        group: 'Audit Trails',
        items: [
          { id: 'agent-timeline', label: 'Activity Timeline', icon: Activity },
        ]
      }
    ];
  } else if (role === 'Manager') {
    navigationItems = [
      {
        group: 'Dashboard Executive',
        items: [
          { id: 'manager-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        ]
      },
      {
        group: 'Team Incident Desk',
        items: [
          { id: 'manager-team-tickets', label: 'Team Tickets', icon: Users },
          { id: 'manager-escalations', label: 'Escalated Tickets', icon: ShieldAlert },
        ]
      },
      {
        group: 'Compliance & Performance',
        items: [
          { id: 'manager-sla', label: 'SLA Monitoring', icon: Activity },
          { id: 'manager-performance', label: 'Agent Performance', icon: Heart },
          { id: 'manager-reports', label: 'Reports', icon: BarChart3 },
        ]
      }
    ];
  } else if (role === 'Clinic') {
    navigationItems = [
      {
        group: 'Clinical Desk',
        items: [
          { id: 'clinic-dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'clinic-create-ticket', label: 'Create Ticket', icon: Zap },
        ]
      },
      {
        group: 'My Support Portfolios',
        items: [
          { id: 'clinic-my-tickets', label: 'My Tickets', icon: Ticket },
          { id: 'clinic-resolved', label: 'Resolved Tickets', icon: ShieldCheck },
          { id: 'clinic-pending', label: 'Pending Tickets', icon: Clock },
        ]
      },
      {
        group: 'Clinical Documents',
        items: [
          { id: 'clinic-attachments', label: 'Attachments', icon: FileText },
          { id: 'clinic-notifications', label: 'Notifications', icon: Bell },
        ]
      }
    ];
  } else if (role === 'QA') {
    navigationItems = [
      {
        group: 'QA Verification',
        items: [
          { id: 'qa-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        ]
      },
      {
        group: 'Triage Reviews',
        items: [
          { id: 'qa-review-queue', label: 'QA Review Queue', icon: FileText },
          { id: 'qa-assigned-tickets', label: 'Assigned QA Tickets', icon: User },
          { id: 'qa-failed', label: 'Failed QA', icon: ShieldAlert },
          { id: 'qa-approved-tickets', label: 'Approved Tickets', icon: ShieldCheck },
        ]
      },
      {
        group: 'Quality Performance',
        items: [
          { id: 'qa-reports', label: 'QA Reports', icon: BarChart3 },
        ]
      }
    ];
  }

  return (
    <aside className="w-64 bg-white border-r border-[#6D6E71]/20 flex flex-col h-full overflow-y-auto select-none">
      {/* Top Brand Section aligned with Header bottom border at h-16 */}
      <div className="h-16 border-b border-[#6D6E71]/20 flex items-center justify-center bg-white px-6 shrink-0">
        <div className="p-1 px-3 bg-[#8BC53D]/10 rounded-sm text-center">
          <h1 className="font-sans font-bold text-xs text-[#476E2C] tracking-widest">
            Ticketing Hub
          </h1>
        </div>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 px-3 py-4 space-y-6">
        {navigationItems.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            <p className="px-3 text-[10px] font-bold text-[#6D6E71] tracking-wider mb-1">
              {group.group}
            </p>
            <div className="space-y-[2px]">
              {group.items.map((item) => {
                const isSelected = currentView === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    id={`sidebar-item-${item.id}`}
                    onClick={() => setView(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-left text-xs font-medium rounded-sm border-l-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#C9E4A4] text-[#476E2C] border-[#8BC53D]'
                        : 'text-[#6D6E71] border-transparent hover:bg-gray-50 hover:text-black'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-[#8BC53D]' : 'text-[#6D6E71]'}`} />
                    <span className="font-sans leading-none">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Section logout */}
      <div className="p-4 border-t border-[#6D6E71]/10 bg-gray-50/50 text-left">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-8 h-8 rounded-full bg-[#8BC53D]/20 text-[#476E2C] text-xs font-bold font-sans flex items-center justify-center border border-[#8BC53D]/40 shrink-0">
            {getInitials(activeUser.name)}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-[#6D6E71] truncate">{activeUser.name}</span>
            <span className="text-[10px] text-[#6D6E71]/80 truncate">{activeUser.role}</span>
          </div>
        </div>

        <button
          id="btn-logout-sidebar"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 border border-[#6D6E71]/20 rounded-sm text-xs font-medium text-[#6D6E71] hover:bg-red-50 hover:border-[#EF3E20]/40 hover:text-[#EF3E20] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout System</span>
        </button>
      </div>
    </aside>
  );
}
