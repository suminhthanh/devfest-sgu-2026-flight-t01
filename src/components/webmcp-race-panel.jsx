// Tab 3: WebMCP vs DOM Scraping Race + Live Agent DevTools Inspector (Slide 16)

import React, { useEffect, useState } from 'react';
import { Zap, Globe, Play, Terminal, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { invokeWebMCPTool, subscribeWebMCP } from '../services/webmcp-bridge';

export default function WebMCPRacePanel({ onLogAgent }) {
  const [webmcpState, setWebmcpState] = useState({ tools: [], history: [] });
  const [racing, setRacing] = useState(false);
  const [domSteps, setDomSteps] = useState([]);
  const [mcpSteps, setMcpSteps] = useState([]);
  const [metrics, setMetrics] = useState(null);

  useEffect(() => subscribeWebMCP(setWebmcpState), []);

  const runSideBySideRace = async () => {
    if (racing) return;
    setRacing(true);
    setDomSteps([]);
    setMcpSteps([]);
    setMetrics(null);

    onLogAgent({
      agent: 'WebMCP Benchmark',
      model: 'Slide 16 Race',
      action: 'Bắt đầu cuộc đua trên 3D Canvas: Mục tiêu = "Tìm Workshop AI, bay tới booth 3D & đăng ký"',
      tier: 'AUTO',
    });

    // Launch WebMCP Agent (fast, structured, accurate)
    const mcpStart = performance.now();
    const runMcp = async () => {
      setMcpSteps([{ text: '1. Đọc navigator.modelContext → phát hiện 4 structured tools', ok: true }]);
      await new Promise((r) => setTimeout(r, 110));
      const searchRes = await invokeWebMCPTool('search_events', { query: 'AI' }, 'webmcp-racer');
      setMcpSteps((p) => [
        ...p,
        { text: `2. search_events("AI") → khớp "${searchRes.matches?.[0]?.shortName || 'Workshop AI'}"`, ok: true },
      ]);
      await new Promise((r) => setTimeout(r, 120));
      await invokeWebMCPTool('fly_to_zone', { zoneId: 'ai-workshop' }, 'webmcp-racer');
      setMcpSteps((p) => [...p, { text: '3. fly_to_zone("ai-workshop") → Camera 3D bay trúng mục tiêu!', ok: true }]);
      await new Promise((r) => setTimeout(r, 120));
      await invokeWebMCPTool('register_event', { zoneId: 'ai-workshop', studentName: 'Sinh viên SGU' }, 'webmcp-racer');
      setMcpSteps((p) => [
        ...p,
        { text: '4. register_event() → Bật hộp thoại APPROVE chờ người xác nhận ✓', ok: true },
      ]);
      return Math.round(performance.now() - mcpStart);
    };

    // Launch Legacy DOM/Vision Agent (slow, blind to WebGL <canvas>, high token burn)
    const runLegacyDom = async () => {
      setDomSteps([{ text: '1. Quét DOM HTML → Chỉ thấy 1 thẻ <canvas>, không có nút booth!', ok: false }]);
      await new Promise((r) => setTimeout(r, 820));
      setDomSteps((p) => [...p, { text: '2. Chụp screenshot 1920x1080 (tốn ~1,800 vision tokens)...', ok: false }]);
      await new Promise((r) => setTimeout(r, 950));
      setDomSteps((p) => [...p, { text: '3. Đoán tọa độ pixel (812, 440) → Click trượt vào bầu trời!', ok: false }]);
      await new Promise((r) => setTimeout(r, 950));
      setDomSteps((p) => [...p, { text: '4. Xoay camera thử lại → UI thay đổi góc nhìn, timeout sau 3.4s ✗', ok: false }]);
      return 3420;
    };

    const [mcpMs, domMs] = await Promise.all([runMcp(), runLegacyDom()]);
    setMetrics({
      mcpMs,
      domMs,
      mcpTokens: 390,
      domTokens: 6850,
    });
    setRacing(false);
  };

  return (
    <div className="panel-stack">
      <div className="panel-card">
        <div className="panel-title-row">
          <Zap size={16} className="text-yellow" />
          <h3>So găng: DOM Scraping vs WebMCP</h3>
          <span className="pill pill-blue">Slide 16</span>
        </div>
        <p className="muted-xs mb-2">
          Canvas 3D (WebGL) gần như <strong>"mù DOM"</strong>. Nhấn chạy đua để thấy vì sao WebMCP giúp agent nhanh hơn ~10x & tiết kiệm ~94% token.
        </p>
        <button onClick={runSideBySideRace} disabled={racing} className="btn-primary w-full">
          <Play size={14} /> {racing ? 'Đang chạy đua trực tiếp...' : 'Bắt đầu cuộc đua trên 3D Canvas'}
        </button>

        {(domSteps.length > 0 || mcpSteps.length > 0) && (
          <div className="race-grid mt-2">
            <div className="race-col race-dom">
              <div className="race-head">
                <AlertCircle size={14} /> DOM / Vision cũ
              </div>
              {domSteps.map((s, i) => (
                <div key={i} className="race-step bad">
                  {s.text}
                </div>
              ))}
            </div>
            <div className="race-col race-mcp">
              <div className="race-head">
                <CheckCircle2 size={14} /> WebMCP Tool
              </div>
              {mcpSteps.map((s, i) => (
                <div key={i} className="race-step good">
                  {s.text}
                </div>
              ))}
            </div>
          </div>
        )}

        {metrics && (
          <div className="metric-banner mt-2">
            <div>
              <span className="muted-xs">Tốc độ</span>
              <strong>
                {metrics.mcpMs}ms <small>vs {metrics.domMs}ms</small>
              </strong>
            </div>
            <div>
              <span className="muted-xs">Token ước tính</span>
              <strong>
                {metrics.mcpTokens} <small>vs {metrics.domTokens}</small>
              </strong>
            </div>
          </div>
        )}
      </div>

      {/* Registered WebMCP Tool Schema Inspector */}
      <div className="panel-card">
        <div className="panel-title-row">
          <Globe size={16} className="text-blue" />
          <h3>WebMCP Tools đã khai báo ({webmcpState.tools.length})</h3>
        </div>
        <div className="tool-list">
          {webmcpState.tools.map((t) => (
            <div key={t.name} className="tool-row">
              <div>
                <div className="tool-name-line">
                  <code>{t.name}()</code>
                  <span className={`tier-badge tier-${t.autonomyTier.toLowerCase()}`}>{t.autonomyTier}</span>
                </div>
                <div className="muted-xs">{t.description}</div>
              </div>
              <button
                className="btn-outline btn-xs"
                onClick={() => {
                  if (t.name === 'fly_to_zone') invokeWebMCPTool(t.name, { zoneId: 'bitexco-hub' }, 'devtools-test');
                  else if (t.name === 'set_weather') invokeWebMCPTool(t.name, { weatherId: 'night' }, 'devtools-test');
                  else if (t.name === 'search_events') invokeWebMCPTool(t.name, { query: 'Cloud' }, 'devtools-test');
                  else invokeWebMCPTool(t.name, { zoneId: 'devfest-main', studentName: 'Demo User' }, 'devtools-test');
                }}
              >
                Gọi thử
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Live Tool Invocation History (Chrome DevTools for Agents mirror) */}
      <div className="panel-card flex-grow-card">
        <div className="panel-title-row">
          <Terminal size={16} className="text-green" />
          <h3>Agent DevTools Trace</h3>
          <span className="muted-xs">window.__WEBMCP__</span>
        </div>
        <div className="trace-list">
          {webmcpState.history.length === 0 ? (
            <div className="empty-box">Chưa có lệnh WebMCP nào. Nhấn "Bắt đầu cuộc đua" hoặc "Gọi thử".</div>
          ) : (
            webmcpState.history.slice(0, 8).map((h) => (
              <div key={h.id} className="trace-item">
                <div className="trace-top">
                  <code>
                    {h.name}({JSON.stringify(h.args)})
                  </code>
                  <span className={`pill ${h.status === 'BLOCKED' ? 'pill-red' : h.status === 'PENDING_APPROVAL' ? 'pill-yellow' : 'pill-green'}`}>
                    {h.status} · {h.latencyMs}ms
                  </span>
                </div>
                <div className="muted-xs">
                  {h.timestamp} · caller: {h.caller}
                </div>
              </div>
            ))
          )}
        </div>
        <div className="muted-xs mt-1 flex-inline">
          <ShieldAlert size={12} /> Mẹo sân khấu: Mở DevTools Console gõ <code>window.__WEBMCP__.listTools()</code>
        </div>
      </div>
    </div>
  );
}
