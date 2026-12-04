import { z } from "zod";

// ---------- piezas reutilizables ----------
const id = z.coerce.number().int().positive();
const fecha = z.iso.date({ error: "Fecha inválida (formato YYYY-MM-DD)" });
const mes = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Mes inválido (formato YYYY-MM)");
const importe = z.coerce
  .number({ error: "El importe debe ser un número" })
  .positive("El importe debe ser mayor a 0")
  .max(9_999_999_999_999, "Importe demasiado grande")
  // máximo 2 decimales (DECIMAL(15,2))
  .refine((n) => Math.round(n * 100) / 100 === n, "Máximo 2 decimales");
const textoOpcional = z
  .string()
  .trim()
  .max(2000)
  .optional()
  .nullable()
  .transform((v) => (v ? v : null)); // "" -> null

const idParams = z.object({ id });

// ---------- auth ----------
const registerSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio").max(100),
  apellido: z.string().trim().min(1, "El apellido es obligatorio").max(100),
  email: z.email("Email inválido").max(150).toLowerCase(),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").max(72),
});

const loginSchema = z.object({
  email: z.email("Email inválido").toLowerCase(),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

// ---------- categorías ----------
const tipoCategoria = z.enum(["GASTO", "INGRESO"]);

const categoriaSchema = z.object({
  descripcion: z.string().trim().min(1, "La descripción es obligatoria").max(100),
  tipo: tipoCategoria.default("GASTO"),
});

const categoriaQuery = z.object({ tipo: tipoCategoria.optional() });

// ---------- gastos ----------
const gastoSchema = z.object({
  descripcion: z.string().trim().min(1, "La descripción es obligatoria").max(255),
  categoria_id: id,
  moneda_id: id,
  importe_total: importe,
  fecha,
  cantidad_cuotas: z.coerce.number().int().min(1).max(60, "Máximo 60 cuotas").default(1),
  observaciones: textoOpcional,
});

// Query params llegan siempre como string: "" significa "sin filtro"
const vacioAUndefined = (schema) =>
  z.preprocess((v) => (v === "" || v === null ? undefined : v), schema.optional());

const gastosFiltrosSchema = z
  .object({
    desde: vacioAUndefined(fecha),
    hasta: vacioAUndefined(fecha),
    categoria_id: vacioAUndefined(id),
    moneda_id: vacioAUndefined(id),
    q: vacioAUndefined(z.string().trim().max(100)),
    en_cuotas: vacioAUndefined(z.enum(["si", "no"])),
    estado_pago: vacioAUndefined(z.enum(["pendiente", "pagado"])),
  })
  .refine((f) => !f.desde || !f.hasta || f.desde <= f.hasta, {
    message: "'desde' no puede ser mayor que 'hasta'",
    path: ["desde"],
  });

// ---------- ingresos ----------
const ingresoSchema = z.object({
  descripcion: z.string().trim().min(1, "La descripción es obligatoria").max(255),
  categoria_id: id,
  moneda_id: id,
  importe,
  fecha,
  observaciones: textoOpcional,
});

const ingresosFiltrosSchema = z.object({
  mes: vacioAUndefined(mes),
  moneda_id: vacioAUndefined(id),
});

const copiarMesSchema = z
  .object({ desde_mes: mes, hacia_mes: mes })
  .refine((d) => d.desde_mes !== d.hacia_mes, {
    message: "Los meses deben ser distintos",
    path: ["hacia_mes"],
  });

// ---------- cuotas ----------
const cuotasEstadoSchema = z.object({
  ids: z.array(id).min(1, "Indicá al menos una cuota").max(500),
  pagada: z.boolean({ error: "pagada debe ser true o false" }),
  // Opcional: si no viene, se usa la fecha de hoy
  fecha_pago: fecha.optional(),
});

// ---------- reportes / conciliación ----------
const reportePorCategoriaSchema = z.object({
  desde: vacioAUndefined(fecha),
  hasta: vacioAUndefined(fecha),
  moneda_id: id,
});

const evolucionSchema = z.object({
  moneda_id: id,
  meses: vacioAUndefined(z.coerce.number().int().min(1).max(24)),
});

const conciliacionSchema = z.object({ mes: vacioAUndefined(mes) });

export {
  idParams,
  registerSchema,
  loginSchema,
  categoriaSchema,
  categoriaQuery,
  gastoSchema,
  gastosFiltrosSchema,
  ingresoSchema,
  ingresosFiltrosSchema,
  copiarMesSchema,
  reportePorCategoriaSchema,
  evolucionSchema,
  conciliacionSchema,
  cuotasEstadoSchema,
};
