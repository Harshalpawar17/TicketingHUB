export interface TicketComment {
  id: string;
  author: string;
  role: string;
  avatar?: string;
  content: string;
  timestamp: string;
}

export interface TicketAttachment {
  id: string;
  name: string;
  size: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface TicketActivity {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details?: string;
}

export interface Ticket {
  id: string;
  customer: string;
  companyName: string;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'Open' | 'In Progress' | 'Pending' | 'Escalated' | 'Closed';
  assignedTo: string;
  createdDate: string;
  lastUpdated: string;
  slaPercent: number; // e.g. 95 (percentage of SLA met or remaining)
  slaStatus: 'COMPLIANT' | 'WARNING' | 'BREACHED';
  slaHoursRemaining: number;
  subject: string;
  description: string;
  comments: TicketComment[];
  internalNotes: string;
  attachments: TicketAttachment[];
  activities: TicketActivity[];
}

export type TaskStatus = 'To Do' | 'In Progress' | 'Review' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Task {
  id: string;
  name: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assignedUser: string;
  description?: string;
  createdDate?: string;
}

export interface Contact {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  status: 'Active' | 'Inactive';
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  contractValue: number; // e.g. ARR in USD
  healthScore: number; // 0-100
  accountManager: string;
  openTickets: number;
  activeContracts: number;
  renewalsDate: string;
}

export interface Opportunity {
  id: string;
  name: string;
  company: string;
  value: number;
  stage: 'Qualified' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
  closedDate: string;
}

export interface Contract {
  id: string;
  customer: string;
  status: 'Active' | 'Draft' | 'Expired' | 'Pending Review';
  startDate: string;
  endDate: string;
  renewalStatus: '90 Days' | '60 Days' | '30 Days' | 'Active';
  accountManager: string;
  contractValue: number;
}

export interface QBRSession {
  id: string;
  company: string;
  scheduledDate: string;
  status: 'Scheduled' | 'Completed' | 'Pending Setup';
  facilitator: string;
  notes: string;
}

export interface SurveyResponse {
  id: string;
  company: string;
  contactName: string;
  nps: number; // 0 - 10
  csat: 'Very Satisfied' | 'Satisfied' | 'Neutral' | 'Unsatisfied';
  feedback: string;
  date: string;
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Suspended';
}

export interface SystemRole {
  id: string;
  name: string;
  description: string;
  permissionsCount: number;
}

export interface SlaRule {
  id: string;
  name: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  responseTimeHours: number;
  resolutionTimeHours: number;
}
