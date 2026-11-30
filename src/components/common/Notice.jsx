export default function Notice({ notice, onClose }) {
  if (!notice) return null;
  return (
    <div className={`notice ${notice.type}`} role="status">
      <div>{notice.text}{notice.details?.length > 0 && <ul>{notice.details.slice(0, 8).map((d) => <li key={d}>{d}</li>)}{notice.details.length > 8 && <li>…dan {notice.details.length - 8} lainnya</li>}</ul>}</div>
      <button className="icon-btn" onClick={onClose} aria-label="Tutup pesan">×</button>
    </div>
  );
}
