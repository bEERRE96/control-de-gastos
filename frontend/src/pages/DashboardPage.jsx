import { useState } from "react";
import { Plus } from "lucide-react";
import ConciliacionCards from "../components/ConciliacionCards";
import GastoForm from "../components/GastoForm";
import MonedaToggle from "../components/MonedaToggle";
import CategoriasChart from "../components/charts/CategoriasChart";
import EvolucionChart from "../components/charts/EvolucionChart";
import { useConciliacion, useEvolucion, useMonedas, useReportePorCategoria } from "../hooks/queries";
import { formatMesLargo, mesActualISO, rangoMes } from "../utils/format";

export default function DashboardPage() {
  const [mes, setMes] = useState(mesActualISO());
  const [monedaElegida, setMonedaElegida] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);

  const monedas = useMonedas();
  // Estado "derivado": si el usuario no eligió moneda, usamos la primera (ARS).
  // Así evitamos un useEffect que haga setState cuando llegan las monedas.
  const monedaId = monedaElegida ?? monedas.data?.[0]?.id;
  const moneda = monedas.data?.find((m) => m.id === monedaId)?.abreviatura;

  const { desde, hasta } = rangoMes(mes);
  const conciliacion = useConciliacion(mes);
  const porCategoria = useReportePorCategoria({ desde, hasta, moneda_id: monedaId });
  const evolucion = useEvolucion({ moneda_id: monedaId, meses: 6 });

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Resumen</h1>
          <p className="muted">Así vienen tus finanzas en {formatMesLargo(mes)}</p>
        </div>
        <div className="toolbar">
          <input type="month" value={mes} onChange={(e) => e.target.value && setMes(e.target.value)} aria-label="Mes" />
          <button type="button" className="btn btn-primary" onClick={() => setMostrarForm(true)}>
            <Plus size={18} aria-hidden /> Nuevo gasto
          </button>
        </div>
      </header>

      {conciliacion.isError && <p className="alert alert-error">{conciliacion.error.message}</p>}
      <ConciliacionCards resumen={conciliacion.data?.resumen} />

      <div className="filters-row">
        <span className="muted small">Gráficos en</span>
        <MonedaToggle monedas={monedas.data} value={monedaId} onChange={setMonedaElegida} />
      </div>

      <div className="grid-2">
        <section className="card">
          <h2>Consumo por categoría</h2>
          <p className="muted small">Cuotas que vencen en {formatMesLargo(mes)}</p>
          {porCategoria.isPending ? (
            <p className="muted">Cargando…</p>
          ) : (
            <CategoriasChart data={porCategoria.data?.data} total={porCategoria.data?.total} moneda={moneda} />
          )}
        </section>

        <section className="card">
          <h2>Ingresos vs gastos</h2>
          <p className="muted small">Últimos 6 meses</p>
          {evolucion.isPending ? <p className="muted">Cargando…</p> : <EvolucionChart data={evolucion.data} moneda={moneda} />}
        </section>
      </div>

      {mostrarForm && <GastoForm onClose={() => setMostrarForm(false)} />}
    </div>
  );
}
