import { useState } from "react";
import { ChevronLeft, ChevronRight, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import ConciliacionCards from "../components/ConciliacionCards";
import IngresoForm from "../components/IngresoForm";
import { CheckPagada, EstadoCuotaBadge } from "../components/EstadoCuota";
import {
  useActualizarEstadoCuotas,
  useConciliacion,
  useCopiarIngresosMes,
  useEliminarIngreso,
} from "../hooks/queries";
import { formatFecha, formatMesLargo, formatMoney, hoyISO, mesActualISO, sumarMesesAMes } from "../utils/format";

export default function ConciliacionPage() {
  const [mes, setMes] = useState(mesActualISO());
  const [editando, setEditando] = useState(null);

  const conciliacion = useConciliacion(mes);
  const eliminar = useEliminarIngreso();
  const copiar = useCopiarIngresosMes();
  const actualizarCuotas = useActualizarEstadoCuotas();

  const mesAnterior = sumarMesesAMes(mes, -1);
  const { cuotas = [], ingresos = [], resumen = [] } = conciliacion.data ?? {};
  const hoy = hoyISO();

  // Si el mes elegido es el actual, sugerimos hoy; si no, el día 1 de ese mes
  const fechaSugerida = mes === mesActualISO() ? hoy : `${mes}-01`;

  const onEliminar = async (ingreso) => {
    if (!window.confirm(`¿Eliminar el ingreso "${ingreso.descripcion}"?`)) return;
    try {
      await eliminar.mutateAsync(ingreso.id);
    } catch (error) {
      window.alert(error.message);
    }
  };

  const onToggleCuota = async (cuota, pagada) => {
    try {
      await actualizarCuotas.mutateAsync({ ids: [cuota.id], pagada });
    } catch (error) {
      window.alert(error.message);
    }
  };

  const onCopiar = async () => {
    if (!window.confirm(`¿Copiar los ingresos de ${formatMesLargo(mesAnterior)} a ${formatMesLargo(mes)}?`)) return;
    try {
      const r = await copiar.mutateAsync({ desde_mes: mesAnterior, hacia_mes: mes });
      window.alert(`Se copiaron ${r.data.copiados} ingresos`);
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Conciliación</h1>
          <p className="muted">Ingresos del mes menos las cuotas que vencen en el mes</p>
        </div>
        <div className="month-nav">
          <button type="button" className="btn-icon" onClick={() => setMes(mesAnterior)} aria-label="Mes anterior">
            <ChevronLeft size={18} />
          </button>
          <input type="month" value={mes} onChange={(e) => e.target.value && setMes(e.target.value)} aria-label="Mes" />
          <button
            type="button"
            className="btn-icon"
            onClick={() => setMes(sumarMesesAMes(mes, 1))}
            aria-label="Mes siguiente"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </header>

      {conciliacion.isError && <p className="alert alert-error">{conciliacion.error.message}</p>}
      <ConciliacionCards resumen={resumen} />

      <div className="grid-2">
        {/* ---------- Ingresos ---------- */}
        <section className="card">
          <header className="card-header">
            <h2>Ingresos de {formatMesLargo(mes)}</h2>
            <div className="toolbar">
              <button type="button" className="btn btn-ghost btn-sm" onClick={onCopiar} disabled={copiar.isPending}>
                <Copy size={15} aria-hidden /> Copiar mes anterior
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditando({})}>
                <Plus size={15} aria-hidden /> Ingreso
              </button>
            </div>
          </header>

          {ingresos.length === 0 ? (
            <p className="empty">Sin ingresos cargados. Agregá tu sueldo para ver cuánto te queda disponible.</p>
          ) : (
            <table className="table table-compact">
              <tbody>
                {ingresos.map((i) => (
                  <tr key={i.id}>
                    <td className="nowrap">{formatFecha(i.fecha)}</td>
                    <td>
                      {i.descripcion}
                      <div className="muted small">{i.categoria}</div>
                    </td>
                    <td className="num nowrap">{formatMoney(i.importe, i.moneda)}</td>
                    <td className="actions">
                      <button type="button" className="btn-icon" onClick={() => setEditando(i)} aria-label="Editar">
                        <Pencil size={15} />
                      </button>
                      <button type="button" className="btn-icon danger" onClick={() => onEliminar(i)} aria-label="Eliminar">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* ---------- Gastos (cuotas) del mes ---------- */}
        <section className="card">
          <header className="card-header">
            <h2>Gastos que impactan en el mes</h2>
            <span className="muted small">Tildá las cuotas que ya pagaste</span>
          </header>
          {cuotas.length === 0 ? (
            <p className="empty">No hay cuotas que venzan este mes.</p>
          ) : (
            <table className="table table-compact">
              <tbody>
                {cuotas.map((c) => (
                  <tr key={c.id} className={c.estado === "PAGADA" ? "pagada" : ""}>
                    <td>
                      <CheckPagada cuota={c} onToggle={onToggleCuota} mutacion={actualizarCuotas} />
                    </td>
                    <td className="nowrap">{formatFecha(c.fecha_vencimiento)}</td>
                    <td>
                      {c.descripcion}
                      <div className="muted small">
                        {c.categoria}
                        {c.cantidad_cuotas > 1 && ` · cuota ${c.numero}/${c.cantidad_cuotas}`}
                      </div>
                    </td>
                    <td>
                      <EstadoCuotaBadge estado={c.estado} fechaPago={c.fecha_pago} />
                    </td>
                    <td className="num nowrap">{formatMoney(c.importe, c.moneda)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      {editando && (
        <IngresoForm
          ingreso={editando.id ? editando : null}
          fechaSugerida={fechaSugerida}
          onClose={() => setEditando(null)}
        />
      )}
    </div>
  );
}
