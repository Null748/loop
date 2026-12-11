// Loop talks to its backend only through window.claude.use('db' | 'user' | 'assets').
// On claude.ai that object is provided for you. On GitHub Pages you must provide it.
// Replace this stub with an adapter for your own backend (Firebase, Supabase, etc.).
// See README.md for the exact methods Loop calls.
if (!window.claude) {
  window.claude = {
    use: async () => {
      throw new Error('No backend connected. See README.md.');
    },
  };
}
