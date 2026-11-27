// Offline QR Code Audience Modal — lets students scan & jump straight into any 3D Demo tab on mobile

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, QrCode, Copy, Check, ExternalLink } from 'lucide-react';

const QR_TARGETS = [
  { tab: 'game', label: '05 · Mini-Game Flight T01 (Chơi trên ĐT)' },
  { tab: 'map', label: '01 · Bản đồ 3D SGU & Skyline' },
  { tab: 'spatial', label: '02 · Spatial Photo-to-3D' },
  { tab: 'webmcp', label: '03 · WebMCP vs DOM Race' },
  { tab: 'atc', label: '04 · Tháp Không Lưu 3D & Security' },
];

export default function QrAudienceModal({ initialTab = 'game', onClose }) {
  const defaultBase =
    typeof window !== 'undefined' && !window.location.hostname.includes('localhost')
      ? `${window.location.origin}${window.location.pathname.replace(/\/$/, '')}`
      : 'https://devfest-sgu-2026-flight-t01.web.app';

  const [selectedTab, setSelectedTab] = useState(initialTab);
  const [baseUrl, setBaseUrl] = useState(defaultBase);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const targetUrl = `${baseUrl.replace(/\/$/, '')}/?tab=${selectedTab}`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(targetUrl, {
      width: 280,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [targetUrl]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="flex-inline">
            <QrCode size={18} className="text-blue" />
            <h3>QR Khán Giả · Tham Gia Trực Tiếp</h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body qr-modal-body">
          <label className="field-label">
            Chọn chế độ mở khi quét QR:
            <select
              className="hud-input mt-1"
              value={selectedTab}
              onChange={(e) => setSelectedTab(e.target.value)}
            >
              {QR_TARGETS.map((t) => (
                <option key={t.tab} value={t.tab}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          <div className="qr-frame mt-2">
            {qrDataUrl ? <img src={qrDataUrl} alt="QR Code" /> : <div className="muted-xs">Đang tạo mã QR...</div>}
          </div>

          <label className="field-label mt-2">
            Đường dẫn đích (tự dùng domain public khi deploy):
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              className="hud-input mt-1"
            />
          </label>

          <div className="qr-url-box mt-1">
            <code>{targetUrl}</code>
          </div>

          <div className="modal-foot mt-2">
            <button type="button" className="btn-outline" onClick={handleCopy}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Đã copy' : 'Copy link'}
            </button>
            <a href={targetUrl} target="_blank" rel="noreferrer" className="btn-primary">
              <ExternalLink size={14} /> Mở tab mới
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
