import { type FormEvent, useRef, useState } from "react";
import { toErrorMessage } from "../../api/client.ts";
import { TEXTOS } from "../../constants/textos.ts";
import { APELLIDO_MAXIMO, EMAIL_MAXIMO, EMAIL_PATTERN, NOMBRE_MAXIMO } from "../../constants/usuarios.ts";
import type { NuevoUsuarioProps } from "../../types/components.types.ts";
import type { ErrorFormularioUsuario } from "../../types/tareas.types.ts";

/** Id del mensaje de error, para unirlo al campo con `aria-describedby`. */
const ID_ERROR = "nuevo-usuario-error";

/** Formulario para agregar un usuario: nombre, apellido (opcional) y email. */
export function NuevoUsuario({ onAgregar }: NuevoUsuarioProps) {
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<ErrorFormularioUsuario>();
  const [enviando, setEnviando] = useState(false);
  const campoNombre = useRef<HTMLInputElement>(null);
  const campoEmail = useRef<HTMLInputElement>(null);

  /** Muestra el error y lleva el foco al campo que hay que corregir. */
  function marcarError(nuevoError: ErrorFormularioUsuario) {
    setError(nuevoError);
    (nuevoError.campo === "nombre" ? campoNombre : campoEmail).current?.focus();
  }

  /** Valida, manda el usuario y deja el formulario vacío para el siguiente. */
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); // evita que el navegador recargue la página
    if (!nombre.trim()) return marcarError({ campo: "nombre", mensaje: TEXTOS.NOMBRE_VACIO });
    if (!EMAIL_PATTERN.test(email.trim())) return marcarError({ campo: "email", mensaje: TEXTOS.EMAIL_INVALIDO });

    setEnviando(true);
    try {
      await onAgregar({ nombre, apellido: apellido.trim() || null, email });
      setNombre("");
      setApellido("");
      setEmail("");
      setError(undefined);
    } catch (fallo) {
      // El backend tiene la última palabra (por ejemplo, un email que ya existe).
      marcarError({ campo: "email", mensaje: toErrorMessage(fallo) });
    } finally {
      setEnviando(false);
    }
  }

  /** Props de accesibilidad de un campo: inválido y descrito por el error si el error es suyo. */
  const estadoCampo = (campo: ErrorFormularioUsuario["campo"]) => ({
    "aria-invalid": error?.campo === campo,
    "aria-describedby": error?.campo === campo ? ID_ERROR : undefined,
  });

  return (
    <section className="tarjeta nuevo-usuario" aria-labelledby="nuevo-usuario-titulo">
      <h2 id="nuevo-usuario-titulo">Nuevo usuario</h2>
      <form onSubmit={enviar} noValidate aria-label="Formulario para agregar usuarios">
        <div className="campos-usuario">
          <label className="campo-chico">
            <span>Nombre</span>
            <input
              ref={campoNombre}
              value={nombre}
              onChange={(evento) => {
                setNombre(evento.target.value);
                if (error?.campo === "nombre") setError(undefined);
              }}
              maxLength={NOMBRE_MAXIMO}
              placeholder="Ej.: Marta"
              autoComplete="off"
              {...estadoCampo("nombre")}
            />
          </label>
          <label className="campo-chico">
            <span>
              Apellido <span className="opcional">(opcional)</span>
            </span>
            <input
              value={apellido}
              onChange={(evento) => setApellido(evento.target.value)}
              maxLength={APELLIDO_MAXIMO}
              placeholder="Ej.: Gómez"
              autoComplete="off"
            />
          </label>
          <label className="campo-chico">
            <span>Email</span>
            <input
              ref={campoEmail}
              type="email"
              value={email}
              onChange={(evento) => {
                setEmail(evento.target.value);
                if (error?.campo === "email") setError(undefined);
              }}
              maxLength={EMAIL_MAXIMO}
              placeholder="Ej.: marta@ejemplo.com"
              autoComplete="off"
              {...estadoCampo("email")}
            />
          </label>
          <button type="submit" className="primario" disabled={enviando}>
            {enviando ? "Guardando…" : "Crear usuario"}
          </button>
        </div>
        <div className="ayuda">
          {error && (
            <span id={ID_ERROR} className="error-campo" role="alert">
              {error.mensaje}
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
