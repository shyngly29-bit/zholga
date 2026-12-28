// Карта с машиной и маршрутом — общая для пассажира и водителя.
import * as L from '../vendor/leaflet.js'; import { HOME } from './data.js'; import { graph, progress, bearing, metres } from './route.js';
const CAR = '<svg viewBox="0 0 40 40"><path class="s" d="M20 3c5 0 8 2 8.500 7l1 9v13c0 3-2 5-4 5h-11c-2 0-4-2-4-5V19l1-9C12 5 15 3 20 3z"/><path class="w" d="M13 14c4-2.500 10-2.500 14 0l-1 6H14zM14.500 29h11l1 4h-13z"/></svg>';
export function makeMap(el) { const map = L.map(el, { zoomControl: false }).setView([HOME.lat, HOME.lon], 14); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map); map.attributionControl.setPrefix('').setPosition('topleft'); return map }
const dot = c => L.divIcon({ className: 'mk ' + c, html: c.toUpperCase(), iconSize: [32, 32] });
export class Live {
  constructor(map) { this.map = map; this.g = L.layerGroup().addTo(map); this.cars = L.layerGroup().addTo(map); this.r = null; this.key = '' }
  points(a, b, seek) { this.g.clearLayers(); if (seek && a?.lat) L.marker([a.lat, a.lon], { icon: L.divIcon({ className: 'ping', html: '<i></i><i></i><i></i>', iconSize: [180, 180] }), interactive: false, zIndexOffset: -900 }).addTo(this.g); this.car = null; this.line = null; this.shade = null; this.gap = null; for (const [p, c] of [[a, 'a'], [b, 'b']]) if (p?.lat) L.marker([p.lat, p.lon], { icon: dot(c) }).addTo(this.g) }
  others(l) { this.cars.clearLayers(); l.forEach(c => L.marker(c, { icon: L.divIcon({ className: 'mk car', html: CAR, iconSize: [30, 30] }) }).addTo(this.cars)) }
  move(p, hd) { // плавно, без прыжков
    if (!this.car) { this.car = L.marker([p.lat, p.lon], { icon: L.divIcon({ className: 'mk car mine', html: CAR, iconSize: [44, 44] }), zIndexOffset: 900 }).addTo(this.g); this.at = p }
    const a = this.at, far = metres(a, p); hd ??= far > 6 ? bearing(a, p) : this.hd; if (hd != null) { this.hd = hd; const s = this.car.getElement()?.firstChild; if (s) s.style.transform = `rotate(${hd}deg)` }
    cancelAnimationFrame(this.f); if (far < 1) return; const T = far > 3000 || matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 1800, t0 = performance.now(), run = now => { const k = Math.min(1, (now - t0) / T); this.at = { lat: a.lat + (p.lat - a.lat) * k, lon: a.lon + (p.lon - a.lon) * k }; this.car?.setLatLng([this.at.lat, this.at.lon]); if (k < 1) this.f = requestAnimationFrame(run) }; this.f = requestAnimationFrame(run);
  }
  draw(r) { const ll = r.pts.map(p => [p.lat, p.lon]); if (this.line) { this.shade.setLatLngs(ll); this.line.setLatLngs(ll) } else { this.shade = L.polyline(ll, { color: '#fff', weight: 10, opacity: .9 }).addTo(this.g); this.line = L.polyline(ll, { color: '#3d405b', weight: 6 }).addTo(this.g) } }
  // держит маршрут от машины до цели; пересчитывает, если машина съехала
  async track(from, to) {
    const k = to.lat + ',' + to.lon; if (k !== this.key) { this.key = k; this.r = null }
    let p = this.r && progress(this.r, from); if (!p || p.off > 70 + (this.r.off || 0)) { const g = await graph(); this.r = g.route(from, to); if (!this.r) return null; this.draw(this.r); p = progress(this.r, from) }
    this.gap?.remove(); this.gap = p.off > 40 ? L.polyline([[from.lat, from.lon], [p.pt.lat, p.pt.lon]], { color: '#55566c', weight: 3, dashArray: '2 7' }).addTo(this.g) : null; return p;
  }
  fit(pts, pad) { if (pts.length) this.map.fitBounds(pts.map(p => [p.lat, p.lon]), { maxZoom: 16, ...pad }) }
}
