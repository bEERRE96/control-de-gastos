import { handleError } from "./handleErrors.js";

const sqlErrorMaps = {
  1452: {
    msg: "Error de clave foránea",
    code: "FK_ERROR",
  },
  1062: {
    msg: "El registro ya existe",
    code: "DUPLICATE_ERROR",
  },
  1451: {
    msg: "El registro ya esta siendo utilizado",
    code: "DELETE_RESTRICTED",
  },
  1048: {
    msg: "Campo obligatorio faltante",
    code: "NULL_FIELD",
  },
  1406: {
    msg: "Informacion demasiado larga",
    code: "DATA_TOO_LONG",
  },
};

const handleSqlErrors = (error, msg) => {
  if (error?.code && error?.status) {
    throw error;
  }

  const errnoCode = error?.errno;

  const mappedError = sqlErrorMaps[errnoCode];

  if (mappedError) {
    throw handleError(mappedError);
  }

  throw handleError({
    msg: msg || "Error en la base de datos",
    code: "SQL_ERROR_UNDEFINED",
  });
};

export { handleSqlErrors };
