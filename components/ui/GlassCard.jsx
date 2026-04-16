export function GlassCard({ children, className = "", elevated = false }) {
  const base = elevated ? "glass-panel-elevated" : "glass-panel";
  return (
    <div
      className={`${base} group relative overflow-hidden p-6 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-violet-400/25 dark:hover:border-violet-400/20 ${className}`}
    >
      {children}
    </div>
  );
}
