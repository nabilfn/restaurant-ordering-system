// ── Skeleton loader ──────────────────────────────────────────
export const Skeleton = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse bg-gray-800 rounded-xl ${className}`} />
);

// ── Stat card ────────────────────────────────────────────────
export const StatCard = ({
  label, value, color = 'text-white', bg = 'bg-gray-900 border-gray-800'
}: {
  label: string; value: string | number; color?: string; bg?: string;
}) => (
  <div className={`rounded-2xl p-5 border ${bg} text-center`}>
    <p className={`text-2xl font-bold ${color}`}>{value}</p>
    <p className="text-gray-500 text-xs mt-1 uppercase tracking-widest">{label}</p>
  </div>
);

// ── Section header ───────────────────────────────────────────
export const SectionHeader = ({ title, count }: { title: string; count?: number }) => (
  <div className="flex items-center gap-3 mb-4">
    <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest">{title}</h2>
    <div className="flex-1 h-px bg-gray-800" />
    {count !== undefined && count > 0 && (
      <span className="bg-gray-700 text-gray-300 text-xs font-bold px-2 py-0.5 rounded-full">{count}</span>
    )}
  </div>
);

// ── Badge ────────────────────────────────────────────────────
export const Badge = ({ status }: { status: string }) => {
  const config: Record<string, string> = {
    pending:   'bg-yellow-500/15 text-yellow-400 border-yellow-500/25',
    confirmed: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
    cooking:   'bg-purple-500/15 text-purple-400 border-purple-500/25',
    ready:     'bg-green-500/15 text-green-400 border-green-500/25',
    completed: 'bg-gray-500/15 text-gray-400 border-gray-500/25',
  };
  return (
    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold border capitalize ${config[status] || config.pending}`}>
      {status}
    </span>
  );
};

// ── Empty state ──────────────────────────────────────────────
export const EmptyState = ({ title, subtitle, action }: {
  title: string; subtitle?: string; action?: React.ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <div className="w-16 h-16 bg-gray-900 border border-gray-800 rounded-2xl flex items-center justify-center mb-4">
      <svg className="w-7 h-7 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    </div>
    <p className="text-gray-400 font-semibold">{title}</p>
    {subtitle && <p className="text-gray-600 text-sm mt-1">{subtitle}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

// ── Card ─────────────────────────────────────────────────────
export const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-gray-900 rounded-2xl border border-gray-800 ${className}`}>
    {children}
  </div>
);

// ── Button ───────────────────────────────────────────────────
export const Button = ({
  children, onClick, variant = 'primary', size = 'md', disabled = false, className = ''
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
}) => {
  const variants = {
    primary:   'bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/15',
    secondary: 'bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-700',
    danger:    'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25',
    ghost:     'hover:bg-gray-800 text-gray-400 hover:text-white',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-sm rounded-xl',
    lg: 'px-6 py-3 text-sm rounded-xl',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
};

// ── Loading spinner ──────────────────────────────────────────
export const Spinner = () => (
  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
  </svg>
);

// ── Page wrapper ─────────────────────────────────────────────
export const PageWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-gray-950 text-white">
    {children}
  </div>
);