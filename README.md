# Flight T01 · DevFest SGU 2026 — Agentic 3D Studio

[![Live Firebase Hosting](https://img.shields.io/badge/Live%20Demo-Firebase%20Hosting-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://devfest-sgu-2026-flight-t01.web.app/)
[![GitHub Pages Mirror](https://img.shields.io/badge/Mirror-GitHub%20Pages-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://suminhthanh.github.io/devfest-sgu-2026-flight-t01/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL2%203D-000000?style=for-the-badge&logo=threedotjs)](https://threejs.org/)
[![Gemini 4 API](https://img.shields.io/badge/Gemini%204-Hydrogen%20%26%20Neon-34A853?style=for-the-badge&logo=googlegemini)](https://ai.google.dev/)

Bộ demo tương tác **100% Web Three.js + Antigravity 2.0 + Gemini 4 API** cho bài trình bày **Track 1 — GDGoC Saigon University · DevFest 2026**: *"Bản đồ hệ sinh thái Google trong kỷ nguyên Agentic — Build, Secure, Scale"* (Diễn giả: **Sử Minh Thành**, Co-lead GDG Cloud Da Nang).

## Link mở nhanh từng chế độ Demo (Firebase Hosting Deep Links)

| Chế độ Demo | Khớp Slide | Link trực tuyến (Firebase Hosting) | Link Local Backup |
| :--- | :--- | :--- | :--- |
| **01 · 3D Flight Map & Swarm** | Slide 07–08, 13–14 | [Mở 3D Flight Map](https://devfest-sgu-2026-flight-t01.web.app/?tab=map) | `http://localhost:5173/?tab=map` |
| **02 · Spatial Photo-to-3D** | Slide 06 (Agent Loop) | [Mở Spatial 3D](https://devfest-sgu-2026-flight-t01.web.app/?tab=spatial) | `http://localhost:5173/?tab=spatial` |
| **03 · WebMCP vs DOM Race** | Slide 16 (WebMCP) | [Mở WebMCP Race](https://devfest-sgu-2026-flight-t01.web.app/?tab=webmcp) | `http://localhost:5173/?tab=webmcp` |
| **04 · Tháp Không Lưu 3D & Security** | Slide 17–20 (Secure) | [Mở Tháp Không Lưu 3D](https://devfest-sgu-2026-flight-t01.web.app/?tab=atc) | `http://localhost:5173/?tab=atc` |
| **05 · Mini-Game Flight T01** | Swarm Live-Patch | [Chơi Mini-Game T01](https://devfest-sgu-2026-flight-t01.web.app/?tab=game) | `http://localhost:5173/?tab=game` |

## Hình ảnh minh họa 5 chế độ 3D

| 01 · 3D Flight Map & Swarm | 02 · Spatial Photo-to-3D (Observe) |
| :---: | :---: |
| ![3D Flight Map](docs/screenshots/01-flight-map-3d.png) | ![Spatial Photo-to-3D](docs/screenshots/02-spatial-photo-3d.png) |

| 03 · WebMCP vs DOM Race | 04 · Tháp Không Lưu 3D & Security |
| :---: | :---: |
| ![WebMCP Race](docs/screenshots/03-webmcp-race.png) | ![ATC Security 3D](docs/screenshots/04-atc-security-3d.png) |

### 05 · Mini-Game Flight T01 + Swarm Live-Patch
![Flight T01 Mini-Game](docs/screenshots/05-minigame-t01.png)

## Tính năng nổi bật

- **Saigon 3D Twin & Airport T01 (Three.js)**: Tháp không lưu có radar quay, Đường băng 01 nhấp nháy, Bitexco + sân bay trực thăng, Chợ Bến Thành, Nhà thờ Đức Bà, 6 zone sự kiện SGU, thời tiết ngày/hoàng hôn/mưa bão/đêm pháo hoa.
- **Gemini 4 Live API + Stage-Safe Offline Sim**: Mặc định chạy 100% cục bộ không sợ rớt Wi-Fi; nhấn nút **Stage-Safe Sim** góc phải trên để dán Gemini API key và gọi **Gemini 4 Hydrogen / Neon** thật (có auto-fallback).
- **WebMCP thật (`navigator.modelContext` + `window.__WEBMCP__`)**: Khai báo 4 structured tools (`search_events`, `fly_to_zone`, `set_weather`, `register_event` yêu cầu `APPROVE`) có thể gọi từ Chrome DevTools Console.
- **WebAudio SFX tổng hợp (Offline)**: Âm thanh radar ping, ăn Gemini Gem, khiên đỡ bug, còi báo động Prompt Injection, nhạc Swarm PASS (có nút bật/tắt trên thanh công cụ).
- **QR Khán Giả tích hợp**: Nhấn nút **QR** trên thanh công cụ để phóng to mã QR cho cả hội trường quét và chơi Mini-Game T01 trên điện thoại.

## Chạy cục bộ (Local Backup)

```bash
git clone https://github.com/suminhthanh/devfest-sgu-2026-flight-t01.git
cd devfest-sgu-2026-flight-t01
npm install
npm run dev
```

## Deploy lên Firebase Hosting (tuỳ chọn song song với GitHub Pages)

File `firebase.json` đã được cấu hình sẵn SPA rewrite cho thư mục `dist/`:

```bash
firebase login --reauth
firebase use --add   # chọn hoặc tạo Firebase project của bạn
npm run build
firebase deploy --only hosting
```

## Kịch bản trình diễn & Prompt Antigravity 2.0 `/swarm`

Xem chi tiết tại [docs/stage-playbook-devfest-sgu-2026.md](docs/stage-playbook-devfest-sgu-2026.md).
