/**
 * Static landing layout shell (Server Component): decorative layers + footer.
 * Interactive blocks are composed as siblings inside this wrapper.
 */
export function LandingShell({ children }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div
          className="absolute -left-[20%] top-0 h-[min(560px,70vw)] w-[min(560px,70vw)] rounded-full"
          style={{
            background:
              "radial-gradient(ellipse 72% 72% at 50% 50%, rgba(139, 92, 246, 0.22), transparent 74%)",
          }}
        />
        <div
          className="absolute -right-[10%] top-[20%] h-[min(480px,60vw)] w-[min(480px,60vw)] rounded-full"
          style={{
            background:
              "radial-gradient(ellipse 72% 72% at 50% 50%, rgba(217, 70, 239, 0.14), transparent 74%)",
          }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full"
          style={{
            background:
              "radial-gradient(ellipse 72% 72% at 50% 50%, rgba(6, 182, 212, 0.1), transparent 74%)",
          }}
        />
      </div>
      {children}
      <footer className="relative z-10 border-t border-[var(--border)] bg-[var(--surface)]/60 py-12 text-center text-sm text-slate-500 backdrop-blur-md dark:text-slate-400">
        <p className="font-medium">
          Branch LMS — multi-branch academics, one polished stack.
        </p>
      </footer>
    </div>
  );
}
