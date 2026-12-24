import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, BarChart, Bar,
} from "recharts";
import { kpis, monthlyChurn, churnByContract, atRisk } from "./data";
import "./App.css";

const nav = ["Overview", "Customers", "Risk scores", "What-if", "Settings"];

function riskClass(risk) {
  if (risk >= 75) return "badge high";
  if (risk >= 50) return "badge medium";
  return "badge low";
}

export default function App() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand"><span className="logo">C</span>ChurnSight</div>
        <nav>
          {nav.map((item, i) => (
            <button key={item} className={i === 0 ? "nav-item active" : "nav-item"}>
              {item}
            </button>
          ))}
        </nav>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <h1>Overview</h1>
            <p className="muted">Subscription churn at a glance · sample data</p>
          </div>
          <button className="btn">Export report</button>
        </header>

        <section className="kpis">
          {kpis.map((k) => (
            <div className="card kpi" key={k.label}>
              <span className="muted">{k.label}</span>
              <strong>{k.value}</strong>
              <span className={k.good ? "change good" : "change bad"}>{k.change}</span>
            </div>
          ))}
        </section>

        <section className="charts">
          <div className="card">
            <h2>Monthly churn rate (%)</h2>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthlyChurn}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e9f2" />
                <XAxis dataKey="month" tickLine={false} interval={0} />
                <YAxis domain={[24, 30]} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="rate" stroke="#2f5bea" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2>Churn by contract type (%)</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={churnByContract}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e9f2" />
                <XAxis dataKey="contract" tickLine={false} />
                <YAxis tickLine={false} />
                <Tooltip />
                <Bar dataKey="rate" fill="#2f5bea" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <h2>Customers most at risk</h2>
          <table>
            <thead>
              <tr>
                <th>Customer</th><th>Contract</th><th>Monthly</th>
                <th>Tenure</th><th>Risk</th><th>Main reason</th>
              </tr>
            </thead>
            <tbody>
              {atRisk.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.contract}</td>
                  <td>${c.monthly.toFixed(2)}</td>
                  <td>{c.tenure} mo</td>
                  <td><span className={riskClass(c.risk)}>{c.risk}%</span></td>
                  <td>{c.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}
