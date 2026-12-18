import React, { useEffect, useState } from 'react';
import '../central-lunex/access/lunex-access.css';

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

const LAST = 'lunex-last-login';
const legal = 'https://neemiaseng-coder.github.io/meu-tempo/central-lunex/';
const readLast = () => { try { return localStorage.getItem(LAST) || ''; } catch { return ''; } };
const saveLast = v => { try { localStorage.setItem(LAST, v); } catch { /* */ } };

function Sky() {
  return <svg className="lxa-sky" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="lxts" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9463F6"/><stop offset=".55" stopColor="#6C83EB"/><stop offset="1" stopColor="#43BCF3"/></linearGradient></defs>
    <rect width="400" height="300" fill="url(#lxts)"/>
    <circle cx="312" cy="70" r="34" fill="#fff" opacity=".85"/><circle cx="312" cy="70" r="58" fill="#fff" opacity=".1"/>
    <path d="M0 205 L60 150 L105 180 L170 110 L235 175 L290 135 L350 185 L400 150 L400 300 L0 300Z" fill="#3E2FA8" opacity=".35"/>
    <path d="M0 235 L70 185 L130 220 L200 160 L265 215 L330 175 L400 215 L400 300 L0 300Z" fill="#2A2280" opacity=".45"/>
    <path d="M0 270 Q100 235 200 262 T400 250 L400 300 L0 300Z" fill="#1C1760" opacity=".55"/>
  </svg>;
}

const G_ICO = <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.1 18.9 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>;
const A_ICO = <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.02-1.5-2.62-1.7-3.19-1.72-1.36-.14-2.65.8-3.34.8-.69 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.19-1.54 2.67-.39 6.62 1.1 8.79.73 1.06 1.6 2.25 2.74 2.2 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.08 2.65-2.14.84-1.23 1.18-2.42 1.2-2.48-.03-.01-2.3-.88-2.32-3.5zM14.2 6.1c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.55 1.31-.56.65-1.05 1.69-.92 2.68.97.08 1.96-.49 2.57-1.23z"/></svg>;
const M_ICO = <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>;

export default function Login({ client, connectionError }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState('btns');
  const [prov, setProv] = useState({ google: false, apple: false });
  const last = readLast();
  const base = import.meta.env.BASE_URL;

  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (!url || !key) return;
    fetch(url.replace(/\/$/, '') + '/auth/v1/settings', { headers: { apikey: key } })
      .then(r => (r.ok ? r.json() : {})).then(s => setProv({ google: !!s?.external?.google, apple: !!s?.external?.apple })).catch(() => {});
  }, []);

  async function oauth(provider) {
    saveLast(provider);
    const { error: e } = await client.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname } });
    if (e) setError('Não foi possível entrar com ' + provider + '. Tente pelo e-mail.');
  }

  async function signIn(event) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setError('');
    setPending(true);
    saveLast('email');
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

  const tag = m => (last === m ? <span className="lxa-last">Último acesso</span> : null);
  return <main className="lxa lxa-tempo">
    <div className="lxa-art"><Sky/>
      <div className="lxa-brand"><img className="lxa-mark" src={base + 'brand/lunex-mark-256.png'} alt=""/><img className="lxa-word" src={base + 'brand/lunex-word-dark.png'} alt="LUNEX"/></div>
    </div>
    <div className="lxa-body">
      <div className="lxa-head"><h1>Meu Tempo</h1><p>Seu dia, organizado.</p></div>
      {mode === 'btns' ? <div className="lxa-btns">
        {prov.google && <button type="button" className="lxa-btn lxa-google" onClick={() => oauth('google')}>{G_ICO}<span>Continuar com Google</span>{tag('google')}</button>}
        {prov.apple && <button type="button" className="lxa-btn lxa-apple" onClick={() => oauth('apple')}>{A_ICO}<span>Continuar com Apple</span>{tag('apple')}</button>}
        <button type="button" className="lxa-btn lxa-mail" onClick={() => setMode('email')}>{M_ICO}<span>Continuar com e-mail</span>{tag('email')}</button>
      </div> : <div className="lxa-email">
        <form onSubmit={signIn} aria-busy={pending}>
          <label>E-mail<input name="email" type="email" autoComplete="username" required placeholder="seu@email.com" autoFocus/></label>
          <label>Senha<input name="password" type={showPassword ? 'text' : 'password'}
            autoComplete="current-password" required placeholder="Sua senha"/></label>
          <button className="login-password-toggle lxa-back" type="button" onClick={() => setShowPassword(value => !value)}>
            {showPassword ? 'Ocultar senha' : 'Mostrar senha'}
          </button>
          <button className="lxa-submit" type="submit" disabled={pending}>{pending ? 'Entrando…' : 'Entrar'}</button>
        </form>
        <button type="button" className="lxa-back" onClick={() => setMode('btns')}>‹ Outras formas de entrar</button>
      </div>}
      {(error || connectionError) && <p className="login-error lxa-error" role="alert">{error || connectionError}</p>}
    </div>
    <p className="lxa-foot"><a href={legal + 'privacidade.html'} target="_blank" rel="noopener">Política de privacidade</a><span>·</span><a href={legal + 'termos.html'} target="_blank" rel="noopener">Termos de uso</a></p>
  </main>;
}
