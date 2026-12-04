import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCompact, formatMoney } from "../../utils/format";
import { CHART_COLORS } from "./colors";

/**
 * Consumo por categoría como barras horizontales (ranking de mayor a menor).
 * Elegimos barras y no torta porque comparar LARGOS es mucho más fácil que comparar
 * ÁNGULOS, y con 8+ categorías una torta se vuelve ilegible.
 * Una sola serie = un solo color (la categoría la identifica la etiqueta, no el color).
 */
export default function CategoriasChart({ data = [], total = 0, moneda }) {
  if (data.length === 0) {
    return <p className="empty">No hay gastos en {moneda} para este período.</p>;
  }

  // Altura proporcional a la cantidad de categorías (barras de ~22px + aire)
  const alto = Math.max(160, data.length * 40 + 40);

  return (
    <>
      <div style={{ width: "100%", height: alto }}>
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
            <CartesianGrid horizontal={false} stroke={CHART_COLORS.grid} />
            <XAxis
              type="number"
              tickFormatter={formatCompact}
              tick={{ fill: CHART_COLORS.textSecondary, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="categoria"
              width={110}
              tick={{ fill: CHART_COLORS.textPrimary, fontSize: 13 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: CHART_COLORS.hover }}
              formatter={(valor) => [
                `${formatMoney(valor, moneda)} (${((valor / total) * 100).toFixed(1)}%)`,
                "Total",
              ]}
            />
            <Bar dataKey="total" fill={CHART_COLORS.series1} barSize={22} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Vista de tabla: accesible y con los números exactos */}
      <table className="table table-compact">
        <thead>
          <tr>
            <th>Categoría</th>
            <th className="num">Total</th>
            <th className="num">%</th>
          </tr>
        </thead>
        <tbody>
          {data.map((fila) => (
            <tr key={fila.categoria_id}>
              <td>{fila.categoria}</td>
              <td className="num">{formatMoney(fila.total, moneda)}</td>
              <td className="num">{((fila.total / total) * 100).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td>Total</td>
            <td className="num">{formatMoney(total, moneda)}</td>
            <td className="num">100%</td>
          </tr>
        </tfoot>
      </table>
    </>
  );
}
