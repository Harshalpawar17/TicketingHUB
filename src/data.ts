import { Ticket, Task, Contact, Company, Opportunity, Contract, QBRSession, SurveyResponse, SystemUser, SystemRole, SlaRule } from './types';

export const companiesData: Company[] = [
  {
    id: 'COMP-001',
    name: 'SageCare Medical Group',
    industry: 'Healthcare Providers',
    contractValue: 480000,
    healthScore: 92,
    accountManager: 'Sarah Jenkins',
    openTickets: 2,
    activeContracts: 2,
    renewalsDate: '2026-10-15'
  },
  {
    id: 'COMP-002',
    name: 'LifePulse Pharmaceuticals',
    industry: 'Biotechnology',
    contractValue: 720000,
    healthScore: 68,
    accountManager: 'David Vance',
    openTickets: 4,
    activeContracts: 1,
    renewalsDate: '2026-07-20'
  },
  {
    id: 'COMP-003',
    name: 'Vertex Health Inc',
    industry: 'Medical Devices',
    contractValue: 350000,
    healthScore: 81,
    accountManager: 'Marcus Brody',
    openTickets: 0,
    activeContracts: 1,
    renewalsDate: '2026-09-02'
  },
  {
    id: 'COMP-004',
    name: 'CorePath Labs',
    industry: 'Diagnostics & Pathology',
    contractValue: 190000,
    healthScore: 54,
    accountManager: 'Elena Rostova',
    openTickets: 3,
    activeContracts: 1,
    renewalsDate: '2026-06-25' // 30-day renewal warning
  },
  {
    id: 'COMP-005',
    name: 'Summit Health Networks',
    industry: 'Hospital Systems',
    contractValue: 1250000,
    healthScore: 95,
    accountManager: 'Sarah Jenkins',
    openTickets: 1,
    activeContracts: 3,
    renewalsDate: '2026-12-10'
  },
  {
    id: 'COMP-006',
    name: 'Acura Diagnostics',
    industry: 'Diagnostics & Pathology',
    contractValue: 140000,
    healthScore: 42, // Churn Risk!
    accountManager: 'Elena Rostova',
    openTickets: 5,
    activeContracts: 1,
    renewalsDate: '2026-08-16' // 60-day renewal orange
  }
];

export const contactsData: Contact[] = [
  {
    id: 'CON-001',
    name: 'Dr. Arthur Pendelton',
    role: 'Chief Medical Information Officer',
    company: 'SageCare Medical Group',
    email: 'arthur.pendelton@sagecare.example.com',
    phone: '+1 (555) 302-9921',
    status: 'Active'
  },
  {
    id: 'CON-002',
    name: 'Miranda Vance',
    role: 'Director of Procurement',
    company: 'LifePulse Pharmaceuticals',
    email: 'm.vance@lifepulse.example.com',
    phone: '+1 (555) 441-2101',
    status: 'Active'
  },
  {
    id: 'CON-003',
    name: 'Greg Peterson',
    role: 'VP of Operations',
    company: 'Vertex Health Inc',
    email: 'g.peterson@vertexhealth.example.com',
    phone: '+1 (555) 192-3375',
    status: 'Active'
  },
  {
    id: 'CON-004',
    name: 'Dr. Chloe Martinez',
    role: 'Laboratory Chief Director',
    company: 'CorePath Labs',
    email: 'chloe.m@corepathlabs.example.com',
    phone: '+1 (555) 782-9011',
    status: 'Active'
  },
  {
    id: 'CON-005',
    name: 'Harlan Coben',
    role: 'SVP Customer Operations',
    company: 'Summit Health Networks',
    email: 'h.coben@summithealth.example.com',
    phone: '+1 (555) 883-4921',
    status: 'Active'
  },
  {
    id: 'CON-006',
    name: 'Niels Bohr',
    role: 'Chief Technology Officer',
    company: 'Acura Diagnostics',
    email: 'n.bohr@acuradiag.example.com',
    phone: '+1 (555) 321-0099',
    status: 'Active'
  }
];

