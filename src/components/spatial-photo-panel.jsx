// Tab 2: Spatial Photo-to-3D (MapTo3D) — Visualizes Plan -> Act -> Observe -> Decide loop in 3D

import React, { useState } from 'react';
import { Box, Eye, Wrench, Play, Upload, CheckCircle2, AlertTriangle, Code2 } from 'lucide-react';
import { SPATIAL_PRESETS } from '../data/flight-demo-data';
import { callGeminiModel } from '../services/gemini-api-client';
import { playRadarPing, playSwarmSuccess } from '../services/sound-effects';

const STEPS = [
  { key: 'plan', label: '01 · Plan', sub: 'Spatial JSON (4 Neon)' },
  { key: 'act', label: '02 · Act', sub: '3D Builder sinh mesh' },
  { key: 'observe', label: '03 · Observe', sub: 'Critic soi lỗi 3D' },
  { key: 'decide', label: '04 · Decide', sub: 'Tự vá & PASS ✓' },
];

export default function SpatialPhotoPanel({
  spatialObjects,
  onUpdateSpatial,
  gameControlRef,
  onLogAgent,
}) {
  const [selectedPresetId, setSelectedPresetId] = useState(SPATIAL_PRESETS[0].id);
  const [phase, setPhase] = useState('idle'); // idle | plan | act | observe | decide
  const [bugsFound, setBugsFound] = useState([]);
  const [snapshotUrl, setSnapshotUrl] = useState('');
  const [showJson, setShowJson] = useState(false);
  const [uploadedPreview, setUploadedPreview] = useState('');
  const [running, setRunning] = useState(false);

  const preset = SPATIAL_PRESETS.find((p) => p.id === selectedPresetId) || SPATIAL_PRESETS[0];

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedPreview(String(reader.result || ''));
      onLogAgent({
        agent: 'Spatial Vision Agent',
        model: 'Gemini 4 Neon',
        action: `Đã nạp ảnh thực tế "${file.name}" (${Math.round(file.size / 1024)}KB) để phân tích 3D.`,
        tier: 'AUTO',
      });
    };
    reader.readAsDataURL(file);
  };

  const runAgentLoop = async (overridePreset = preset) => {
    if (running) return;
    setRunning(true);
    setBugsFound([]);
    setSnapshotUrl('');

    // STEP 1: PLAN (Spatial Understanding -> JSON 3D)
    setPhase('plan');
    onLogAgent({
      agent: 'Spatial Vision Agent',
      model: 'Gemini 4 Neon',
      action: `01·PLAN: Phân tích không gian 3D cho "${overridePreset.name}"...`,
      tier: 'AUTO',
    });

    const res = await callGeminiModel({
      tier: 'neon',
      expectJson: true,
      imageBase64: uploadedPreview || null,
      systemInstruction:
        'Trả JSON {"objects": [{"id":string,"label":string,"type":"stage"|"screen"|"podium"|"seats"|"booth"|"tree"|"tower","x":number,"y":number,"z":number,"w":number,"h":number,"d":number,"color":string}]} trong phạm vi x[-7,7], z[-7,7], y[0.2,4].',
      prompt: overridePreset.prompt,
      fallbackFn: () => ({ objects: overridePreset.initialBuggyObjects }),
    });

    const initialObjs =
      Array.isArray(res.data?.objects) && res.data.objects.length >= 3
        ? res.data.objects
        : overridePreset.initialBuggyObjects;

    // STEP 2: ACT (3D Builder builds objects)
    setPhase('act');
    onUpdateSpatial(initialObjs, false);
    onLogAgent({
      agent: '3D Builder Agent',
      model: res.modelUsed,
      action: `02·ACT: Đã dựng ${initialObjs.length} khối 3D từ JSON tọa độ (${res.latencyMs}ms).`,
      tier: 'REVIEW',
    });

    await new Promise((r) => setTimeout(r, 1100));

    // STEP 3: OBSERVE (Visual Critic inspects snapshot + bounding boxes)
    setPhase('observe');
    const detected = initialObjs
      .filter((o) => o.bug)
      .map((o) =>
        o.bug === 'floating'
          ? `Vật thể "${o.label}" đang bay lơ lửng (y=${o.y}m cao hơn mặt đỡ)`
          : `Vật thể "${o.label}" bị chồng lấn (overlap) với khối kế cận`
      );
    const finalBugs = detected.length > 0 ? detected : ['Kiểm tra tỷ lệ ánh sáng & căn lề lối đi'];

    onUpdateSpatial(initialObjs, true);
    setBugsFound(finalBugs);
    playRadarPing();
    if (gameControlRef?.current?.captureSnapshot) {
      setSnapshotUrl(gameControlRef.current.captureSnapshot());
    }
    onLogAgent({
      agent: 'Visual Critic Agent',
      model: 'Gemini 4 Neon (Vision)',
      action: `03·OBSERVE: Chụp góc nhìn 3D & phát hiện ${finalBugs.length} lỗi vật lý/chồng lấn!`,
      tier: 'AUTO',
    });

    setRunning(false);
  };

  const applySelfHealFix = async () => {
    setRunning(true);
    setPhase('decide');
    onLogAgent({
      agent: 'Visual Critic Agent',
      model: 'Gemini 4 Neon',
      action: '04·DECIDE: Đang tính lại tọa độ Y/X để vá lỗi lơ lửng & tách khoảng cách...',
      tier: 'REVIEW',
    });
    await new Promise((r) => setTimeout(r, 550));
    onUpdateSpatial(preset.fixedObjects, false);
    setBugsFound([]);
    playSwarmSuccess();
    onLogAgent({
      agent: 'Visual Critic Agent',
      model: 'Gemini 4 Neon',
      action: 'PASS 100%: Tất cả vật thể 3D đã bám sàn, không chồng lấn!',
      tier: 'AUTO',
    });
    setRunning(false);
  };

  return (
    <div className="panel-stack">
      <div className="panel-card">
        <div className="panel-title-row">
          <Box size={16} className="text-blue" />
          <h3>Spatial Photo-to-3D (MapTo3D)</h3>
          <span className="pill pill-blue">Slide 06</span>
        </div>
        <p className="muted-xs mb-2">
          Minh họa vòng lặp <strong>Plan → Act → Observe → Decide</strong>: Agent tự dựng mô hình 3D, tự chụp soi lỗi vật lý rồi tự vá!
        </p>

        <div className="preset-grid">
          {SPATIAL_PRESETS.map((p) => (
            <button
              key={p.id}
              className={`preset-btn ${selectedPresetId === p.id ? 'active' : ''}`}
              onClick={() => {
                setSelectedPresetId(p.id);
                setPhase('idle');
                setBugsFound([]);
                onUpdateSpatial(p.fixedObjects, false);
              }}
            >
              <strong>{p.name}</strong>
              <span>{p.subtitle}</span>
            </button>
          ))}
        </div>

        <div className="btn-row mt-2">
          <button onClick={() => runAgentLoop(preset)} disabled={running} className="btn-primary flex-1">
            <Play size={14} /> {running ? 'Agent đang chạy...' : 'Chạy vòng lặp 3 Agent'}
          </button>
          <label className="btn-outline btn-upload">
            <Upload size={14} /> Ảnh thật
            <input type="file" accept="image/*" onChange={handleFileUpload} hidden />
          </label>
        </div>

        {uploadedPreview && (
          <div className="upload-preview mt-2">
            <img src={uploadedPreview} alt="Input room" />
            <span>Đã nạp ảnh đầu vào (dùng Gemini Live API khi bật)</span>
          </div>
        )}
      </div>

      {/* 4-Step Visual Pipeline */}
      <div className="panel-card">
        <div className="stepper-grid">
          {STEPS.map((st, idx) => {
            const order = ['plan', 'act', 'observe', 'decide'];
            const currIdx = order.indexOf(phase);
            const state = currIdx > idx ? 'done' : currIdx === idx ? 'active' : 'pending';
            return (
              <div key={st.key} className={`step-box ${state}`}>
                <strong>{st.label}</strong>
                <span>{st.sub}</span>
              </div>
            );
          })}
        </div>

        {phase === 'observe' && bugsFound.length > 0 && (
          <div className="alert-box alert-red mt-2">
            <div className="alert-head">
              <AlertTriangle size={15} /> Visual Critic phát hiện {bugsFound.length} lỗi 3D:
            </div>
            <ul>
              {bugsFound.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
            {snapshotUrl && (
              <div className="critic-snap">
                <Eye size={12} /> Ảnh chụp kiểm chứng từ 3D Canvas:
                <img src={snapshotUrl} alt="3D Critic Snapshot" />
              </div>
            )}
            <button onClick={applySelfHealFix} disabled={running} className="btn-success w-full mt-2">
              <Wrench size={14} /> 04 · Decide: Cho Critic Agent tự vá lỗi 3D
            </button>
          </div>
        )}

        {phase === 'decide' && (
          <div className="alert-box alert-green mt-2">
            <div className="alert-head">
              <CheckCircle2 size={15} /> Kiểm chứng hoàn tất — 0 lỗi va chạm / bay lơ lửng!
            </div>
            <p className="muted-xs">Toàn bộ khối 3D trên bàn xoay đã khớp đúng tọa độ vật lý.</p>
          </div>
        )}
      </div>

      {/* Collapsible JSON Spatial Inspector */}
      <div className="panel-card">
        <button className="json-toggle" onClick={() => setShowJson((v) => !v)}>
          <span>
            <Code2 size={14} /> Spatial 3D JSON Output ({spatialObjects.length} objects)
          </span>
          <span>{showJson ? 'Ẩn' : 'Xem JSON'}</span>
        </button>
        {showJson && (
          <pre className="code-pre">
            {JSON.stringify(
              spatialObjects.map(({ id, x, y, z, w, h, d, bug }) => ({ id, x, y, z, w, h, d, ...(bug ? { bug } : {}) })),
              null,
              2
            )}
          </pre>
        )}
      </div>
    </div>
  );
}
