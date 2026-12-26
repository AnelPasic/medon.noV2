# Medon V2 preview

- GitHub source: [AnelPasic/medon.noV2](https://github.com/AnelPasic/medon.noV2), branch `main`.
- Cloudflare: Pages project `medon-no-v2`, using the native GitHub integration with automatic builds from `main`.
- Preview: [medon-no-v2.pages.dev](https://medon-no-v2.pages.dev/).
- Build: repository root, Node 24.12.0 from `.node-version`, `npm run build`, output `dist`.
- Editorial workspace: [Pages CMS on main](https://app.pagescms.org/github/AnelPasic/medon.noV2/main), using the root `.pages.yml`.
- First verified deployment: GitHub push of [`ba0d33b`](https://github.com/AnelPasic/medon.noV2/commit/ba0d33bbe2749918ec397c1d32bc803e5023906c) on 2026-12-26. [Deployment `bb77db15`](https://bb77db15.medon-no-v2.pages.dev/) succeeded. The stable preview returned HTTP 200 for the homepage, design system and Pagefind asset.
- Pages CMS verification pending: authenticated save, deploy, reopen and restore.
- Preview is publicly reachable. The homepage response had no `X-Robots-Tag` header.

Cloudflare Pages was selected for the static Astro build. The separate `medon-no` Pages project remains linked to `AnelPasic/medon.no`. Use public-safe content on the V2 preview until any access restrictions are verified.
