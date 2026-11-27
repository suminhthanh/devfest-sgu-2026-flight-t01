# Kịch bản Demo Sân Khấu & Cập nhật Slide — DevFest SGU 2026 (Track 1)

Tài liệu hướng dẫn trình diễn ứng dụng **Flight T01 · Agentic 3D Studio** (`http://localhost:5173`) xuyên suốt 5 lớp của bài nói **"Bản đồ hệ sinh thái Google trong kỷ nguyên Agentic"**.

---

## 1. Lộ trình Demo theo từng Slide (Tổng 10–15 phút linh hoạt)

| Slide | Chế độ trên App | Thao tác trực tiếp trên sân khấu (1–3 phút / chặng) | Thông điệp chốt hạ |
| :--- | :--- | :--- | :--- |
| **Slide 06** *(Vòng lặp Agent)* | **Tab 02 · Spatial Photo-to-3D** | Chọn *Hội trường DevFest SGU* (hoặc *MapTo3D Quán Cà Phê*) → bấm **Chạy vòng lặp 3 Agent**. Chỉ vào khung dây đỏ (bục diễn giả lơ lửng + cụm ghế chồng lấn) và ảnh chụp Critic → bấm **04 · Decide: Tự vá lỗi 3D**. | Agent không phải "bắn 1 prompt ăn may", mà là vòng lặp **Plan → Act → Observe → Decide** có kiểm chứng. |
| **Slide 07–08** *(Gemini 4 Model Routing)* | **Tab 01 · 3D Flight Map** | Gõ lệnh nhanh: *"Bay tới Bitexco và bật đêm pháo hoa"* → chỉ xuống **Multi-Agent Telemetry Stream** ở đáy màn hình thấy router chọn **Gemini 4 Neon** (đa ý định) so với **4 Hydrogen** (tra cứu nhanh). | Chọn đúng model theo bài toán (**Hydrogen** nhanh/rẻ, **Neon** 3D/suy luận) — tối ưu chi phí. |
| **Slide 11–14** *(Antigravity 2.0 Swarm)* | **Tab 01 · 3D Flight Map** + **Antigravity IDE** | Nhấn **Chạy Swarm** xem 3 agent chạy song song, sau đó mở chính repo này trong Antigravity 2.0 để cho sinh viên xem Spec, Diff và Test pass (hoặc dùng prompt live-patch bên dưới). | **Vibe coding ≠ bỏ tư duy kỹ thuật**: Spec → Diff → Test → Ship. |
| **Slide 16** *(WebMCP)* | **Tab 03 · WebMCP Race** | Nhấn **Bắt đầu cuộc đua trên 3D Canvas**. Khán giả thấy bên trái (DOM/Vision) mù trước thẻ `<canvas>` tốn 3.4s & ~6,850 tokens, còn bên phải (**WebMCP**) gọi `search_events` → `fly_to_zone` → `register_event` trong <400ms! Mở Console gõ `window.__WEBMCP__.listTools()`. | Website khai báo structured tools cho agent — nhanh hơn ~10x, không gãy khi đổi giao diện 3D. |
| **Slide 17–20** *(Enterprise & Secure)* | **Tab 04 · Tháp Không Lưu 3D** | Lần lượt bấm **AUTO** (Weather Agent tự đổi trời), **REVIEW** (vẽ nháp đường bay vàng → bấm duyệt), **APPROVE** (cấp phép hạ cánh Runway 01). Cao trào: bấm nút đỏ **🚨 Mô phỏng Prompt Injection (X-INJ99)** → xem radar đỏ, máy bay lạ bị đẩy ra quỹ đạo cô lập, Audit Log ghi vết → bấm **Kill Switch** & **Rollback**. | Không trao toàn quyền cho Agent. Phân tầng **AUTO / REVIEW / APPROVE**, Least Privilege & Audit Log bất biến. |
| **Hạ cánh** *(Tương tác khán giả)* | **Tab 05 · Mini-Game T01** | Lái máy bay T01 bằng `WASD` ăn Gemini Gems, né Bug đỏ. Hỏi hội trường chọn tính năng muốn thêm → bấm **Live Patch** (*Least-Privilege Shield*, *Boss Prompt-Injection Wave*, *DevFest Fireworks*) → chỉ vào **Diff + PASS ✓**. | Xây sản phẩm AI vừa vui vừa kỷ luật — mở rộng thành portfolio cá nhân sau 30 ngày. |

