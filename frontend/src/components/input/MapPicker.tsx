import { useEffect, useRef } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";

/** Leaflet + OpenStreetMap 选点：点击地图取坐标（免 key；瓦片需联网）。 */
export function MapPicker({ lat, lng, onPick }: {
  lat: number; lng: number;
  onPick: (lat: number, lng: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const cb = useRef(onPick);
  cb.current = onPick;

  useEffect(() => {
    if (!box.current || map.current) return;
    const m = L.map(box.current, { attributionControl: true }).setView([lat, lng], 4);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(m);
    const icon = L.divIcon({ className: "map-pin", html: "📍", iconSize: [24, 24], iconAnchor: [12, 22] });
    marker.current = L.marker([lat, lng], { icon }).addTo(m);
    m.on("click", (e: L.LeafletMouseEvent) => {
      const la = +e.latlng.lat.toFixed(5);
      const ln = +(((e.latlng.lng + 540) % 360) - 180).toFixed(5); // 归一化到 -180..180
      marker.current?.setLatLng([la, ln]);
      cb.current(la, ln);
    });
    map.current = m;
    // 面板动画后修正尺寸
    setTimeout(() => m.invalidateSize(), 250);
    return () => { m.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 外部坐标变化时同步标记
  useEffect(() => {
    marker.current?.setLatLng([lat, lng]);
  }, [lat, lng]);

  return <div ref={box} className="map-box" data-tour-id="map-picker" />;
}
