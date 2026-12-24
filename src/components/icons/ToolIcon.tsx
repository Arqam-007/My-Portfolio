import React from 'react';
import {
  Wrench,
  Bug,
  CheckSquare,
  Terminal,
  FileText,
  Globe,
  Send,
  Layers,
  Database,
  ShieldCheck,
  Search
} from 'lucide-react';

export const TOOL_ICON_OPTIONS = [
  { value: 'Jira', label: 'Jira' },
  { value: 'Trello', label: 'Trello' },
  { value: 'Postman', label: 'Postman' },
  { value: 'GoogleSheets', label: 'Google Sheets' },
  { value: 'Excel', label: 'Microsoft Excel' },
  { value: 'ChromeDevTools', label: 'Chrome DevTools' },
  { value: 'GoogleDocs', label: 'Google Docs' },
  { value: 'Word', label: 'Microsoft Word' },
  { value: 'Bug', label: 'Bug Icon' },
  { value: 'CheckSquare', label: 'Checklist Icon' },
  { value: 'Terminal', label: 'Terminal Icon' },
  { value: 'FileText', label: 'Document Icon' },
  { value: 'Globe', label: 'Browser Icon' },
  { value: 'Send', label: 'API Send Icon' },
  { value: 'Layers', label: 'Layers Icon' },
  { value: 'Database', label: 'Database Icon' },
  { value: 'ShieldCheck', label: 'Quality Shield Icon' },
  { value: 'Search', label: 'Search Icon' },
  { value: 'Wrench', label: 'Wrench Icon' }
];

export const ToolIcon: React.FC<{ icon: string; className?: string }> = ({
  icon,
  className = 'w-5 h-5'
}) => {
  switch (icon) {
    case 'Jira':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M11.6 2.5L4.8 9.3a1 1 0 000 1.4l3.1 3.1a1 1 0 001.4 0l3.7-3.7 3.7 3.7a1 1 0 001.4 0l1.8-1.8a1 1 0 000-1.4L13 2.5a1 1 0 00-1.4 0z"
            fill="currentColor"
          />
          <path
            d="M8.5 14.5l2.8 2.8a1 1 0 001.4 0l2.8-2.8-3.5-3.5-3.5 3.5z"
            fill="currentColor"
            opacity="0.55"
          />
        </svg>
      );
    case 'Trello':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.8" />
          <rect x="6.5" y="6.5" width="4.2" height="10" rx="1" fill="currentColor" />
          <rect x="13.3" y="6.5" width="4.2" height="6.2" rx="1" fill="currentColor" />
        </svg>
      );
    case 'Postman':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M8.5 15.5l6.8-6.8M11 8.2l4.8 4.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="15.3" cy="8.7" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'GoogleSheets':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M6 3h8l4 4v14a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M8 12h8M8 15.5h8M12 10v8" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'Excel':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M8.5 8.5l7 7M15.5 8.5l-7 7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'ChromeDevTools':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="3.2" fill="currentColor" />
          <path
            d="M12 8.8h8M9.2 13.6L5.5 7M14.8 13.6l-3.8 7"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'GoogleDocs':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M6 3h8l4 4v14a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 11.5h7M8.5 14.5h7M8.5 17.5h4.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Word':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M7.5 9l1.8 6 2.7-4.5 2.7 4.5 1.8-6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'Bug':
      return <Bug className={className} />;
    case 'CheckSquare':
      return <CheckSquare className={className} />;
    case 'Terminal':
      return <Terminal className={className} />;
    case 'FileText':
      return <FileText className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'Send':
      return <Send className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    case 'Database':
      return <Database className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Search':
      return <Search className={className} />;
    default:
      return <Wrench className={className} />;
  }
};
