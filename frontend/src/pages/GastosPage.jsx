import { useState } from "react";
import { useSearchParams } from "react-router";
import { FilterX, Pencil, Plus, Search, Trash2 } from "lucide-react";
import GastoForm from "../components/GastoForm";
import CuotasModal from "../components/CuotasModal";
import { useCategorias, useEliminarGasto, useGastos, useMonedas } from "../hooks/queries";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { formatFecha, formatMoney, hoyISO, mesActualISO, rangoMes, sumarMesesAMes } from "../utils/format";

const FILTROS = ["desde", "hasta", "categoria_id", "moneda_id", "q", "en_cuotas", "estado_pago"];

/** Atajos de rango de fechas */
function rangosRapidos() {
  const mes = mesActualISO();
  const anio = mes.slice(0, 4);
  return [
    { label: "Este mes", ...rangoMes(mes) },
    { label: "Mes pasado", ...rangoMes(sumarMesesAMes(mes, -1)) },
    { label: "Últimos 3 meses", desde: rangoMes(sumarMesesAMes(mes, -2)).desde, hasta: hoyISO() },
    { label: "Este año", desde: `${anio}-01-01`, hasta: `${anio}-12-31` },
  ];
}

export default function GastosPage() {
  /*
   * Los filtros viven en la URL (?desde=...&categoria_id=...) y no en useState.
   * Ventajas: si refrescás la página no se pierden, podés guardar el link,
   * y el botón "atrás" del navegador deshace el último filtro.
   */
  const [searchParams, setSearchParams] = useSearchParams();
  const filtros = Object.fromEntries(FILTROS.map((k) => [k, searchParams.get(k) ?? ""]));

  // El texto de búsqueda se manda con debounce para no pedir en cada tecla
  const qDebounced = useDebouncedValue(filtros.q);
  const filtrosQuery = { ...filtros, q: qDebounced };

  const gastos = useGastos(filtrosQuery);
  const categorias = useCategorias("GASTO");
  const monedas = useMonedas();
  const eliminar = useEliminarGasto();

  const [editando, setEditando] = useState(null); // null = cerrado | {} = nuevo | gasto = editar
  const [verCuotas, setVerCuotas] = useState(null);

  const setFiltro = (cambios) => {
    const nuevos = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(cambios)) {
      if (v === "" || v == null) nuevos.delete(k);
      else nuevos.set(k, v);
    }
    // replace: escribir en el buscador no debería llenar el historial de entradas
    setSearchParams(nuevos, { replace: "q" in cambios });
  };

  const hayFiltros = FILTROS.some((k) => filtros[k]);

  const onEliminar = async (gasto) => {
    const msg =
      gasto.cantidad_cuotas > 1
        ? `¿Eliminar "${gasto.descripcion}" y sus ${gasto.cantidad_cuotas} cuotas?`
        : `¿Eliminar "${gasto.descripcion}"?`;
    if (!window.confirm(msg)) return;
    try {
      await eliminar.mutateAsync(gasto.id);
    } catch (error) {
      window.alert(error.message);
    }
  };

  const data = gastos.data?.data ?? [];

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Gastos</h1>
          <p className="muted">Cargá, editá y buscá tus gastos</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditando({})}>
          <Plus size={18} aria-hidden /> Nuevo gasto
        </button>
      </header>

      {/* ---------- Filtros ---------- */}
      <section className="card filters">
        <div className="filters-grid">
          <label className="field search">
            <span>Buscar</span>
            <div className="input-icon">
              <Search size={16} aria-hidden />
              <input
                type="search"
                placeholder="Descripción u observación"
                value={filtros.q}
                onChange={(e) => setFiltro({ q: e.target.value })}
              />
            </div>
          </label>

          <label className="field">
            <span>Desde</span>
            <input type="date" value={filtros.desde} onChange={(e) => setFiltro({ desde: e.target.value })} />
          </label>
          <label className="field">
            <span>Hasta</span>
            <input type="date" value={filtros.hasta} onChange={(e) => setFiltro({ hasta: e.target.value })} />
          </label>

          <label className="field">
            <span>Categoría</span>
            <select value={filtros.categoria_id} onChange={(e) => setFiltro({ categoria_id: e.target.value })}>
              <option value="">Todas</option>
              {categorias.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.descripcion}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Moneda</span>
            <select value={filtros.moneda_id} onChange={(e) => setFiltro({ moneda_id: e.target.value })}>
              <option value="">Todas</option>
              {monedas.data?.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.abreviatura}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Tipo de pago</span>
            <select value={filtros.en_cuotas} onChange={(e) => setFiltro({ en_cuotas: e.target.value })}>
              <option value="">Todos</option>
              <option value="no">Un pago</option>
              <option value="si">En cuotas</option>
            </select>
          </label>

          <label className="field">
            <span>Estado de pago</span>
            <select value={filtros.estado_pago} onChange={(e) => setFiltro({ estado_pago: e.target.value })}>
              <option value="">Todos</option>
              <option value="pendiente">Con cuotas por pagar</option>
              <option value="pagado">Pagados por completo</option>
            </select>
          </label>
        </div>

        <div className="chips">
          {rangosRapidos().map((r) => (
            <button
              key={r.label}
              type="button"
              className={`chip ${filtros.desde === r.desde && filtros.hasta === r.hasta ? "active" : ""}`}
              onClick={() => setFiltro({ desde: r.desde, hasta: r.hasta })}
            >
              {r.label}
            </button>
          ))}
          {hayFiltros && (
            <button type="button" className="chip chip-clear" onClick={() => setSearchParams({})}>
              <FilterX size={14} aria-hidden /> Limpiar filtros
            </button>
          )}
        </div>
      </section>

      {/* ---------- Totales ---------- */}
      {gastos.data && (
        <div className="totales">
          <span className="muted">{gastos.data.cantidad} {gastos.data.cantidad === 1 ? "gasto" : "gastos"}</span>
          {Object.entries(gastos.data.totales).map(([moneda, total]) => (
            <span key={moneda} className="total-pill">
              Total {moneda}: <strong>{formatMoney(total, moneda)}</strong>
            </span>
          ))}
        </div>
      )}

      {gastos.isError && <p className="alert alert-error">{gastos.error.message}</p>}

      {/* ---------- Tabla ---------- */}
      <section className={`card table-wrap ${gastos.isFetching ? "is-loading" : ""}`}>
        {gastos.isPending ? (
          <p className="muted">Cargando…</p>
        ) : data.length === 0 ? (
          <p className="empty">{hayFiltros ? "Ningún gasto coincide con los filtros." : "Todavía no cargaste gastos."}</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Descripción</th>
                <th>Categoría</th>
                <th>Cuotas</th>
                <th className="num">Importe</th>
                <th aria-label="Acciones" />
              </tr>
            </thead>
            <tbody>
              {data.map((g) => (
                <tr key={g.id}>
                  <td className="nowrap">{formatFecha(g.fecha)}</td>
                  <td>
                    {g.descripcion}
                    {g.observaciones && <div className="muted small">{g.observaciones}</div>}
                  </td>
                  <td>
                    <span className="tag">{g.categoria}</span>
                  </td>
                  <td>
                    {/* Ahora todos los gastos abren el detalle: también los de 1 pago se marcan como pagados */}
                    <button type="button" className="link" onClick={() => setVerCuotas(g.id)}>
                      {g.cantidad_cuotas > 1
                        ? `${g.cantidad_cuotas} × ${formatMoney(g.importe_cuota, g.moneda)}`
                        : "1 pago"}
                    </button>
                    <div className="muted small">
                      {g.cuotas_pagadas === g.cantidad_cuotas
                        ? "Pagado"
                        : g.cantidad_cuotas > 1
                          ? `${g.cuotas_pagadas}/${g.cantidad_cuotas} pagadas`
                          : "Sin pagar"}
                    </div>
                  </td>
                  <td className="num nowrap">{formatMoney(g.importe_total, g.moneda)}</td>
                  <td className="actions">
                    <button type="button" className="btn-icon" onClick={() => setEditando(g)} aria-label="Editar">
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon danger"
                      onClick={() => onEliminar(g)}
                      aria-label="Eliminar"
                      disabled={eliminar.isPending}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {editando && (
        <GastoForm gasto={editando.id ? editando : null} onClose={() => setEditando(null)} />
      )}
      {verCuotas && <CuotasModal gastoId={verCuotas} onClose={() => setVerCuotas(null)} />}
    </div>
  );
}