export const ticketsData: Ticket[] = [
  {
    id: 'TIC-1001',
    customer: 'Dr. Arthur Pendelton',
    companyName: 'SageCare Medical Group',
    category: 'Technical Support',
    priority: 'HIGH',
    status: 'Open',
    assignedTo: 'Support Rep Alpha',
    createdDate: '2026-06-17 08:30',
    lastUpdated: '2026-06-18 09:12',
    slaPercent: 88,
    slaStatus: 'COMPLIANT',
    slaHoursRemaining: 4.5,
    subject: 'Integrations fail during automated HL7 patient lookup',
    description: 'The HL7 feed is throwing constant handshake errors when queried by the patient intake system. Intake desks are experiencing delays of up to ten minutes per check-in.',
    internalNotes: 'Customer setup was upgraded to standard TLS 1.3 last week. Checked endpoint logs; the certificates might need to be re-authorized in the portal firewall.',
    attachments: [
      { id: 'A-01', name: 'error_log_hl7.txt', size: '42 KB', uploadedBy: 'Dr. Arthur Pendelton', uploadedAt: '2026-06-17' },
      { id: 'A-02', name: 'handshake_dump.pcap', size: '1.2 MB', uploadedBy: 'Dr. Arthur Pendelton', uploadedAt: '2026-06-17' }
    ],
    comments: [
      {
        id: 'C-01',
        author: 'Dr. Arthur Pendelton',
        role: 'Client CMIO',
        content: 'We noticed a sudden spike in timeout events after Tuesday night\'s regular platform deployment.',
        timestamp: '2026-06-17 10:15'
      },
      {
        id: 'C-02',
        author: 'Support Rep Alpha',
        role: 'Support Analyst',
        content: 'I have engaged the network operations team. We are reproducing the issue now and examining keys.',
        timestamp: '2026-06-17 14:30'
      }
    ],
    activities: [
      { id: 'ACT-01', action: 'Ticket Created', user: 'Dr. Arthur Pendelton', timestamp: '2026-06-17 08:30' },
      { id: 'ACT-02', action: 'Assigned to Rep', user: 'System Dispatcher', timestamp: '2026-06-17 08:35', details: 'Assigned to Support Rep Alpha' },
      { id: 'ACT-03', action: 'Comment Appended', user: 'Dr. Arthur Pendelton', timestamp: '2026-06-17 10:15' },
      { id: 'ACT-04', action: 'Comment Appended', user: 'Support Rep Alpha', timestamp: '2026-06-17 14:30' },
      { id: 'ACT-05', action: 'Status Modified', user: 'Support Rep Alpha', timestamp: '2026-06-18 09:12', details: 'Changed status from Open to In Progress' }
    ]
  },
  {
    id: 'TIC-1002',
    customer: 'Miranda Vance',
    companyName: 'LifePulse Pharmaceuticals',
    category: 'Billing Query',
    priority: 'MEDIUM',
    status: 'In Progress',
    assignedTo: 'Billing Lead Charlie',
    createdDate: '2026-06-16 11:20',
    lastUpdated: '2026-06-18 10:00',
    slaPercent: 74,
    slaStatus: 'COMPLIANT',
    slaHoursRemaining: 18.2,
    subject: 'Discrepancy in tier-based API lookup volume invoicing',
    description: 'Invoice #INV-2026-058 contains a triple charge for batch laboratory reporting. We should only be billed for custom clinical workflows exceeding the monthly standard limits, but the calculations appear combined.',
    internalNotes: 'Client reached out directly regarding invoice #INV-2026-058. Checked stripe transaction dashboard and Salesforce logs. Indeed, the API count included the standard pre-paid threshold of one hundred thousand requests.',
    attachments: [
      { id: 'A-03', name: 'INV-2026-058.pdf', size: '210 KB', uploadedBy: 'Miranda Vance', uploadedAt: '2026-06-16' }
    ],
    comments: [
      {
        id: 'C-03',
        author: 'Miranda Vance',
        role: 'Procurement Specialist',
        content: 'Please adjust this invoice immediately since we have scheduled budget authorizations coming up on Friday.',
        timestamp: '2026-06-16 11:22'
      }
    ],
    activities: [
      { id: 'ACT-06', action: 'Ticket Created', user: 'Miranda Vance', timestamp: '2026-06-16 11:20' },
      { id: 'ACT-07', action: 'Assigned to Rep', user: 'System Dispatcher', timestamp: '2026-06-16 11:30', details: 'Assigned to Billing Lead Charlie' }
    ]
  },
  {
    id: 'TIC-1003',
    customer: 'Dr. Chloe Martinez',
    companyName: 'CorePath Labs',
    category: 'Technical Support',
    priority: 'CRITICAL',
    status: 'Escalated',
    assignedTo: 'Escalation Engineer Bravo',
    createdDate: '2026-06-18 06:15',
    lastUpdated: '2026-06-18 10:10',
    slaPercent: 12,
    slaStatus: 'BREACHED',
    slaHoursRemaining: -1.2,
    subject: 'Portal offline during peak physician diagnostic reviews',
    description: 'Physicians inside the local portal cannot view newly published pathological results. The connection drops periodically and logs out the physician immediately upon session entry.',
    internalNotes: 'This is a genuine production fire. We see database connection pooling starvation. Spanner is under heavy workload. Investigating cache layer timeouts.',
    attachments: [
      { id: 'A-04', name: 'session_timeout_screencap.png', size: '540 KB', uploadedBy: 'Dr. Chloe Martinez', uploadedAt: '2026-06-18' }
    ],
    comments: [
      {
        id: 'C-04',
        author: 'Dr. Chloe Martinez',
        role: 'Lab CMIO Desk',
        content: 'We need high level escalation. Entire clinical workflows are completely paralyzed at our regional laboratories.',
        timestamp: '2026-06-18 06:30'
      }
    ],
    activities: [
      { id: 'ACT-08', action: 'Ticket Created', user: 'Dr. Chloe Martinez', timestamp: '2026-06-18 06:15' },
      { id: 'ACT-09', action: 'Escalated Ticket Alert', user: 'Security Bot', timestamp: '2026-06-18 06:18', details: 'Marked as priority CRITICAL due to core system downtime' },
      { id: 'ACT-10', action: 'Assigned to Rep', user: 'Manager Override', timestamp: '2026-06-18 06:20', details: 'Assigned to Escalation Engineer Bravo' }
    ]
  },
  {
    id: 'TIC-1004',
    customer: 'Niels Bohr',
    companyName: 'Acura Diagnostics',
    category: 'Onboarding',
    priority: 'MEDIUM',
    status: 'Pending',
    assignedTo: 'Support Rep Alpha',
    createdDate: '2026-06-15 14:00',
    lastUpdated: '2026-06-17 15:45',
    slaPercent: 44,
    slaStatus: 'WARNING',
    slaHoursRemaining: 1.5,
    subject: 'Delayed onboarding checklist sign-off and sandbox setup',
    description: 'We are waiting for the dedicated secure VPN credentials to proceed with our backend API integration. Onboarding has been stalled for five working days.',
    internalNotes: 'Acura Diagnostics currently has a Health Score of forty-two. They are heavily dissatisfied. Network operations has been slow to issue their firewalled IP white list.',
    attachments: [],
    comments: [
      {
        id: 'C-05',
        author: 'Niels Bohr',
        role: 'Client CTO',
        content: 'This delay is threatening our soft launch schedule. We need a confirmed timeline for firewall configurations today.',
        timestamp: '2026-06-17 10:00'
      }
    ],
    activities: [
      { id: 'ACT-11', action: 'Ticket Created', user: 'Niels Bohr', timestamp: '2026-06-15 14:00' },
      { id: 'ACT-12', action: 'Status Modified', user: 'Support Rep Alpha', timestamp: '2026-06-17 15:45', details: 'Status set to Pending SLA Response' }
    ]
  },
  {
    id: 'TIC-1005',
    customer: 'Harlan Coben',
    companyName: 'Summit Health Networks',
    category: 'Feature Request',
    priority: 'LOW',
    status: 'Closed',
    assignedTo: 'Product Manager Delta',
    createdDate: '2026-06-10 09:00',
    lastUpdated: '2026-06-15 17:00',
    slaPercent: 100,
    slaStatus: 'COMPLIANT',
    slaHoursRemaining: 48.0,
    subject: 'Add custom PDF template designer for laboratory summary reports',
    description: 'The standard lab templates look sterile. Our clinical brand requires more modular headers, specific hospital contact information blocks, and patient health history graphs.',
    internalNotes: 'Client accepted that this is outside core roadmap but we committed to custom CSS rendering capability in the next major patch release, tentatively version four point eight.',
    attachments: [],
    comments: [
      {
        id: 'C-06',
        author: 'Product Manager Delta',
        role: 'SAGE Product',
        content: 'We reviewed the requirement and scheduled custom layout injects into our third quarter feature roadmap. Moving this ticket to resolved.',
        timestamp: '2026-06-15 16:30'
      }
    ],
    activities: [
      { id: 'ACT-13', action: 'Ticket Created', user: 'Harlan Coben', timestamp: '2026-06-10 09:00' },
      { id: 'ACT-14', action: 'Status Modified', user: 'Product Manager Delta', timestamp: '2026-06-15 17:00', details: 'Changed status to Closed' }
    ]
  }
];

