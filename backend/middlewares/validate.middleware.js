/**
 * Middleware genérico de validación con Zod.
 *
 * Uso: router.post("/", validate({ body: miSchema }), controller)
 *
 * Los datos ya validados (y transformados, ej. "3" -> 3) quedan en req.validated.
 * OJO: en Express 5 req.query es un getter de solo lectura, por eso NO hacemos
 * req.query = parsed; los guardamos aparte en req.validated.
 */
function validate(schemas) {
  return (req, res, next) => {
    req.validated = {};

    for (const key of ["params", "query", "body"]) {
      if (!schemas[key]) continue;

      const result = schemas[key].safeParse(req[key] ?? {});

      if (!result.success) {
        return res.status(400).json({
          ok: false,
          code: "VALIDATION_ERROR",
          msg: "Datos inválidos",
          errores: result.error.issues.map((issue) => ({
            campo: issue.path.join("."),
            mensaje: issue.message,
          })),
        });
      }

      req.validated[key] = result.data;
    }

    next();
  };
}

export { validate };
