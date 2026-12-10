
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
