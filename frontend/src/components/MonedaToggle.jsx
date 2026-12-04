/** Selector segmentado ARS / USD */
export default function MonedaToggle({ monedas = [], value, onChange, includeAll = false }) {
  const opciones = includeAll ? [{ id: "", abreviatura: "Todas" }, ...monedas] : monedas;

  return (
    <div className="segmented" role="radiogroup" aria-label="Moneda">
      {opciones.map((m) => (
        <button
          key={m.id || "todas"}
          type="button"
          role="radio"
          aria-checked={String(value) === String(m.id)}
          className={String(value) === String(m.id) ? "active" : ""}
          onClick={() => onChange(m.id)}
        >
          {m.abreviatura}
        </button>
      ))}
    </div>
  );
}
