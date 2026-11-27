// Tab 1: SGU 3D Flight Map & Campus Events (Upgraded Slide 14 + Model Routing + Swarm Spec Demo)

import React, { useMemo, useState } from 'react';
import { Search, Compass, CloudSun, Sparkles, Send, CheckCircle2, Layers, Cpu } from 'lucide-react';
import { CAMPUS_ZONES, WEATHER_MODES } from '../data/flight-demo-data';
import { callGeminiModel } from '../services/gemini-api-client';
import { invokeWebMCPTool } from '../services/webmcp-bridge';
import { playSwarmSuccess } from '../services/sound-effects';

export default function FlightMapPanel({
  activeZoneId,
  weatherId,
  onSelectZone,
  onChangeWeather,
  onRequestRegistration,
  onLogAgent,
}) {
  const [query, setQuery] = useState('');
  const [command, setCommand] = useState('');
  const [busy, setBusy] = useState(false);
  const [swarmRunning, setSwarmRunning] = useState(false);
  const [swarmStatus, setSwarmStatus] = useState([
    { agent: '3D Scene Agent', model: '4 Neon', task: 'Dựng Skyline SG + 6 zone 3D', state: 'idle' },
    { agent: 'WebMCP Engineer', model: '4 Hydrogen', task: 'Khai báo 4 structured tools', state: 'idle' },
    { agent: 'QA Browser Agent', model: '4 Hydrogen', task: 'Test search + camera + security', state: 'idle' },
  ]);

  const filteredZones = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CAMPUS_ZONES;
    return CAMPUS_ZONES.filter(
      (z) =>
        z.name.toLowerCase().includes(q) ||
        z.track.toLowerCase().includes(q) ||
        z.speaker.toLowerCase().includes(q) ||
        z.desc.toLowerCase().includes(q)
    );
  }, [query]);

  const handleRunNaturalCommand = async (e) => {
    e.preventDefault();
    if (!command.trim() || busy) return;
    setBusy(true);
    const input = command.trim();

    // Decide model tier: complex multi-intent -> 4 Neon, fast lookup -> 4 Hydrogen
    const needsNeon = input.length > 42 || input.includes('và') || input.includes('kịch bản');
    const tier = needsNeon ? 'neon' : 'hydrogen';

    onLogAgent({
      agent: 'Flight Router Agent',
      model: tier === 'neon' ? 'Gemini 4 Neon' : 'Gemini 4 Hydrogen',
      action: `Phân tích lệnh: "${input}"`,
      tier: 'AUTO',
    });

    const res = await callGeminiModel({
      tier,
      expectJson: true,
      systemInstruction:
        'Bạn là điều phối viên 3D DevFest SGU. Trả JSON {"zoneId": string|null, "weatherId": "day"|"sunset"|"night"|"storm"|null, "reply": string}. Danh sách zoneId: runway-t01, devfest-main, ai-workshop, cloud-jam, bitexco-hub, ben-thanh.',
      prompt: input,
      fallbackFn: () => {
        const lower = input.toLowerCase();
        let zoneId = null;
        if (lower.includes('bitexco')) zoneId = 'bitexco-hub';
        else if (lower.includes('workshop') || lower.includes('ai') || lower.includes('adk')) zoneId = 'ai-workshop';
        else if (lower.includes('cloud') || lower.includes('bảo mật') || lower.includes('secure')) zoneId = 'cloud-jam';
        else if (lower.includes('bến thành') || lower.includes('đức bà')) zoneId = 'ben-thanh';
        else if (lower.includes('tháp') || lower.includes('đường băng') || lower.includes('t01')) zoneId = 'runway-t01';
        else zoneId = 'devfest-main';

        let nextWeather = null;
        if (lower.includes('đêm') || lower.includes('pháo hoa') || lower.includes('night')) nextWeather = 'night';
        else if (lower.includes('mưa') || lower.includes('bão') || lower.includes('storm')) nextWeather = 'storm';
        else if (lower.includes('hoàng hôn') || lower.includes('chiều') || lower.includes('sunset')) nextWeather = 'sunset';
        else if (lower.includes('sáng') || lower.includes('nắng') || lower.includes('day')) nextWeather = 'day';

        return {
          zoneId,
          weatherId: nextWeather,
          reply: `Đã điều hướng camera 3D tới ${zoneId}${nextWeather ? ` & chuyển thời tiết sang ${nextWeather}` : ''}.`,
        };
      },
    });

    const parsed = res.data || {};
    if (parsed.zoneId) {
      await invokeWebMCPTool('fly_to_zone', { zoneId: parsed.zoneId }, 'flight-router-agent');
    }
    if (parsed.weatherId) {
      await invokeWebMCPTool('set_weather', { weatherId: parsed.weatherId }, 'flight-router-agent');
    }

    onLogAgent({
      agent: 'Flight Router Agent',
      model: res.modelUsed,
      action: `${parsed.reply || 'Hoàn tất điều hướng 3D'} (${res.latencyMs}ms)`,
      tier: 'AUTO',
    });

    setCommand('');
    setBusy(false);
  };

  const handleSimulateSwarm = async () => {
    if (swarmRunning) return;
    setSwarmRunning(true);
    setSwarmStatus((prev) => prev.map((s) => ({ ...s, state: 'working' })));
    onLogAgent({
      agent: 'Antigravity Coordinator',
      model: 'Swarm 2.0',
      action: 'Triển khai 3 subagent song song trên Git worktrees cho Spec 3D Campus Events.',
      tier: 'REVIEW',
    });

    await new Promise((r) => setTimeout(r, 750));
    setSwarmStatus((prev) => prev.map((s, i) => (i === 1 ? { ...s, state: 'done' } : s)));
    onLogAgent({
      agent: 'WebMCP Engineer',
      model: 'Gemini 4 Hydrogen',
      action: 'Hoàn tất đăng ký 4 WebMCP tools + mock events JSON (0 lỗi lint).',
      tier: 'AUTO',
    });

    await new Promise((r) => setTimeout(r, 700));
    setSwarmStatus((prev) => prev.map((s, i) => (i === 0 ? { ...s, state: 'done' } : s)));
    await invokeWebMCPTool('fly_to_zone', { zoneId: 'devfest-main' }, 'swarm-3d-agent');
    onLogAgent({
      agent: '3D Scene Agent',
      model: 'Gemini 4 Neon',
      action: 'Render xong 6 zone 3D + Skyline TP.HCM + Beacon tương tác (60fps).',
      tier: 'REVIEW',
    });

    await new Promise((r) => setTimeout(r, 650));
    setSwarmStatus((prev) => prev.map((s) => ({ ...s, state: 'done' })));
    playSwarmSuccess();
    onLogAgent({
      agent: 'QA Browser Agent',
      model: 'Gemini 4 Hydrogen',
      action: 'PASS 4/4 tiêu chí: search không phân biệt hoa/thường, responsive, WebMCP OK, không sửa ngoài scope.',
      tier: 'AUTO',
    });
    setSwarmRunning(false);
  };

  return (
    <div className="panel-stack">
      <div className="panel-card">
        <div className="panel-title-row">
          <Sparkles size={16} className="text-blue" />
          <h3>Điều khiển 3D bằng Gemini 4</h3>
          <span className="pill pill-blue">Model Routing</span>
        </div>
        <form onSubmit={handleRunNaturalCommand} className="cmd-form">
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            placeholder="VD: Bay tới Bitexco và bật đêm pháo hoa..."
            className="hud-input"
          />
          <button type="submit" disabled={busy} className="btn-primary btn-sm">
            <Send size={14} />
          </button>
        </form>
        <div className="chip-row">
          {Object.values(WEATHER_MODES).map((w) => (
            <button
              key={w.id}
              onClick={() => onChangeWeather(w.id)}
              className={`chip-btn ${weatherId === w.id ? 'active' : ''}`}
            >
              <CloudSun size={12} /> {w.label}
            </button>
          ))}
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-title-row">
          <Layers size={16} className="text-green" />
          <h3>Antigravity 2.0 Swarm Build</h3>
          <button onClick={handleSimulateSwarm} disabled={swarmRunning} className="btn-outline btn-xs">
            <Cpu size={12} /> {swarmRunning ? 'Đang chạy...' : 'Chạy Swarm'}
          </button>
        </div>
        <div className="swarm-list">
          {swarmStatus.map((s) => (
            <div key={s.agent} className={`swarm-row state-${s.state}`}>
              <div>
                <strong>{s.agent}</strong> <span className="model-tag">{s.model}</span>
                <div className="muted-xs">{s.task}</div>
              </div>
              <span className={`status-dot ${s.state}`}>
                {s.state === 'done' ? 'PASS ✓' : s.state === 'working' ? 'RUN...' : 'READY'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel-card flex-grow-card">
        <div className="panel-title-row">
          <Compass size={16} className="text-red" />
          <h3>Campus Events 3D ({filteredZones.length})</h3>
        </div>
        <div className="search-wrap">
          <Search size={14} className="search-ico" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm sự kiện, workshop, landmark..."
            className="hud-input with-ico"
          />
        </div>

        <div className="zone-list">
          {filteredZones.length === 0 ? (
            <div className="empty-box">Không tìm thấy sự kiện khớp "{query}". Thử từ khóa khác!</div>
          ) : (
            filteredZones.map((z) => (
              <div
                key={z.id}
                className={`zone-item ${activeZoneId === z.id ? 'selected' : ''}`}
                onClick={() => onSelectZone(z.id)}
              >
                <div className="zone-dot" style={{ background: z.color }} />
                <div className="zone-info">
                  <div className="zone-head">
                    <strong>{z.shortName}</strong>
                    <span className={`pill ${z.status === 'Full' ? 'pill-red' : 'pill-green'}`}>{z.track}</span>
                  </div>
                  <div className="muted-xs">{z.time} · {z.seats}</div>
                  <p className="zone-desc">{z.desc}</p>
                  {activeZoneId === z.id && (
                    <button
                      className="btn-primary btn-xs mt-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRequestRegistration(z);
                      }}
                    >
                      <CheckCircle2 size={12} /> Đăng ký qua WebMCP (APPROVE)
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
