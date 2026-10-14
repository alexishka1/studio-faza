import { getSupabaseAdmin, setCorsHeaders } from './_lib.js';

/**
 * /api/auth
 * Serverless Authentication Handler using Supabase Admin Client (Service Key)
 * Supports actions: 'register', 'login', 'google'
 */
export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { action } = req.query;
  const body = req.body || {};

  try {
    const supabase = getSupabaseAdmin();

    // ── 1. REGISTRASI (VERIFIKASI LANGSUNG) ─────────────────────────
    if (action === 'register') {
      const { name, email, password, phone = '' } = body;
      const cleanEmail = (email || '').toLowerCase().trim();
      const cleanName = (name || '').trim();

      if (!cleanEmail || !password || !cleanName) {
        return res.status(400).json({ success: false, error: 'Nama, email, dan kata sandi wajib diisi.' });
      }

      // Cek apakah email sudah terdaftar
      const { data: existing } = await supabase
        .from('users')
        .select('id, email')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (existing) {
        return res.status(409).json({ success: false, error: 'Email ini sudah terdaftar. Silakan langsung masuk.' });
      }

      const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=8c6227&color=ffffff&bold=true`;
      const newUser = {
        id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        name: cleanName,
        email: cleanEmail,
        password: password,
        phone: (phone || '').trim(),
        role: 'client',
        is_verified: true, // VERIFIKASI LANGSUNG TANPA GMAIL
        avatar_url: avatarUrl,
        created_at: new Date().toISOString(),
      };

      const { error: insertErr } = await supabase.from('users').insert([newUser]);
      if (insertErr) {
        console.error('[api/auth] Insert error:', insertErr.message);
        return res.status(500).json({ success: false, error: insertErr.message });
      }

      return res.status(201).json({
        success: true,
        user: {
          id: newUser.id,
          email: newUser.email,
          user_metadata: {
            full_name: newUser.name,
            email: newUser.email,
            phone: newUser.phone,
            avatar_url: newUser.avatar_url,
            is_verified: true,
          },
          is_verified: true,
        },
      });
    }

    // ── 2. LOGIN (SEMUA AKUN) ─────────────────────────────────────────
    if (action === 'login') {
      const { email, password } = body;
      const cleanEmail = (email || '').toLowerCase().trim();

      if (!cleanEmail || !password) {
        return res.status(400).json({ success: false, error: 'Email dan kata sandi wajib diisi.' });
      }

      const { data: user, error: findErr } = await supabase
        .from('users')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (findErr || !user) {
        return res.status(404).json({ success: false, error: 'Akun dengan email ini belum terdaftar.' });
      }

      if (user.password !== password) {
        return res.status(401).json({ success: false, error: 'Kata sandi tidak sesuai.' });
      }

      return res.status(200).json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          user_metadata: {
            full_name: user.name,
            email: user.email,
            phone: user.phone || '',
            avatar_url: user.avatar_url,
            is_verified: true,
          },
          is_verified: true,
        },
      });
    }

    // ── 3. GOOGLE LOGIN / OAUTH ──────────────────────────────────────
    if (action === 'google') {
      const { email, name } = body;
      const cleanEmail = (email || '').toLowerCase().trim();
      const cleanName = (name || '').trim() || cleanEmail.split('@')[0];

      if (!cleanEmail) {
        return res.status(400).json({ success: false, error: 'Email Google wajib diisi.' });
      }

      const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=4285F4&color=ffffff&bold=true`;

      // Cek apakah sudah ada di DB
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      let finalUser = existingUser;

      if (!existingUser) {
        const newGoogleUser = {
          id: 'google_' + Date.now(),
          name: cleanName,
          email: cleanEmail,
          password: 'oauth_google_login',
          phone: '',
          role: 'client',
          is_verified: true,
          avatar_url: avatarUrl,
          created_at: new Date().toISOString(),
        };

        await supabase.from('users').insert([newGoogleUser]);
        finalUser = newGoogleUser;
      }

      return res.status(200).json({
        success: true,
        user: {
          id: finalUser.id,
          email: finalUser.email,
          user_metadata: {
            full_name: finalUser.name,
            email: finalUser.email,
            avatar_url: finalUser.avatar_url || avatarUrl,
            is_verified: true,
          },
          is_verified: true,
        },
      });
    }

    return res.status(400).json({ error: 'Action parameter invalid.' });
  } catch (err) {
    console.error('[api/auth] Server error:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
}
