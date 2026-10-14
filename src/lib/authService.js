import { supabase } from './supabase';

const LOCAL_USERS_KEY = 'faza_db_users_cache';
const ACTIVE_SESSION_KEY = 'faza_google_user';

// Helper to get locally stored registered users
export const getLocalUsers = () => {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

// Helper to save user to local storage
const saveLocalUser = (user) => {
  try {
    const users = getLocalUsers();
    const existingIndex = users.findIndex((u) => u.email.toLowerCase() === user.email.toLowerCase());
    if (existingIndex >= 0) {
      users[existingIndex] = { ...users[existingIndex], ...user };
    } else {
      users.push(user);
    }
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch (e) {
    console.warn('[authService] saveLocalUser error:', e);
  }
};

/**
 * Register a new user with instant verification (tanpa verifikasi email Gmail)
 */
export const registerUser = async ({ name, email, password, phone = '' }) => {
  const cleanEmail = email.toLowerCase().trim();
  const cleanName = name.trim();

  if (!cleanEmail || !password || !cleanName) {
    return { success: false, error: 'Nama, email, dan kata sandi wajib diisi.' };
  }

  // 1. Check if user already exists in Supabase DB
  try {
    const { data: dbExisting } = await supabase
      .from('users')
      .select('id, email')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (dbExisting) {
      return { success: false, error: 'Email ini sudah terdaftar di database. Silakan langsung masuk di tab Masuk.' };
    }
  } catch (err) {
    console.warn('[authService] Supabase pre-check note:', err);
  }

  // 1b. Check if user already exists locally
  const localUsers = getLocalUsers();
  const existingLocal = localUsers.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existingLocal) {
    return { success: false, error: 'Email ini sudah terdaftar. Silakan langsung masuk di tab Masuk.' };
  }

  // 2. Prepare user object with instant verification (is_verified = true)
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=8c6227&color=ffffff&bold=true`;
  const newUser = {
    id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8),
    name: cleanName,
    email: cleanEmail,
    password: password,
    phone: phone.trim(),
    role: 'client',
    is_verified: true, // VERIFIKASI LANGSUNG!
    avatar_url: avatarUrl,
    created_at: new Date().toISOString(),
  };

  // 3. Save to Supabase (Try API endpoint with Service Key first, then direct Supabase client)
  let savedToDb = false;
  try {
    const apiRes = await fetch('/api/auth?action=register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        phone: newUser.phone,
      }),
    });
    const apiData = await apiRes.json();
    if (apiData?.success) {
      savedToDb = true;
    }
  } catch (apiErr) {
    // API not reachable in local static dev, continue to direct client
  }

  if (!savedToDb) {
    try {
      const { error: dbError } = await supabase.from('users').insert([
        {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          password: newUser.password,
          phone: newUser.phone,
          role: newUser.role,
          is_verified: true,
          avatar_url: newUser.avatar_url,
        },
      ]);

      if (dbError) {
        console.warn('[authService] Supabase insert note:', dbError.message);
      }
    } catch (err) {
      console.warn('[authService] Supabase network note:', err);
    }
  }

  // 4. Save to local database cache
  saveLocalUser(newUser);

  // 5. Create formatted session user
  const sessionUser = {
    id: newUser.id,
    email: newUser.email,
    app_metadata: { provider: 'email' },
    user_metadata: {
      full_name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      avatar_url: newUser.avatar_url,
      is_verified: true,
    },
    is_verified: true,
    created_at: newUser.created_at,
  };

  // 6. Save active session
  localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(sessionUser));

  return { success: true, user: sessionUser };
};

/**
 * Login user with email & password across all registered accounts
 */
export const loginUser = async ({ email, password }) => {
  const cleanEmail = email.toLowerCase().trim();

  if (!cleanEmail || !password) {
    return { success: false, error: 'Email dan kata sandi wajib diisi.' };
  }

  let foundUser = null;

  // 1. Check Supabase Database table 'users' first
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (!error && data) {
      foundUser = data;
    }
  } catch (err) {
    console.warn('[authService] Supabase query note:', err);
  }

  // 2. If not found in DB or network error, check local registered users
  if (!foundUser) {
    const localUsers = getLocalUsers();
    foundUser = localUsers.find((u) => u.email.toLowerCase() === cleanEmail);
  }

  // 3. Fallback check for admin account in .env
  if (!foundUser && cleanEmail === 'dewadp08@gmail.com' && password === 'admin12345') {
    foundUser = {
      id: 'usr_admin_dewadp',
      name: 'Dewa DP (Admin)',
      email: 'dewadp08@gmail.com',
      password: 'admin12345',
      phone: '081389560707',
      role: 'admin',
      is_verified: true,
      avatar_url: 'https://ui-avatars.com/api/?name=Dewa+DP&background=8c6227&color=ffffff&bold=true',
    };
    saveLocalUser(foundUser);
  }

  // 4. Validate user and password
  if (!foundUser) {
    return {
      success: false,
      error: 'Akun dengan email ini belum terdaftar. Silakan buat akun baru di tab Registrasi.',
    };
  }

  if (foundUser.password !== password) {
    return {
      success: false,
      error: 'Kata sandi tidak sesuai. Silakan periksa kembali kata sandi Anda.',
    };
  }

  // 5. Format session object
  const sessionUser = {
    id: foundUser.id,
    email: foundUser.email,
    app_metadata: { provider: 'email' },
    user_metadata: {
      full_name: foundUser.name || foundUser.full_name || foundUser.email.split('@')[0],
      email: foundUser.email,
      phone: foundUser.phone || '',
      avatar_url: foundUser.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(foundUser.name || foundUser.email)}&background=8c6227&color=ffffff`,
      is_verified: true,
    },
    is_verified: true,
    created_at: foundUser.created_at,
  };

  localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(sessionUser));
  return { success: true, user: sessionUser };
};

/**
 * Login/Register with Google account instantly
 */
export const loginWithGoogle = async ({ email, name }) => {
  const cleanEmail = email.toLowerCase().trim();
  const cleanName = name || cleanEmail.split('@')[0];
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=4285F4&color=ffffff&bold=true`;

  const googleUser = {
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

  // Try save to Supabase
  try {
    await supabase.from('users').upsert([
      {
        id: googleUser.id,
        name: googleUser.name,
        email: googleUser.email,
        password: googleUser.password,
        role: googleUser.role,
        is_verified: true,
        avatar_url: googleUser.avatar_url,
      },
    ], { onConflict: 'email' });
  } catch (e) {
    // ignore
  }

  saveLocalUser(googleUser);

  const sessionUser = {
    id: googleUser.id,
    email: googleUser.email,
    app_metadata: { provider: 'google' },
    user_metadata: {
      full_name: googleUser.name,
      email: googleUser.email,
      avatar_url: avatarUrl,
      is_verified: true,
    },
    is_verified: true,
    created_at: googleUser.created_at,
  };

  localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(sessionUser));
  return { success: true, user: sessionUser };
};
