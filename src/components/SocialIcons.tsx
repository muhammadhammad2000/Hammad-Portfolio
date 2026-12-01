export type SocialPlatform = 'behance' | 'linkedin' | 'facebook';

interface SocialBrandIconProps {
  platform: SocialPlatform;
  className?: string;
}

export function SocialBrandIcon({ platform, className = 'h-4 w-4' }: SocialBrandIconProps) {
  if (platform === 'behance') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={className}
      >
        <path d="M8.84 10.89c1.27-.44 1.93-1.45 1.93-2.66 0-2.18-1.64-3.23-4.13-3.23H1v14h5.92c2.81 0 4.62-1.36 4.62-3.99 0-1.91-.95-3.44-2.7-4.12ZM3.77 7.36h2.41c1.18 0 1.88.49 1.88 1.48 0 1.07-.75 1.56-1.95 1.56H3.77V7.36Zm2.63 9.28H3.77v-3.57h2.7c1.43 0 2.26.62 2.26 1.81 0 1.27-.86 1.76-2.33 1.76ZM15.22 6.08h5.52v1.45h-5.52V6.08Zm2.84 2.66c-3.17 0-5.21 2.24-5.21 5.33 0 3.28 2.02 5.29 5.31 5.29 2.38 0 4.19-1.08 4.78-3.19h-2.55c-.34.77-1.18 1.24-2.13 1.24-1.54 0-2.55-.86-2.7-2.48H23c.05-.37.08-.77.08-1.15 0-2.99-1.85-5.04-5.02-5.04Zm-2.46 4.24c.19-1.34 1.08-2.22 2.41-2.22 1.32 0 2.21.86 2.38 2.22H15.6Z" />
      </svg>
    );
  }

  if (platform === 'linkedin') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={className}
      >
        <path d="M4.98 3.5a2.48 2.48 0 1 1 0 4.96 2.48 2.48 0 0 1 0-4.96ZM2.84 9.75h4.28V21H2.84V9.75Zm6.88 0h4.1v1.54h.06c.57-1.08 1.97-2.22 4.05-2.22 4.33 0 5.13 2.85 5.13 6.56V21h-4.28v-4.76c0-1.14-.02-2.6-1.58-2.6-1.59 0-1.83 1.24-1.83 2.52V21H9.72V9.75Z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M13.5 21v-7.88h2.65l.4-3.08H13.5V8.08c0-.89.25-1.5 1.52-1.5h1.63V3.83c-.28-.04-1.25-.12-2.38-.12-2.36 0-3.97 1.44-3.97 4.08v2.25H7.63v3.08h2.67V21h3.2Z" />
    </svg>
  );
}
