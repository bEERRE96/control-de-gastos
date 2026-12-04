import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { Wallet } from "lucide-react";
import { useAuth } from "../context/auth-context";
import { aplicarErroresServidor } from "../utils/forms";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: "", password: "" } });

  const onSubmit = async (datos) => {
    try {
      await login(datos);
      // Volvemos a la página que quería ver antes de que lo mandemos al login
      navigate(location.state?.from || "/", { replace: true });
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
        <h1>Iniciar sesión</h1>

        <label className="field">
          <span>Email</span>
          <input type="email" autoComplete="email" {...register("email", { required: "Ingresá tu email" })} />
          {errors.email && <small className="error">{errors.email.message}</small>}
        </label>

        <label className="field">
          <span>Contraseña</span>
          <input
            type="password"
            autoComplete="current-password"
            {...register("password", { required: "Ingresá tu contraseña" })}
          />
          {errors.password && <small className="error">{errors.password.message}</small>}
        </label>

        {errors.root?.server && <p className="alert alert-error">{errors.root.server.message}</p>}

        <button className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? "Ingresando…" : "Ingresar"}
        </button>
        <p className="muted small center">
          ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
        </p>
      </form>
    </div>
  );
}