---

## 2. Gợi ý cập nhật nhanh nội dung Slide (Slide 13, 14, 18, 20)

- **Slide 13 (Prompt tốt là một bản giao việc)**:
  - Đổi tiêu đề khối prompt từ `PROMPT / CAMPUS EVENTS` → `PROMPT / FLIGHT T01 · THÁP KHÔNG LƯU & SGU 3D`
  - Goal: *"Nâng cấp bản đồ 3D SGU + Tháp Không Lưu T01: tìm khu vực, bay camera 3D, WebMCP tools và phòng thủ Prompt Injection."*
  - Scope: *"Chia 3 agent Swarm (3D Scene, WebMCP, Security QA); chỉ sửa trong `src/`; không đọc `.env` hay gọi API trả phí ngoài hạn mức."*
  - Acceptance: *"60fps, search không phân biệt hoa/thường, WebMCP `register_event` bắt buộc APPROVE, `npm run build` pass."*
- **Slide 14 (LIVE DEMO)**:
  - Đổi tiêu đề: **`LIVE DEMO · Flight T01 — 3D Control Tower & Mini-Game`**
  - Tình huống: *"Từ bản đồ 3D SGU, Tháp Không Lưu đa tác tử đến Mini-Game T01 live-patch cùng hội trường."*
- **Slide 18 (Kiến trúc mở rộng)**:
  - Giữ nguyên sơ đồ `Web 3D / App → Backend (Auth + Policy) → Agent (Gemini 4 / ADK) → Tools (ATC / Events DB)` và nhấn mạnh WebMCP nằm ở lớp giao tiếp chuẩn giữa Web 3D và Agent.

---

## 3. Prompt mẫu để demo Antigravity 2.0 `/swarm` thật ngay trên sân khấu

Nếu muốn chạy **live coding thật bằng Antigravity 2.0** trong phần Slide 11–14, copy 1 trong 2 prompt ngắn gọn (mất ~45–60 giây) này:

### Prompt A — Thêm 1 địa danh 3D mới vào Saigon Skyline
```text
Goal: Thêm zone 3D "Landmark 81 Tech Spire" (tọa độ x=24, z=-18, cao 21m, phát sáng Google Blue) vào Saigon 3D World và danh sách CAMPUS_ZONES để có thể tìm kiếm và bay camera tới qua WebMCP.
Scope: Chỉ sửa src/data/flight-demo-data.js và src/engine/saigon-world-builder.js. Không đụng file khác.
Acceptance: Chạy npm run build pass 0 lỗi, báo tóm tắt diff ngắn gọn.
```

### Prompt B — Thêm Live-Patch mới cho Mini-Game Flight T01
```text
Goal: Thêm 1 Swarm Live-Patch mới tên "Magnet Gem Collector" vào Mini-Game T01 (hút Gemini Gems trong bán kính 6m về máy bay).
Scope: Chỉ sửa src/data/flight-demo-data.js và src/engine/flight-game-controller.js.
Acceptance: Chạy npm run build pass, không lỗi eslint.
```

---

## 4. Checklist 5 phút trước giờ lên sân khấu

1. Mở sẵn `http://localhost:5173` ở chế độ toàn màn hình (zoom trình duyệt `100%` hoặc `110%` tùy máy chiếu).
2. Kiểm tra góc phải trên đang ở **Stage-Safe Sim** (xanh lá) nếu Wi-Fi hội trường yếu; nếu Wi-Fi mạnh và muốn gọi Gemini 4 thật, nhấn vào nút đó → dán API key → chọn **Live Gemini 4 API** (đã có cơ chế auto-fallback nên vẫn không bao giờ crash).
3. Nhấn thử **Tab 05** → bấm `W A S D` để đảm bảo focus bàn phím mượt.
4. Mở sẵn **Chrome DevTools Console** ở một cửa sổ nhỏ nếu muốn gõ live `window.__WEBMCP__.listTools()` ở Slide 16.
