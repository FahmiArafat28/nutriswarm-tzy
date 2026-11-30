import Field from './Field.jsx';
export default function RecordForm({ fields, values, errors, onChange, lockedFields = [] }) {
  return (
    <div className="form-grid">
      {fields.map((f) => <Field key={f.name} f={f} value={values[f.name]} error={errors[f.name]} onChange={onChange} disabled={lockedFields.includes(f.name)} />)}
    </div>
  );
}