export const tasksData: Task[] = [
  { id: 'TK-101', name: 'Re-verify custom TLS certificates on HL7 gateway', status: 'In Progress', priority: 'High', dueDate: '2026-06-19', assignedUser: 'Support Rep Alpha' },
  { id: 'TK-102', name: 'Issue VPN credentials for Acura Diagnostics sandbox', status: 'To Do', priority: 'Critical', dueDate: '2026-06-18', assignedUser: 'Escalation Engineer Bravo' },
  { id: 'TK-103', name: 'Recalculate API invoicing query parameters internally', status: 'Review', priority: 'Medium', dueDate: '2026-06-20', assignedUser: 'Billing Lead Charlie' },
  { id: 'TK-104', name: 'Prepare QBR materials for SageCare Medical Group', status: 'Completed', priority: 'Low', dueDate: '2026-06-15', assignedUser: 'Sarah Jenkins' },
  { id: 'TK-105', name: 'Draft customized contract renewal terms for LifePulse', status: 'To Do', priority: 'High', dueDate: '2026-06-22', assignedUser: 'David Vance' },
  { id: 'TK-106', name: 'Examine DB connection starvation in regional cloud setup', status: 'In Progress', priority: 'Critical', dueDate: '2026-06-18', assignedUser: 'Escalation Engineer Bravo' }
];

