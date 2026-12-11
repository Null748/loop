# Loop

A social video app: full-screen feed, camera recording, music, likes, comments, reposts,
follows (mutual follows are friends), messages, profiles, settings, and account deletion.

## Files
- `index.html` page shell
- `style.css` all styling (white + electric blue, light/dark)
- `app.js` all app logic
- `backend.js` stub where your backend adapter goes

## Important: backend required
In the version on claude.ai, storage and file uploads come from the claude.ai runtime
(`window.claude.use(...)`). Opened from GitHub Pages as-is, the app shows "Open Loop while
signed in to claude.ai". To run it on your own, implement `backend.js` so that
`window.claude.use(name)` returns:

- `'db'` (and `'user'`, which can return `{}`): a Firestore-style database
  - `collection(path).doc(id)` with `get()` (returns `{exists, data()}`), `set(obj)`, `update(obj)`, `delete()`
  - `collection(path).get()` and `.where(field, '==', value).get()` (return `{docs:[{id, data()}]}`)
  - `collection(path).orderBy(field, 'asc'|'desc').limit(n).onSnapshot(cb)` and `collection(path).onSnapshot(cb)`; callbacks get `{docs, metadata}` and the call returns an unsubscribe function
- `'assets'`: `upload(blob)` returns `{url, id}`, and `delete(id)` removes the file

Collections used: `accounts`, `posts`, `posts/{id}/c` (comments), `follows`, `chats/{a_b}/m` (messages).

Firebase Firestore + Storage maps almost one-to-one onto this interface.

## Security note
Accounts are checked in the browser (PBKDF2 hash stored in `accounts`), which is not real
authentication. Before real users join, move sign-in to a real auth provider
(Firebase Auth, Supabase Auth, Google sign-in) and add server-side security rules.
