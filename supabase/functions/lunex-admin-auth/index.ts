// LUNEX · primeiro acesso e redefinição de senha (só administrador da Central).
// Gera um link para a própria pessoa criar a senha. Ninguém vê nem digita a senha dela.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CENTRAL = 'https://neemiaseng-coder.github.io/meu-tempo/central-lunex/';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const url = Deno.env.get('SUPABASE_URL')!, service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const adm = createClient(url, service, { auth: { persistSession: false } });
    const { data: who, error: whoErr } = await adm.auth.getUser(token);
    if (whoErr || !who?.user) return json({ error: 'Faça login novamente.' }, 401);
    if (who.user.app_metadata?.lunex_role !== 'admin') return json({ error: 'Somente o administrador da Central pode fazer isso.' }, 403);

    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const name = String(body.name || '').trim().slice(0, 80);
    const channel = body.channel === 'email' ? 'email' : 'link';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'E-mail inválido.' }, 400);

    let kind: 'invite' | 'recovery' = 'invite';
    if (channel === 'link') {
      let r = await adm.auth.admin.generateLink({ type: 'invite', email, options: { data: name ? { full_name: name } : {} } });
      if (r.error && /already|registered|exists/i.test(r.error.message)) { kind = 'recovery'; r = await adm.auth.admin.generateLink({ type: 'recovery', email }); }
      if (r.error || !r.data?.properties?.hashed_token) return json({ error: r.error?.message || 'Não foi possível gerar o link.' }, 400);
      await adm.rpc('lunex_auth_log', { p_actor: who.user.id, p_email: email, p_action: kind === 'invite' ? 'primeiro_acesso_link' : 'redefinir_senha_link', p_channel: 'link' });
      return json({ kind, link: `${CENTRAL}?acesso=${kind}#t=${r.data.properties.hashed_token}` });
    }
    // por e-mail (usa o envio de e-mails do Supabase)
    const inv = await adm.auth.admin.inviteUserByEmail(email, { redirectTo: `${CENTRAL}?acesso=invite`, data: name ? { full_name: name } : {} });
    if (inv.error) {
      if (!/already|registered|exists/i.test(inv.error.message)) return json({ error: inv.error.message }, 400);
      kind = 'recovery';
      const rec = await adm.auth.resetPasswordForEmail(email, { redirectTo: `${CENTRAL}?acesso=recovery` });
      if (rec.error) return json({ error: rec.error.message }, 400);
    }
    await adm.rpc('lunex_auth_log', { p_actor: who.user.id, p_email: email, p_action: kind === 'invite' ? 'primeiro_acesso_email' : 'redefinir_senha_email', p_channel: 'email' });
    return json({ kind, sent: true });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
