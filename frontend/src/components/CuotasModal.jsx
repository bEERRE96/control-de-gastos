import { CheckCheck } from "lucide-react";
import Modal from "./Modal";
import { CheckPagada, EstadoCuotaBadge } from "./EstadoCuota";
import { useActualizarEstadoCuotas, useGasto } from "../hooks/queries";
import { formatFecha, formatMoney } from "../utils/format";

/** Detalle del plan de cuotas de un gasto, con marcado de pagos */
export default function CuotasModal({ gastoId, onClose }) {
  const { data: gasto, isPending, isError, error } = useGasto(gastoId);
  const actualizar = useActualizarEstadoCuotas();

  const cambiarEstado = async (ids, pagada) => {
    try {
      await actualizar.mutateAsync({ ids, pagada });
    } catch (e) {
      window.alert(e.message);
    }
  };

  const noPagadas = gasto?.cuotas.filter((c) => c.estado !== "PAGADA") ?? [];
  const totalPagado = gasto?.cuotas.filter((c) => c.estado === "PAGADA").reduce((acc, c) => acc + c.importe, 0) ?? 0;

  return (
    <Modal title={gasto ? `Cuotas: ${gasto.descripcion}` : "Cuotas"} onClose={onClose}>
      {isPending && <p className="muted">Cargando…</p>}
      {isError && <p className="alert alert-error">{error.message}</p>}
      {gasto && (
        <>
          <div className="cuotas-resumen">
            <span className="muted small">
              Pagado {formatMoney(totalPagado, gasto.moneda)} de {formatMoney(gasto.importe_total, gasto.moneda)}
            </span>
            {noPagadas.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={actualizar.isPending}
                onClick={() =>
                  window.confirm(`¿Marcar las ${noPagadas.length} cuotas restantes como pagadas?`) &&
                  cambiarEstado(noPagadas.map((c) => c.id), true)
                }
              >
                <CheckCheck size={15} aria-hidden /> Marcar todas
              </button>
            )}
          </div>

          <table className="table table-compact">
            <thead>
              <tr>
                <th aria-label="Pagada" />
                <th>#</th>
                <th>Vencimiento</th>
                <th className="num">Importe</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {gasto.cuotas.map((c) => (
                <tr key={c.id}>
                  <td>
                    <CheckPagada
                      cuota={c}
                      mutacion={actualizar}
                      onToggle={(cuota, pagada) => cambiarEstado([cuota.id], pagada)}
                    />
                  </td>
                  <td>
                    {c.numero}/{gasto.cantidad_cuotas}
                  </td>
                  <td>{formatFecha(c.fecha_vencimiento)}</td>
                  <td className="num">{formatMoney(c.importe, gasto.moneda)}</td>
                  <td>
                    <EstadoCuotaBadge estado={c.estado} fechaPago={c.fecha_pago} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Modal>
  );
}
