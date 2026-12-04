import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCompact, formatMesCorto, formatMoney } from "../../utils/format";
import { CHART_COLORS } from "./colors";

/** Ingresos vs gastos (cuotas que vencen) de los últimos meses, en UNA moneda */
export default function EvolucionChart({ data = [], moneda }) {
  const sinDatos = data.every((d) => d.gastos === 0 && d.ingresos === 0);
  if (sinDatos) return <p className="empty">Sin movimientos en {moneda} en los últimos meses.</p>;

  return (
    <>
      <div style={{ width: "100%", height: 280 }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={2} barCategoryGap="25%">
            <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis
              dataKey="mes"
              tickFormatter={formatMesCorto}
              tick={{ fill: CHART_COLORS.textSecondary, fontSize: 12 }}
              axisLine={{ stroke: CHART_COLORS.grid }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatCompact}
              tick={{ fill: CHART_COLORS.textSecondary, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <Tooltip
              cursor={{ fill: CHART_COLORS.hover }}
              labelFormatter={formatMesCorto}
              formatter={(valor, nombre) => [formatMoney(valor, moneda), nombre]}
            />
            <Legend
              iconType="circle"
              wrapperStyle={{ fontSize: 13 }}
              // El texto va en color de texto; el circulito de color ya identifica la serie
              formatter={(nombre) => <span style={{ color: CHART_COLORS.textPrimary }}>{nombre}</span>}
            />
            <Bar dataKey="ingresos" name="Ingresos" fill={CHART_COLORS.series1} maxBarSize={24} radius={[4, 4, 0, 0]} />
            <Bar dataKey="gastos" name="Gastos" fill={CHART_COLORS.series2} maxBarSize={24} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <details className="table-toggle">
        <summary>Ver como tabla</summary>
        <table className="table table-compact">
          <thead>
            <tr>
              <th>Mes</th>
              <th className="num">Ingresos</th>
              <th className="num">Gastos</th>
              <th className="num">Saldo</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.mes}>
                <td>{formatMesCorto(d.mes)}</td>
                <td className="num">{formatMoney(d.ingresos, moneda)}</td>
                <td className="num">{formatMoney(d.gastos, moneda)}</td>
                <td className={`num ${d.ingresos - d.gastos < 0 ? "negativo" : ""}`}>
                  {formatMoney(d.ingresos - d.gastos, moneda)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
