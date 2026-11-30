export default function Field({ f, value, error, onChange, disabled }) {
  const id = `f-${f.name}`;
  const common = { id, value: value ?? '', disabled, onChange: (e) => onChange(f.name, e.target.value) };
  return (
    <div className={`field ${f.wide ? 'wide' : ''}`}>
      <label htmlFor={id}>{f.label}</label>
      {f.type === 'select' ? <select {...common}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
        : f.type === 'textarea' ? <textarea rows={3} {...common} />
        : <input type={f.type || 'text'} step={f.type === 'number' ? 'any' : undefined} {...common} />}
      {error && <span className="err">{error}</span>}
    </div>
  );
}
