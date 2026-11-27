// Tab 5: Flight T01 3D Mini-Game + Antigravity Swarm Live-Patch Console

import React, { useState } from 'react';
import { Gamepad2, Shield, Zap, Flame, Sparkles, RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { SWARM_GAME_PATCHES } from '../data/flight-demo-data';
import { playSwarmSuccess } from '../services/sound-effects';

export default function FlightGamePanel({
  gameStats,
  gameControlRef,
  onChangeWeather,
  onLogAgent,
}) {
  const [appliedPatches, setAppliedPatches] = useState([]);
  const [patchingId, setPatchingId] = useState(null);
  const [lastDiff, setLastDiff] = useState(null);

  const handleApplySwarmPatch = async (patch) => {
    if (patchingId) return;
    setPatchingId(patch.id);
    onLogAgent({
      agent: patch.agent,
      model: 'Antigravity Swarm',
      action: `Đang live-patch "${patch.title}" vào ${patch.diffFile}...`,
      tier: 'REVIEW',
    });

    await new Promise((r) => setTimeout(r, 600));
    if (patch.id === 'neon-sky') {
      onChangeWeather('night');
    } else {
      gameControlRef.current?.applyPatch(patch.id);
    }

    setAppliedPatches((prev) => (prev.includes(patch.id) ? prev : [...prev, patch.id]));
    setLastDiff(patch);
    playSwarmSuccess();
    onLogAgent({
      agent: 'Playtester Browser Agent',
      model: 'Gemini 4 Hydrogen',
      action: `PASS ✓ Live-patch "${patch.title}" chạy mượt 60fps, 0 lỗi console!`,
      tier: 'AUTO',
    });
    setPatchingId(null);
  };

  const bindDir = (dir) => ({
    onMouseDown: () => gameControlRef.current?.setKey(dir, true),
    onMouseUp: () => gameControlRef.current?.setKey(dir, false),
    onMouseLeave: () => gameControlRef.current?.setKey(dir, false),
    onTouchStart: (e) => {
      e.preventDefault();
      gameControlRef.current?.setKey(dir, true);
    },
    onTouchEnd: () => gameControlRef.current?.setKey(dir, false),
  });

  return (
    <div className="panel-stack">
      <div className="panel-card">
        <div className="panel-title-row">
          <Gamepad2 size={16} className="text-blue" />
          <h3>Mini-Game 3D · Flight T01 Arcade</h3>
          <button
            className="btn-primary btn-xs"
            onClick={() => gameControlRef.current?.resetGame()}
          >
            <RotateCcw size={12} /> {gameStats.gameOver ? 'Chơi lại' : 'Bắt đầu / Reset'}
          </button>
        </div>

        <div className="game-stats-grid">
          <div className="stat-tile">
            <span>Điểm số</span>
            <strong>{gameStats.score}</strong>
          </div>
          <div className="stat-tile">
            <span>Gemini Gems</span>
            <strong className="text-blue">{gameStats.gems}</strong>
          </div>
          <div className="stat-tile">
            <span>Khiên / HP</span>
            <strong className="text-green">
              🛡️{gameStats.shieldCharges || 0} · ❤️{gameStats.hp}
            </strong>
          </div>
        </div>

        {gameStats.gameOver && (
          <div className="alert-box alert-red mt-2">
            <strong>GAME OVER!</strong> Va chạm quá nhiều Bug / Prompt Injection. Bật <em>Least-Privilege Shield</em> bên dưới rồi thử lại!
          </div>
        )}

        <p className="muted-xs mt-2">
          Dùng phím <strong>W A S D</strong> hoặc <strong>Mũi tên</strong> để lái máy bay T01 ăn <em>Gemini Gems</em> & né khối <em>Bug đỏ</em>!
        </p>

        {/* On-screen controls for trackpad / projector podium */}
        <div className="dpad-wrap">
          <button className="dpad-btn" {...bindDir('up')} aria-label="Up"><ArrowUp size={15} /></button>
          <div className="dpad-mid">
            <button className="dpad-btn" {...bindDir('left')} aria-label="Left"><ArrowLeft size={15} /></button>
            <button className="dpad-btn" {...bindDir('down')} aria-label="Down"><ArrowDown size={15} /></button>
            <button className="dpad-btn" {...bindDir('right')} aria-label="Right"><ArrowRight size={15} /></button>
          </div>
        </div>
      </div>

      {/* Swarm Live-Patch Console */}
      <div className="panel-card flex-grow-card">
        <div className="panel-title-row">
          <Sparkles size={16} className="text-yellow" />
          <h3>Swarm Live-Patch (Khán giả chọn)</h3>
        </div>
        <p className="muted-xs mb-2">
          Hỏi sinh viên muốn thêm tính năng gì → giao Swarm agent vá nóng thẳng vào game 3D đang chạy:
        </p>

        <div className="patch-list">
          {SWARM_GAME_PATCHES.map((p) => {
            const isApplied = appliedPatches.includes(p.id);
            const isBusy = patchingId === p.id;
            const Icon = p.id === 'shield' ? Shield : p.id === 'turbo' ? Zap : p.id === 'boss-wave' ? Flame : Sparkles;
            return (
              <div key={p.id} className="patch-card">
                <div className="patch-head">
                  <div className="flex-inline">
                    <Icon size={14} style={{ color: p.color }} />
                    <strong>{p.title}</strong>
                  </div>
                  <button
                    className={`btn-xs ${isApplied ? 'btn-success' : 'btn-outline'}`}
                    disabled={Boolean(patchingId)}
                    onClick={() => handleApplySwarmPatch(p)}
                  >
                    {isBusy ? 'Patching...' : isApplied && p.id !== 'boss-wave' ? 'Active ✓' : 'Live Patch'}
                  </button>
                </div>
                <div className="muted-xs">{p.agent}</div>
                <p className="zone-desc">{p.desc}</p>
              </div>
            );
          })}
        </div>

        {lastDiff && (
          <div className="diff-box mt-2">
            <div className="diff-head">
              <CheckCircle2 size={13} className="text-green" /> Diff đã review · <code>{lastDiff.diffFile}</code>
            </div>
            <pre>{lastDiff.diffSnippet}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
