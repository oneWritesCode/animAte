export function StarIcon({ filled }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M12 3.2 14.6 8.7l6 .5-4.6 4 1.4 5.8L12 16.7 6.6 19l1.4-5.8-4.6-4 6-.5L12 3.2Z" />
    </svg>
  );
}

export function SparkleIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2.5 13.7 8l5.8 1.7-5.8 1.7L12 17.5 10.3 11.4 4.5 9.7 10.3 8 12 2.5Z" />
    </svg>
  );
}

export function GitHubIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 50 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M18.7503 39.5832C8.33366 42.7082 8.33366 34.3748 4.16699 33.3332M33.3337 45.8332V37.7707C33.4118 36.7773 33.2776 35.7786 32.9399 34.8411C32.6023 33.9035 32.0689 33.0486 31.3753 32.3332C37.917 31.604 44.792 29.1248 44.792 17.7498C44.7915 14.8411 43.6726 12.044 41.667 9.93733C42.6167 7.39255 42.5495 4.57972 41.4795 2.08316C41.4795 2.08316 39.0212 1.354 33.3337 5.1665C28.5587 3.87237 23.5253 3.87237 18.7503 5.1665C13.0628 1.354 10.6045 2.08316 10.6045 2.08316C9.53444 4.57972 9.46729 7.39255 10.417 9.93733C8.39642 12.0596 7.27641 14.882 7.29199 17.8123C7.29199 29.104 14.167 31.5832 20.7087 32.3957C20.0232 33.1039 19.4946 33.9486 19.1572 34.8747C18.8198 35.8007 18.6812 36.7875 18.7503 37.7707V45.8332"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Moon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 50 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      stroke="currentColor"
    >
      <path
        d="M49.56 30.393C49.3672 30.2005 49.1258 30.0642 48.8614 29.9985C48.5971 29.9329 48.3198 29.9404 48.0595 30.0204C44.158 31.1995 40.0098 31.2981 36.0568 30.3055C32.1037 29.313 28.4941 27.2664 25.6125 24.3841C22.7309 21.5017 20.6854 17.8916 19.6938 13.9383C18.7023 9.98503 18.802 5.83682 19.9822 1.93573C20.0611 1.67558 20.0678 1.3989 20.0016 1.13525C19.9354 0.871594 19.7989 0.630867 19.6065 0.438782C19.4142 0.246697 19.1733 0.110469 18.9095 0.0446502C18.6458 -0.0211687 18.3691 -0.014106 18.1091 0.0650835C12.9362 1.65211 8.39527 4.82958 5.13206 9.1457C1.43294 14.0576 -0.367408 20.1404 0.0624355 26.1824C0.492279 32.3165 3.12338 38.0886 7.4714 42.4366C11.8194 46.7846 17.5917 49.4158 23.7257 49.8456C29.8597 50.2755 35.9425 48.4752 40.8545 44.7761C45.1706 41.5129 48.3481 36.972 49.9351 31.7991C50.0142 31.5389 50.0211 31.262 49.9551 30.9984C49.889 30.7346 49.7524 30.4936 49.56 30.3012ZM39.0563 42.4696C34.722 45.7204 29.3604 47.2986 23.9561 46.9146C18.5518 46.5305 13.4673 44.2099 9.63622 40.3788C5.80514 36.5478 3.48454 31.4633 3.10046 26.059C2.71639 20.6547 4.29462 15.2932 7.5454 10.9588C9.86083 7.88882 12.9172 5.45632 16.4285 3.8889C15.6892 7.94934 15.9457 12.1285 17.1758 16.0681C18.406 20.0077 20.5731 23.5902 23.4915 26.5086C26.4099 29.427 29.9924 31.5941 33.932 32.8243C37.8717 34.0544 42.0508 34.3108 46.1113 33.5716C44.5481 37.0875 42.1181 40.1491 39.0488 42.4696H39.0563Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Sun({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 63 63"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      stroke="currentColor"
    >
      <path
        d="M31.5005 45.6176C23.7146 45.6176 17.3828 39.2859 17.3828 31.5C17.3828 23.7141 23.7146 17.3823 31.5005 17.3823C39.2863 17.3823 45.6181 23.7141 45.6181 31.5C45.6181 39.2859 39.2863 45.6176 31.5005 45.6176Z"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        d="M31.5 1.5V8.55882M61.5 31.5H54.4412M8.55882 31.5H1.5M31.5 54.4412V61.5M47.3824 15.6176L52.6765 10.3235M10.3235 52.6765L15.6176 47.3824M10.3235 10.3235L15.6176 15.6176M47.3824 47.3824L52.6765 52.6765"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function XIcon() {
  return (
    <svg
      viewBox="0 0 50 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-4 aspect-square"
      aria-hidden="true"
    >
      <path
        d="M42.7042 0.5L25.3854 19.0729M2.04583 44.1L19.3521 25.5417M33.3542 44.1L0.5 0.5H11.3958L44.25 44.1H33.3542Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.6"
      />
    </svg>
  );
}

export function CopyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M4 16V6a2 2 0 0 1 2-2h10" />
    </svg>
  );
}

export function CodeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function HeartIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M19.5 12.6 12 20l-7.5-7.4a4.5 4.5 0 0 1 6.4-6.3L12 7.2l1.1-.9a4.5 4.5 0 0 1 6.4 6.3Z" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M7 6.5v11l10-5.5L7 6.5Z" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

export function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function PatternCraftIcon({
  className = "h-6 w-6",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="#E8534A"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="4.5" y1="8" x2="11.5" y2="12" />
      <line x1="5.5" y1="17.5" x2="11.5" y2="12" />
      <line x1="4.5" y1="8" x2="5.5" y2="17.5" />
      <line x1="11.5" y1="12" x2="16.5" y2="6.5" />
      <line x1="11.5" y1="12" x2="19" y2="16.5" />
      <circle
        cx="4.5"
        cy="8"
        r="2.2"
        fill="white"
        stroke="#E8534A"
        strokeWidth="2.2"
      />
      <circle
        cx="5.5"
        cy="17.5"
        r="2.2"
        fill="white"
        stroke="#E8534A"
        strokeWidth="2.2"
      />
      <circle
        cx="11.5"
        cy="12"
        r="2.2"
        fill="white"
        stroke="#E8534A"
        strokeWidth="2.2"
      />
      <circle
        cx="16.5"
        cy="6.5"
        r="2.2"
        fill="white"
        stroke="#E8534A"
        strokeWidth="2.2"
      />
      <circle
        cx="19"
        cy="16.5"
        r="2.2"
        fill="white"
        stroke="#E8534A"
        strokeWidth="2.2"
      />
    </svg>
  );
}

export function TwitterIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
  );
}

export function MailIcon({
  className = "h-5 w-5",
  strokeWidth = 1.8,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

export function FileIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    </svg>
  );
}

export function MoonIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

export function SunIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}
