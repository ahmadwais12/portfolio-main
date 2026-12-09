import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  Activity, ArrowUpRight, Briefcase, CalendarClock, CalendarRange, CheckCircle2, Circle, Clock,
  Download, Eye, FolderGit2, MessageSquare, Monitor, RefreshCw, Share2, Sparkles,
  Timer, Trophy, UploadCloud, Users, Wrench, Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import PageLoader from '@/components/PageLoader';
import { DashboardHomeSkeleton } from '@/components/Skeletons';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getAnalyticsDashboard, exportAnalyticsCsv, type AnalyticsDashboardData, type AnalyticsRange } from '@/lib/analytics';
import { PUBLIC_PAGES } from '@/analytics/tracker';
import { hasLegacyLocalData, importLegacyLocalData, usePortfolio } from '@/lib/store';
import { cn } from '@/lib/utils';

type Preset = 'today' | 'yesterday' | '7d' | '30d' | 'month' | 'last-month' | 'year' | 'custom';
type TrendMetric = 'both' | 'views' | 'visitors';

const startDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
function presetRange(preset: Preset): AnalyticsRange {
  const now = new Date(); const today = startDay(now);
  switch (preset) {
    case 'today': return { from: today, to: addDays(today, 1) };
    case 'yesterday': return { from: addDays(today, -1), to: today };
    case '7d': return { from: addDays(today, -6), to: addDays(today, 1) };
    case 'month': return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: addDays(today, 1) };
    case 'last-month': return { from: new Date(now.getFullYear(), now.getMonth() - 1, 1), to: new Date(now.getFullYear(), now.getMonth(), 1) };
    case 'year': return { from: new Date(now.getFullYear(), 0, 1), to: addDays(today, 1) };
    default: return { from: addDays(today, -29), to: addDays(today, 1) };
  }
}
const dateInput = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const num = (value: unknown) => Number(value || 0).toLocaleString();
const seconds = (value: number) => value < 60 ? `${Math.round(value)}s` : `${Math.floor(value / 60)}m ${Math.round(value % 60)}s`;
const shortDate = (value: unknown) => new Date(String(value)).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

const colors = ['#06b6d4', '#0ea5e9', '#10b981', '#f59e0b', '#f43f5e', '#0284c7'];
const axisProps = { tick: { fill: 'hsl(var(--muted-foreground))', fontSize: 12 }, tickLine: false, axisLine: { stroke: 'hsl(var(--border))' } };
const gridProps = { strokeDasharray: '3 3', stroke: 'hsl(var(--border))', vertical: false };
const tooltipProps = {
  contentStyle: { background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 12, color: 'hsl(var(--popover-foreground))', boxShadow: '0 10px 30px -10px rgb(0 0 0 / 0.35)' },
  labelStyle: { color: 'hsl(var(--foreground))', fontWeight: 600 },
  itemStyle: { color: 'hsl(var(--popover-foreground))' },
};
const legendProps = { wrapperStyle: { fontSize: 12, color: 'hsl(var(--muted-foreground))' } };
const pageName = (route: string) => PUBLIC_PAGES.find(item => item.path === route)?.name || route;

const Panel = ({ title, icon: Icon, action, className, contentClassName, children }: { title: ReactNode; icon: typeof Activity; action?: ReactNode; className?: string; contentClassName?: string; children: ReactNode }) => (
  <Card className={cn('border-border/60 bg-card/80 shadow-sm backdrop-blur', className)}>
    <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 pb-3">
      <CardTitle className="flex items-center gap-2.5 text-base font-semibold text-foreground">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
        {title}
      </CardTitle>
      {action}
    </CardHeader>
    <CardContent className={contentClassName}>{children}</CardContent>
  </Card>
);

const Empty = ({ children }: { children: ReactNode }) => (
  <div className="flex h-full min-h-24 items-center justify-center rounded-xl border border-dashed border-border/70 bg-muted/30 p-4 text-center text-sm text-muted-foreground">{children}</div>
);

const LoadingBlock = () => <div className="h-full min-h-48 animate-pulse rounded-xl bg-muted/40" />;

const ClockText = () => {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-primary" />{time.toLocaleTimeString()}</span>;
};

