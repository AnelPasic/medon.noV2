# Medon V2 preview

- GitHub source: [AnelPasic/medon.noV2](https://github.com/AnelPasic/medon.noV2), branch `main`.
- Cloudflare: Pages project `medon-no-v2`, using the native GitHub integration with automatic builds from `main`.
- Preview: [medon-no-v2.pages.dev](https://medon-no-v2.pages.dev/).
- Build: repository root, Node 24.12.0 from `.node-version`, `npm run build`, output `dist`.
- Editorial workspace: [Pages CMS on main](https://app.pagescms.org/github/AnelPasic/medon.noV2/main), using the root `.pages.yml`.
- Verification pending: first Git deployment and authenticated Pages CMS save, deploy, reopen, and restore.

Cloudflare Pages was selected for the static Astro build. The separate `medon-no` Pages project remains linked to `AnelPasic/medon.no`. Use public-safe content on the V2 preview until any access restrictions are verified.
