import { displayLabel } from '../utils/labels';

export default function ResourceForm({ fields, values, onChange, errors = {} }) {
  return (
    <div className="row g-3">
      {fields.map((field) => (
        <div className={field.full ? 'col-12' : 'col-md-6'} key={field.name}>
          <label className="form-label" htmlFor={field.name}>{field.label}</label>
          {field.type === 'select' ? (
            <select
              id={field.name}
              className={`form-select ${errors[field.name] ? 'is-invalid' : ''}`}
              value={values[field.name] ?? ''}
              onChange={(event) => onChange(field.name, event.target.value)}
            >
              <option value="">Selectionner</option>
              {(field.options || []).map((option) => (
                <option key={option.value ?? option} value={option.value ?? option}>{option.label ?? displayLabel(option)}</option>
              ))}
            </select>
          ) : field.type === 'multiselect' ? (
            <div className="choice-box">
              {(field.options || []).map((option) => {
                const value = option.value ?? option;
                const selected = Array.isArray(values[field.name]) && values[field.name].includes(value);
                return (
                  <label className="d-flex align-items-center gap-2 mb-2" key={value}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={(event) => {
                        const current = Array.isArray(values[field.name]) ? values[field.name] : [];
                        onChange(field.name, event.target.checked ? [...current, value] : current.filter((item) => item !== value));
                      }}
                    />
                    <span>{option.label ?? displayLabel(option)}</span>
                  </label>
                );
              })}
            </div>
          ) : field.type === 'textarea' ? (
            <textarea
              id={field.name}
              className={`form-control ${errors[field.name] ? 'is-invalid' : ''}`}
              rows="3"
              value={values[field.name] ?? ''}
              onChange={(event) => onChange(field.name, event.target.value)}
            />
          ) : field.type === 'file' ? (
            <>
              <input
                id={field.name}
                type="file"
                accept={field.accept || 'image/*'}
                className={`form-control ${errors[field.name] ? 'is-invalid' : ''}`}
                onChange={(event) => onChange(field.name, event.target.files?.[0] || null)}
              />
              {field.preview && values[field.preview] && (
                <img className="mt-2 rounded border object-fit-cover" src={values[field.preview]} alt="" style={{ width: 120, height: 80 }} />
              )}
            </>
          ) : (
            <input
              id={field.name}
              type={field.type || 'text'}
              className={`form-control ${errors[field.name] ? 'is-invalid' : ''}`}
              value={values[field.name] ?? ''}
              onChange={(event) => onChange(field.name, event.target.value)}
            />
          )}
          {errors[field.name] && <div className="invalid-feedback d-block">{errors[field.name][0]}</div>}
        </div>
      ))}
    </div>
  );
}
