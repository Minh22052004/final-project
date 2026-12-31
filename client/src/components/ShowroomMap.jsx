import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Thoát ký tự HTML để chống XSS khi chèn tên/địa chỉ vào popup bản đồ
const escapeHtml = (str = '') =>
  String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

// Tạo icon ghim SVG sắc nét (không dùng file PNG mặc định của Leaflet để tránh lỗi vỡ ảnh khi build Vite)
const createPinIcon = (isSelected) =>
  L.divIcon({
    className: '',
    html: `<div style="
      width:${isSelected ? 34 : 28}px;
      height:${isSelected ? 34 : 28}px;
      border-radius:9999px;
      background:${isSelected ? '#2563EB' : '#0F172A'};
      border:3px solid #FFFFFF;
      box-shadow:0 4px 12px rgba(15,23,42,0.35);
      display:flex;align-items:center;justify-content:center;
      color:#FFFFFF;font-weight:700;font-size:12px;
    ">79</div>`,
    iconSize: isSelected ? [34, 34] : [28, 28],
    iconAnchor: isSelected ? [17, 17] : [14, 14],
    popupAnchor: [0, -16],
  });

function ShowroomMap({ showrooms = [], selectedId, onSelect }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});

  // 1. Khởi tạo bản đồ 1 lần và dọn sạch khi rời trang (an toàn với React StrictMode)
  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [21.39, 105.13], // Mặc định khu vực Phú Thọ / miền Bắc
      zoom: 12,
    });

    // Nạp nền bản đồ OpenStreetMap miễn phí
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  // 2. Vẽ các ghim (marker) mỗi khi danh sách showroom hoặc chi nhánh đang chọn thay đổi
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Xóa marker cũ trước khi vẽ lại
    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    const validShowrooms = showrooms.filter(
      (s) => typeof s.location?.lat === 'number' && typeof s.location?.lng === 'number',
    );
    if (validShowrooms.length === 0) return;

    validShowrooms.forEach((showroom) => {
      const { lat, lng } = showroom.location;
      const isSelected = showroom._id === selectedId;
      const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

      const popupHtml = `
        <div style="min-width:200px;font-family:system-ui,sans-serif;line-height:1.45;">
          <div style="font-weight:700;font-size:14px;color:#0F172A;margin-bottom:4px;">${escapeHtml(showroom.name)}</div>
          <div style="font-size:12px;color:#475569;margin-bottom:4px;">${escapeHtml(showroom.address)}</div>
          <div style="font-size:12px;color:#334155;margin-bottom:8px;">📞 ${escapeHtml(showroom.phone)}</div>
          <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer"
             style="display:inline-block;background:#2563EB;color:#FFFFFF;padding:5px 10px;border-radius:6px;font-size:12px;font-weight:600;text-decoration:none;">
            Chỉ đường Google Maps →
          </a>
        </div>
      `;

      const marker = L.marker([lat, lng], { icon: createPinIcon(isSelected) })
        .addTo(map)
        .bindPopup(popupHtml);

      marker.on('click', () => onSelect?.(showroom._id));
      markersRef.current[showroom._id] = marker;
    });

    // Di chuyển góc nhìn tới chi nhánh đang chọn (hoặc bao trọn tất cả chi nhánh)
    const active = validShowrooms.find((s) => s._id === selectedId);
    if (active) {
      map.flyTo([active.location.lat, active.location.lng], 15, { duration: 0.7 });
      markersRef.current[active._id]?.openPopup();
    } else if (validShowrooms.length === 1) {
      const { lat, lng } = validShowrooms[0].location;
      map.setView([lat, lng], 15);
      markersRef.current[validShowrooms[0]._id]?.openPopup();
    } else {
      const bounds = L.latLngBounds(validShowrooms.map((s) => [s.location.lat, s.location.lng]));
      map.fitBounds(bounds, { padding: [48, 48] });
    }
  }, [showrooms, selectedId, onSelect]);

  // z-0 tạo lớp xếp chồng riêng để bản đồ KHÔNG đè lên thanh Header dính (z-50) khi cuộn trang
  return (
    <div
      ref={containerRef}
      className="relative z-0 h-[440px] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm lg:h-[560px]"
    />
  );
}

export default ShowroomMap;