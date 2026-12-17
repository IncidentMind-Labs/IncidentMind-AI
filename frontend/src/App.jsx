import { useEffect, useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  BrainCircuit, LayoutDashboard, Siren,
  History, Database, GitCompare, Activity,
  CheckCircle2, Clock, Sparkles, Send,
  ShieldCheck, ArrowRight, RefreshCw,
  Server, LoaderCircle, AlertCircle
} from "lucide-react";
import "./App.css";

const BACKEND = (import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://incidentmind-backend-k4en.onrender.com"
    : "http://127.0.0.1:8000")).replace(/\/+$/, "");
const API = `${BACKEND}/api`;
const NEEDS_LOGIN = import.meta.env.PROD ||
  !["http://127.0.0.1:8000", "http://localhost:8000"].includes(BACKEND);
const localClient = axios.create({ timeout: 120000 });

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const client = axios.create({
        auth: { username, password },
        timeout: 120000
      });
      await client.get(`${API}/incidents`);
      setPassword("");
      onLogin(client);
    } catch (err) {
      setError(err.response?.status === 401
        ? "Incorrect username or password."
        : "Cannot connect to the backend. Check deployment and CORS settings, then retry.");
    } finally {
      setBusy(false);
    }
  }

  const inputStyle = {
    width: "100%", boxSizing: "border-box", padding: "13px 14px",
    border: "1px solid #34445e", borderRadius: 8,
    background: "#0e1726", color: "#e6eefc", fontSize: 15
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center",
      padding: 24, boxSizing: "border-box", background: "#0e1522", color: "#e6eefc" }}>
      <section className="panel" style={{ width: "100%", maxWidth: 440,
        boxSizing: "border-box", padding: 32, margin: 0 }}>
        <div className="brand" style={{ padding: 0, marginBottom: 28 }}>
          <div className="brand-icon"><BrainCircuit size={27} /></div>
          <div><strong>IncidentMind</strong><small>AI OPERATIONS</small></div>
        </div>
        <div className="eyebrow">SECURE WORKSPACE</div>
        <h1 style={{ margin: "12px 0" }}>Welcome back.</h1>
        <p className="muted">Sign in to access memory-powered incident response.</p>
        <form onSubmit={signIn} style={{ display: "grid", gap: 16, marginTop: 24 }}>
          <label htmlFor="demo-user">Username</label>
          <input id="demo-user" style={inputStyle} value={username}
            onChange={e => setUsername(e.target.value)} autoComplete="username" required />
          <label htmlFor="demo-password">Password</label>
          <input id="demo-password" style={inputStyle} type="password" value={password}
            onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
          {error && <div className="error-message" role="alert"><AlertCircle size={18} /> {error}</div>}
          <button className="primary-button" type="submit" disabled={busy}
            style={{ width: "100%", justifyContent: "center" }}>
            {busy ? <LoaderCircle className="spin" size={18} /> : <ShieldCheck size={18} />}
            {busy ? "Connecting..." : "Sign in"}
          </button>
          <small className="muted">Private demo access · Powered by Hindsight</small>
        </form>
      </section>
    </div>
  );
}

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Report Incident", icon: Siren },
  { name: "Incident History", icon: History },
  { name: "Memory Insights", icon: Database },
  { name: "AI Comparison", icon: GitCompare }
];

function App() {
  const [client, setClient] = useState(null);
 if (NEEDS_LOGIN && !client) return <Login onLogin={(authenticatedClient) => setClient(() => authenticatedClient)} />;
  return <Dashboard client={client || localClient}
    onLogout={NEEDS_LOGIN ? () => setClient(null) : null} />;
}

