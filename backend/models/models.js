// Punto de entrada único de los models ("barrel file").
// Antes todo vivía acá; ahora cada entidad tiene su archivo y acá solo los re-exportamos.
export { usuariosModel } from "./usuarios.model.js";
export { categoriasModel } from "./categorias.model.js";
export { monedasModel } from "./monedas.model.js";
export { gastosModel } from "./gastos.model.js";
export { ingresosModel } from "./ingresos.model.js";
export { reportesModel } from "./reportes.model.js";
export { cuotasModel } from "./cuotas.model.js";
