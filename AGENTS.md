<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep public content routes separate from the authenticated subtree; private data writes use database RPCs with caller checks and RLS.
- Booking and loyalty/payment transitions are transactional PostgreSQL functions; preserve historical appointment-service snapshots.
- Auth state is supplied by one root subscriber; components consume AuthContext rather than registering competing listeners.
- Uploaded institutional photos use CDN pointers; administrator gallery uploads use private storage and a same-origin image route that serves only paths registered in the public gallery.
- Resolve signed-in destinations from verified roles; administrative accounts cannot use customer booking, enforced again in the transactional booking RPC.
- Date/time inputs display explicit Portuguese text formats and submit normalized ISO dates and 24-hour times to avoid browser-locale dependence.

- GitHub Pages serves a static SPA build of the same app under /gentil/ (`vite.gh.config.ts`, built by `.github/workflows/github-pages.yml`); keep the app free of createServerFn, use `appUrl()` for absolute links and `mediaUrl()` for same-site media, because Pages has no server and media only exists on Lovable hosting.
