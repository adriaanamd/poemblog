import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BookOpen, Clock3, FileEdit, TrendingUp } from "lucide-react";
import { fetchPoemStats, type Poem } from "@/services/poems";

interface AdminStatisticsProps { poems?: Poem[]; }
const monthFormatter = new Intl.DateTimeFormat("en", { month: "short" });

const buildMonthlyTrend = (poems: Poem[]) => {
  const now = new Date();
  const buckets: { key: string; label: string; poems: number; published: number }[] = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    buckets.push({ key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`, label: monthFormatter.format(date), poems: 0, published: 0 });
  }
  poems.forEach((poem) => {
    const date = new Date(poem.created_at);
    const bucket = buckets.find((item) => item.key === `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`);
    if (bucket) { bucket.poems += 1; if (poem.published) bucket.published += 1; }
  });
  return buckets;
};

const AdminStatistics = ({ poems = [] }: AdminStatisticsProps) => {
  const { data: stats, isLoading } = useQuery({ queryKey: ["poem-stats"], queryFn: fetchPoemStats });
  if (isLoading) return <div className="stat-grid"><div className="stat-card"><div className="loading-bar" /></div><div className="stat-card"><div className="loading-bar" /></div><div className="stat-card"><div className="loading-bar" /></div></div>;

  const total = stats?.total ?? 0;
  const published = stats?.published ?? 0;
  const drafts = stats?.drafts ?? 0;
  const publishRate = total > 0 ? Math.round((published / total) * 100) : 0;
  const monthlyTrend = buildMonthlyTrend(poems);
  const latestMonth = monthlyTrend[monthlyTrend.length - 1];
  const previousMonth = monthlyTrend[monthlyTrend.length - 2];
  const recentGrowth = Math.max(0, (latestMonth?.poems ?? 0) - (previousMonth?.poems ?? 0));
  const statusShare = [{ name: "Published", value: published, color: "#606C38" }, { name: "Drafts", value: drafts, color: "#C08E3A" }];
  const cards = [
    { label: "Total poems", value: total, note: `${recentGrowth > 0 ? `+${recentGrowth}` : "0"} vs last month`, icon: BookOpen },
    { label: "Published", value: published, note: `${publishRate}% publish rate`, icon: TrendingUp },
    { label: "Drafts", value: drafts, note: `${drafts} waiting to be shaped`, icon: FileEdit },
  ];

  return (
    <div>
      <div className="stat-grid">
        {cards.map((card) => <div key={card.label} className="stat-card animate-fade-in"><div style={{ display: "flex", alignItems: "center", gap: "9px", color: "var(--quiet-ink)" }}><card.icon size={15} /><span className="meta-label">{card.label}</span></div><p className="stat-card-value">{card.value}</p><p className="stat-card-note">{card.note}</p></div>)}
      </div>

      <div className="chart-grid">
        <section className="admin-panel chart-panel">
          <p className="eyebrow">Writing rhythm</p>
          <h2 className="chart-heading">Poems created by month</h2>
          <div className="chart-wrap">
            <ResponsiveContainer>
              <AreaChart data={monthlyTrend} margin={{ left: -20, right: 12, top: 10, bottom: 0 }}>
                <defs><linearGradient id="poems-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#C66B3D" stopOpacity={0.35} /><stop offset="100%" stopColor="#C66B3D" stopOpacity={0.02} /></linearGradient></defs>
                <CartesianGrid vertical={false} stroke="rgba(96,108,56,.16)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} stroke="#6D765C" fontSize={11} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} stroke="#6D765C" fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid rgba(96,108,56,.2)", background: "#E8DCC7", color: "#35432F" }} />
                <Area type="monotone" dataKey="poems" stroke="#C66B3D" strokeWidth={2.5} fill="url(#poems-area)" activeDot={{ r: 5, fill: "#606C38" }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="admin-panel chart-panel">
          <p className="eyebrow">Publishing balance</p>
          <h2 className="chart-heading">Published vs drafts</h2>
          <div className="chart-wrap" style={{ height: "220px" }}>
            <ResponsiveContainer><PieChart><Pie data={statusShare} dataKey="value" nameKey="name" innerRadius={57} outerRadius={82} paddingAngle={4}>{statusShare.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid rgba(96,108,56,.2)", background: "#E8DCC7", color: "#35432F" }} /></PieChart></ResponsiveContainer>
          </div>
          <div className="chart-legend">{statusShare.map((item) => <div key={item.name} className="legend-row"><span className="legend-name"><span className="legend-dot" style={{ background: item.color }} />{item.name}</span><strong>{item.value}</strong></div>)}</div>
        </section>
      </div>

      <div className="admin-panel" style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "9px", color: "var(--quiet-ink)", fontFamily: "var(--font-ui)", fontSize: ".75rem" }}><Clock3 size={15} /> {latestMonth?.label ?? "This month"}: {latestMonth?.poems ?? 0} poems added, {latestMonth?.published ?? 0} published.</div>
    </div>
  );
};

export default AdminStatistics;
