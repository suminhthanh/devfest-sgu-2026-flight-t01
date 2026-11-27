// Gemini 4 API Configuration Modal (Stage-Safe Offline vs Live Gemini API)

import React, { useState } from 'react';
import { X, KeyRound, ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import { getSavedApiConfig, saveApiConfig } from '../services/gemini-api-client';

export default function ApiSettingsModal({ onClose, onSaved }) {
  const initial = getSavedApiConfig();
  const [apiKey, setApiKey] = useState(initial.apiKey);
  const [liveMode, setLiveMode] = useState(initial.liveMode);
  const [hydrogenModel, setHydrogenModel] = useState(initial.hydrogenModel);
  const [neonModel, setNeonModel] = useState(initial.neonModel);

  const handleSave = (e) => {
    e.preventDefault();
    saveApiConfig({ apiKey: apiKey.trim(), liveMode, hydrogenModel: hydrogenModel.trim(), neonModel: neonModel.trim() });
    onSaved(getSavedApiConfig());
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="flex-inline">
            <KeyRound size={18} className="text-blue" />
            <h3>Cấu hình Gemini 4 API · Stage Safety</h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="modal-body">
          <div className="mode-toggle-row">
            <button
              type="button"
              className={`mode-choice ${!liveMode ? 'active' : ''}`}
              onClick={() => setLiveMode(false)}
            >
              <WifiOff size={16} />
              <div>
                <strong>Stage-Safe Offline (Khuyên dùng khi rớt mạng)</strong>
                <span>Chạy 100% cục bộ, 0 độ trễ, không tốn quota</span>
              </div>
            </button>
            <button
              type="button"
              className={`mode-choice ${liveMode ? 'active' : ''}`}
              onClick={() => setLiveMode(true)}
            >
              <Wifi size={16} />
              <div>
                <strong>Live Gemini 4 API</strong>
                <span>Gọi API thật + tự động fallback nếu lỗi mạng</span>
              </div>
            </button>
          </div>

          <label className="field-label mt-2">
            Gemini API Key (chỉ lưu localStorage trình duyệt — không ghi vào repo!)
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="hud-input mt-1"
            />
          </label>

          <div className="two-col mt-2">
            <label className="field-label">
              Model Nhanh (4 Hydrogen)
              <input
                type="text"
                value={hydrogenModel}
                onChange={(e) => setHydrogenModel(e.target.value)}
                className="hud-input mt-1"
              />
            </label>
            <label className="field-label">
              Model 3D / Suy luận (4 Neon)
              <input
                type="text"
                value={neonModel}
                onChange={(e) => setNeonModel(e.target.value)}
                className="hud-input mt-1"
              />
            </label>
          </div>

          <div className="alert-box alert-green mt-2">
            <div className="alert-head">
              <ShieldCheck size={14} /> Nguyên tắc Slide 19 (Secret Hygiene)
            </div>
            <p className="muted-xs">
              Trong production thực tế, API key luôn đặt ở Backend / Secret Manager. Hộp thoại này chỉ dùng để demo nhanh tại local.
            </p>
          </div>

          <div className="modal-foot mt-2">
            <button type="button" className="btn-outline" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn-primary">
              Lưu cấu hình
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
