// Manager-only: create a rep's login with a one-time temporary password (action 'create'),
// invite a rep (they get an email and set their own password), or send a password-reset link. If the email can't be sent, the link is
// returned so the manager can pass it on another way.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: who, error: whoErr } = await admin.auth.getUser(token);
    if (whoErr || !who.user?.email) return json({ error: 'Please sign in again.' }, 401);

    const { data: me } = await admin.from('members').select('team_id, role').eq('email', who.user.email.toLowerCase()).maybeSingle();
    if (!me || me.role !== 'manager') return json({ error: 'Only a manager can invite reps.' }, 403);

    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const action = body.action === 'reset' ? 'reset' : body.action === 'create' ? 'create' : 'invite';
    const redirectTo = String(body.redirectTo || '');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'Enter a valid work email first.' }, 400);

    let created = false;
    let { data: rep } = await admin.from('members').select('role, team_id').eq('email', email).maybeSingle();
    if (rep && rep.team_id !== me.team_id) return json({ error: 'That email is already on another team.' }, 400);
    if (rep && rep.role !== 'rep') return json({ error: 'That email belongs to a manager.' }, 400);
    if (!rep) {
      // New rep: add them to the team now (only happens once the invite is being sent).
      const pid = String(body.pid || '').trim(), name = String(body.name || '').trim();
      if (!pid || !name) return json({ error: 'Enter their name and email first.' }, 400);
      const { error: insErr } = await admin.from('members').insert({ email, team_id: me.team_id, pid, role: 'rep', name });
      if (insErr) return json({ error: insErr.message }, 400);
      rep = { role: 'rep', team_id: me.team_id }; created = true;
    }

    // Create login: set a temporary password the manager passes on; the rep must choose their own at first sign-in.
    if (action === 'create') {
      const abc = 'abcdefghjkmnpqrstuvwxyz23456789', rnd = new Uint32Array(12); crypto.getRandomValues(rnd);
      const temp = Array.from(rnd, (n, i) => (i && i % 4 === 0 ? '-' : '') + abc[n % abc.length]).join('');
      const meta = { must_change: true };
      const mk = await admin.auth.admin.createUser({ email, password: temp, email_confirm: true, user_metadata: meta });
      if (mk.error) {
        // Already has a login: give it a fresh temporary password instead.
        let uid = '';
        for (let page = 1; page <= 20 && !uid; page++) {
          const { data: lu, error: le } = await admin.auth.admin.listUsers({ page, perPage: 200 });
          if (le) break;
          const hit = lu.users.find((u) => (u.email || '').toLowerCase() === email);
          if (hit) uid = hit.id;
          if (lu.users.length < 200) break;
        }
        if (!uid) { if (created) await admin.from('members').delete().eq('email', email); return json({ error: mk.error.message }, 400); }
        const up = await admin.auth.admin.updateUserById(uid, { password: temp, email_confirm: true, user_metadata: meta });
        if (up.error) return json({ error: up.error.message }, 400);
        return json({ created: true, existed: true, password: temp });
      }
      return json({ created: true, password: temp });
    }

    // 1) Try to email them.
    if (action === 'invite') {
      const inv = await admin.auth.admin.inviteUserByEmail(email, { redirectTo });
      if (!inv.error) return json({ sent: true, mode: 'invite' });
    } else {
      const anon = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false } });
      const rs = await anon.auth.resetPasswordForEmail(email, { redirectTo });
      if (!rs.error) return json({ sent: true, mode: 'reset' });
    }

    // 2) Email not possible: hand back a one-time link instead.
    let g = await admin.auth.admin.generateLink({ type: action === 'invite' ? 'invite' : 'recovery', email, options: { redirectTo } });
    if (g.error && action === 'invite') g = await admin.auth.admin.generateLink({ type: 'recovery', email, options: { redirectTo } });
    if (g.error) { if (created) await admin.from('members').delete().eq('email', email); return json({ error: g.error.message }, 400); }
    return json({ sent: false, link: g.data.properties?.action_link, mode: action });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
