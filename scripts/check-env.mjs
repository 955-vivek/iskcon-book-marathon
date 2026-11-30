// Runs in GitHub Actions BEFORE the build.
// It stops the deployment early, with a clear message, if the Supabase
// values are missing, malformed, or look like a secret key.
// It never prints the values themselves.

const url = process.env.VITE_SUPABASE_URL ?? '';
const key = process.env.VITE_SUPABASE_ANON_KEY ?? '';
const problems = [];

if (!url) {
  problems.push('VITE_SUPABASE_URL is missing or empty. Add it under Settings > Secrets and variables > Actions.');
} else {
  if (url !== url.trim()) {
    problems.push('VITE_SUPABASE_URL has extra spaces or a line break at the start or end. Re-create the secret.');
  }
  // If you use a custom Supabase domain, edit this pattern.
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url.trim())) {
    problems.push('VITE_SUPABASE_URL should look like https://YOUR-PROJECT-ID.supabase.co');
  }
}

if (!key) {
  problems.push('VITE_SUPABASE_ANON_KEY is missing or empty. Add it under Settings > Secrets and variables > Actions.');
} else {
  if (key !== key.trim()) {
    problems.push('VITE_SUPABASE_ANON_KEY has extra spaces or a line break at the start or end. Re-create the secret.');
  }
  if (/\s/.test(key.trim())) {
    problems.push('VITE_SUPABASE_ANON_KEY contains spaces. Copy the key again.');
  }
  if (key.trim().startsWith('sb_secret_')) {
    problems.push('STOP: VITE_SUPABASE_ANON_KEY looks like a SECRET key. Use the publishable key instead, and rotate the secret key in Supabase.');
  }

  // Old-style keys are JWTs. Reject one whose role is service_role.
  const parts = key.trim().split('.');
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
      if (payload.role === 'service_role') {
        problems.push('STOP: VITE_SUPABASE_ANON_KEY is a service_role key. Use the anon/publishable key instead, and rotate the service_role key in Supabase.');
      }
    } catch {
      // Not a readable JWT. That is fine for newer publishable keys.
    }
  }
}

if (problems.length > 0) {
  console.error('\nEnvironment check FAILED:\n');
  problems.forEach((problem) => console.error(' - ' + problem));
  console.error('');
  process.exit(1);
}

console.log('Environment check passed.');