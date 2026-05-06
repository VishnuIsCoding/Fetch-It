import React, { useState, useEffect } from 'react';

// Zero-dependency icons (SVGs)
const Icons = {
  Home: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
  History: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></svg>,
  Settings: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>,
  Github: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" /><path d="M9 18c-4.51 2-5-2-7-2" /></svg>,
  Search: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>,
  Logo: () => (
    <svg width="28" height="28" viewBox="0 0 24 24">
      <path fill="#FFFFFF" d="M21.582 6.186a2.6 2.6 0 0 0-1.838-1.85C18.125 3.9 12 3.9 12 3.9s-6.125 0-7.744.436a2.6 2.6 0 0 0-1.838 1.85C2 7.822 2 12 2 12s0 4.178.418 5.814a2.6 2.6 0 0 0 1.838 1.85C5.875 20.1 12 20.1 12 20.1s6.125 0 7.744-.436a2.6 2.6 0 0 0 1.838-1.85C22 16.178 22 12 22 12s0-4.178-.418-5.814z"/>
      <path stroke="#000000" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M12 7v6m0 0-2.5-2.5M12 13l2.5-2.5M8 16h8"/>
    </svg>
  ),
  Facebook: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>,
  Instagram: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>,
  Twitter: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>,
  Soundcloud: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M11.84 17.55c-1.35 0-2.6-.53-3.52-1.42l-.12-.11V8.62l.14-.14c1.17-1.18 2.82-1.92 4.63-1.92 2.37 0 4.45 1.29 5.56 3.21.36-.08.73-.13 1.12-.13 3.03 0 5.49 2.45 5.49 5.49s-2.46 5.49-5.49 5.49h-7.8zM.64 16.59h-.03c-.27 0-.49-.22-.49-.49v-4.1c0-.27.22-.49.49-.49h.03c.27 0 .49.22.49.49v4.1c0 .27-.22.49-.49.49Zm1.69.58h-.03c-.27 0-.49-.22-.49-.49V11.2c0-.27.22-.49.49-.49h.03c.27 0 .49.22.49.49v5.48c0 .27-.22.49-.49.49Zm1.69.19h-.03c-.27 0-.49-.22-.49-.49v-6.9c0-.27.22-.49.49-.49h.03c.27 0 .49.22.49.49v6.9c0 .27-.22.49-.49.49Zm1.69.1h-.03c-.27 0-.49-.22-.49-.49V8.6c0-.27.22-.49.49-.49h.03c.27 0 .49.22.49.49v8.86c0 .27-.22.49-.49.49Z"/></svg>,
  Youtube: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.42a2.78 2.78 0 0 0-1.94 2C1 8.14 1 12 1 12s0 3.86.46 5.58a2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.42a2.78 2.78 0 0 0 1.94-2C23 15.86 23 12 23 12s0-3.86-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>,
  Spotify: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 11.9c3.1-.9 7.1-.4 9.5 1.5M8 15.4c2.4-.6 5.5-.3 7.5 1M8 8.4c3.8-1.2 8.6-.6 11.5 1.8"/></svg>
};

const API_BASE = "http://localhost:8000";

