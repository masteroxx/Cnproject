import { useEffect, useMemo, useRef, useState } from 'react'

const navGroups = [
  {
    label: 'MONITOR',
    items: [
      ['Command center', 'grid'],
      ['Live traffic', 'activity'],
      ['Attack lab', 'flask'],
    ],
  },
  {
    label: 'INVESTIGATE',
    items: [
      ['Incidents', 'shield'],
      ['Analytics', 'chart'],
      ['Model health', 'cpu'],
    ],
  },
  {
    label: 'MANAGE',
    items: [
      ['Reports', 'file'],
      ['Settings', 'settings'],
      ['Integrations', 'plug'],
    ],
  },
]

const initialIncidents = [
  { id: 'INC-2048', title: 'SSH brute-force attempt', type: 'Brute force', severity: 'Critical', source: '185.220.101.42', target: '10.0.4.12', time: '2 min ago', events: 428, status: 'Investigating' },
  { id: 'INC-2047', title: 'TCP SYN flood detected', type: 'DDoS', severity: 'High', source: '45.142.212.61', target: '10.0.1.8', time: '11 min ago', events: 12840, status: 'Open' },
  { id: 'INC-2046', title: 'Horizontal port scan', type: 'Port scan', severity: 'Medium', source: '91.92.109.14', target: '10.0.2.0/24', time: '24 min ago', events: 96, status: 'Open' },
  { id: 'INC-2045', title: 'Unusual outbound volume', type: 'Anomaly', severity: 'Low', source: '10.0.3.29', target: '185.199.108.153', time: '1 hr ago', events: 34, status: 'Resolved' },
]

const initialFlows = [
  { time: '14:32:08.421', source: '185.220.101.42', destination: '10.0.4.12', port: 22, protocol: 'TCP', packets: 284, duration: '18.4s', flag: 'SYN', severity: 'Critical' },
  { time: '14:31:56.108', source: '45.142.212.61', destination: '10.0.1.8', port: 443, protocol: 'TCP', packets: 1240, duration: '0.8s', flag: 'SYN', severity: 'High' },
  { time: '14:31:43.772', source: '91.92.109.14', destination: '10.0.2.14', port: 3389, protocol: 'TCP', packets: 12, duration: '0.2s', flag: 'SYN', severity: 'Medium' },
  { time: '14:31:28.091', source: '10.0.3.29', destination: '8.8.8.8', port: 53, protocol: 'UDP', packets: 6, duration: '0.1s', flag: '—', severity: 'Low' },
  { time: '14:31:09.448', source: '10.0.1.17', destination: '142.250.72.14', port: 443, protocol: 'TCP', packets: 42, duration: '2.1s', flag: 'ACK', severity: 'Normal' },
  { time: '14:30:54.222', source: '185.220.101.42', destination: '10.0.4.12', port: 22, protocol: 'TCP', packets: 316, duration: '22.7s', flag: 'SYN', severity: 'Critical' },
]

const trafficSeries = [34, 30, 38, 35, 42, 39, 47, 44, 52, 49, 58, 55, 63, 58, 67, 60, 71, 65, 76, 69, 81, 74, 87, 77, 91, 84, 100, 86, 96, 82, 90, 75, 82, 67, 78, 64, 70, 56, 63, 52, 58, 46, 54, 43, 50, 39, 45, 35]

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
    flask: <><path d="M9 3h6M10 3v6l-5.5 9.2A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.8L14 9V3" /><path d="M8 15h8" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m7 14 4-4 4 3 6-7" /></>,
    cpu: <><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 9h6v6H9zM9 1v3m6-3v3M9 20v3m6-3v3M20 9h3m-3 6h3M1 9h3m-3 6h3" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z" transform="translate(-1 -1)" /></>,
    plug: <><path d="M12 22v-5m-5-6V4m10 7V4M5 11h14v2a7 7 0 0 1-7 7v2" /><path d="M3 4v4m18-4v4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13a2 2 0 0 0 4 0" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    down: <path d="m7 10 5 5 5-5" />,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5m-5 5V3" /></>,
    plus: <path d="M12 5v14m-7-7h14" />,
    close: <path d="m18 6-12 12M6 6l12 12" />,
    check: <path d="m5 12 4 4L19 6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    dots: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    network: <><circle cx="12" cy="5" r="2" /><circle cx="5" cy="19" r="2" /><circle cx="19" cy="19" r="2" /><path d="m11 7-5 10m7-10 5 10M7 19h10" /></>,
    pulse: <><path d="M2 12h4l3-8 5 16 3-8h5" /></>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name] || paths.grid}</svg>
}

function Severity({ value }) {
  const tone = value.toLowerCase().replace(' ', '-')
  return <span className={`severity severity-${tone}`}><i />{value}</span>
}

function Button({ children, variant = 'secondary', icon, onClick, ...props }) {
  return <button className={`button button-${variant}`} onClick={onClick} {...props}>{icon && <Icon name={icon} size={15} />}{children}</button>
}

function Chart({ compact = false }) {
  const points = trafficSeries.map((value, index) => `${(index / (trafficSeries.length - 1)) * 100},${100 - value}`).join(' ')
  const area = `0,100 ${points} 100,100`
  return <div className={`chart ${compact ? 'chart-compact' : ''}`}>
    <div className="chart-grid"><span>1.2k</span><span>900</span><span>600</span><span>300</span><span>0</span></div>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Network traffic trend over the last 24 hours">
      <defs><linearGradient id="traffic-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#55d6be" stopOpacity=".25" /><stop offset="100%" stopColor="#55d6be" stopOpacity="0" /></linearGradient></defs>
      <polygon points={area} fill="url(#traffic-fill)" />
      <polyline points={points} fill="none" stroke="#55d6be" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
      <polyline points="0,88 100,88" fill="none" stroke="#f4a45f" strokeWidth=".7" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
    </svg>
    <div className="chart-labels"><span>00:00</span><span>04:00</span><span>08:00</span><span>12:00</span><span>16:00</span><span>20:00</span><span>Now</span></div>
  </div>
}

