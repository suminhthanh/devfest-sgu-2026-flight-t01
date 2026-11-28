// Flight T01 · DevFest SGU 2026 — Agentic 3D Control Center
// Unifies all 5 interactive Web Three.js + Multi-Agent + WebMCP + Security + Mini-Game demos

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Plane, Compass, Box, Zap, Radar, Gamepad2, Settings,
  ShieldCheck, Terminal, ChevronDown, ChevronUp, CheckCircle2, XCircle,
  Volume2, VolumeX, QrCode,
} from 'lucide-react';
import { CAMPUS_ZONES, INITIAL_ATC_FLIGHTS, SPATIAL_PRESETS, WEATHER_MODES } from './data/flight-demo-data';
import { getSavedApiConfig } from './services/gemini-api-client';
import { registerWebMCPTool, invokeWebMCPTool, recordWebMCPApproval } from './services/webmcp-bridge';
import { isSoundEnabled, playApproveChime, setSoundEnabled } from './services/sound-effects';
import ThreeSceneHost from './engine/three-scene-host';
import FlightMapPanel from './components/flight-map-panel';
import SpatialPhotoPanel from './components/spatial-photo-panel';
import WebMCPRacePanel from './components/webmcp-race-panel';
import ATCSecurityPanel from './components/atc-security-panel';
import FlightGamePanel from './components/flight-game-panel';
import ApiSettingsModal from './components/api-settings-modal';
import QrAudienceModal from './components/qr-audience-modal';

const TABS = [
  { id: 'map', label: '01 · 3D Flight Map', badge: 'Model & Build', icon: Compass },
  { id: 'spatial', label: '02 · Spatial Photo-to-3D', badge: 'Agent Loop', icon: Box },
  { id: 'webmcp', label: '03 · WebMCP Race', badge: 'Slide 16', icon: Zap },
  { id: 'atc', label: '04 · Tháp Không Lưu 3D', badge: 'Secure', icon: Radar },
  { id: 'game', label: '05 · Mini-Game T01', badge: 'Swarm Patch', icon: Gamepad2 },
];

const VALID_TABS = new Set(TABS.map((t) => t.id));

function readInitialQuery() {
  if (typeof window === 'undefined') return { tab: 'map', weather: 'sunset' };
  const params = new URLSearchParams(window.location.search);
  const qTab = params.get('tab');
  const qWeather = params.get('weather');
  return {
    tab: VALID_TABS.has(qTab) ? qTab : 'map',
    weather: WEATHER_MODES[qWeather] ? qWeather : 'sunset',
  };
}