function App() {
  const [activeTab, setActiveTab] = useState('Home');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [settings, setSettings] = useState({ font: "'Inter', sans-serif" });
  const [downloadProgress, setDownloadProgress] = useState(null);
  const [downloadTask, setDownloadTask] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('omni-history');
      if (saved) setHistory(JSON.parse(saved));

      const savedSettings = localStorage.getItem('omni-settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
        document.documentElement.style.setProperty('--font-family', parsed.font);
      }
    } catch (e) { }
  }, []);

  const updateSetting = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('omni-settings', JSON.stringify(newSettings));
    if (key === 'font') document.documentElement.style.setProperty('--font-family', value);
  };

  const startDownload = async (targetUrl, res, mediaType = 'video') => {
    setDownloadProgress({ status: 'starting', percent: 0 });
    try {
      const resp = await fetch(`${API_BASE}/start-download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl, res, media_type: mediaType })
      });
      if (!resp.ok) throw new Error("Failed to start download");
      const { task_id } = await resp.json();
      setDownloadTask(task_id);

      const evtSource = new EventSource(`${API_BASE}/progress/${task_id}`);
      evtSource.onmessage = (e) => {
        const state = JSON.parse(e.data);
        setDownloadProgress(state);
        if (state.status === 'finished') {
          evtSource.close();
          window.location.href = `${API_BASE}/serve-file/${task_id}`;
          setTimeout(() => { setDownloadProgress(null); setDownloadTask(null); }, 2000);
        } else if (state.status === 'error') {
          evtSource.close();
          alert("Error downloading: " + state.error);
          setDownloadProgress(null);
          setDownloadTask(null);
        }
      };
      evtSource.onerror = () => {
        evtSource.close();
        setDownloadProgress(null);
        setDownloadTask(null);
      };
    } catch (e) {
      alert("Error: " + e.message);
      setDownloadProgress(null);
      setDownloadTask(null);
    }
  };

  const cancelDownload = async () => {
    if (downloadTask) {
      try {
        await fetch(`${API_BASE}/cancel-download/${downloadTask}`, { method: 'POST' });
        setDownloadProgress(null);
        setDownloadTask(null);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('omni-history');
  };

  const handleFetch = async (targetUrl) => {
    const finalUrl = targetUrl || url;
    if (!finalUrl) return;
    setLoading(true);
    setError(null);
    setResult(null); // Clear previous result immediately
    try {
      const response = await fetch(`${API_BASE}/fetch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: finalUrl })
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Server error. Is the backend running?");
      }
      const data = await response.json();
      data.url = finalUrl;
      setResult(data);
      const newItem = {
        id: Date.now(),
        url: finalUrl,
        title: data.title,
        uploader: data.uploader,
        thumbnail: data.thumbnail,
        date: new Date().toLocaleDateString(),
        platform: data.platform
      };
      const updated = [newItem, ...history.filter(item => item.url !== finalUrl)].slice(0, 50);
      setHistory(updated);
      localStorage.setItem('omni-history', JSON.stringify(updated));
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <>
      <header className="top-nav">
        <div className="nav-brand" onClick={() => { setActiveTab('Home'); setResult(null); }}>
          <Icons.Logo />
          <span>Fetch It</span>
        </div>
        <div className="nav-links">
          <div className={`nav-link ${activeTab === 'Home' ? 'active' : ''}`} onClick={() => setActiveTab('Home')}>Home</div>
          <div className={`nav-link ${activeTab === 'History' ? 'active' : ''}`} onClick={() => setActiveTab('History')}>History</div>
          <div className={`nav-link ${activeTab === 'Settings' ? 'active' : ''}`} onClick={() => setActiveTab('Settings')}>Settings</div>
          <a href="https://github.com/VishnuIsCoding" target="_blank" rel="noreferrer" className="nav-icon"><Icons.Github /></a>
        </div>
      </header>

      <main className="center-stage">
        {activeTab === 'Home' && (
          <>
            <div className="hero">
              <h1>Download (No)thing.</h1>
              <p>Paste a link from your favorite platform. Get the media instantly.</p>
              
              <div className="omnibar-wrapper">
                <div style={{ paddingLeft: '16px', display: 'flex', alignItems: 'center' }}><Icons.Search /></div>
                <input 
                  className="omnibar-input" 
                  placeholder="Paste URL..." 
                  value={url} 
                  onChange={e => setUrl(e.target.value)} 
                  onKeyDown={e => e.key === 'Enter' && handleFetch()} 
                  disabled={loading}
                />
                <button className="omnibar-btn" onClick={() => handleFetch()} disabled={loading || !url.trim()}>
                  {loading ? "FETCH" : "FETCH"}
                </button>
              </div>
              
              <div className="supported-platforms" style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '24px', color: 'var(--text-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Icons.Youtube /> YouTube</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Icons.Instagram /> Instagram</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Icons.Twitter /> Twitter</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Icons.Soundcloud /> SoundCloud</span>
              </div>
              
              {error && <p style={{ color: '#ff4444', marginTop: '1.5rem', fontSize: '1rem', fontWeight: '500' }}>{error}</p>}
            </div>

            {/* Inline Result instead of Modal overlay */}
            {result && (
              <div className="inline-result">
                <div className="result-header">
                  <img
                    src={`${API_BASE}/proxy-image?url=${encodeURIComponent(result.thumbnail)}`}
                    alt="Thumbnail"
                    referrerPolicy="no-referrer"
                  />
                  <div className="result-meta">
                    <h3>{result.title}</h3>
                    <div className="uploader">{result.uploader}</div>
                    <div className="platform-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      {result.platform?.toLowerCase() === 'twitter' && <Icons.Twitter />}
                      {result.platform?.toLowerCase() === 'youtube' && <Icons.Youtube />}
                      {result.platform?.toLowerCase() === 'instagram' && <Icons.Instagram />}
                      {result.platform?.toLowerCase()?.includes('soundcloud') && <Icons.Soundcloud />}
                      <span>{(result.platform || 'Link')}</span>
                    </div>
                  </div>
                </div>

                <div className="download-section">
                  <span className="section-title">Video Extraction (.MP4)</span>
                  <div className="button-row">
                    {['4k', '1080p', '720p', '480p'].map(res => (
                      <button key={res} onClick={() => startDownload(result.url || url, res, 'video')} className="btn-secondary">
                        {res.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div className="download-section" style={{ flex: 1 }}>
                    <span className="section-title">Audio (.MP3)</span>
                    <button onClick={() => startDownload(result.url || url, 'best', 'audio')} className="btn-secondary" style={{ width: '100%' }}>
                      Extract Audio High Quality
                    </button>
                  </div>
                  
                  {result.thumbnail && (
                    <div className="download-section" style={{ flex: 1 }}>
                      <span className="section-title">Thumbnail</span>
                      <button onClick={() => window.open(`${API_BASE}/proxy-image?url=${encodeURIComponent(result.thumbnail)}`, '_blank')} className="btn-secondary" style={{ width: '100%' }}>
                        Save High-Res Image
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'History' && (
          <div style={{ width: '100%', maxWidth: '800px' }}>
            <div className="view-title">
              <h2>History</h2>
              {history.length > 0 && (
                <button onClick={clearHistory} className="btn-danger">Clear History</button>
              )}
            </div>
            {history.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No recent activity found. Fetch a link to populate history.</p>
            ) : (
              <div className="history-list">
                {history.map(item => (
                  <div className="history-item-inline" key={item.id} onClick={() => { setActiveTab('Home'); setUrl(item.url || item.title); handleFetch(item.url || item.title); }}>
                    <img 
                      src={`${API_BASE}/proxy-image?url=${encodeURIComponent(item.thumbnail)}`} 
                      alt=""
                      referrerPolicy="no-referrer" 
                    />
                    <div>
                      <div style={{ fontWeight: '600', marginBottom: '4px', fontSize: '1.1rem' }}>{item.title}</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {item.date} • 
                        {item.platform?.toLowerCase() === 'twitter' && <Icons.Twitter />}
                        {item.platform?.toLowerCase() === 'youtube' && <Icons.Youtube />}
                        {item.platform?.toLowerCase() === 'instagram' && <Icons.Instagram />}
                        {item.platform?.toLowerCase()?.includes('soundcloud') && <Icons.Soundcloud />}
                        <span>{(item.platform || 'Link').toUpperCase()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'Settings' && (
          <div style={{ width: '100%', maxWidth: '500px' }}>
            <div className="view-title">
              <h2>Settings</h2>
            </div>
            <div className="settings-group">
              <label>Interface Typography</label>
              <select value={settings.font} onChange={(e) => updateSetting('font', e.target.value)}>
                <option value="'Inter', sans-serif">Inter (Precision)</option>
                <option value="'Roboto', sans-serif">Roboto (Technical)</option>
                <option value="'Outfit', sans-serif">Outfit (Rounded)</option>
              </select>
            </div>
          </div>
        )}
      </main>

      {/* Simplified Progress Overlay for Active Downloads */}
      {downloadProgress && (
        <div className="progress-overlay">
          <div className="progress-card">
            <h3 style={{ marginBottom: '10px' }}>Processing Request</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              {downloadProgress.status === 'processing' ? 'Downloading & Merging Streams...' : `${downloadProgress.percent.toFixed(1)}%`}
            </p>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${downloadProgress.percent}%` }}></div>
            </div>
            <button onClick={cancelDownload} className="btn-danger" style={{ marginTop: '1rem' }}>
              Abort Download
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
