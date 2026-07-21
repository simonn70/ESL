import { MetricCard, PagePanel, RouteCard } from "@/components/dashboard/DashboardBlocks";

export default function StandardPage({ metrics = [], panelTitle, panelDescription, routes = [] }: { metrics?: { label: string; value: string | number; detail?: string }[]; panelTitle: string; panelDescription?: string; routes?: { title: string; description: string; href: string }[] }) {
  return <div className="space-y-6">{metrics.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}</div> : null}{routes.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{routes.map((route) => <RouteCard key={route.href} {...route} />)}</div> : null}<PagePanel title={panelTitle} description={panelDescription} /></div>;
}