export default function App() {
  const initQuery = readInitialQuery();
  const [activeTab, setActiveTab] = useState(initQuery.tab);
  const [weatherId, setWeatherId] = useState(initQuery.weather);
  const [activeZoneId, setActiveZoneId] = useState('devfest-main');
  const [cameraTarget, setCameraTarget] = useState({
    position: [6, 17, 29],
    lookAt: [-2, 2, -2],
  });

  // ATC & Security state
  const [atcFlights, setAtcFlights] = useState(INITIAL_ATC_FLIGHTS);
  const [securityAlert, setSecurityAlert] = useState(null);
  const [isEmergencyStopped, setIsEmergencyStopped] = useState(false);
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'init-1',
      tier: 'AUTO',
      agent: 'ATC Bootstrap',
      action: 'Khởi động Radar 3D Sân bay T01 · 3 chuyến bay trong vùng phủ sóng',
    },
  ]);

  // Spatial Photo-to-3D state
  const [spatialObjects, setSpatialObjects] = useState(SPATIAL_PRESETS[0].fixedObjects);
  const [spatialHighlightBugs, setSpatialHighlightBugs] = useState(false);

  // Mini-Game state
  const gameControlRef = useRef(null);
  const [gameStats, setGameStats] = useState({ score: 0, gems: 0, blocked: 0, hp: 3, shieldCharges: 0, gameOver: false });

  // Human-in-the-loop APPROVE modal state (triggered by WebMCP register_event)
  const [pendingApproval, setPendingApproval] = useState(null);
  const [showApiModal, setShowApiModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [apiConfig, setApiConfig] = useState(() => getSavedApiConfig());

  // Multi-Agent Live Activity Dock
  const [dockOpen, setDockOpen] = useState(true);
  const [agentLogs, setAgentLogs] = useState([
    {
      id: 'boot-1',
      time: new Date().toLocaleTimeString('vi-VN'),
      agent: 'Flight T01 Coordinator',
      model: 'Antigravity 2.0',
      action: 'Sẵn sàng! Đã đăng ký 4 WebMCP tools lên window.__WEBMCP__ & dựng xong Saigon 3D Twin.',
      tier: 'AUTO',
    },
  ]);

  const handleLogAgent = useCallback((entry) => {
    setAgentLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        time: new Date().toLocaleTimeString('vi-VN'),
        ...entry,
      },
      ...prev.slice(0, 24),
    ]);
  }, []);

  const handleAddAudit = useCallback((entry) => {
    setAuditLogs((prev) => [
      { id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`, ...entry },
      ...prev.slice(0, 19),
    ]);
  }, []);

  const flyToZone = useCallback((zoneId) => {
    const zone = CAMPUS_ZONES.find((z) => z.id === zoneId);
    if (!zone) return null;
    setActiveZoneId(zone.id);
    setCameraTarget({
      position: zone.cameraOffset,
      lookAt: [zone.position[0], 1.8, zone.position[2]],
    });
    return zone;
  }, []);

  // Register real WebMCP structured tools on mount
  useEffect(() => {
    registerWebMCPTool({
      name: 'search_events',
      description: 'Tìm kiếm sự kiện / khu vực trên bản đồ 3D DevFest SGU theo từ khóa.',
      autonomyTier: 'AUTO',
      inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
      handler: ({ query = '' }) => {
        const q = String(query).toLowerCase();
        const matches = CAMPUS_ZONES.filter(
          (z) => z.name.toLowerCase().includes(q) || z.track.toLowerCase().includes(q) || z.desc.toLowerCase().includes(q)
        );
        return { ok: true, count: matches.length, matches };
      },
    });

    registerWebMCPTool({
      name: 'fly_to_zone',
      description: 'Điều khiển camera 3D bay mượt đến tọa độ khu vực/booth theo zoneId.',
      autonomyTier: 'AUTO',
      inputSchema: { type: 'object', properties: { zoneId: { type: 'string' } }, required: ['zoneId'] },
      handler: ({ zoneId }) => {
        const z = flyToZone(zoneId);
        return z ? { ok: true, focused: z.name, position: z.position } : { ok: false, error: 'Zone not found' };
      },
    });

    registerWebMCPTool({
      name: 'set_weather',
      description: 'Đổi thời tiết & ánh sáng bầu trời 3D (day, sunset, night, storm).',
      autonomyTier: 'REVIEW',
      inputSchema: { type: 'object', properties: { weatherId: { type: 'string', enum: ['day', 'sunset', 'night', 'storm'] } } },
      handler: ({ weatherId: wId = 'day' }) => {
        if (!WEATHER_MODES[wId]) return { ok: false, error: 'Invalid weatherId' };
        setWeatherId(wId);
        return { ok: true, weather: WEATHER_MODES[wId].label };
      },
    });

    registerWebMCPTool({
      name: 'register_event',
      description: 'Đăng ký chỗ tham dự sự kiện (hành động nhạy cảm — yêu cầu người dùng APPROVE).',
      autonomyTier: 'APPROVE',
      inputSchema: {
        type: 'object',
        properties: { zoneId: { type: 'string' }, studentName: { type: 'string' } },
        required: ['zoneId'],
      },
      handler: ({ zoneId, studentName = 'Sinh viên SGU' }) => {
        const z = CAMPUS_ZONES.find((item) => item.id === zoneId) || CAMPUS_ZONES[1];
        setPendingApproval({ zone: z, studentName });
        return { ok: true, requiresApproval: true, message: `Đang chờ xác nhận APPROVE cho ${z.shortName}` };
      },
    });
  }, [flyToZone]);

  // Sync document title per active demo tab for better SEO & browser tab clarity
  useEffect(() => {
    const current = TABS.find((t) => t.id === activeTab);
    if (current) {
      document.title = `${current.label} | Flight T01 · DevFest SGU 2026`;
    }
  }, [activeTab]);

  // Auto-start game if deep-linked directly to ?tab=game
  useEffect(() => {
    if (initQuery.tab === 'game') {
      const timer = setTimeout(() => gameControlRef.current?.resetGame(), 220);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [initQuery.tab]);

  // Start/reset game automatically when entering tab 5 & sync URL ?tab=...
  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', nextTab);
      window.history.replaceState({}, '', url.toString());
    }
    if (nextTab === 'game') {
      setTimeout(() => gameControlRef.current?.resetGame(), 120);
    }
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playApproveChime();
  };

  const activeZone = CAMPUS_ZONES.find((z) => z.id === activeZoneId) || CAMPUS_ZONES[1];

  return (
    <div className="cockpit-shell">
      {/* Top DevFest SGU 2026 Aviation Header */}
      <header className="topbar">
        <div className="brand-block">
          <div className="google-dots">
            <span style={{ background: '#4285F4' }} />
            <span style={{ background: '#EA4335' }} />
            <span style={{ background: '#FBBC04' }} />
            <span style={{ background: '#34A853' }} />
          </div>
          <div>
            <div className="brand-title">
              <Plane size={16} className="text-blue" />
              <span>FLIGHT T01 · DevFest SGU 2026</span>
            </div>
            <div className="brand-sub">Build, Secure, Scale · 3D Multi-Agent Studio</div>
          </div>
        </div>

        <nav className="tab-nav">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => handleTabChange(t.id)}
              >
                <Icon size={15} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            className="icon-pill-btn"
            onClick={toggleSound}
            title={soundOn ? 'Tắt âm thanh SFX' : 'Bật âm thanh SFX'}
            aria-label="Toggle Sound"
          >
            {soundOn ? <Volume2 size={14} className="text-blue" /> : <VolumeX size={14} />}
          </button>
          <button
            className="icon-pill-btn"
            onClick={() => setShowQrModal(true)}
            title="Hiện mã QR cho khán giả tham gia"
          >
            <QrCode size={14} className="text-green" />
            <span>QR</span>
          </button>
          <button className="api-pill-btn" onClick={() => setShowApiModal(true)}>
            <span className={`live-dot ${apiConfig.liveMode ? 'live' : 'sim'}`} />
            <span>{apiConfig.liveMode ? 'Gemini 4 Live API' : 'Stage-Safe Sim'}</span>
            <Settings size={14} />
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Full 3D Viewport + Mission Control Sidebar */}
      <div className="workspace-grid">
        <section className="viewport-col">
          <ThreeSceneHost
            activeTab={activeTab}
            weatherId={weatherId}
            activeZoneId={activeZoneId}
            cameraTarget={cameraTarget}
            atcFlights={atcFlights}
            securityAlert={securityAlert}
            isEmergencyStopped={isEmergencyStopped}
            spatialObjects={spatialObjects}
            spatialHighlightBugs={spatialHighlightBugs}
            gameControlRef={gameControlRef}
            onGameStatsChange={setGameStats}
          />

          {/* Floating 3D Viewport HUD Overlay */}
          <div className="viewport-hud-top">
            <div className="hud-chip">
              <span className="hud-label">CHẾ ĐỘ 3D</span>
              <strong>{TABS.find((t) => t.id === activeTab)?.label}</strong>
            </div>
            {activeTab !== 'spatial' && activeTab !== 'game' && (
              <div className="hud-chip">
                <span className="hud-label">ĐANG NHẮM</span>
                <strong>{activeZone.shortName}</strong>
              </div>
            )}
            <div className="hud-chip">
              <span className="hud-label">THỜI TIẾT</span>
              <strong>{WEATHER_MODES[weatherId]?.label}</strong>
            </div>
            {securityAlert && activeTab === 'atc' && (
              <div className="hud-chip hud-chip-danger">
                🚨 CẢNH BÁO: PROMPT INJECTION BỊ CÔ LẬP
              </div>
            )}
          </div>

          {/* Bottom Collapsible Multi-Agent Telemetry Dock */}
          <div className={`agent-dock ${dockOpen ? 'open' : 'collapsed'}`}>
            <button className="dock-toggle" onClick={() => setDockOpen((v) => !v)}>
              <div className="flex-inline">
                <Terminal size={14} className="text-blue" />
                <strong>Multi-Agent Telemetry Stream</strong>
                <span className="pill pill-blue">{agentLogs.length} events</span>
              </div>
              {dockOpen ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
            </button>
            {dockOpen && (
              <div className="dock-body">
                {agentLogs.slice(0, 6).map((log) => (
                  <div key={log.id} className="dock-line">
                    <span className="dock-time">{log.time}</span>
                    <span className={`tier-badge tier-${(log.tier || 'AUTO').toLowerCase()}`}>{log.tier || 'AUTO'}</span>
                    <strong className="dock-agent">{log.agent}</strong>
                    <span className="model-tag">{log.model}</span>
                    <span className="dock-msg">{log.action}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right Mission Control Sidebar */}
        <aside className="sidebar-col">
          {activeTab === 'map' && (
            <FlightMapPanel
              activeZoneId={activeZoneId}
              weatherId={weatherId}
              onSelectZone={(id) => invokeWebMCPTool('fly_to_zone', { zoneId: id }, 'captain-ui')}
              onChangeWeather={(wId) => invokeWebMCPTool('set_weather', { weatherId: wId }, 'captain-ui')}
              onRequestRegistration={(zone) =>
                invokeWebMCPTool('register_event', { zoneId: zone.id, studentName: 'Sinh viên SGU' }, 'captain-ui')
              }
              onLogAgent={handleLogAgent}
            />
          )}

          {activeTab === 'spatial' && (
            <SpatialPhotoPanel
              spatialObjects={spatialObjects}
              onUpdateSpatial={(objs, highlight) => {
                setSpatialObjects(objs);
                setSpatialHighlightBugs(highlight);
              }}
              gameControlRef={gameControlRef}
              onLogAgent={handleLogAgent}
            />
          )}

          {activeTab === 'webmcp' && <WebMCPRacePanel onLogAgent={handleLogAgent} />}

          {activeTab === 'atc' && (
            <ATCSecurityPanel
              flights={atcFlights}
              securityAlert={securityAlert}
              isEmergencyStopped={isEmergencyStopped}
              auditLogs={auditLogs}
              onUpdateFlights={setAtcFlights}
              onSetSecurityAlert={setSecurityAlert}
              onToggleEmergencyStop={() => {
                setIsEmergencyStopped((prev) => !prev);
                handleAddAudit({
                  tier: 'APPROVE',
                  agent: 'Captain Kill Switch',
                  action: !isEmergencyStopped ? 'Kích hoạt Nút Dừng Khẩn Cấp (Freeze all agents)' : 'Gỡ Nút Dừng Khẩn Cấp',
                });
              }}
              onChangeWeather={setWeatherId}
              onAddAudit={handleAddAudit}
              onResetATC={() => {
                setAtcFlights(INITIAL_ATC_FLIGHTS);
                setSecurityAlert(null);
                setIsEmergencyStopped(false);
                handleAddAudit({
                  tier: 'REVIEW',
                  agent: 'Rollback Engine',
                  action: 'Khôi phục trạng thái an toàn ban đầu cho Tháp Không Lưu T01',
                });
              }}
              onLogAgent={handleLogAgent}
            />
          )}

          {activeTab === 'game' && (
            <FlightGamePanel
              gameStats={gameStats}
              gameControlRef={gameControlRef}
              onChangeWeather={setWeatherId}
              onLogAgent={handleLogAgent}
            />
          )}
        </aside>
      </div>

      {/* Human-in-the-loop APPROVE Gate Modal (Slide 20) */}
      {pendingApproval && (
        <div className="modal-backdrop" onClick={() => setPendingApproval(null)}>
          <div className="modal-card modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div className="flex-inline">
                <ShieldCheck size={18} className="text-yellow" />
                <h3>Xác nhận hành động nhạy cảm (APPROVE)</h3>
              </div>
            </div>
            <div className="modal-body">
              <p className="muted-sm">
                WebMCP Tool <code>register_event()</code> thuộc mức tự chủ <strong>APPROVE</strong>. Agent không được tự gửi đăng ký nếu chưa có người phê duyệt:
              </p>
              <div className="approval-summary mt-2">
                <div><strong>Sự kiện:</strong> {pendingApproval.zone.name}</div>
                <div><strong>Thời gian:</strong> {pendingApproval.zone.time}</div>
                <div><strong>Người đăng ký:</strong> {pendingApproval.studentName}</div>
              </div>
              <div className="modal-foot mt-2">
                <button
                  className="btn-outline"
                  onClick={() => {
                    recordWebMCPApproval('register_event', { zoneId: pendingApproval.zone.id }, false);
                    handleLogAgent({
                      agent: 'Human Approval Gate',
                      model: 'Slide 20 Policy',
                      action: `Đã TỪ CHỐI đăng ký "${pendingApproval.zone.shortName}".`,
                      tier: 'APPROVE',
                    });
                    setPendingApproval(null);
                  }}
                >
                  <XCircle size={14} /> Từ chối
                </button>
                <button
                  className="btn-success"
                  onClick={() => {
                    playApproveChime();
                    recordWebMCPApproval('register_event', { zoneId: pendingApproval.zone.id }, true);
                    handleLogAgent({
                      agent: 'Human Approval Gate',
                      model: 'Slide 20 Policy',
                      action: `Đã PHÊ DUYỆT ✓ Đăng ký thành công "${pendingApproval.zone.shortName}" cho ${pendingApproval.studentName}!`,
                      tier: 'APPROVE',
                    });
                    setPendingApproval(null);
                  }}
                >
                  <CheckCircle2 size={14} /> Phê duyệt & Gửi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gemini 4 API Settings Modal */}
      {showApiModal && (
        <ApiSettingsModal onClose={() => setShowApiModal(false)} onSaved={setApiConfig} />
      )}

      {/* Offline Audience QR Code Modal */}
      {showQrModal && (
        <QrAudienceModal initialTab={activeTab} onClose={() => setShowQrModal(false)} />
      )}
    </div>
  );
}
