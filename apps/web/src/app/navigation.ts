import {
  Activity,
  BarChart3,
  Bell,
  Bot,
  Boxes,
  BookOpen,
  CheckSquare,
  Cpu,
  FileText,
  GitBranch,
  History,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  MessageSquare,
  Network,
  Plug,
  ScrollText,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Truck,
  UserCog,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  /** Roadmap phase that delivers the real feature (see docs/development-roadmap.md). */
  phase: number;
  description: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', path: '/', icon: LayoutDashboard, phase: 1, description: 'Business overview and system status.' },
      { label: 'AI Assistant', path: '/assistant', icon: Sparkles, phase: 4, description: 'Natural-language operations with tool timeline and approvals.' },
    ],
  },
  {
    label: 'Business Operations',
    items: [
      { label: 'CRM & Customers', path: '/customers', icon: Users, phase: 4, description: 'Customer records and interactions.' },
      { label: 'Leads', path: '/leads', icon: Target, phase: 4, description: 'Lead pipeline and AI classification.' },
      { label: 'Tasks & Projects', path: '/tasks', icon: CheckSquare, phase: 4, description: 'Task and project management.' },
      { label: 'Employees', path: '/employees', icon: UserCog, phase: 8, description: 'Employee directory and assignments.' },
      { label: 'Inventory', path: '/inventory', icon: Boxes, phase: 8, description: 'Stock levels, locations and movements.' },
      { label: 'Operations', path: '/operations', icon: Truck, phase: 8, description: 'Service requests and facility operations.' },
      { label: 'Communications', path: '/communications', icon: MessageSquare, phase: 8, description: 'Customer communication drafts and history.' },
    ],
  },
  {
    label: 'AI Intelligence',
    items: [
      { label: 'AI Agents', path: '/agents', icon: Bot, phase: 4, description: 'Specialist agents and their tool access.' },
      { label: 'Agent Orchestration', path: '/orchestration', icon: Network, phase: 4, description: 'Planning and delegation configuration.' },
      { label: 'Workflow Automation', path: '/workflows', icon: GitBranch, phase: 7, description: 'Trigger, condition, AI and approval workflows.' },
      { label: 'MCP Tools', path: '/mcp-tools', icon: Wrench, phase: 4, description: 'Tools exposed by the MCP server.' },
      { label: 'Knowledge Base', path: '/knowledge', icon: BookOpen, phase: 6, description: 'Documents and source-grounded answers.' },
      { label: 'AI Insights', path: '/insights', icon: Lightbulb, phase: 9, description: 'Evidence-backed decision support.' },
    ],
  },
  {
    label: 'Reports & Monitoring',
    items: [
      { label: 'Analytics', path: '/analytics', icon: BarChart3, phase: 8, description: 'Business metrics and trends.' },
      { label: 'Reports', path: '/reports', icon: FileText, phase: 8, description: 'Generated operational reports.' },
      { label: 'Agent Executions', path: '/executions', icon: Activity, phase: 4, description: 'Agent runs, steps and tool calls.' },
      { label: 'Workflow History', path: '/workflow-history', icon: History, phase: 7, description: 'Workflow runs, retries and errors.' },
      { label: 'Approvals', path: '/approvals', icon: ListChecks, phase: 5, description: 'Pending human-in-the-loop approvals.' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { label: 'Users & Roles', path: '/users', icon: ShieldCheck, phase: 2, description: 'Members, roles and permissions.' },
      { label: 'Integrations', path: '/integrations', icon: Plug, phase: 8, description: 'External service connections.' },
      { label: 'Notifications', path: '/notifications', icon: Bell, phase: 8, description: 'In-app notifications.' },
      { label: 'Audit Logs', path: '/audit-logs', icon: ScrollText, phase: 2, description: 'Append-only record of security-relevant actions.' },
      { label: 'AI Usage', path: '/ai-usage', icon: Cpu, phase: 3, description: 'LLM token usage and cost.' },
      { label: 'Settings', path: '/settings', icon: Settings, phase: 2, description: 'Organization and business-type settings.' },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);
