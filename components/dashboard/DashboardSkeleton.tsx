export default function DashboardSkeleton() {
  return <div className="min-h-screen bg-slate-50" role="status" aria-label="Loading dashboard">
    <div className="fixed inset-y-0 left-0 hidden w-72 animate-pulse bg-slate-950 lg:block">
      <div className="h-20 border-b border-white/10 p-5"><div className="h-10 w-40 rounded-lg bg-white/10" /></div>
      <div className="space-y-7 p-5">{[1,2,3].map((group)=><div key={group}><div className="h-3 w-20 rounded bg-white/10"/><div className="mt-3 space-y-2">{[1,2,3].map((row)=><div key={row} className="h-10 rounded-lg bg-white/[.07]"/>)}</div></div>)}</div>
    </div>
    <div className="lg:pl-72"><div className="h-16 animate-pulse border-b border-slate-200 bg-white px-7 py-3"><div className="h-10 max-w-md rounded-lg bg-slate-100"/></div><main className="animate-pulse px-4 py-8 md:px-7"><div className="h-8 w-64 rounded bg-slate-200"/><div className="mt-3 h-4 w-full max-w-xl rounded bg-slate-200"/><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map((item)=><div key={item} className="h-32 rounded-xl border border-slate-200 bg-white"/>)}</div><div className="mt-6 h-72 rounded-xl border border-slate-200 bg-white"/></main></div>
    <span className="sr-only">Loading your workspace</span>
  </div>;
}
