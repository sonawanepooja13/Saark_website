import React from 'react';

/** Small line icons, drawn on a 20 px grid. */
const PATHS = {
  left: 'M12 4 6 10l6 6',
  right: 'M8 4l6 6-6 6',
  down: 'M5 8l5 5 5-5',
  close: 'M5 5l10 10M15 5 5 15',
  menu: 'M3 6h14M3 10h14M3 14h14',
  arrow: 'M4 10h12M11 5l5 5-5 5',
  full: 'M3 8V3h5M17 8V3h-5M3 12v5h5M17 12v5h-5',
  plus: 'M10 4v12M4 10h12',
  minus: 'M4 10h12',
  phone: 'M4 3h3l1.5 4L6.6 8.6a10 10 0 0 0 4.8 4.8L13 11.500l4 1.500v3a1.500 1.500 0 0 1-1.600 1.500A13 13 0 0 1 2.500 4.600 1.500 1.500 0 0 1 4 3Z',
  mail: 'M3 5h14v10H3zM3 5.500l7 5.500 7-5.500',
  pin: 'M10 17.500s5.500-5 5.500-9a5.500 5.500 0 0 0-11 0c0 4 5.500 9 5.500 9ZM10 10.300a1.900 1.900 0 1 0 0-3.800 1.900 1.900 0 0 0 0 3.800Z',
  chat: 'M3 4h14v10H9l-4 3v-3H3z',
  file: 'M5 2.500h6l4 4v11H5zM11 2.500v4h4M7.500 11h5M7.500 14h5',
  grid: 'M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z',
};
export function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

const SOCIAL = {
  facebook: 'M22 12a10 10 0 1 0-11.560 9.880v-6.990H7.900V12h2.540V9.800c0-2.510 1.490-3.890 3.780-3.890 1.090 0 2.240.195 2.240.195v2.460H15.200c-1.240 0-1.630.771-1.630 1.562V12h2.770l-.443 2.890h-2.330v6.990A10 10 0 0 0 22 12z',
  youtube: 'M23.500 6.200a3 3 0 0 0-2.120-2.140C19.500 3.550 12 3.550 12 3.550s-7.500 0-9.380.505A3 3 0 0 0 .502 6.200 31 31 0 0 0 0 12a31 31 0 0 0 .502 5.800 3 3 0 0 0 2.120 2.140c1.880.505 9.380.505 9.380.505s7.500 0 9.380-.505a3 3 0 0 0 2.120-2.140A31 31 0 0 0 24 12a31 31 0 0 0-.500-5.800zM9.550 15.570V8.430L15.820 12z',
  instagram: 'M7.500 1.500h9a6 6 0 0 1 6 6v9a6 6 0 0 1-6 6h-9a6 6 0 0 1-6-6v-9a6 6 0 0 1 6-6Zm0 2A4 4 0 0 0 3.500 7.500v9a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4v-9a4 4 0 0 0-4-4ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.300-3.600a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400Z',
  linkedin: 'M20.450 20.450h-3.550v-5.570c0-1.330-.027-3.040-1.850-3.040-1.850 0-2.140 1.450-2.140 2.940v5.670H9.350V9h3.410v1.560h.046c.477-.9 1.640-1.850 3.370-1.850 3.600 0 4.270 2.370 4.270 5.460v6.280zM5.340 7.430a2.060 2.060 0 1 1 0-4.130 2.060 2.060 0 0 1 0 4.130zm1.780 13.020H3.560V9h3.560v11.450z',
};
export function Social({ name }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={SOCIAL[name] || SOCIAL.linkedin} /></svg>;
}
export const PHONE = 'tel:+919260009191';
export const whatsapp = (text) => `https://wa.me/919260009191?text=${encodeURIComponent(text)}`;

/** Full-screen photograph viewer with zoom, used by the galleries. `items` are { src, title, note }. */
export function Lightbox({ items, index, onIndex, onClose }) {
  const box = React.useRef(null);
  const [zoom, setZoom] = React.useState(false);
  const [at, setAt] = React.useState([50, 50]);
  const item = items[index];
  const go = (d) => { setZoom(false); onIndex((index + d + items.length) % items.length); };
  const keys = React.useRef(go);
  keys.current = go;
  React.useEffect(() => {
    const d = box.current;
    d.showModal();
    const onKey = (e) => { if (e.key === 'ArrowLeft') keys.current(-1); if (e.key === 'ArrowRight') keys.current(1); };
    d.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = ''; d.close(); };
  }, []);
  const place = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setAt([((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]);
  };
  return (
    <dialog ref={box} className="lightbox" aria-label={item.title} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className="lb-view" onClick={(e) => { place(e); setZoom(!zoom); }} onPointerMove={(e) => zoom && place(e)}>
        <img key={item.src} src={item.src} alt={item.title} className={zoom ? 'is-zoom' : ''} style={{ transformOrigin: `${at[0]}% ${at[1]}%` }} />
      </div>
      <div className="lb-bar">
        <div><p className="lb-title">{item.title}</p>{item.note && <p>{item.note}</p>}</div>
        <span className="lb-count">{index + 1} / {items.length}</span>
        <button type="button" className="ic" aria-label={zoom ? 'Zoom out' : 'Zoom in'} onClick={() => setZoom(!zoom)}><Icon name={zoom ? 'minus' : 'plus'} /></button>
        <button type="button" className="ic" aria-label="Previous photo" onClick={() => go(-1)}><Icon name="left" /></button>
        <button type="button" className="ic" aria-label="Next photo" onClick={() => go(1)}><Icon name="right" /></button>
        <button type="button" className="ic" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
      </div>
    </dialog>
  );
}