export const opportunitiesData: Opportunity[] = [
  { id: 'OPP-301', name: 'Enterprise API Tier Expansion', company: 'SageCare Medical Group', value: 85000, stage: 'Negotiation', closedDate: '2026-07-15' },
  { id: 'OPP-302', name: 'Clinical Intakes Portal Pilot', company: 'Vertex Health Inc', value: 120000, stage: 'Proposal', closedDate: '2026-08-01' },
  { id: 'OPP-303', name: 'Annual Diagnostics Platform Licensing', company: 'Acura Diagnostics', value: 240000, stage: 'Qualified', closedDate: '2026-09-30' }
];

export const contractsData: Contract[] = [
  { id: 'CONR-201', customer: 'SageCare Medical Group', status: 'Active', startDate: '2024-10-15', endDate: '2026-10-15', renewalStatus: '90 Days', accountManager: 'Sarah Jenkins', contractValue: 245000 },
  { id: 'CONR-202', customer: 'LifePulse Pharmaceuticals', status: 'Active', startDate: '2025-07-20', endDate: '2026-07-20', renewalStatus: '30 Days', accountManager: 'David Vance', contractValue: 720000 },
  { id: 'CONR-203', customer: 'Vertex Health Inc', status: 'Active', startDate: '2025-09-02', endDate: '2026-09-02', renewalStatus: '90 Days', accountManager: 'Marcus Brody', contractValue: 350000 },
  { id: 'CONR-204', customer: 'CorePath Labs', status: 'Active', startDate: '2025-06-25', endDate: '2026-06-25', renewalStatus: '30 Days', accountManager: 'Elena Rostova', contractValue: 190000 },
  { id: 'CONR-205', customer: 'Summit Health Networks', status: 'Active', startDate: '2023-12-10', endDate: '2026-12-10', renewalStatus: 'Active', accountManager: 'Sarah Jenkins', contractValue: 1250000 },
  { id: 'CONR-206', customer: 'Acura Diagnostics', status: 'Pending Review', startDate: '2025-08-16', endDate: '2026-08-16', renewalStatus: '60 Days', accountManager: 'Elena Rostova', contractValue: 140000 }
];

