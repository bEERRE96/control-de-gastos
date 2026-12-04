import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { categoriasApi, cuotasApi, gastosApi, ingresosApi, monedasApi, reportesApi } from "../api/endpoints";

/*
 * React Query guarda cada respuesta en caché bajo una "queryKey".
 * Cuando una mutación (crear/editar/borrar) termina, "invalidamos" las keys
 * afectadas y React Query vuelve a pedir esos datos solo.
 *
 * Por eso, al cargar un gasto, la conciliación y los gráficos se actualizan
 * automáticamente sin que tengas que refrescar nada a mano.
 */

// ---------- lecturas ----------
export const useMonedas = () =>
  useQuery({ queryKey: ["monedas"], queryFn: monedasApi.list, staleTime: Infinity });

export const useCategorias = (tipo) =>
  useQuery({ queryKey: ["categorias", tipo ?? "todas"], queryFn: () => categoriasApi.list(tipo) });

export const useGastos = (filtros) =>
  useQuery({
    queryKey: ["gastos", filtros],
    queryFn: () => gastosApi.list(filtros),
    placeholderData: keepPreviousData, // mientras filtra, muestra la lista anterior (no parpadea)
  });

export const useGasto = (id) =>
  useQuery({ queryKey: ["gastos", "detalle", id], queryFn: () => gastosApi.get(id), enabled: Boolean(id) });

export const useIngresos = (filtros) =>
  useQuery({ queryKey: ["ingresos", filtros], queryFn: () => ingresosApi.list(filtros) });

export const useConciliacion = (mes) =>
  useQuery({
    queryKey: ["conciliacion", mes],
    queryFn: () => reportesApi.conciliacion(mes),
    placeholderData: keepPreviousData,
  });

export const useReportePorCategoria = (params) =>
  useQuery({
    queryKey: ["reportes", "por-categoria", params],
    queryFn: () => reportesApi.porCategoria(params),
    enabled: Boolean(params.moneda_id),
    placeholderData: keepPreviousData,
  });

export const useEvolucion = (params) =>
  useQuery({
    queryKey: ["reportes", "evolucion", params],
    queryFn: () => reportesApi.evolucion(params),
    enabled: Boolean(params.moneda_id),
    placeholderData: keepPreviousData,
  });

// ---------- escrituras ----------
// Helper: crea una mutación que, al terminar bien, invalida las keys indicadas
function useMutacion(mutationFn, keysAInvalidar) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(keysAInvalidar.map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });
}

// Un gasto impacta en: listado, conciliación y gráficos
const KEYS_GASTO = [["gastos"], ["conciliacion"], ["reportes"]];
export const useCrearGasto = () => useMutacion(gastosApi.create, KEYS_GASTO);
export const useEditarGasto = () => useMutacion(({ id, ...datos }) => gastosApi.update(id, datos), KEYS_GASTO);
export const useEliminarGasto = () => useMutacion(gastosApi.remove, KEYS_GASTO);
// Pagar una cuota cambia el listado (x/N pagadas), el detalle y la conciliación
export const useActualizarEstadoCuotas = () => useMutacion(cuotasApi.actualizarEstado, KEYS_GASTO);

const KEYS_INGRESO = [["ingresos"], ["conciliacion"], ["reportes"]];
export const useCrearIngreso = () => useMutacion(ingresosApi.create, KEYS_INGRESO);
export const useEditarIngreso = () => useMutacion(({ id, ...datos }) => ingresosApi.update(id, datos), KEYS_INGRESO);
export const useEliminarIngreso = () => useMutacion(ingresosApi.remove, KEYS_INGRESO);
export const useCopiarIngresosMes = () => useMutacion(ingresosApi.copiarMes, KEYS_INGRESO);

// Renombrar una categoría cambia el texto que muestran gastos, ingresos y gráficos
const KEYS_CATEGORIA = [["categorias"], ["gastos"], ["ingresos"], ["conciliacion"], ["reportes"]];
export const useCrearCategoria = () => useMutacion(categoriasApi.create, KEYS_CATEGORIA);
export const useEditarCategoria = () =>
  useMutacion(({ id, ...datos }) => categoriasApi.update(id, datos), KEYS_CATEGORIA);
export const useEliminarCategoria = () => useMutacion(categoriasApi.remove, KEYS_CATEGORIA);
