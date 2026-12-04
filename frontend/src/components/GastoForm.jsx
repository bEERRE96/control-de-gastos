import { useForm, useWatch } from "react-hook-form";
import Modal from "./Modal";
import MonedaToggle from "./MonedaToggle";
import { useCategorias, useCrearGasto, useEditarGasto, useMonedas } from "../hooks/queries";
import { aNumero, aplicarErroresServidor } from "../utils/forms";
import { formatMoney, hoyISO } from "../utils/format";

/**
 * Modal de alta/edición de gasto.
 * Primero esperamos categorías y monedas; recién ahí montamos el formulario,
 * así los defaultValues ya tienen datos (react-hook-form los lee solo al montar).
 */
export default function GastoForm({ gasto, onClose }) {
  const categorias = useCategorias("GASTO");
  const monedas = useMonedas();
  const titulo = gasto ? "Editar gasto" : "Nuevo gasto";

  return (
    <Modal title={titulo} onClose={onClose}>
      {categorias.isPending || monedas.isPending ? (
        <p className="muted">Cargando…</p>
      ) : (
        <GastoFormFields
          gasto={gasto}
          categorias={categorias.data}
          monedas={monedas.data}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function GastoFormFields({ gasto, categorias, monedas, onClose }) {
  const crear = useCrearGasto();
  const editar = useEditarGasto();
  const mutacion = gasto ? editar : crear;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      descripcion: gasto?.descripcion ?? "",
      importe_total: gasto?.importe_total ?? "",
      moneda_id: gasto?.moneda_id ?? monedas[0]?.id,
      categoria_id: gasto?.categoria_id ?? "",
      fecha: gasto?.fecha ?? hoyISO(),
      en_cuotas: (gasto?.cantidad_cuotas ?? 1) > 1,
      cantidad_cuotas: gasto?.cantidad_cuotas > 1 ? gasto.cantidad_cuotas : 3,
      observaciones: gasto?.observaciones ?? "",
    },
  });

  // useWatch "escucha" campos para la vista previa de cuotas sin re-renderizar todo el form
  const [enCuotas, cantidad, importe, monedaId] = useWatch({
    control,
    name: ["en_cuotas", "cantidad_cuotas", "importe_total", "moneda_id"],
  });
  const moneda = monedas.find((m) => m.id === Number(monedaId))?.abreviatura;

  const onSubmit = async ({ en_cuotas, ...datos }) => {
    const payload = {
      ...datos,
      categoria_id: Number(datos.categoria_id),
      moneda_id: Number(datos.moneda_id),
      cantidad_cuotas: en_cuotas ? datos.cantidad_cuotas : 1,
    };

    try {
      await mutacion.mutateAsync(gasto ? { id: gasto.id, ...payload } : payload);
      onClose();
    } catch (error) {
      aplicarErroresServidor(error, setError);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <label className="field">
        <span>Descripción</span>
        <input
          autoFocus
          placeholder="Ej: Supermercado Coto"
          {...register("descripcion", { required: "La descripción es obligatoria" })}
        />
        {errors.descripcion && <small className="error">{errors.descripcion.message}</small>}
      </label>

      <div className="field">
        <span>Moneda</span>
        {/* Componente "controlado a mano": no es un input nativo, así que usamos setValue */}
        <MonedaToggle
          monedas={monedas}
          value={monedaId}
          onChange={(id) => setValue("moneda_id", id, { shouldDirty: true })}
        />
      </div>

      <div className="row-2">
        <label className="field">
          <span>Importe total</span>
          <input
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            placeholder="0,00"
            {...register("importe_total", {
              setValueAs: aNumero,
              required: "Ingresá un importe",
              min: { value: 0.01, message: "Debe ser mayor a 0" },
            })}
          />
          {errors.importe_total && <small className="error">{errors.importe_total.message}</small>}
        </label>

        <label className="field">
          <span>Fecha</span>
          <input type="date" {...register("fecha", { required: "La fecha es obligatoria" })} />
          {errors.fecha && <small className="error">{errors.fecha.message}</small>}
        </label>
      </div>

      <label className="field">
        <span>Categoría</span>
        <select {...register("categoria_id", { required: "Elegí una categoría" })}>
          <option value="">Seleccionar…</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.descripcion}
            </option>
          ))}
        </select>
        {errors.categoria_id && <small className="error">{errors.categoria_id.message}</small>}
      </label>

      <div className="cuotas-box">
        <label className="checkbox">
          <input type="checkbox" {...register("en_cuotas")} />
          <span>Pago en cuotas</span>
        </label>

        {enCuotas && (
          <div className="cuotas-detalle">
            <label className="field field-inline">
              <span>Cantidad</span>
              <input
                type="number"
                min="2"
                max="60"
                {...register("cantidad_cuotas", {
                  setValueAs: aNumero,
                  min: { value: 2, message: "Mínimo 2 cuotas" },
                  max: { value: 60, message: "Máximo 60 cuotas" },
                })}
              />
            </label>
            {importe > 0 && cantidad >= 2 && (
              <span className="muted small">
                {cantidad} cuotas de ~{formatMoney(importe / cantidad, moneda)} — la primera vence en la
                fecha del gasto
              </span>
            )}
            {errors.cantidad_cuotas && <small className="error">{errors.cantidad_cuotas.message}</small>}
          </div>
        )}
      </div>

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
