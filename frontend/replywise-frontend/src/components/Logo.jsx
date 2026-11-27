/**
 * ReplyWise Logo Component
 * Professional branding asset for the application
 */
export default function Logo({ size = 'md', variant = 'default' }) {
  const sizeMap = {
    sm: { container: 'h-6 w-6', text: 'text-sm' },
    md: { container: 'h-8 w-8', text: 'text-base' },
    lg: { container: 'h-10 w-10', text: 'text-lg' },
    xl: { container: 'h-12 w-12', text: 'text-xl' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div className="flex items-center gap-2">
      {/* Logo Icon */}
      <svg
        className={`${currentSize.container} flex-shrink-0`}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background Circle */}
        <circle cx="20" cy="20" r="20" fill="#6366f1" />
        
        {/* Letter R with arrow */}
        <g>
          {/* Main vertical stroke of R */}
          <path
            d="M 13 10 L 13 30"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          
          {/* Top curve of R */}
          <path
            d="M 13 10 Q 22 10 22 17.5 Q 22 20 19 21"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          
          {/* Diagonal leg of R */}
          <path
            d="M 19 21 L 27 30"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>

        {/* Reply arrow indicator */}
        <g>
          <path
            d="M 30 8 L 32 10 L 30 12"
            stroke="#a5f3fc"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M 32 10 L 26 10"
            stroke="#a5f3fc"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </svg>

      {/* Text Logo */}
      <span
        className={`font-bold bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent ${currentSize.text} whitespace-nowrap`}
      >
        ReplyWise
      </span>
    </div>
  );
}