const DashboardHome = () => {
  const { about, projects, skills, testimonials, services } = usePortfolio();
  const stats = { projects: projects.length, skills: skills.length, testimonials: testimonials.length, services: services.length };
  const [showImport, setShowImport] = useState(hasLegacyLocalData);
  const [importing, setImporting] = useState(false);
  const [preset, setPreset] = useState<Preset>('30d');
  const [customFrom, setCustomFrom] = useState(dateInput(presetRange('30d').from));
  const [customTo, setCustomTo] = useState(dateInput(addDays(presetRange('30d').to, -1)));
  const [trendMetric, setTrendMetric] = useState<TrendMetric>('both');
  const [analytics, setAnalytics] = useState<AnalyticsDashboardData | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState('');

  const handleImport = async () => {
    setImporting(true);
    try {
      await importLegacyLocalData();
      setShowImport(false);
      toast.success('Your browser data is now saved in the database and visible on the website');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  const lastVisited = localStorage.getItem('dashboard_last_visited') || 'First visit';

  useEffect(() => {
    localStorage.setItem('dashboard_last_visited', new Date().toLocaleString());
  }, []);

  const range = useMemo(
    () => preset === 'custom'
      ? { from: new Date(`${customFrom}T00:00:00`), to: addDays(new Date(`${customTo}T00:00:00`), 1) }
      : presetRange(preset),
    [preset, customFrom, customTo],
  );

  const load = useCallback(async () => {
    setAnalyticsLoading(true);
    setAnalyticsError('');
    try {
      const { data: result, error } = await getAnalyticsDashboard(range);
      if (error) { setAnalyticsError(error.message); setAnalytics(null); }
      else setAnalytics(result);
    } catch (e) {
      setAnalyticsError(e instanceof Error ? e.message : 'Unable to load analytics');
      setAnalytics(null);
    } finally {
      setAnalyticsLoading(false);
    }
  }, [range]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => { void load(); }, 600_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const handleExport = async () => {
    try {
      const csv = await exportAnalyticsCsv(range);
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `portfolio-analytics-${dateInput(range.from)}-to-${dateInput(addDays(range.to, -1))}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Analytics CSV exported');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Unable to export analytics');
    }
  };

  const totals = analytics?.totals;
  const kpis = [
    { title: 'Page views', value: num(totals?.views), note: `Today: ${num(totals?.today_views)}`, icon: Eye, tone: 'text-cyan-500 bg-cyan-500/10' },
    { title: 'Unique visitors', value: num(totals?.visitors), note: `Today: ${num(totals?.today_visitors)}`, icon: Users, tone: 'text-sky-500 bg-sky-500/10' },
    { title: 'Sessions', value: num(totals?.sessions), note: `${Number(totals?.avg_pages_per_session || 0).toFixed(1)} pages / session`, icon: Activity, tone: 'text-emerald-500 bg-emerald-500/10' },
    { title: 'Avg. session', value: seconds(totals?.avg_session_seconds || 0), note: `Returning: ${num(totals?.returning)}`, icon: Timer, tone: 'text-amber-500 bg-amber-500/10' },
  ];

  const completionItems = [
    { label: 'Profile Info', done: Boolean(about.full_name && about.title) },
    { label: 'Projects Added', done: stats.projects > 0 },
    { label: 'Skills Listed', done: stats.skills > 0 },
    { label: 'Services Defined', done: stats.services > 0 },
    { label: 'Testimonials Added', done: stats.testimonials > 0 },
  ];
  const completionPercent = Math.round((completionItems.filter(i => i.done).length / completionItems.length) * 100);

  const contentCards = [
    { title: 'Total Projects', value: stats.projects, icon: FolderGit2, link: '/dashboard/projects', gradient: 'from-sky-500 to-cyan-500' },
    { title: 'Skills', value: stats.skills, icon: Wrench, link: '/dashboard/skills', gradient: 'from-sky-500 to-blue-600' },
    { title: 'Testimonials', value: stats.testimonials, icon: MessageSquare, link: '/dashboard/testimonials', gradient: 'from-cyan-500 to-sky-600' },
    { title: 'Services', value: stats.services, icon: Briefcase, link: '/dashboard/services', gradient: 'from-sky-600 to-blue-600' },
  ];

  const quickActions = [
    { label: 'Add New Project', icon: FolderGit2, link: '/dashboard/projects' },
    { label: 'Manage Skills', icon: Wrench, link: '/dashboard/skills' },
    { label: 'Add Testimonial', icon: MessageSquare, link: '/dashboard/testimonials' },
    { label: 'Update Services', icon: Briefcase, link: '/dashboard/services' },
  ];

  const topPages = (analytics?.pages ?? []).slice(0, 5);
  const maxPageViews = Math.max(1, ...topPages.map(page => page.views));
  const recentVisits = (analytics?.recent ?? []).slice(0, 6);

  return (
    <PageLoader skeleton={<DashboardHomeSkeleton />} delay={600}>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Welcome Banner */}
        <motion.div
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 p-6 sm:p-8"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        >
          <div className="absolute inset-0 bg-gradient-mesh opacity-30" />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <motion.div className="flex items-center gap-2 mb-2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                <Sparkles className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-primary">Welcome Back{about.full_name ? `, ${about.full_name.split(' ')[0]}` : ''}!</span>
              </motion.div>
              <motion.h1 className="text-3xl md:text-4xl font-bold mb-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                Dashboard <span className="bg-gradient-primary bg-clip-text text-transparent">Overview</span>
              </motion.h1>
              <motion.div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                <ClockText />
                <span>Dashboard last visited: {lastVisited}</span>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {showImport && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-primary/10 p-2"><UploadCloud className="h-5 w-5 text-primary" /></div>
                <div>
                  <p className="font-semibold text-foreground">Content found in this browser</p>
                  <p className="text-sm text-muted-foreground">Earlier edits were saved only in this browser. Import them into the database so every visitor sees them.</p>
                </div>
              </div>
              <Button onClick={() => void handleImport()} disabled={importing} className="shrink-0 gap-2 bg-gradient-primary hover:opacity-90">
                <UploadCloud className="h-4 w-4" /> {importing ? 'Importing...' : 'Import my local data'}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/60 bg-card/80 p-3 shadow-sm">
          <span className="flex items-center gap-2 text-sm font-medium text-foreground"><CalendarRange className="h-4 w-4 text-primary" />Date range</span>
          <Select value={preset} onValueChange={value => setPreset(value as Preset)}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="yesterday">Yesterday</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="month">This month</SelectItem>
              <SelectItem value="last-month">Last month</SelectItem>
              <SelectItem value="year">This year</SelectItem>
              <SelectItem value="custom">Custom range</SelectItem>
            </SelectContent>
          </Select>
          {preset === 'custom' && (
            <>
              <Input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)} className="w-40" aria-label="From date" />
              <span className="text-sm text-muted-foreground">to</span>
              <Input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)} className="w-40" aria-label="To date" />
            </>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="hidden items-center gap-2 text-xs text-muted-foreground xl:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Auto refresh every 10 minutes
            </span>
            <Button variant="outline" size="sm" onClick={handleExport}><Download className="mr-2 h-4 w-4" />Export CSV</Button>
            <Button variant="outline" size="sm" onClick={() => void load()} disabled={analyticsLoading}>
              <RefreshCw className={cn('mr-2 h-4 w-4', analyticsLoading && 'animate-spin')} />Refresh
            </Button>
          </div>
        </div>

        {analyticsError && (
          <Card className="border-amber-500/40 bg-amber-500/5">
            <CardContent className="p-4 text-sm">
              <p className="font-semibold text-foreground">Traffic data is unavailable right now</p>
              <p className="mt-1 break-words text-muted-foreground">{analyticsError}. Content cards below still work; check the analytics migration and your admin role.</p>
            </CardContent>
          </Card>
        )}

        {/* Traffic KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map(({ title, value, note, icon: Icon, tone }, index) => (
            <motion.div key={title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
              <Card className="group border-border/60 bg-card/80 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                <CardContent className="flex items-start justify-between gap-3 p-5">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
                    {analyticsLoading && !analytics
                      ? <div className="mt-2 h-7 w-20 animate-pulse rounded bg-muted/60" />
                      : <p className="mt-2 truncate text-2xl font-bold text-foreground">{value}</p>}
                    <p className="mt-1 text-xs text-muted-foreground">{note}</p>
                  </div>
                  <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-110', tone)}><Icon className="h-5 w-5" /></span>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Charts row 1 */}
        <div className="grid gap-6 xl:grid-cols-3">
          <Panel
            title="Traffic trend"
            icon={Activity}
            className="xl:col-span-2"
            contentClassName="h-72"
            action={
              <div className="inline-flex rounded-lg border border-border/60 bg-muted/50 p-0.5">
                {([['both', 'Both'], ['views', 'Views'], ['visitors', 'Visitors']] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTrendMetric(key)}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                      trendMetric === key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            }
          >
            {analyticsLoading && !analytics ? <LoadingBlock /> : analytics?.series.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.series}>
                  <defs>
                    <linearGradient id="dashViewsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={colors[0]} stopOpacity={0.45} />
                      <stop offset="100%" stopColor={colors[0]} stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="dashVisitorsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={colors[1]} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={colors[1]} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid {...gridProps} />
                  <XAxis dataKey="date" tickFormatter={shortDate} {...axisProps} />
                  <YAxis allowDecimals={false} {...axisProps} />
                  <Tooltip {...tooltipProps} labelFormatter={value => new Date(String(value)).toLocaleDateString()} />
                  <Legend {...legendProps} />
                  {trendMetric !== 'visitors' && <Area type="monotone" dataKey="views" name="Views" stroke={colors[0]} strokeWidth={2.5} fill="url(#dashViewsFill)" />}
                  {trendMetric !== 'views' && <Area type="monotone" dataKey="visitors" name="Visitors" stroke={colors[1]} strokeWidth={2.5} fill="url(#dashVisitorsFill)" />}
                </AreaChart>
              </ResponsiveContainer>
            ) : <Empty>No visits in this range.</Empty>}
          </Panel>

          <Panel title="Devices" icon={Monitor} contentClassName="h-72">
            {analyticsLoading && !analytics ? <LoadingBlock /> : analytics?.devices.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={analytics.devices} dataKey="views" nameKey="device" innerRadius={55} outerRadius={90} paddingAngle={3} stroke="hsl(var(--card))">
                    {analytics.devices.map((entry, index) => <Cell key={entry.device} fill={colors[index % colors.length]} />)}
                  </Pie>
                  <Tooltip {...tooltipProps} />
                  <Legend {...legendProps} />
                </PieChart>
              </ResponsiveContainer>
            ) : <Empty>No device data yet.</Empty>}
          </Panel>
        </div>

        {/* Charts row 2 */}
        <div className="grid gap-6 xl:grid-cols-2">
          <Panel title="New vs returning visitors" icon={Users} contentClassName="h-72">
            {analyticsLoading && !analytics ? <LoadingBlock /> : analytics?.series.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.series}>
                  <CartesianGrid {...gridProps} />
                  <XAxis dataKey="date" tickFormatter={shortDate} {...axisProps} />
                  <YAxis allowDecimals={false} {...axisProps} />
                  <Tooltip {...tooltipProps} labelFormatter={value => new Date(String(value)).toLocaleDateString()} />
                  <Legend {...legendProps} />
                  <Bar dataKey="new_visitors" name="New" stackId="a" fill={colors[0]} />
                  <Bar dataKey="returning_visitors" name="Returning" stackId="a" fill={colors[1]} radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <Empty>No visitors in this range.</Empty>}
          </Panel>

          <Panel title="Traffic sources" icon={Share2} contentClassName="h-72">
            {analyticsLoading && !analytics ? <LoadingBlock /> : analytics?.sources.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.sources.slice(0, 6)} layout="vertical" margin={{ left: 12 }}>
                  <CartesianGrid {...gridProps} vertical horizontal={false} />
                  <XAxis type="number" allowDecimals={false} {...axisProps} />
                  <YAxis dataKey="source" type="category" width={95} {...axisProps} />
                  <Tooltip {...tooltipProps} />
                  <Bar dataKey="visitors" name="Visitors" fill={colors[2]} radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <Empty>No traffic sources in this range.</Empty>}
          </Panel>
        </div>

        {/* Top pages + recent visits */}
        <div className="grid gap-6 xl:grid-cols-2">
          <Panel
            title="Top pages"
            icon={Trophy}
            action={<Link to="/dashboard/analytics" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">Full analytics <ArrowUpRight className="h-3 w-3" /></Link>}
          >
            {analyticsLoading && !analytics ? <LoadingBlock /> : topPages.length ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="py-2 font-medium">Page</th>
                    <th className="font-medium">Views</th>
                    <th className="font-medium">Visitors</th>
                  </tr>
                </thead>
                <tbody>
                  {topPages.map((page, index) => (
                    <tr key={page.page} className="border-b border-border/60 text-foreground last:border-0">
                      <td className="py-3 pr-3">
                        <span className="mr-2 text-muted-foreground">{index + 1}.</span>{pageName(page.page)}
                        <div className="mt-1.5 h-1.5 w-full max-w-48 overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-gradient-primary" style={{ width: `${Math.round((page.views / maxPageViews) * 100)}%` }} />
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">{page.page}</div>
                      </td>
                      <td className="align-top pt-3">{num(page.views)}</td>
                      <td className="align-top pt-3">{num(page.visitors)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <Empty>No page views in this range.</Empty>}
          </Panel>

          <Panel title="Recent visits" icon={CalendarClock}>
            {analyticsLoading && !analytics ? <LoadingBlock /> : recentVisits.length ? (
              <ul className="divide-y divide-border/60">
                {recentVisits.map((visit, index) => (
                  <li key={`${visit.viewed_at}-${index}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="min-w-0 truncate text-foreground">
                      <span className="font-medium">{pageName(visit.page)}</span>
                      <span className="text-muted-foreground"> via {visit.source}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">{visit.device} · {new Date(visit.viewed_at).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            ) : <Empty>No real visits recorded for this range.</Empty>}
          </Panel>
        </div>

        {/* Content cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {contentCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.div key={card.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
                <Link to={card.link}>
                  <Card className="group relative overflow-hidden glass-card hover:shadow-glow transition-all duration-500 cursor-pointer border-0">
                    <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
                      <motion.div className={`p-2.5 rounded-xl bg-gradient-to-br ${card.gradient} shadow-lg`} whileHover={{ scale: 1.1, rotate: 5 }} whileTap={{ scale: 0.95 }}>
                        <Icon className="w-5 h-5 text-white" />
                      </motion.div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">{card.value}</div>
                      <p className="mt-2 text-xs text-muted-foreground">Live on your website</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
            <Card className="glass-card border-0 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <div className="p-2 rounded-lg bg-primary/10"><Zap className="w-5 h-5 text-primary" /></div>
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {quickActions.map((action, index) => {
                  const Icon = action.icon;
                  return (
                    <motion.div key={action.label} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + index * 0.08 }}>
                      <Link to={action.link}>
                        <Button variant="outline" className="w-full justify-between group hover:border-primary/50 transition-all">
                          <span className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:scale-110 transition-transform"><Icon className="w-4 h-4" /></div>
                            {action.label}
                          </span>
                          <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Button>
                      </Link>
                    </motion.div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <Card className="glass-card border-0 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <div className="p-2 rounded-lg bg-secondary/10"><Activity className="w-5 h-5 text-secondary" /></div>
                  Portfolio Completion
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Overall Progress</span>
                    <span className="font-bold bg-gradient-primary bg-clip-text text-transparent">{completionPercent}%</span>
                  </div>
                  <Progress value={completionPercent} className="h-2" />
                </div>
                <ul className="space-y-2.5 mt-2">
                  {completionItems.map((item, i) => (
                    <motion.li key={i} className="flex items-center gap-3 text-sm" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.06 }}>
                      {item.done
                        ? <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                        : <Circle className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                      <span className={item.done ? 'text-foreground' : 'text-muted-foreground'}>{item.label}</span>
                    </motion.li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
            <Card className="glass-card border-0 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <div className="p-2 rounded-lg bg-primary/10"><Share2 className="w-5 h-5 text-primary" /></div>
                  This period at a glance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Views this week</span><span className="font-semibold text-foreground">{num(totals?.week_views)}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Views this month</span><span className="font-semibold text-foreground">{num(totals?.month_views)}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Views this year</span><span className="font-semibold text-foreground">{num(totals?.year_views)}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Visitors this month</span><span className="font-semibold text-foreground">{num(totals?.month_visitors)}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Top page</span><span className="max-w-[55%] truncate font-semibold text-foreground">{analytics?.pages[0] ? pageName(analytics.pages[0].page) : '—'}</span></div>
                <Link to="/dashboard/analytics"><Button variant="outline" className="mt-2 w-full">Open full analytics</Button></Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </PageLoader>
  );
};

export default DashboardHome;
