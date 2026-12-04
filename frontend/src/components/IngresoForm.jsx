import { useForm, useWatch } from "react-hook-form";
import Modal from "./Modal";
import MonedaToggle from "./MonedaToggle";
import { useCategorias, useCrearIngreso, useEditarIngreso, useMonedas } from "../hooks/queries";
import { aNumero, aplicarErroresServidor } from "../utils/forms";
import { hoyISO } from "../utils/format";

/** Mismo patrón que GastoForm: cargar dependencias -> montar el form */
export default function IngresoForm({ ingreso, fechaSugerida, onClose }) {
  const categorias = useCategorias("INGRESO");
  const monedas = useMonedas();

  return (
    <Modal title={ingreso ? "Editar ingreso" : "Nuevo ingreso"} onClose={onClose}>
      {categorias.isPending || monedas.isPending ? (
        <p className="muted">Cargando…</p>
      ) : (
        <IngresoFormFields
          ingreso={ingreso}
          fechaSugerida={fechaSugerida}
          categorias={categorias.data}
          monedas={monedas.data}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function IngresoFormFields({ ingreso, fechaSugerida, categorias, monedas, onClose }) {
  const crear = useCrearIngreso();
  const editar = useEditarIngreso();
  const mutacion = ingreso ? editar : crear;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      descripcion: ingreso?.descripcion ?? "",
      importe: ingreso?.importe ?? "",
      moneda_id: ingreso?.moneda_id ?? monedas[0]?.id,
      categoria_id: ingreso?.categoria_id ?? categorias[0]?.id ?? "",
      fecha: ingreso?.fecha ?? fechaSugerida ?? hoyISO(),
      observaciones: ingreso?.observaciones ?? "",
    },
  });

  const monedaId = useWatch({ control, name: "moneda_id" });

  const onSubmit = async (datos) => {
    const payload = { ...datos, categoria_id: Number(datos.categoria_id), moneda_id: Number(datos.moneda_id) };
    try {
      await mutacion.mutateAsync(ingreso ? { id: ingreso.id, ...payload } : payload);
      onClose();
    } catch (error) {
      aplicarErroresServidor(error, setError);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <label className="field">
        <span>Descripción</span>
        <input autoFocus placeholder="Ej: Sueldo diciembre" {...register("descripcion", { required: "Obligatorio" })} />
        {errors.descripcion && <small className="error">{errors.descripcion.message}</small>}
      </label>

      <div className="field">
        <span>Moneda</span>
        <MonedaToggle monedas={monedas} value={monedaId} onChange={(id) => setValue("moneda_id", id)} />
      </div>

      <div className="row-2">
        <label className="field">
          <span>Importe</span>
          <input
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            {...register("importe", {
              setValueAs: aNumero,
              required: "Ingresá un importe",
              min: { value: 0.01, message: "Debe ser mayor a 0" },
            })}
          />
          {errors.importe && <small className="error">{errors.importe.message}</small>}
        </label>
        <label className="field">
          <span>Fecha</span>
          <input type="date" {...register("fecha", { required: "Obligatorio" })} />
          {errors.fecha && <small className="error">{errors.fecha.message}</small>}
        </label>
      </div>

      <label className="field">
        <span>Categoría</span>
        <select {...register("categoria_id", { required: "Elegí una categoría" })}>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.descripcion}
            </option>
          ))}
        </select>
        {errors.categoria_id && <small className="error">{errors.categoria_id.message}</small>}
      </label>

      <label className="field">
        <span>Observaciones (opcional)</span>
        <textarea rows={2} {...register("observaciones")} />
      </label>

      {errors.root?.server && <p className="alert alert-error">{errors.root.server.message}</p>}

      <footer className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={mutacion.isPending}>
          {mutacion.isPending ? "Guardando…" : "Guardar"}
        </button>
      </footer>
    </form>
  );
}