function Donut({ percent = 68 }) {
  return <div className="donut" style={{ '--percent': `${percent * 3.6}deg` }}><div><strong>{percent}%</strong><span>benign</span></div></div>
}

function StatCard({ label, value, change, tone, icon }) {
  const isTrend = /^[+-]\d/.test(change)
  return <article className="stat-card">
    <div className="stat-head"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon name={icon} size={17} /></span></div>
    <div className="stat-value">{value}</div>
    <div className="stat-foot"><span className={isTrend ? (change.startsWith('+') ? 'text-danger' : 'text-positive') : ''}>{isTrend && <Icon name="arrow" size={12} />} {change}</span><span>{isTrend ? 'vs. previous 24h' : 'project scope'}</span></div>
  </article>
}

function TrafficTable({ flows, onSelect }) {
  return <div className="table-wrap"><table><thead><tr><th>TIME</th><th>SOURCE</th><th>DESTINATION</th><th>PORT</th><th>PROTO</th><th>PACKETS</th><th>FLAG</th><th>STATUS</th></tr></thead><tbody>
    {flows.map((flow, index) => <tr key={`${flow.time}-${index}`} onClick={() => onSelect?.(flow)} className={onSelect ? 'clickable-row' : ''}>
      <td className="mono muted">{flow.time}</td><td className="mono">{flow.source}</td><td className="mono">{flow.destination}</td><td>{flow.port}</td><td><span className="protocol">{flow.protocol}</span></td><td>{flow.packets.toLocaleString()}</td><td><span className="flag">{flow.flag}</span></td><td><Severity value={flow.severity} /></td>
    </tr>)}
    {flows.length === 0 && <tr><td className="empty-state" colSpan="8">No flows match these filters.</td></tr>}
  </tbody></table></div>
}

function IncidentList({ incidents, onSelect, selected, compact = false }) {
  const items = compact ? incidents.slice(0, 4) : incidents
  return <div className="incident-list">{items.map(item => <button className={`incident-row ${selected === item.id ? 'selected' : ''}`} key={item.id} onClick={() => onSelect(item)}>
    <span className={`incident-mark mark-${item.severity.toLowerCase()}`}><Icon name="shield" size={15} /></span>
    <span className="incident-copy"><strong>{item.title}</strong><span>{item.id} <i>·</i> {item.source}</span></span>
    <span className="incident-meta"><Severity value={item.severity} /><small>{item.time}</small></span>
  </button>)}</div>
}

function PageHeader({ eyebrow, title, description, actions }) {
  return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{actions && <div className="page-actions">{actions}</div>}</div>
}

