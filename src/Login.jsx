import React, { useState } from 'react';

export function loginError(error) {
  if (error?.message === 'Login timeout') {
    return 'O serviço de login demorou para responder. Tente novamente em instantes.';
  }
  switch (error?.code) {
    case 'invalid_credentials': return 'E-mail ou senha incorretos. Confira os dados e tente novamente.';
    case 'email_not_confirmed': return 'Confirme seu e-mail antes de entrar.';
    case 'over_request_rate_limit': return 'Muitas tentativas. Aguarde um momento antes de tentar novamente.';
    default: return 'Não foi possível acessar o serviço de login. Tente novamente em instantes.';
  }
}

export default function Login({ client, connectionError }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function signIn(event) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setError('');
    setPending(true);
    let timer;
    try {
      const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Login timeout')), 15000);
      });
      const result = await Promise.race([
        client.auth.signInWithPassword({
          email: form.get('email').trim().toLowerCase(),
          password: form.get('password'),
        }),
        timeout,
      ]);
      if (result.error) setError(loginError(result.error));
    } catch (err) {
      setError(loginError(err));
    } finally {
      clearTimeout(timer);
      setPending(false);
    }
  }

  return <main className="login">
    <div className="login-hero">
      <img className="lx-login-mark" src={import.meta.env.BASE_URL + 'brand/tempo-mark-256.png'} alt="" width="84" height="84"/>
      <small className="lx-login-brand">LUNEX</small>
      <strong>Meu Tempo</strong>
      <span>Seu dia, organizado.</span>
    </div>
    <div className="login-card">
      <p className="eyebrow">SEU ESPAÇO PESSOAL</p>
      <h1>Bem-vindo ao<br/><em>Meu Tempo.</em></h1>
      <p className="muted">Entre para organizar suas prioridades e cuidar do seu tempo.</p>
      <form onSubmit={signIn} aria-busy={pending}>
        <label>E-mail<input name="email" type="email" autoComplete="username" required placeholder="seu@email.com"/></label>
        <label>Senha<input name="password" type={showPassword ? 'text' : 'password'}
          autoComplete="current-password" required placeholder="Sua senha"/></label>
        <button className="login-password-toggle" type="button" onClick={() => setShowPassword(value => !value)}>
          {showPassword ? 'Ocultar senha' : 'Mostrar senha'}
        </button>
        {(error || connectionError) && <p className="login-error" role="alert">{error || connectionError}</p>}
        <button className="primary full" type="submit" disabled={pending}>{pending ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <small>O acesso é individual e protegido pelo Supabase.</small>
    </div>
  </main>;
}
