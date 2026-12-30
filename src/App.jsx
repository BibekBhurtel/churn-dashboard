import { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, BarChart, Bar,
} from "recharts";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const API_URL = `${API_BASE}/api/summary`;
const nav = ["Overview", "Customers", "Risk scores", "What-if", "Settings"];

function riskClass(risk) {
  if (risk >= 75) return "badge high";
  if (risk >= 50) return "badge medium";
  return "badge low";
}

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`API returned ${res.status}`);
        return res.json();
      })
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  const kpis = data && [
    { label: "Customers", value: data.kpis.customers.toLocaleString(), hint: "in dataset" },
    { label: "Churn rate", value: `${data.kpis.churnRate}%`, hint: "left the company" },
    {
      label: "Revenue at risk",
      value: `$${data.kpis.revenueAtRisk.toLocaleString()}`,
      hint: "per month, high-risk customers",
    },
    { label: "High-risk customers", value: data.kpis.highRisk.toLocaleString(), hint: "risk score 80%+" },
  ];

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
            <p className="muted">Telco customer churn · scored live by the ML model</p>
          </div>
          <button className="btn">Export report</button>
        </header>

        {error && (
          <div className="card">
            <h2>Couldn't load data</h2>
            <p className="muted">
              {error}. Is the API running? Start it with{" "}
              <code>uvicorn main:app --reload</code> in the api folder.
            </p>
          </div>
        )}

        {!error && !data && <p className="muted">Loading…</p>}

        {data && (
          <>
                  {error && <p className="muted">Couldn't load data: {error}</p>}

        {!data && !error && (
          <p className="muted">Loading… the free server can take up to a minute to wake up.</p>
        )}

        <section className="kpis"></section>
            <section className="kpis">
              {kpis.map((k) => (
                <div className="card kpi" key={k.label}>
                  <span className="muted">{k.label}</span>
                  <strong>{k.value}</strong>
                  <span className="muted">{k.hint}</span>
                </div>
              ))}
            </section>

            <section className="charts">
              <div className="card">
                <h2>Churn rate by tenure (%)</h2>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={data.churnByTenure}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e9f2" />
                    <XAxis dataKey="group" tickLine={false} interval={0} padding={{ left: 20, right: 30 }} />
                    <YAxis tickLine={false} />
                    <Tooltip />
                    <Line type="monotone" dataKey="rate" stroke="#2f5bea" strokeWidth={3} dot />
                  </LineChart>
                </ResponsiveContainer>
                <p className="muted">Months as a customer</p>
              </div>

              <div className="card">
                <h2>Churn by contract type (%)</h2>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={data.churnByContract}>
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
                    <th>Tenure</th><th>Risk</th><th>Main reasons</th>
                  </tr>
                </thead>
                <tbody>
                  {data.atRisk.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td>{c.contract}</td>
                      <td>${c.monthly.toFixed(2)}</td>
                      <td>{c.tenure} mo</td>
                      <td><span className={riskClass(c.risk)}>{c.risk}%</span></td>
                      <td>{c.reasons.join(", ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </main>
    </div>
  );
}