export const qbrData: QBRSession[] = [
  { id: 'QBR-01', company: 'SageCare Medical Group', scheduledDate: '2026-07-10', status: 'Scheduled', facilitator: 'Sarah Jenkins', notes: 'Discuss integration updates, system volume metrics, and high compliance ratings.' },
  { id: 'QBR-02', company: 'LifePulse Pharmaceuticals', scheduledDate: '2026-07-18', status: 'Pending Setup', facilitator: 'David Vance', notes: 'Need to review billing issue post-mortem prior to setting solid date.' },
  { id: 'QBR-03', company: 'Summit Health Networks', scheduledDate: '2026-06-12', status: 'Completed', facilitator: 'Sarah Jenkins', notes: 'Completed with full stakeholders. SLA scoring target was 99% achieved.' }
];

export const surveyData: SurveyResponse[] = [
  { id: 'SRV-01', company: 'SageCare Medical Group', contactName: 'Dr. Arthur Pendelton', nps: 9, csat: 'Very Satisfied', feedback: 'Intake workflows are generally excellent; the primary support portal is highly interactive.', date: '2026-05-15' },
  { id: 'SRV-02', company: 'CorePath Labs', contactName: 'Dr. Chloe Martinez', nps: 4, csat: 'Unsatisfied', feedback: 'System stability has suffered recently in the Western Labs center. Needs direct care SLA adjustments.', date: '2026-06-01' },
  { id: 'SRV-03', company: 'Summit Health Networks', contactName: 'Harlan Coben', nps: 10, csat: 'Very Satisfied', feedback: 'Elite service. Relationship and communication are unmatched.', date: '2026-06-10' }
];

export const initialUsers: SystemUser[] = [
  { id: 'USR-01', name: 'Sarah Jenkins', email: 'sarah.jenkins@mysage.com', role: 'Support Rep Alpha', status: 'Active' },
  { id: 'USR-02', name: 'David Vance', email: 'david.vance@mysage.com', role: 'Billing Lead Charlie', status: 'Active' },
  { id: 'USR-03', name: 'Elena Rostova', email: 'elena.rostova@mysage.com', role: 'Support Rep Alpha', status: 'Active' },
  { id: 'USR-04', name: 'Marcus Brody', email: 'marcus.brody@mysage.com', role: 'Account Executive', status: 'Active' }
];

export const initialRoles: SystemRole[] = [
  { id: 'ROL-01', name: 'Administrator', description: 'Complete system authorization overrides and configuration permissions', permissionsCount: 42 },
  { id: 'ROL-02', name: 'Support Rep Alpha', description: 'Standard operations support desk workflow controls and ticketing items', permissionsCount: 24 },
  { id: 'ROL-03', name: 'Billing Lead Charlie', description: 'Financial reporting, billing reconciliation, stripe lookup and invoicing and refunds', permissionsCount: 15 },
  { id: 'ROL-04', name: 'Account Executive', description: 'CRM logs, company contract evaluations, opportunities oversight', permissionsCount: 18 }
];

