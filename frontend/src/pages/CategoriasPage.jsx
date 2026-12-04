import { useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { useCategorias, useCrearCategoria, useEditarCategoria, useEliminarCategoria } from "../hooks/queries";

export default function CategoriasPage() {
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Categorías</h1>
          <p className="muted">Organizá tus gastos e ingresos</p>
        </div>
      </header>
      <div className="grid-2">
        <ListaCategorias tipo="GASTO" titulo="De gastos" />
        <ListaCategorias tipo="INGRESO" titulo="De ingresos" />
      </div>
    </div>
  );
}

function ListaCategorias({ tipo, titulo }) {
  const { data = [], isPending } = useCategorias(tipo);
  const crear = useCrearCategoria();
  const editar = useEditarCategoria();
  const eliminar = useEliminarCategoria();

  const [nueva, setNueva] = useState("");
  const [edicion, setEdicion] = useState({ id: null, texto: "" });
  const [error, setError] = useState("");

  // Envuelve cada acción para mostrar el error del backend (ej: "ya existe", "está en uso")
  const ejecutar = async (accion) => {
    setError("");
    try {
      await accion();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  };

  const onCrear = async (e) => {
    e.preventDefault();
    if (!nueva.trim()) return;
    if (await ejecutar(() => crear.mutateAsync({ descripcion: nueva.trim(), tipo }))) setNueva("");
  };

  const onGuardarEdicion = async () => {
    if (!edicion.texto.trim()) return;
    if (await ejecutar(() => editar.mutateAsync({ id: edicion.id, descripcion: edicion.texto.trim() }))) {
      setEdicion({ id: null, texto: "" });
    }
  };

  const onEliminar = (c) => {
    if (window.confirm(`¿Eliminar la categoría "${c.descripcion}"?`)) ejecutar(() => eliminar.mutateAsync(c.id));
  };

  return (
    <section className="card">
      <h2>{titulo}</h2>

      <form className="inline-form" onSubmit={onCrear}>
        <input placeholder="Nueva categoría" value={nueva} onChange={(e) => setNueva(e.target.value)} maxLength={100} />
        <button className="btn btn-primary btn-sm" disabled={crear.isPending}>
          <Plus size={15} aria-hidden /> Agregar
        </button>
      </form>

      {error && <p className="alert alert-error">{error}</p>}

      {isPending ? (
        <p className="muted">Cargando…</p>
      ) : (
        <ul className="list">
          {data.map((c) => (
            <li key={c.id}>
              {edicion.id === c.id ? (
                <>
                  <input
                    autoFocus
                    value={edicion.texto}
                    onChange={(e) => setEdicion({ ...edicion, texto: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && onGuardarEdicion()}
                  />
                  <button type="button" className="btn-icon" onClick={onGuardarEdicion} aria-label="Guardar">
                    <Check size={16} />
                  </button>
                  <button type="button" className="btn-icon" onClick={() => setEdicion({ id: null, texto: "" })} aria-label="Cancelar">
                    <X size={16} />
                  </button>
                </>
              ) : (
                <>
                  <span>{c.descripcion}</span>
                  <span className="actions">
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => setEdicion({ id: c.id, texto: c.descripcion })}
                      aria-label="Renombrar"
                    >
                      <Pencil size={15} />
                    </button>
                    <button type="button" className="btn-icon danger" onClick={() => onEliminar(c)} aria-label="Eliminar">
                      <Trash2 size={15} />
                    </button>
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
