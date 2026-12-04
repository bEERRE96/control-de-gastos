function handleError({ msg, status = 400, code }) {
  let error = new Error(msg);
  error.code = code;
  error.status = status;

  throw error;
}

export { handleError };
