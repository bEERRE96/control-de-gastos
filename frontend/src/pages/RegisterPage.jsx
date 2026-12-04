import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { Wallet } from "lucide-react";
import { useAuth } from "../context/auth-context";
import { aplicarErroresServidor } from "../utils/forms";

export default function RegisterPage() {
  const { register: registrarUsuario } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { nombre: "", apellido: "", email: "", password: "", confirmar: "" } });

  // eslint-disable-next-line no-unused-vars
  const onSubmit = async ({ confirmar, ...datos }) => {
    try {
      await registrarUsuario(datos);
      navigate("/", { replace: true });
    } catch (error) {
      aplicarErroresServidor(error, setError);
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="brand brand-center">
          <Wallet size={26} aria-hidden /> <span>Mis Gastos</span>
        </div>
        <h1>Crear cuenta</h1>

        <div className="row-2">
          <label className="field">
            <span>Nombre</span>
            <input {...register("nombre", { required: "Obligatorio" })} />
            {errors.nombre && <small className="error">{errors.nombre.message}</small>}
          </label>
          <label className="field">
            <span>Apellido</span>
            <input {...register("apellido", { required: "Obligatorio" })} />
            {errors.apellido && <small className="error">{errors.apellido.message}</small>}
          </label>
        </div>

        <label className="field">
          <span>Email</span>
          <input type="email" autoComplete="email" {...register("email", { required: "Obligatorio" })} />
          {errors.email && <small className="error">{errors.email.message}</small>}
        </label>

        <label className="field">
          <span>Contraseña</span>
          <input
            type="password"
            autoComplete="new-password"
            {...register("password", { required: "Obligatorio", minLength: { value: 6, message: "Mínimo 6 caracteres" } })}
          />
          {errors.password && <small className="error">{errors.password.message}</small>}
        </label>

        <label className="field">
          <span>Repetir contraseña</span>
          <input
            type="password"
            autoComplete="new-password"
            {...register("confirmar", {
              // validate recibe (valor, todosLosValores): ideal para comparar dos campos
              validate: (valor, valores) => valor === valores.password || "Las contraseñas no coinciden",
            })}
          />
          {errors.confirmar && <small className="error">{errors.confirmar.message}</small>}
        </label>

        {errors.root?.server && <p className="alert alert-error">{errors.root.server.message}</p>}

        <button className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? "Creando…" : "Crear cuenta"}
        </button>
        <p className="muted small center">
          ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
        </p>
      </form>
    </div>
  );
}