function App() {
  const [page, setPage] = useState(() => {
    const route = window.location.hash.replace('#/', '')
    return navGroups.flatMap(group => group.items.map(([name]) => name)).find(name => name.toLowerCase().replaceAll(' ', '-') === route) || 'Command center'
  })
  const [mobileNav, setMobileNav] = useState(false)
  const [isLive, setIsLive] = useState(true)
  const [incidents, setIncidents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('flowlens-incidents')) || initialIncidents
    } catch {
      return initialIncidents
    }
  })
  const [flows, setFlows] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('flowlens-flows')) || initialFlows
    } catch {
      return initialFlows
    }
  })
  const [selectedIncident, setSelectedIncident] = useState(null)
  const [selectedFlow, setSelectedFlow] = useState(null)
  const [search, setSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('All severities')
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [settings, setSettings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('flowlens-settings')) || { alerts: true, autoRefresh: true, compact: false }
    } catch {
      return { alerts: true, autoRefresh: true, compact: false }
    }
  })
  const [enabledIntegrations, setEnabledIntegrations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('flowlens-integrations')) || ['CIC-IDS2017 model']
    } catch {
      return ['CIC-IDS2017 model']
    }
  })

  useEffect(() => {
    localStorage.setItem('flowlens-settings', JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    localStorage.setItem('flowlens-incidents', JSON.stringify(incidents))
  }, [incidents])

  useEffect(() => {
    localStorage.setItem('flowlens-flows', JSON.stringify(flows))
  }, [flows])

  useEffect(() => {
    localStorage.setItem('flowlens-integrations', JSON.stringify(enabledIntegrations))
  }, [enabledIntegrations])

  useEffect(() => {
    const handleRoute = () => {
      const route = window.location.hash.replace('#/', '')
      const name = navGroups.flatMap(group => group.items.map(([item]) => item)).find(item => item.toLowerCase().replaceAll(' ', '-') === route)
      if (name) setPage(name)
    }
    window.addEventListener('hashchange', handleRoute)
    return () => window.removeEventListener('hashchange', handleRoute)
  }, [])

  useEffect(() => {
    document.title = `${page} · FlowLens`
  }, [page])

  useEffect(() => {
    if (!settings.autoRefresh || !isLive) return undefined
    const timer = window.setInterval(() => {
      const sampleFlows = [
        { source: '10.0.1.17', destination: '142.250.72.14', port: 443, protocol: 'TCP', packets: 18, duration: '0.9s', flag: 'ACK', severity: 'Normal' },
        { source: '10.0.3.29', destination: '8.8.8.8', port: 53, protocol: 'UDP', packets: 4, duration: '0.1s', flag: '—', severity: 'Low' },
        { source: '10.0.2.18', destination: '151.101.1.69', port: 443, protocol: 'TCP', packets: 27, duration: '1.4s', flag: 'ACK', severity: 'Normal' },
      ]
      const sample = sampleFlows[Math.floor(Math.random() * sampleFlows.length)]
      setFlows(current => [{ ...sample, time: `${new Date().toLocaleTimeString('en-GB', { hour12: false })}.000` }, ...current].slice(0, 24))
    }, 6000)
    return () => window.clearInterval(timer)
  }, [isLive, settings.autoRefresh])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const filteredFlows = useMemo(() => flows.filter(flow => {
    const matchesSearch = `${flow.source} ${flow.destination} ${flow.protocol} ${flow.port} ${flow.flag}`.toLowerCase().includes(search.toLowerCase())
    const matchesSeverity = severityFilter === 'All severities' || flow.severity === severityFilter
    return matchesSearch && matchesSeverity
  }), [flows, search, severityFilter])

  const updateSetting = (key) => setSettings(current => ({ ...current, [key]: !current[key] }))

  function acknowledgeIncident(incident) {
    setIncidents(current => current.map(item => item.id === incident.id ? { ...item, status: item.status === 'Resolved' ? 'Open' : 'Resolved' } : item))
    setSelectedIncident(null)
    setToast(`${incident.id} ${incident.status === 'Resolved' ? 'reopened' : 'resolved'}`)
  }

  function runSimulation(attack) {
    const source = attack === 'Brute-force' ? '198.51.100.23' : attack === 'SYN flood' ? '203.0.113.88' : '192.0.2.46'
    const port = attack === 'Brute-force' ? 22 : attack === 'SYN flood' ? 443 : 3389
    const incident = {
      id: `INC-${2050 + incidents.length}`,
      title: `${attack} simulation detected`,
      type: attack,
      severity: attack === 'SYN flood' ? 'Critical' : attack === 'Port scan' ? 'Medium' : 'High',
      source,
      target: '10.0.4.12',
      time: 'just now',
      events: attack === 'SYN flood' ? 2400 : 64,
      status: 'Open',
    }
    setIncidents(current => [incident, ...current])
    setFlows(current => [{ time: new Date().toLocaleTimeString('en-GB', { hour12: false }) + '.000', source, destination: '10.0.4.12', port, protocol: 'TCP', packets: incident.events, duration: '3.2s', flag: 'SYN', severity: incident.severity }, ...current])
    setToast(`${attack} demo generated — no packets were sent`)
  }

  function exportReport() {
    const content = [
      ['Incident ID', 'Title', 'Type', 'Severity', 'Source', 'Target', 'Time', 'Events', 'Status'],
      ...incidents.map(item => [item.id, item.title, item.type, item.severity, item.source, item.target, item.time, item.events, item.status]),
    ].map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'flowlens-incident-report.csv'
    link.click()
    URL.revokeObjectURL(url)
    setToast('Incident report downloaded')
  }

  function navigateTo(name) {
    setPage(name)
    setMobileNav(false)
    setSearch('')
    window.location.hash = `#/${name.toLowerCase().replaceAll(' ', '-')}`
  }

  function importFlows(file) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const lines = String(reader.result).split(/\r?\n/).filter(Boolean)
      if (lines.length < 2) {
        setToast('CSV contains no flow records')
        return
      }
      const headers = lines[0].split(',').map(value => value.trim().toLowerCase())
      const imported = lines.slice(1).map((line, index) => {
        const values = []
        let current = ''
        let quoted = false
        for (let position = 0; position < line.length; position += 1) {
          const character = line[position]
          if (character === '"') {
            if (quoted && line[position + 1] === '"') {
              current += '"'
              position += 1
            } else {
              quoted = !quoted
            }
          } else if (character === ',' && !quoted) {
            values.push(current.trim())
            current = ''
          } else {
            current += character
          }
        }
        values.push(current.trim())
        const row = Object.fromEntries(headers.map((header, column) => [header, values[column] || '']))
        const severity = ['Critical', 'High', 'Medium', 'Low', 'Normal'].includes(row.severity) ? row.severity : 'Normal'
        return {
          time: row.time || new Date().toLocaleTimeString('en-GB', { hour12: false }) + `.${String(index).padStart(3, '0')}`,
          source: row.source || 'unknown',
          destination: row.destination || 'unknown',
          port: Number.parseInt(row.port, 10) || 0,
          protocol: (row.protocol || 'TCP').toUpperCase(),
          packets: Number.parseInt(row.packets, 10) || 0,
          duration: row.duration || '—',
          flag: row.flag || '—',
          severity,
        }
      })
      setFlows(current => [...imported, ...current].slice(0, 100))
      setToast(`${imported.length} flow${imported.length === 1 ? '' : 's'} imported`)
      navigateTo('Live traffic')
    }
    reader.readAsText(file)
  }

  function resetLocalData() {
    if (!window.confirm('Reset incidents, imported flows, and local preferences?')) return
    localStorage.removeItem('flowlens-settings')
    localStorage.removeItem('flowlens-incidents')
    localStorage.removeItem('flowlens-flows')
    localStorage.removeItem('flowlens-integrations')
    setIncidents(initialIncidents)
    setFlows(initialFlows)
    setSettings({ alerts: true, autoRefresh: true, compact: false })
    setEnabledIntegrations(['CIC-IDS2017 model'])
    setToast('Local workspace reset')
  }

  const counts = { critical: incidents.filter(item => item.severity === 'Critical' && item.status !== 'Resolved').length, open: incidents.filter(item => item.status !== 'Resolved').length }

  function renderPage() {
    switch (page) {
      case 'Command center':
        return <CommandCenter incidents={incidents} flows={filteredFlows} onIncident={setSelectedIncident} onNavigate={navigateTo} onFlow={setSelectedFlow} />
      case 'Live traffic':
        return <LiveTraffic flows={filteredFlows} isLive={isLive} setIsLive={setIsLive} search={search} setSearch={setSearch} severityFilter={severityFilter} setSeverityFilter={setSeverityFilter} onSelect={setSelectedFlow} onImport={importFlows} />
      case 'Attack lab':
        return <AttackLab runSimulation={runSimulation} />
      case 'Incidents':
        return <IncidentsPage incidents={incidents} onSelect={setSelectedIncident} onExport={exportReport} />
      case 'Analytics':
        return <Analytics incidents={incidents} />
      case 'Model health':
        return <ModelHealth onIntegrations={() => navigateTo('Integrations')} />
      case 'Reports':
        return <Reports incidents={incidents} onExport={exportReport} />
      case 'Settings':
        return <Settings settings={settings} updateSetting={updateSetting} onReset={resetLocalData} />
      case 'Integrations':
        return <Integrations enabled={enabledIntegrations} setEnabled={setEnabledIntegrations} />
      default:
        return null
    }
  }

  return <div className={`app-shell ${settings.compact ? 'compact-tables' : ''}`}>
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><span className="brand-mark"><Icon name="pulse" size={21} /></span><span>flow<span className="brand-accent">lens</span><small>NETWORK DEFENSE</small></span></div>
      <div className="workspace"><span className="workspace-icon">N</span><span><strong>Northstar Labs</strong><small>Enterprise workspace</small></span><Icon name="down" size={14} /></div>
      <nav aria-label="Main navigation">{navGroups.map(group => <div className="nav-group" key={group.label}><span className="nav-label">{group.label}</span>{group.items.map(([name, icon]) => <button key={name} className={`nav-item ${page === name ? 'active' : ''}`} onClick={() => navigateTo(name)}><Icon name={icon} size={17} /><span>{name}</span>{name === 'Incidents' && counts.critical > 0 && <span className="nav-count">{counts.critical}</span>}</button>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="sensor-card"><span className={`sensor-dot ${isLive ? '' : 'paused'}`} /><span><strong>{isLive ? 'Sensor online' : 'Stream paused'}</strong><small>{isLive ? 'eth0 · 1 Gbps' : 'Demo stream paused'}</small></span><Icon name="dots" size={17} /></div><button className="profile"><span className="avatar">JD</span><span><strong>Jordan Davis</strong><small>Security analyst</small></span><Icon name="dots" size={17} /></button></div>
    </aside>

    <main className="main-content">
      <header className="topbar"><button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => setMobileNav(!mobileNav)}><Icon name="menu" /></button><div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={14} /><strong>{page}</strong></div><div className="topbar-right"><span className="demo-badge"><i /> LOCAL WORKSPACE</span><button className={`icon-button notification-button ${noticeOpen ? 'pressed' : ''}`} aria-label="Notifications" onClick={() => setNoticeOpen(!noticeOpen)}><Icon name="bell" size={18} />{settings.alerts && counts.critical > 0 && <i />}</button><span className="topbar-divider" /><button className="help-button" onClick={() => setToast('FlowLens dashboard · local workspace')}>?</button></div>
        {noticeOpen &&         <div className="notification-popover"><div className="popover-title"><strong>Notifications</strong><span>Today</span></div>{settings.alerts ? <div className="notification-item"><span className="notification-dot danger" /><span><strong>{counts.critical} critical incident{counts.critical === 1 ? '' : 's'}</strong><small>Review active security alerts</small></span></div> : <div className="notification-item"><span className="notification-dot success" /><span><strong>Security notifications are off</strong><small>Enable them in Security settings</small></span></div>}<div className="notification-item"><span className="notification-dot success" /><span><strong>Sensor is {isLive ? 'online' : 'paused'}</strong><small>Local sample stream · eth0</small></span></div><button className="popover-link" onClick={() => { navigateTo('Incidents'); setNoticeOpen(false) }}>View incident queue <Icon name="arrow" size={13} /></button></div>}
      </header>
      <div className="page-content">{renderPage()}</div>
      <footer className="footer"><span>FlowLens NIDS <i>·</i> SOC Dashboard</span><span><span className="demo-dot" /> Local data <i>·</i> Browser-persisted workspace</span></footer>
    </main>
    {mobileNav && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
    {selectedIncident && <IncidentDrawer incident={incidents.find(item => item.id === selectedIncident.id) || selectedIncident} onClose={() => setSelectedIncident(null)} onAcknowledge={acknowledgeIncident} />}
    {selectedFlow && <FlowDrawer flow={selectedFlow} onClose={() => setSelectedFlow(null)} />}
    {toast && <div className="toast"><span className="toast-check"><Icon name="check" size={14} /></span>{toast}</div>}
  </div>
}

function CommandCenter({ incidents, flows, onIncident, onNavigate, onFlow }) {
  const active = incidents.filter(item => item.status !== 'Resolved')
  return <>
    <PageHeader eyebrow="DEMO SNAPSHOT · SAMPLE DATA" title="Command center" description="Your network at a glance. Here's what needs your attention." actions={<><span className="updated-label"><Icon name="clock" size={13} /> Updated just now</span><Button icon="download" onClick={() => onNavigate('Reports')}>Export report</Button></>} />
    <div className="demo-notice"><span className="notice-icon"><Icon name="pulse" size={16} /></span><span><strong>You're viewing a demo environment.</strong> Traffic, alerts, and model scores are simulated. Live packet capture isn't connected.</span><button onClick={() => onNavigate('Integrations')}>Explore integrations <Icon name="arrow" size={13} /></button></div>
    <section className="stats-grid">
      <StatCard label="Total flows" value="24,891" change="+12.8%" tone="teal" icon="network" />
      <StatCard label="Active incidents" value={String(active.length).padStart(2, '0')} change="+2.4%" tone="orange" icon="shield" />
      <StatCard label="Critical alerts" value={String(active.filter(item => item.severity === 'Critical').length).padStart(2, '0')} change="-8.1%" tone="red" icon="activity" />
      <StatCard label="Models in scope" value="4 models" change="RF · XGBoost · LR · IF" tone="purple" icon="cpu" />
    </section>
    <section className="overview-grid">
      <article className="panel traffic-panel"><div className="panel-head"><div><h2>Network activity</h2><p>Flow volume across monitored interfaces</p></div><span className="select-button">Last 24 hours</span></div><div className="chart-legend"><span><i className="legend-teal" /> Inbound flows <strong>1,284 / min</strong></span><span><i className="legend-orange" /> Alert threshold</span></div><Chart /><div className="chart-foot"><span><i className="sensor-dot" /> Traffic is within normal range</span><span>Peak <strong>1,402 flows/min</strong> at 14:20</span></div></article>
      <article className="panel detection-panel"><div className="panel-head"><div><h2>Detection summary</h2><p>Illustrative traffic labels · demo only</p></div><button className="icon-button subtle"><Icon name="dots" /></button></div><div className="donut-row"><Donut percent={68} /><div className="donut-legend"><span><i className="dot-benign" />Benign <strong>68%</strong></span><span><i className="dot-suspicious" />Suspicious <strong>24%</strong></span><span><i className="dot-malicious" />Malicious <strong>8%</strong></span></div></div><div className="detection-divider" /><div className="detection-foot"><span>Flows analyzed</span><strong>24,891 · sample</strong></div><div className="detection-foot"><span>Model evaluation</span><strong>Pending</strong></div></article>
    </section>
    <section className="lower-grid">
      <article className="panel"><div className="panel-head"><div><h2>Priority incidents <span className="count-chip">{active.length}</span></h2><p>Alerts requiring analyst attention</p></div><button className="text-button" onClick={() => onNavigate('Incidents')}>View all <Icon name="chevron" size={14} /></button></div><IncidentList incidents={active} onSelect={onIncident} compact /></article>
      <article className="panel top-talkers"><div className="panel-head"><div><h2>Top talkers</h2><p>Highest-volume source addresses</p></div><button className="icon-button subtle"><Icon name="dots" /></button></div>{[['185.220.101.42', '4,281', 86, 'danger'], ['10.0.1.17', '2,109', 60, 'teal'], ['45.142.212.61', '1,842', 48, 'orange'], ['10.0.3.29', '1,204', 32, 'teal']].map(([ip, count, width, tone]) => <div className="talker" key={ip}><span className="mono">{ip}</span><span className="talker-bar"><i className={`bar-${tone}`} style={{ width: `${width}%` }} /></span><strong>{count}</strong></div>)}</article>
    </section>
    <section className="panel recent-panel"><div className="panel-head"><div><h2>Recent traffic</h2><p>Latest flows flagged by the detection engine</p></div><button className="text-button" onClick={() => onNavigate('Live traffic')}>Live traffic <Icon name="chevron" size={14} /></button></div><TrafficTable flows={flows.slice(0, 5)} onSelect={onFlow} /></section>
  </>
}

function LiveTraffic({ flows, isLive, setIsLive, search, setSearch, severityFilter, setSeverityFilter, onSelect, onImport }) {
  const fileInput = useRef(null)
  return <>
    <PageHeader eyebrow="MONITOR / NETWORK" title="Live traffic" description="Inspect network flows and review suspicious connections." actions={<Button variant="primary" icon={isLive ? 'pulse' : 'activity'} onClick={() => setIsLive(!isLive)}><span className={isLive ? 'live-button-dot' : ''}>{isLive ? 'Pause stream' : 'Resume stream'}</span></Button>} />
    <div className="demo-notice"><span className="notice-icon"><Icon name="activity" size={16} /></span><span>Flow records below are <strong>sample data</strong>. This dashboard does not capture packets or connect to a network sensor.</span><button onClick={() => setIsLive(!isLive)}>{isLive ? 'Pause demo stream' : 'Resume demo stream'}</button></div>
    <div className="stats-strip"><div><span>Flows / min</span><strong>1,284</strong><i className="text-positive">+4.2%</i></div><div><span>Bandwidth</span><strong>842 <small>Mbps</small></strong><i className="text-positive">+2.1%</i></div><div><span>Flagged flows</span><strong>38</strong><i className="text-danger">+12.4%</i></div><div><span>Sensor</span><strong><i className="sensor-dot" /> {isLive ? 'Online' : 'Paused'}</strong><i>eth0 · demo</i></div></div>
    <section className="panel traffic-table-panel"><div className="panel-head"><div><h2>Flow explorer <span className="count-chip">{flows.length}</span></h2><p>Showing recent flows · sorted by time</p></div><div className="table-actions"><label className="table-search"><Icon name="search" size={15} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search IP, port..." aria-label="Search flows" /></label><select className="select-button" value={severityFilter} onChange={event => setSeverityFilter(event.target.value)} aria-label="Filter by severity"><option>All severities</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option><option>Normal</option></select><input ref={fileInput} type="file" accept=".csv,text/csv" hidden onChange={event => { onImport(event.target.files?.[0]); event.target.value = '' }} /><Button icon="plus" onClick={() => fileInput.current?.click()}>Import CSV</Button><Button icon="download" onClick={() => { const csv = ['time,source,destination,port,protocol,packets,flag,severity', ...flows.map(flow => `${flow.time},${flow.source},${flow.destination},${flow.port},${flow.protocol},${flow.packets},${flow.flag},${flow.severity}`)].join('\n'); const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'flowlens-flows.csv'; link.click(); URL.revokeObjectURL(link.href) }}>Export</Button></div></div><TrafficTable flows={flows} onSelect={onSelect} /><div className="table-footer"><span>Showing {flows.length} flows</span><span>Local workspace <i>·</i> Import or export CSV</span></div></section>
  </>
}

function AttackLab({ runSimulation }) {
  const attacks = [
    { name: 'Brute-force', text: 'Repeated login attempts against a service', icon: 'settings', color: 'orange', target: 'SSH · port 22', severity: 'High' },
    { name: 'SYN flood', text: 'High-volume connection requests', icon: 'activity', color: 'red', target: 'HTTPS · port 443', severity: 'Critical' },
    { name: 'Port scan', text: 'Sequential probing of network ports', icon: 'search', color: 'purple', target: 'Host · 10.0.4.12', severity: 'Medium' },
  ]
  return <>
    <PageHeader eyebrow="TEST / SIMULATE" title="Attack lab" description="Safely generate demo alerts to explore the detection workflow." />
    <div className="demo-notice warning-notice"><span className="notice-icon"><Icon name="shield" size={16} /></span><span><strong>Safe simulation mode.</strong> These actions only create fictional events inside this dashboard. No network traffic is generated.</span></div>
    <section className="sandbox-banner"><div className="sandbox-art"><div className="radar-ring ring-one" /><div className="radar-ring ring-two" /><div className="radar-center"><Icon name="network" size={30} /></div><span className="radar-node node-one" /><span className="radar-node node-two" /><span className="radar-node node-three" /></div><div><span className="eyebrow">ISOLATED ENVIRONMENT</span><h2>Practice your response. Risk nothing.</h2><p>Generate simulated threats and watch them appear in your incident queue, analytics, and traffic explorer.</p></div><span className="sandbox-status"><i /> SAFE MODE ON</span></section>
    <div className="section-title"><div><h2>Choose a scenario</h2><p>Each simulation creates a sample flow and a new incident.</p></div></div><section className="scenario-grid">{attacks.map(attack => <article className="panel scenario-card" key={attack.name}><div className={`scenario-icon ${attack.color}`}><Icon name={attack.icon} size={19} /></div><span className="scenario-severity"><Severity value={attack.severity} /></span><h3>{attack.name}</h3><p>{attack.text}</p><div className="scenario-target"><span>Target</span><strong>{attack.target}</strong></div><Button variant="secondary" icon="pulse" onClick={() => runSimulation(attack.name)}>Run simulation</Button></article>)}</section>
    <div className="lab-footnote"><Icon name="shield" size={15} /><span>Simulated detections are for demonstration only and are not a substitute for authorized security testing.</span></div>
  </>
}

function IncidentsPage({ incidents, onSelect, onExport }) {
  const [filter, setFilter] = useState('All incidents')
  const visible = incidents.filter(item => filter === 'All incidents' || (filter === 'Open' ? item.status !== 'Resolved' : item.severity === filter))
  return <>
    <PageHeader eyebrow="INVESTIGATE / ALERTS" title="Incident queue" description="Triage, investigate, and resolve suspicious activity." actions={<Button icon="download" onClick={onExport}>Export CSV</Button>} />
    <section className="stats-strip incidents-strip"><div><span>Open incidents</span><strong>{incidents.filter(item => item.status !== 'Resolved').length}</strong><i>Needs review</i></div><div><span>Critical</span><strong className="text-danger">{incidents.filter(item => item.severity === 'Critical' && item.status !== 'Resolved').length}</strong><i>Immediate attention</i></div><div><span>Resolved in demo</span><strong>{incidents.filter(item => item.status === 'Resolved').length}</strong><i className="text-positive">Sample count</i></div><div><span>Model evaluation</span><strong>Pending</strong><i>Phase 2 benchmarking</i></div></section>
    <section className="panel incident-queue-panel"><div className="panel-head"><div><h2>All incidents <span className="count-chip">{visible.length}</span></h2><p>Newest detections appear first</p></div><select className="select-button" value={filter} onChange={event => setFilter(event.target.value)} aria-label="Filter incidents"><option>All incidents</option><option>Open</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select></div><IncidentList incidents={visible} onSelect={onSelect} /><div className="table-footer"><span>{visible.length} incidents</span><span>Detection source: FlowLens demo engine</span></div></section>
  </>
}

function Analytics({ incidents }) {
  const countByType = ['DDoS', 'Brute force', 'Port scan', 'Anomaly'].map((type, index) => ({ type, count: incidents.filter(item => item.type === type).length + [3, 4, 2, 1][index] }))
  const max = Math.max(...countByType.map(item => item.count))
  return <>
    <PageHeader eyebrow="INVESTIGATE / TRENDS" title="Network analytics" description="Understand traffic patterns and detection trends across your network." actions={<span className="select-button">Demo sample · 7 days</span>} />
    <div className="demo-notice"><span className="notice-icon"><Icon name="chart" size={16} /></span><span>Charts and traffic counts are <strong>illustrative demo values</strong>, not measured project results. Precision, recall, F1, and false-positive-rate evaluation is still pending.</span></div>
    <section className="stats-grid"><StatCard label="Flows in sample" value="168,420" change="Illustrative data" tone="teal" icon="network" /><StatCard label="Threats in sample" value={String(incidents.length + 48)} change="Illustrative data" tone="red" icon="shield" /><StatCard label="Evaluation status" value="Pending" change="Precision · recall · F1" tone="purple" icon="chart" /><StatCard label="Capture status" value="Not connected" change="Scapy integration planned" tone="orange" icon="clock" /></section>
    <section className="overview-grid analytics-grid"><article className="panel traffic-panel"><div className="panel-head"><div><h2>Flow volume & detections</h2><p>Illustrative network activity</p></div><span className="select-button">Sample · hourly</span></div><div className="chart-legend"><span><i className="legend-teal" /> Flows</span><span><i className="legend-orange" /> Detection threshold</span></div><Chart /></article><article className="panel"><div className="panel-head"><div><h2>Threat categories</h2><p>Illustrative demo distribution</p></div></div><div className="category-bars">{countByType.map(item => <div className="category-bar" key={item.type}><div><span>{item.type}</span><strong>{item.count}</strong></div><span className="category-track"><i style={{ width: `${(item.count / max) * 100}%` }} /></span></div>)}</div></article></section>
    <section className="panel"><div className="panel-head"><div><h2>Evaluation plan</h2><p>Metrics to report after the Phase 2 benchmark</p></div><span className="status-pill status-pending"><i /> Not evaluated</span></div><div className="confidence-grid">{[['Precision', 'Pending', 'Per-class results'], ['Recall', 'Pending', 'Per-class results'], ['F1 score', 'Pending', 'Macro and weighted'], ['False-positive rate', 'Pending', 'Validation set']].map(([label, status, description]) => <div className="confidence-card" key={label}><span>{label}</span><strong>{status}</strong><small>{description}</small></div>)}</div></section>
  </>
}

function ModelHealth({ onIntegrations }) {
  return <>
    <PageHeader eyebrow="MANAGE / DETECTION" title="Model health" description="Review the planned model stack and evaluation readiness." actions={<Button onClick={() => window.open('https://github.com/masteroxx/Cnproject', '_blank', 'noopener,noreferrer')} icon="arrow">View project</Button>} />
    <div className="demo-notice"><span className="notice-icon"><Icon name="cpu" size={16} /></span><span>The Phase 1 report does not claim measured accuracy or live detections. The Random Forest artifact is described as saved for reuse, but the Python model runs separately and is not connected to this dashboard.</span><button onClick={onIntegrations}>Integration status <Icon name="arrow" size={13} /></button></div>
    <section className="model-hero panel"><div className="model-emblem"><Icon name="cpu" size={24} /></div><div className="model-title"><span className="eyebrow">SUPERVISED CLASSIFIER</span><h2>Random Forest <span className="status-pill"><i /> Saved artifact</span></h2><p>Trained model file used separately · not loaded in this web app</p></div><div className="model-accuracy"><span>Evaluation status</span><strong>Pending</strong><small>Phase 2 benchmark planned</small></div></section>
    <section className="panel model-table-panel"><div className="panel-head"><div><h2>Model comparison plan</h2><p>Candidate approaches from the project report · metrics not yet reported</p></div><span className="table-tag">EVALUATION PENDING</span></div><div className="table-wrap"><table><thead><tr><th>MODEL</th><th>APPROACH</th><th>ROLE</th><th>EXPLAINABILITY</th><th>STATUS</th></tr></thead><tbody>{[['Random Forest', 'Supervised', 'Attack classification', 'Feature importance', 'Saved artifact'], ['XGBoost', 'Supervised', 'Attack classification', 'SHAP planned', 'Phase 2'], ['Logistic Regression', 'Supervised', 'Baseline classifier', 'Coefficient review', 'Phase 2'], ['Isolation Forest', 'Unsupervised', 'Anomaly detection', 'Anomaly factors planned', 'Phase 2']].map(row => <tr key={row[0]}><td><strong>{row[0]}</strong></td>{row.slice(1, 4).map(value => <td key={value}>{value}</td>)}<td><span className={`model-status ${row[4] === 'Saved artifact' ? 'model-active' : ''}`}><i />{row[4]}</span></td></tr>)}</tbody></table></div></section>
    <section className="model-info-grid"><article className="panel"><div className="panel-head"><div><h2>Data preparation</h2><p>Planned training workflow</p></div></div><div className="info-rows"><div><span>Primary dataset</span><strong>CIC-IDS2017</strong></div><div><span>Fallback dataset</span><strong>NSL-KDD</strong></div><div><span>Cleaning</span><strong>Encode fields · drop invalid rows</strong></div><div><span>Class balancing</span><strong>SMOTE or class weights</strong></div></div></article><article className="panel"><div className="panel-head"><div><h2>Integration status</h2><p>Model runtime connectivity</p></div><span className="status-pill status-pending"><i /> Not connected</span></div><p className="integration-copy">The proposed pipeline combines supervised classifiers, Isolation Forest anomaly detection, and SHAP explanations. Connect the separate Streamlit model service to score flow features.</p><Button variant="secondary" icon="plug" onClick={onIntegrations}>View integrations</Button></article></section>
  </>
}

function Reports({ incidents, onExport }) {
  return <>
    <PageHeader eyebrow="MANAGE / EXPORTS" title="Reports" description="Export incident and traffic summaries for your team." />
    <section className="report-banner"><div className="report-banner-icon"><Icon name="file" size={22} /></div><div><span className="eyebrow">QUICK EXPORT</span><h2>Incident summary</h2><p>Download a CSV of all {incidents.length} incidents, including severity, source, and response status.</p></div><Button variant="primary" icon="download" onClick={onExport}>Download CSV</Button></section>
    <div className="section-title"><div><h2>Available reports</h2><p>Generated from simulated dashboard data</p></div></div><section className="report-grid">{[['Network traffic overview', 'Flow volume, protocols, and top talkers', 'Last 24 hours', 'chart'], ['Security incident log', 'All detected events and response status', 'Updated just now', 'shield'], ['Model performance', 'Detection accuracy and benchmark comparison', 'CIC-IDS2017 demo', 'cpu']].map(([title, desc, period, icon]) => <article className="panel report-card" key={title}><span className="report-icon"><Icon name={icon} size={18} /></span><h3>{title}</h3><p>{desc}</p><div><span><Icon name="clock" size={13} /> {period}</span><button className="icon-button subtle" aria-label={`Download ${title}`} onClick={onExport}><Icon name="download" size={16} /></button></div></article>)}</section>
  </>
}

function Settings({ settings, updateSetting, onReset }) {
  const rows = [
    ['alerts', 'Security notifications', 'Show alerts for critical incidents and detection events', true],
    ['autoRefresh', 'Auto-refresh dashboard', 'Refresh the demo stream and summary data automatically', true],
    ['compact', 'Compact data tables', 'Reduce row spacing in traffic and incident tables', false],
  ]
  return <>
    <PageHeader eyebrow="MANAGE / PREFERENCES" title="Security settings" description="Configure dashboard preferences and analyst notifications." />
    <section className="settings-layout"><div className="settings-nav panel"><span className="settings-nav-title">PREFERENCES</span><button className="settings-nav-item active"><Icon name="settings" size={16} /> General</button><button className="settings-nav-item" onClick={() => document.getElementById('notifications')?.scrollIntoView({ behavior: 'smooth' })}><Icon name="bell" size={16} /> Notifications</button><button className="settings-nav-item" onClick={() => document.getElementById('data-display')?.scrollIntoView({ behavior: 'smooth' })}><Icon name="chart" size={16} /> Data display</button></div><div className="settings-main"><section className="panel settings-section" id="notifications"><div className="panel-head"><div><h2>Notifications & display</h2><p>Changes are saved in this browser.</p></div><span className="saved-label"><Icon name="check" size={13} /> Saved automatically</span></div>{rows.map(([key, title, text, defaultValue]) => <div className="setting-row" id={key === 'compact' ? 'data-display' : undefined} key={key}><span><strong>{title}</strong><small>{text}</small></span><button role="switch" aria-checked={settings[key] ?? defaultValue} aria-label={title} className={`toggle ${settings[key] ?? defaultValue ? 'toggle-on' : ''}`} onClick={() => updateSetting(key)}><i /></button></div>)}</section><section className="panel settings-section"><div className="panel-head"><div><h2>Workspace</h2><p>Current local workspace information</p></div></div><div className="info-rows"><div><span>Workspace</span><strong>Northstar Labs</strong></div><div><span>Environment</span><strong><span className="demo-dot" /> Local</strong></div><div><span>Default sensor</span><strong>eth0 · sample stream</strong></div><div><span>Data retention</span><strong>Browser storage</strong></div></div><Button variant="secondary" onClick={onReset}>Reset local workspace</Button></section></div></section>
  </>
}

function Integrations({ enabled, setEnabled }) {
  const items = [
    { name: 'CIC-IDS2017 model', type: 'Machine learning', description: 'Random Forest model trained on CIC-IDS2017 flow features.', icon: 'cpu', state: 'Model runs separately in Streamlit' },
    { name: 'Packet capture sensor', type: 'Network telemetry', description: 'Proposed Scapy / PyShark capture for authorized traffic and flow feature extraction.', icon: 'network', state: 'Live capture not implemented' },
    { name: 'Alert webhooks', type: 'Notifications', description: 'Send detections to your incident response and collaboration tools.', icon: 'bell', state: 'Webhook delivery not configured' },
  ]
  return <>
    <PageHeader eyebrow="MANAGE / CONNECT" title="Integrations" description="See what's connected and what remains to bring FlowLens online." />
    <div className="demo-notice warning-notice"><span className="notice-icon"><Icon name="plug" size={16} /></span><span><strong>Demo application.</strong> Integration switches below are local UI preferences only; they do not establish network connections.</span></div>
    <section className="integration-summary panel"><div className="integration-summary-icon"><Icon name="network" size={21} /></div><div><span className="eyebrow">CONNECTION STATUS</span><h2>0 live data sources</h2><p>The dashboard uses simulated data until a sensor or model API is connected.</p></div><span className="status-pill status-pending"><i /> Demo mode</span></section>
    <div className="integration-list">{items.map(item => { const isEnabled = enabled.includes(item.name); return <article className="panel integration-card" key={item.name}><span className="integration-icon"><Icon name={item.icon} size={19} /></span><div className="integration-info"><div className="integration-title"><h3>{item.name}</h3><span className="integration-type">{item.type}</span></div><p>{item.description}</p><span className="integration-state"><i />{item.state}</span></div><Button variant={isEnabled ? 'secondary' : 'primary'} onClick={() => setEnabled(current => isEnabled ? current.filter(name => name !== item.name) : [...current, item.name])}>{isEnabled ? 'Added' : 'Add integration'}</Button></article> })}</div>
    <section className="next-steps panel"><h3>Proposed detection pipeline</h3><div><span><i>1</i><strong>Capture traffic</strong><small>Load CIC-IDS2017 offline or collect authorized live packets with Scapy.</small></span><span><i>2</i><strong>Prepare flow features</strong><small>Clean, encode, balance, and select protocol, ports, size, and duration.</small></span><span><i>3</i><strong>Detect and explain</strong><small>Compare classifiers with Isolation Forest and present SHAP explanations.</small></span></div></section>
  </>
}

function IncidentDrawer({ incident, onClose, onAcknowledge }) {
  return <><button className="drawer-backdrop" aria-label="Close incident details" onClick={onClose} /><aside className="incident-drawer" aria-label="Incident details"><div className="drawer-head"><span className="eyebrow">INCIDENT DETAILS</span><button className="icon-button subtle" aria-label="Close" onClick={onClose}><Icon name="close" /></button></div><div className="drawer-title"><div className={`incident-mark mark-${incident.severity.toLowerCase()}`}><Icon name="shield" size={17} /></div><span><span className="mono muted">{incident.id}</span><h2>{incident.title}</h2></span></div><div className="drawer-badges"><Severity value={incident.severity} /><span className={`status-text ${incident.status === 'Resolved' ? 'status-resolved' : ''}`}><i />{incident.status}</span></div><div className="drawer-divider" /><span className="drawer-section-label">DETECTION SUMMARY</span><p className="drawer-description">Suspicious {incident.type.toLowerCase()} activity was identified from repeated flow behavior and network indicators.</p><div className="drawer-facts">{[['Attack type', incident.type], ['Source address', incident.source], ['Target', incident.target], ['Events observed', incident.events.toLocaleString()], ['First detected', incident.time], ['Detection source', 'FlowLens demo engine']].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><div className="drawer-recommendation"><span><Icon name="shield" size={15} /> RECOMMENDED ACTION</span><p>Review the source and affected destination. Verify this activity with your network team before taking action.</p></div><div className="drawer-actions"><Button variant={incident.status === 'Resolved' ? 'secondary' : 'primary'} icon={incident.status === 'Resolved' ? 'activity' : 'check'} onClick={() => onAcknowledge(incident)}>{incident.status === 'Resolved' ? 'Reopen incident' : 'Mark as resolved'}</Button><Button onClick={onClose}>Close details</Button></div></aside></>
}

function FlowDrawer({ flow, onClose }) {
  return <><button className="drawer-backdrop" aria-label="Close flow details" onClick={onClose} /><aside className="incident-drawer" aria-label="Flow details"><div className="drawer-head"><span className="eyebrow">NETWORK FLOW</span><button className="icon-button subtle" aria-label="Close" onClick={onClose}><Icon name="close" /></button></div><div className="drawer-title"><div className={`incident-mark mark-${flow.severity.toLowerCase()}`}><Icon name="network" size={17} /></div><span><span className="mono muted">{flow.time}</span><h2>{flow.source} → {flow.destination}</h2></span></div><div className="drawer-badges"><Severity value={flow.severity} /><span className="protocol">{flow.protocol}</span></div><div className="drawer-divider" /><span className="drawer-section-label">FLOW FEATURES</span><p className="drawer-description">Sample connection metadata shown for demonstration. This record was not captured from a live network.</p><div className="drawer-facts">{[['Source address', flow.source], ['Destination address', flow.destination], ['Destination port', String(flow.port)], ['Protocol', flow.protocol], ['Packet count', flow.packets.toLocaleString()], ['Flow duration', flow.duration], ['TCP flags', flow.flag], ['Observed at', flow.time]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><div className="drawer-recommendation"><span><Icon name="activity" size={15} /> DETECTION CLASSIFICATION</span><p>This sample flow is labeled {flow.severity.toLowerCase()}. Validate the underlying traffic and model output before responding.</p></div><div className="drawer-actions"><Button onClick={onClose}>Close details</Button></div></aside></>
}

export default App
