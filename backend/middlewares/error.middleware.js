/**
 * 404 para rutas que no existen
 */
function notFound(req, res) {
  res.status(404).json({ ok: false, code: "NOT_FOUND", msg: "Ruta no encontrada" });
}

/**
 * Manejador central de errores. Express lo reconoce porque recibe 4 parámetros.
 * En Express 5, si un controller async lanza un error (o una promesa se rechaza),
 * llega acá solo, sin necesidad de try/catch + next(error) en cada controller.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  const status = error.status || 500;

  if (status >= 500) {
    console.error(error);
  }

  res.status(status).json({
    ok: false,
    code: error.code || "INTERNAL_ERROR",
    msg: status >= 500 && !error.code ? "Error interno del servidor" : error.message,
  });
}

export { notFound, errorHandler };