export const initialRules: SlaRule[] = [
  { id: 'SLA-01', name: 'Tier 1 Critical Outage', priority: 'CRITICAL', responseTimeHours: 1, resolutionTimeHours: 4 },
  { id: 'SLA-02', name: 'Standard Premium High Support', priority: 'HIGH', responseTimeHours: 4, resolutionTimeHours: 12 },
  { id: 'SLA-03', name: 'General Medium SLA', priority: 'MEDIUM', responseTimeHours: 8, resolutionTimeHours: 24 },
  { id: 'SLA-04', name: 'Onboarding Low Priority Queue', priority: 'LOW', responseTimeHours: 24, resolutionTimeHours: 72 }
];

// Rich AI Intelligence Dictionary linked directly to Ticket IDs
export const aiTicketCoPilotData: {
  [ticketId: string]: {
    summary: string;
    suggestedResponse: string;
    knowledgeBaseArticles: { title: string; excerpt: string; url?: string }[];
    contractReviewInsights: string;
    churnRisk: { score: number; level: 'LOW' | 'MEDIUM' | 'HIGH'; details: string };
    leadScoreSuggestions: string;
  };
} = {
  'TIC-1001': {
    summary: 'The client reported an automated patient HL7 lookup error following our Tuesday platform maintenance deployment. Network analysis reveals a handshake issue which suggests a configuration failure under TLS 1.3 firewalls on the client gateway.',
    suggestedResponse: 'Dear Dr. Pendelton,\n\nI have confirmed with our Network Operations group that Tuesday night\'s deployment transitioned primary intake ports to TLS 1.3 protocol standards.\n\nCould you verify if your firewall ingress filters support raw TLS 1.3 payloads without deep packet inspection downgrades? We can schedule one of our regional network engineers to join your IT workspace team on a collaborative diagnostic session today.\n\nBest regards,\nYour MySage Support Team',
    knowledgeBaseArticles: [
      { title: 'HL7 Gateways and TLS 1.3 Cryptography Requirements', excerpt: 'Instructions on establishing key handshakes for patient databases under firewall TLS 1.3 configurations.' },
      { title: 'Re-authorizing Portal Certificates After Major Deployments', excerpt: 'Standard procedures for certifying local gateway IPs post core network updates.' }
    ],
    contractReviewInsights: 'SageCare Medical Group has an active expansion contract ($245,000 ARR) renewing in 90 days. This technical support issue represents high risk to a smooth renewal transaction if unresolved.',
    churnRisk: { score: 18, level: 'LOW', details: 'Generally robust company customer health score of 92; excellent survey feedback history. SLA remains globally compliant.' },
    leadScoreSuggestions: 'High potential for upcoming Secure EHR Vault Integration expansion ($45,000 ARR opportunity). Resolve this security ticket immediately to unlock negotiation leverage.'
  },
  'TIC-1002': {
    summary: 'Billing disparity on invoice #INV-2026-058 regarding tier API laboratory reporting. Client was billed for usage inside their prepaid package margin of one hundred thousand transactions.',
    suggestedResponse: 'Dear Miranda,\n\nWe appreciate you calling attention to this invoice item. I reviewed invoice INV-2026-058 alongside your corporate billing parameters.\n\nYou are correct: the batch reporting volume counters did not properly subtract your baseline of one hundred thousand requests. I have prepared an adjusted credit statement of five hundred dollars which will be applied to the current cycle.\n\nHappy to walk through this together on our Friday alignment call.\n\nWarmly,\nDavid Vance',
    knowledgeBaseArticles: [
      { title: 'Invoicing Thresholds and Volume APIs Explained', excerpt: 'How the standard tier offsets calculate against custom volume queries.' },
      { title: 'Accessing API Invoicing Logs via Partner Workspace', excerpt: 'Exporting raw monthly laboratory reporting requests.' }
    ],
    contractReviewInsights: 'Contract has a high ARR of $720,000 but is due for renewal in 30 days! Incorrect billing errors before important contract deadlines pose a significant risk.',
    churnRisk: { score: 58, level: 'MEDIUM', details: 'Customer health score is 68. The current pending contract renewal makes resolving this billing mistake immediate priority.' },
    leadScoreSuggestions: 'Opportunity tier expansion is locked until billing discrepancies are cleared and contract signature is complete.'
  },
  'TIC-1003': {
    summary: 'Spanner database pooling starvation causing massive physician portal latency and session expirations during peak clinic hours at CorePath Regional Laboratories.',
    suggestedResponse: 'Dear Dr. Martinez,\n\nWe have initiated high priority disaster recovery support. Our lead cloud architects have pinpointed connection pooling limitations on the primary Spanner database cluster.\n\nWe are actively spinning up supplemental replica read nodes and modifying portal caching intervals to ease database load. We expect the portal to stabilize fully within thirty minutes. I will follow up periodically with updates.\n\nSincerely,\nEscalation Team Care',
    knowledgeBaseArticles: [
      { title: 'Database Resource Starvation Diagnostics', excerpt: 'How MySage handles database connection limits during peak clinical operations.' },
      { title: 'Active Session Logouts and Local Cache Controls', excerpt: 'Clear local session store when dealing with temporary server timeouts.' }
    ],
    contractReviewInsights: 'CorePath Labs has a $190,000 contract renewing in 30 days. This severe outage during clinical workflows could jeopardize immediate renewal.',
    churnRisk: { score: 85, level: 'HIGH', details: 'Customer health score has plummeted to 54. SLA has already been breached. Active severe friction.' },
    leadScoreSuggestions: 'No expansion options. All resources must focus purely on customer preservation and SLA compensation credits.'
  },
  'TIC-1004': {
    summary: 'Onboarding bottleneck due to delay in executing secure VPN credentials and firewall white-listing for Acura Sandbox tests.',
    suggestedResponse: 'Dear Niels,\n\nI apologize for the delays in establishing your test environment gates. I have personally escalated this firewall request with our Network Operations desk.\n\nI will supply your secure laboratory VPN access configurations and sandbox certificates by three PM EST today so your engineering team can proceed with sandbox testing this evening.\n\nSincerely,\nSupport Rep Alpha',
    knowledgeBaseArticles: [
      { title: 'Creating secure VPN configurations for Developer Labs', excerpt: 'A checklist for validating developer credentials within Acura partner gateways.' }
    ],
    contractReviewInsights: 'Contract is in "Pending Review" status ($140,000 value). Successful onboarding is critical to finalize licensing terms.',
    churnRisk: { score: 78, level: 'HIGH', details: 'Health Score is 42. Acura Diagnostics is deeply frustrated by onboarding delays. Urgent response is mandatory.' },
    leadScoreSuggestions: 'Potential to convert Acura to an elite continuous API streaming client ($60,000 opportunity value) upon successful onboarding.'
  }
};

// Default AI Response for tickets not registered in the dictionary
export const genericAiCoPilot = {
  summary: 'Standard patient system operation ticket. Request requires standard priority operational review and client verification support.',
  suggestedResponse: 'Hello,\n\nI hope your operations are running smoothly.\n\nWe have received your ticket request and are actively reviewing the credentials. Can we schedule a quick call to ensure we have the complete context?\n\nBest,\nSupport Team',
  knowledgeBaseArticles: [
    { title: 'Standard Service Level Guidelines', excerpt: 'General response schedules and triage rules within Ticketing Hub for MySage partners.' }
  ],
  contractReviewInsights: 'Ensure account profile details are clean to support upcoming QBR timelines.',
  churnRisk: { score: 30, level: 'LOW' as const, details: 'Standard compliant account parameters, showing general active workflows.' },
  leadScoreSuggestions: 'Identify premium support tier upgrade opportunities.'
};
