import { AlertCircle, AlertTriangle, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { formatMoney } from "../utils/format";

/**
 * Una tarjeta por moneda: Ingresos - Gastos del mes = Disponible.
 * ARS y USD nunca se mezclan (no hay tipo de cambio en la app).
 */
export default function ConciliacionCards({ resumen = [] }) {
  // Mostramos una moneda solo si tuvo movimiento (si nada, mostramos ARS igual)
  const visibles = resumen.filter((r) => r.ingresos > 0 || r.gastos > 0);
  const lista = visibles.length ? visibles : resumen.slice(0, 1);

  return (
    <div className="concil-grid">
      {lista.map((r) => {
        const pctUsado = r.ingresos > 0 ? Math.min(100, (r.gastos / r.ingresos) * 100) : r.gastos > 0 ? 100 : 0;
        const negativo = r.disponible < 0;

        return (
          <section key={r.moneda_id} className="card concil-card">
            <header className="concil-header">
              <span className="badge">{r.moneda}</span>
            </header>

            <div className="concil-row">
              <span className="muted">
                <TrendingUp size={16} aria-hidden /> Ingresos
              </span>
              <strong>{formatMoney(r.ingresos, r.moneda)}</strong>
            </div>
            <div className="concil-row">
              <span className="muted">
                <TrendingDown size={16} aria-hidden /> Gastos del mes
              </span>
              <strong>− {formatMoney(r.gastos, r.moneda)}</strong>
            </div>
            <div className="concil-sub muted small">
              Pagado {formatMoney(r.pagado, r.moneda)} · Falta pagar {formatMoney(r.pendiente, r.moneda)}
            </div>
            {r.cuotas_vencidas > 0 && (
              <p className="alert alert-warning small">
                <AlertCircle size={15} aria-hidden /> {r.cuotas_vencidas}{" "}
                {r.cuotas_vencidas === 1 ? "cuota vencida" : "cuotas vencidas"} sin pagar (
                {formatMoney(r.vencido_impago, r.moneda)})
              </p>
            )}

            <div
              className="progress"
              role="progressbar"
              aria-label="Porcentaje del ingreso usado"
              aria-valuenow={Math.round(pctUsado)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className={`progress-bar ${negativo ? "danger" : pctUsado > 80 ? "warning" : ""}`} style={{ width: `${pctUsado}%` }} />
            </div>

            <div className={`concil-total ${negativo ? "negativo" : ""}`}>
              <span>
                {negativo ? <AlertTriangle size={18} aria-hidden /> : <Wallet size={18} aria-hidden />}
                {negativo ? "Excedido" : "Disponible"}
              </span>
              <strong>{formatMoney(r.disponible, r.moneda)}</strong>
            </div>
            {r.ingresos > 0 && (
              <p className="muted small">Usaste el {((r.gastos / r.ingresos) * 100).toFixed(0)}% de tus ingresos</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
