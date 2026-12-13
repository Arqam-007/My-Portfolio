import React from 'react';

interface TechIconProps {
  className?: string;
  size?: number;
}

export const ReactIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <ellipse cx="12" cy="12" rx="10" ry="4" stroke="#00D8FE" strokeWidth="1.5" />
    <ellipse cx="12" cy="12" rx="10" ry="4" stroke="#00D8FE" strokeWidth="1.5" transform="rotate(60 12 12)" />
    <ellipse cx="12" cy="12" rx="10" ry="4" stroke="#00D8FE" strokeWidth="1.5" transform="rotate(120 12 12)" />
    <circle cx="12" cy="12" r="1.8" fill="#00D8FE" />
  </svg>
);

export const NodeIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <path
      d="M12 2L3.5 7V17L12 22L20.5 17V7L12 2Z"
      stroke="#539E43"
      strokeWidth="1.5"
      fill="#539E43"
      fillOpacity="0.2"
    />
    <path
      d="M12 6L7 9V15L12 18L17 15V9L12 6Z"
      fill="#539E43"
    />
  </svg>
);

export const AWSIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <path
      d="M6 10L9 6L12 10H10V14H8V10H6Z"
      fill="#FF9900"
    />
    <path
      d="M14 6L18 10H16V14H14V6Z"
      fill="#FF9900"
    />
    <path
      d="M4 17C9 20 15 20 20 17"
      stroke="#FF9900"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M18.5 15.5L20.5 17.5L18 19"
      stroke="#FF9900"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const FlutterIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <path d="M13.5 2L4 11.5L7 14.5L19.5 2H13.5Z" fill="#02569B" />
    <path d="M13.5 12.5L8.5 17.5L11.5 20.5L19.5 12.5H13.5Z" fill="#0175C2" />
    <path d="M8.5 17.5L12 14L15.5 17.5L12 21L8.5 17.5Z" fill="#29B6F6" />
  </svg>
);

export const DockerIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <rect x="3" y="10" width="3" height="2.5" rx="0.5" fill="#2496ED" />
    <rect x="7" y="10" width="3" height="2.5" rx="0.5" fill="#2496ED" />
    <rect x="11" y="10" width="3" height="2.5" rx="0.5" fill="#2496ED" />
    <rect x="7" y="7" width="3" height="2.5" rx="0.5" fill="#2496ED" />
    <rect x="11" y="7" width="3" height="2.5" rx="0.5" fill="#2496ED" />
    <rect x="11" y="4" width="3" height="2.5" rx="0.5" fill="#2496ED" />
    <path
      d="M2 13C2 13 4 13.5 6 13.5C9 13.5 11 12.5 14 12.5C18 12.5 21 14 21 14C22 17 20 20 16 20C10 20 4 19 2 13Z"
      fill="#2496ED"
    />
  </svg>
);

export const KubernetesIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <path
      d="M12 2L3 7.2V16.8L12 22L21 16.8V7.2L12 2Z"
      stroke="#326CE5"
      strokeWidth="1.5"
      fill="#326CE5"
      fillOpacity="0.2"
    />
    <circle cx="12" cy="12" r="3.5" stroke="#326CE5" strokeWidth="1.5" />
    <path d="M12 8.5V4M8.9 13.8L5.5 15.7M15.1 13.8L18.5 15.7" stroke="#326CE5" strokeWidth="1.5" />
  </svg>
);

export const PythonIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <path
      d="M11.5 2C7 2 7 4 7 4V6.5H12V7.5H4C4 7.5 2 7.5 2 12C2 16.5 4 16.5 4 16.5H6V14C6 11.5 8.5 11.5 8.5 11.5H13.5C15.5 11.5 15.5 9.5 15.5 9.5V4C15.5 4 15.5 2 11.5 2ZM9 4C9.5 4 10 4.5 10 5C10 5.5 9.5 6 9 6C8.5 6 8 5.5 8 5C8 4.5 8.5 4 9 4Z"
      fill="#3776AB"
    />
    <path
      d="M12.5 22C17 22 17 20 17 20V17.5H12V16.5H20C20 16.5 22 16.5 22 12C22 7.5 20 7.5 20 7.5H18V10C18 12.5 15.5 12.5 15.5 12.5H10.5C8.5 12.5 8.5 14.5 8.5 14.5V20C8.5 20 8.5 22 12.5 22ZM15 20C14.5 20 14 19.5 14 19C14 18.5 14.5 18 15 18C15.5 18 16 18.5 16 19C16 19.5 15.5 20 15 20Z"
      fill="#FFD43B"
    />
  </svg>
);

export const MongoDBIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <path
      d="M12 2C12 2 6 7 6 13C6 17.5 9 20.5 12 22C15 20.5 18 17.5 18 13C18 7 12 2 12 2Z"
      fill="#47A248"
      fillOpacity="0.8"
    />
    <path
      d="M12 3V21C11.5 20.5 8 18 8 13C8 8.5 12 3 12 3Z"
      fill="#47A248"
    />
  </svg>
);

export const NextJSIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <circle cx="12" cy="12" r="10" fill="#000000" stroke="#FFFFFF" strokeWidth="1.2" />
    <path d="M8 8V16M8 8L16 16M16 8V13" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const PostgresIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <path
      d="M12 3C7 3 4 6 4 10C4 13.5 6 15 8 17V20C8 20.5 8.5 21 9 21H15C15.5 21 16 20.5 16 20V17C18 15 20 13.5 20 10C20 6 17 3 12 3Z"
      fill="#336791"
      fillOpacity="0.8"
      stroke="#336791"
      strokeWidth="1.2"
    />
    <path d="M9 10C9 8.5 10.3 7 12 7C13.7 7 15 8.5 15 10" stroke="#FFFFFF" strokeWidth="1.2" />
  </svg>
);

export const UnityIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <path
      d="M12 2L4 6.5V15.5L12 20L20 15.5V6.5L12 2Z"
      stroke="#FFFFFF"
      strokeWidth="1.5"
    />
    <path d="M12 7V15M7 10L12 12.5L17 10" stroke="#FFFFFF" strokeWidth="1.5" />
  </svg>
);

export const TypeScriptIcon: React.FC<TechIconProps> = ({ className = 'w-5 h-5', size }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    style={size ? { width: size, height: size } : undefined}
  >
    <rect x="2" y="2" width="20" height="20" rx="4" fill="#3178C6" />
    <path d="M6 10H14M10 10V18" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M15 17C16 18 18 18 19 17C20 16 19 14.5 17.5 14C16 13.5 15 12.5 16 11C17 9.5 19 10 19.5 10.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