function Dashboard({ client, onLogout }) {
  const [page, setPage] = useState("Dashboard");
  const [incidents, setIncidents] = useState([]);
  const [description, setDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [online, setOnline] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [useMemory, setUseMemory] = useState(true);
  const [rootCause, setRootCause] = useState("");
  const [resolution, setResolution] = useState("");
  const [comparison, setComparison] = useState(null);

  async function refresh() {
    try {
      const response = await client.get(`${API}/incidents`);
      setIncidents(response.data);
      setOnline(true);
    } catch {
      setOnline(false);
    }
  }

  useEffect(() => {
    client.get(`${API}/incidents`)
      .then(({ data }) => {
        setIncidents(data);
        setOnline(true);
      })
      .catch(() => setOnline(false));
  }, [client]);

  function navigate(name) {
    setPage(name);
    setError("");
    setNotice("");
  }

  async function analyze() {
    if (description.trim().length < 10) {
      setError("Please enter a detailed incident description.");
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");

    try {
      const response = await client.post(`${API}/analyze`, {
        description,
        use_memory: useMemory
      });

      setResult(response.data);
      setRootCause("");
      setResolution("");
      await refresh();
    } catch {
      setError("Analysis failed. Check your connection or backend logs.");
    } finally {
      setLoading(false);
    }
  }

  async function resolveIncident() {
    if (!rootCause.trim() || !resolution.trim()) {
      setError("Enter the confirmed root cause and resolution.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await client.post(`${API}/resolve`, {
        incident_id: result.incident_id,
        root_cause: rootCause,
        resolution
      });

      setResult({
        ...result,
        status: "Resolved",
        root_cause: rootCause,
        resolution
      });

      setNotice("Solution successfully learned and stored in Hindsight.");
      await refresh();
    } catch {
      setError("Could not resolve incident. Check backend logs.");
    } finally {
      setLoading(false);
    }
  }

  async function compare() {
    if (description.trim().length < 10) {
      setError("Enter an incident description to compare.");
      return;
    }

    setLoading(true);
    setError("");
    setComparison(null);

    try {
      const [withoutMemory, withMemory] = await Promise.all([
        client.post(`${API}/analyze`, {
          description,
          use_memory: false
        }),
        client.post(`${API}/analyze`, {
          description,
          use_memory: true
        })
      ]);

      setComparison({
        without: withoutMemory.data,
        with: withMemory.data
      });

      await refresh();
    } catch {
      setError("Comparison failed. Check the backend.");
    } finally {
      setLoading(false);
    }
  }

  const resolved = incidents.filter(
    item => item.status === "Resolved"
  ).length;

  const open = incidents.length - resolved;

  const memories = [
    ...new Set(incidents.flatMap(item => item.memories || []))
  ];

  const stats = [
    { title: "Total Incidents", value: incidents.length, icon: Activity, color: "blue" },
    { title: "Resolved Incidents", value: resolved, icon: CheckCircle2, color: "green" },
    { title: "Open Incidents", value: open, icon: Clock, color: "orange" },
    { title: "Retrieved Memories", value: memories.length, icon: BrainCircuit, color: "purple" }
  ];

  function incidentTable(items) {
    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Incident ID</th>
              <th>Description</th>
              <th>Memories</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.incident_id}>
                <td className="incident-id">{item.incident_id}</td>
                <td>{item.description}</td>
                <td>{item.memory_count}</td>
                <td>
                  <span className={`status ${item.status.toLowerCase()}`}>
                    {item.status}
                  </span>
                </td>
                <td>
                  <button className="small-button" onClick={() => {
                    setResult(item);
                    setDescription(item.description);
                    setRootCause(item.root_cause || "");
                    setResolution(item.resolution || "");
                    navigate("Report Incident");
                  }}>
                    View <ArrowRight size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!items.length && (
          <div className="empty">No incidents reported yet.</div>
        )}
      </div>
    );
  }

  function analysisCard(data) {
    return (
      <div className="analysis markdown">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {data.analysis || "No analysis returned."}
        </ReactMarkdown>
      </div>
    );
  }

  return (
    <div className="app-shell">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={27} />
          </div>
          <div>
            <strong>IncidentMind</strong>
            <small>AI OPERATIONS</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "active" : ""}`}
              onClick={() => navigate(name)}
            >
              <Icon size={19} /> {name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="engine-card">
            <BrainCircuit size={22} />
            <strong>Memory Engine</strong>
            <span>Powered by Hindsight</span>
          </div>
          <div className="connection">
            <span className={`dot ${online ? "online" : "offline"}`} />
            {online ? "Backend online" : "Backend offline"}
          </div>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div className="breadcrumb">
            Operations / {page}
          </div>
          <div className="top-actions">
            <span className="ai-tag">
              <Sparkles size={15} /> AI Powered
            </span>
            <button className="icon-button" onClick={refresh}>
              <RefreshCw size={18} />
            </button>
            {onLogout && (
              <button className="small-button" onClick={onLogout} disabled={loading}>
                Logout
              </button>
            )}
            <div className="avatar">IM</div>
          </div>
        </header>

        <div className="content">

          {error && (
            <div className="error-message">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          {notice && (
            <div className="success-message">
              <CheckCircle2 size={18} /> {notice}
            </div>
          )}

          {page === "Dashboard" && (
            <>
              <div className="hero">
                <div>
                  <div className="eyebrow">INTELLIGENT INCIDENT RESPONSE</div>
                  <h1>Resolve faster.<br />Learn continuously.</h1>
                  <p>
                    Transform every resolved incident into
                    actionable intelligence for the future.
                  </p>
                  <button className="primary-button"
                    onClick={() => navigate("Report Incident")}>
                    <Siren size={18} /> Report New Incident
                    <ArrowRight size={17} />
                  </button>
                </div>
                <BrainCircuit className="hero-icon" size={170} />
              </div>

              <div className="stats-grid">
                {stats.map(({ title, value, icon: Icon, color }) => (
                  <div className="stat-card" key={title}>
                    <div className={`stat-icon ${color}`}>
                      <Icon size={22} />
                    </div>
                    <span>{title}</span>
                    <h2>{value}</h2>
                  </div>
                ))}
              </div>

              <div className="dashboard-grid">
                <section className="panel">
                  <h3>Incident Resolution</h3>
                  <p className="muted">Current session performance</p>

                  <div className="metric">
                    <span>Resolved</span>
                    <strong>{resolved} / {incidents.length}</strong>
                  </div>

                  <div className="progress-track">
                    <div className="progress-fill" style={{
                      width: `${incidents.length ? resolved / incidents.length * 100 : 0}%`
                    }} />
                  </div>

                  <h2 className="percentage">
                    {incidents.length
                      ? Math.round(resolved / incidents.length * 100)
                      : 0}%
                  </h2>
                  <span className="muted">Resolution rate</span>
                </section>

                <section className="panel">
                  <h3>System Architecture</h3>

                  <div className="system-row">
                    <Server size={20} />
                    <div><strong>FastAPI</strong><small>Backend service</small></div>
                  </div>

                  <div className="system-row">
                    <BrainCircuit size={20} />
                    <div><strong>Hindsight</strong><small>Persistent memory</small></div>
                  </div>

                  <div className="system-row">
                    <Sparkles size={20} />
                    <div><strong>Groq</strong><small>AI reasoning engine</small></div>
                  </div>
                </section>
              </div>

              <section className="panel">
                <h3>Recent Incidents</h3>
                {incidentTable(incidents.slice(0, 5))}
              </section>
            </>
          )}

          {page === "Report Incident" && (
            <>
              <h1>Report Incident</h1>
              <p className="muted">
                Diagnose IT problems with memory-enhanced intelligence.
              </p>

              <section className="panel">
                <h3>Incident Description</h3>
                <textarea
                  rows={5}
                  maxLength={5000}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Describe the affected service, error messages and recent changes..."
                />

                <label className="toggle-row">
                  <input type="checkbox" checked={useMemory}
                    onChange={e => setUseMemory(e.target.checked)} />
                  <BrainCircuit size={19} />
                  Enable Hindsight persistent memory
                </label>

                <button className="primary-button"
                  disabled={loading} onClick={analyze}>
                  {loading
                    ? <LoaderCircle className="spin" size={18} />
                    : <Send size={18} />}
                  {loading ? "Processing..." : "Analyze Incident"}
                </button>
              </section>

              {result && (
                <>
                  <section className="panel">
                    <div className="section-heading">
                      <h3><Sparkles size={20} /> AI Analysis</h3>
                      <span className={`status ${result.status.toLowerCase()}`}>
                        {result.status}
                      </span>
                    </div>
                    <p className="muted">{result.incident_id}</p>
                    {analysisCard(result)}
                  </section>

                  <section className="panel">
                    <h3>
                      <BrainCircuit size={20} />
                      Recalled Experiences ({result.memory_count})
                    </h3>

                    {result.memories.map((memory, i) => (
                      <div className="memory-card" key={i}>
                        <Database size={18} />
                        <p>{memory}</p>
                      </div>
                    ))}

                    {!result.memories.length && (
                      <p className="muted">No memories retrieved.</p>
                    )}
                  </section>

                  {result.status !== "Resolved" && (
                    <section className="panel">
                      <h3><ShieldCheck size={20} /> Confirm Resolution</h3>
                      <p className="muted">
                        Only submit a solution after verifying that it worked.
                      </p>
                      <label>Confirmed Root Cause</label>
                      <textarea rows={3} maxLength={3000} value={rootCause}
                        onChange={e => setRootCause(e.target.value)} />
                      <label>Successful Resolution</label>
                      <textarea rows={3} maxLength={5000} value={resolution}
                        onChange={e => setResolution(e.target.value)} />

                      <button className="primary-button"
                        disabled={loading} onClick={resolveIncident}>
                        <CheckCircle2 size={18} />
                        Resolve & Learn
                      </button>
                    </section>
                  )}
                </>
              )}
            </>
          )}

          {page === "Incident History" && (
            <>
              <h1>Incident History</h1>
              <p className="muted">Review incidents in the current backend session.</p>
              <section className="panel">
                {incidentTable(incidents)}
              </section>
            </>
          )}

          {page === "Memory Insights" && (
            <>
              <h1>Memory Insights</h1>
              <p className="muted">
                Explore knowledge retrieved from Hindsight during incident analysis.
              </p>

              <section className="panel">
                <h3><BrainCircuit size={22} /> Retrieved Knowledge</h3>
                {memories.map((memory, i) => (
                  <div className="memory-card" key={i}>
                    <Database size={20} />
                    <div>
                      <small>RECALLED MEMORY {i + 1}</small>
                      <p>{memory}</p>
                    </div>
                  </div>
                ))}

                {!memories.length && (
                  <p className="muted">Analyze an incident to retrieve memories.</p>
                )}
              </section>

              <section className="panel">
                <h3>Continuous Learning</h3>
                <div className="learning-flow">
                  <span>Report</span><ArrowRight />
                  <span>Recall</span><ArrowRight />
                  <span>Analyze</span><ArrowRight />
                  <span>Resolve</span><ArrowRight />
                  <span>Retain</span>
                </div>
              </section>
            </>
          )}

          {page === "AI Comparison" && (
            <>
              <h1>AI Intelligence Comparison</h1>
              <p className="muted">
                Discover the difference persistent memory makes.
              </p>

              <section className="panel">
                <textarea rows={4}
                  maxLength={5000}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Enter the same incident for both AI modes..." />

                <button className="primary-button"
                  disabled={loading} onClick={compare}>
                  {loading
                    ? <LoaderCircle className="spin" size={18} />
                    : <GitCompare size={18} />}
                  {loading ? "Comparing responses..." : "Compare AI Responses"}
                </button>

                <p className="muted">
                  This runs two AI analyses and creates two incident records.
                </p>
              </section>

              {comparison && (
                <div className="comparison-grid">
                  <section className="panel">
                    <h3>Without Memory</h3>
                    <div className="comparison-label">
                      {comparison.without.memory_count} memories retrieved
                    </div>
                    {analysisCard(comparison.without)}
                  </section>

                  <section className="panel memory-panel">
                    <h3><BrainCircuit size={22} /> With Hindsight</h3>
                    <div className="comparison-label">
                      {comparison.with.memory_count} memories retrieved
                    </div>
                    {analysisCard(comparison.with)}
                  </section>
                </div>
              )}
            </>
          )}

          <footer>
            IncidentMind AI · Persistent Intelligence for IT Operations
          </footer>

        </div>
      </main>
    </div>
  );
}

export default App;
