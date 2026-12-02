
import React, { useState } from 'react';
import { apiRequest } from '../services/api';

interface LoginViewProps {
  onLoginSuccess: (userEmail: string) => void;
  onGoHome: () => void;
}

interface LoginResponse {
  token: string;
  id: number;
  nombre: string;
  email: string;
  rol: string;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLoginSuccess,
  onGoHome,
}) => {

  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setServerError('');
  };

  const validate = (): boolean => {

    const newErrors: Record<string, string> = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (isRegistering && !formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido.';
    }

    if (!formData.correo.trim()) {
      newErrors.correo = 'El correo es requerido.';
    } else if (!emailRegex.test(formData.correo.trim())) {
      newErrors.correo = 'Ingrese un correo electrónico válido.';
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida.';
    } else if (isRegistering && formData.password.length < 8) {
      newErrors.password = 'Mínimo 8 caracteres.';
    }

    if (
      isRegistering &&
      formData.password !== formData.confirmPassword
    ) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    if (loading || !validate()) return;

    setLoading(true);
    setServerError('');

    localStorage.removeItem('token');
    localStorage.removeItem('pasteleria_user');
    localStorage.removeItem('pasteleria_rol');
    localStorage.removeItem('pasteleria_user_id');
    localStorage.removeItem('pasteleria_nombre');

    let registroExitoso = false;

    try {

      const email = formData.correo.trim().toLowerCase();

      // Registrar usuario en MySQL
      if (isRegistering) {

        await apiRequest('/usuarios/registro', {
          method: 'POST',
          body: JSON.stringify({
            nombre: formData.nombre.trim(),
            email: email,
            password: formData.password,
          }),
        });

        registroExitoso = true;
      }

      // Iniciar sesión en Spring Boot
      const response = await apiRequest<LoginResponse>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({
            email: email,
            password: formData.password,
          }),
        }
      );

      // Guardar sesión y token JWT
      localStorage.setItem('token', response.token);

      localStorage.setItem(
        'pasteleria_user',
        response.email
      );

      localStorage.setItem(
        'pasteleria_rol',
        response.rol
      );

      localStorage.setItem(
        'pasteleria_user_id',
        String(response.id)
      );

      localStorage.setItem(
        'pasteleria_nombre',
        response.nombre
      );

      onLoginSuccess(response.email);

    } catch (error) {

      console.error('Error de autenticación:', error);

      const message =
        error instanceof Error ? error.message : '';

      if (registroExitoso) {

        setIsRegistering(false);

        setServerError(
          'Cuenta creada correctamente. Intenta iniciar sesión.'
        );

      } else if (message.includes('409')) {

        setServerError(
          'El correo electrónico ya se encuentra registrado.'
        );

      } else if (
        message.includes('401') ||
        message.includes('403')
      ) {

        setServerError(
          'Correo o contraseña incorrectos, o cuenta inactiva.'
        );

      } else if (message.includes('400')) {

        setServerError(
          'Los datos ingresados no son válidos.'
        );

      } else {

        setServerError(
          'No fue posible completar la operación. Intenta nuevamente.'
        );
      }

    } finally {

      setLoading(false);
    }
  };

  return (
    <div className="my-5 d-flex justify-content-center">

      <div
        className="card shadow-sm border-0 p-4 p-md-5"
        style={{ maxWidth: '450px', width: '100%' }}
      >

        <h3 className="fw-bold text-center mb-1">
          {isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión'}
        </h3>

        <p className="text-muted text-center small mb-4">
          {isRegistering
            ? 'Regístrate para gestionar tus pedidos'
            : 'Ingresa a tu cuenta de Mil Sabores'}
        </p>

        {serverError && (
          <div className="alert alert-danger small">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          {isRegistering && (
            <div className="mb-3">

              <label className="form-label small fw-semibold">
                Nombre Completo *
              </label>

              <input
                type="text"
                name="nombre"
                className={`form-control form-control-sm ${
                  errors.nombre ? 'is-invalid' : ''
                }`}
                value={formData.nombre}
                onChange={handleChange}
                disabled={loading}
              />

              {errors.nombre && (
                <div className="invalid-feedback">
                  {errors.nombre}
                </div>
              )}

            </div>
          )}

          <div className="mb-3">

            <label className="form-label small fw-semibold">
              Correo Electrónico *
            </label>

            <input
              type="email"
              name="correo"
              placeholder="ejemplo@correo.cl"
              className={`form-control form-control-sm ${
                errors.correo ? 'is-invalid' : ''
              }`}
              value={formData.correo}
              onChange={handleChange}
              disabled={loading}
            />

            {errors.correo && (
              <div className="invalid-feedback">
                {errors.correo}
              </div>
            )}

          </div>

          <div className="mb-3">

            <label className="form-label small fw-semibold">
              Contraseña *
            </label>

            <input
              type="password"
              name="password"
              className={`form-control form-control-sm ${
                errors.password ? 'is-invalid' : ''
              }`}
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />

            {errors.password && (
              <div className="invalid-feedback">
                {errors.password}
              </div>
            )}

          </div>

          {isRegistering && (
            <div className="mb-4">

              <label className="form-label small fw-semibold">
                Confirmar Contraseña *
              </label>

              <input
                type="password"
                name="confirmPassword"
                className={`form-control form-control-sm ${
                  errors.confirmPassword ? 'is-invalid' : ''
                }`}
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={loading}
              />

              {errors.confirmPassword && (
                <div className="invalid-feedback">
                  {errors.confirmPassword}
                </div>
              )}

            </div>
          )}

          <button
            type="submit"
            className="btn btn-custom w-100 py-2 fw-bold mb-3"
            disabled={loading}
          >

            {loading
              ? 'Procesando...'
              : isRegistering
                ? 'Registrarse'
                : 'Ingresar'}

          </button>

          <div className="text-center">

            <button
              type="button"
              className="btn btn-link btn-sm text-decoration-none"
              disabled={loading}
              onClick={() => {
                setIsRegistering(!isRegistering);
                setErrors({});
                setServerError('');
              }}
            >

              {isRegistering
                ? '¿Ya tienes cuenta? Inicia sesión aquí'
                : '¿No tienes cuenta? Regístrate aquí'}

            </button>

          </div>

          <div className="text-center mt-3">

            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={onGoHome}
              disabled={loading}
            >
              Volver a la Tienda
            </button>

          </div>

        </form>

      </div>

    </div>
  );
};
