# [1.6.0](https://github.com/sinahatami/rick-and-morty-web/compare/v1.5.2...v1.6.0) (2026-11-28)

### Features

* **shared:** share favorites through a link that opens the list in any browser ([#13](https://github.com/sinahatami/rick-and-morty-web/issues/13)) ([72b586e](https://github.com/sinahatami/rick-and-morty-web/commit/72b586e0fded48a78bb682cf73cff03f66382b8e))

## [1.5.2](https://github.com/sinahatami/rick-and-morty-web/compare/v1.5.1...v1.5.2) (2026-11-28)

### Performance Improvements

* **shared:** paint text first on /favorites/ and send phones smaller banners ([#12](https://github.com/sinahatami/rick-and-morty-web/issues/12)) ([a061573](https://github.com/sinahatami/rick-and-morty-web/commit/a06157304b0517d610d2ca429b56115146de7769))

## [1.5.1](https://github.com/sinahatami/rick-and-morty-web/compare/v1.5.0...v1.5.1) (2026-11-28)

### Bug Fixes

* **shared:** keep the second line of a highlighted search result readable ([#10](https://github.com/sinahatami/rick-and-morty-web/issues/10)) ([461522f](https://github.com/sinahatami/rick-and-morty-web/commit/461522f01c68fdd0e97759c0978b9c9ea5f7ee70))

# [1.5.0](https://github.com/sinahatami/rick-and-morty-web/compare/v1.4.1...v1.5.0) (2026-11-28)

### Features

* **shared:** add favorites with hearts and a /favorites/ page ([#9](https://github.com/sinahatami/rick-and-morty-web/issues/9)) ([fd257f2](https://github.com/sinahatami/rick-and-morty-web/commit/fd257f2b5feba5268a84aa260348c53449d9ccdf))

## [1.4.1](https://github.com/sinahatami/rick-and-morty-web/compare/v1.4.0...v1.4.1) (2026-11-28)

### Bug Fixes

* **shared:** fix low-contrast highlight states and add a contrast audit ([#8](https://github.com/sinahatami/rick-and-morty-web/issues/8)) ([cfdfcbf](https://github.com/sinahatami/rick-and-morty-web/commit/cfdfcbf2778629f9f4c3193c93af3a7d75f44459))

# [1.4.0](https://github.com/sinahatami/rick-and-morty-web/compare/v1.3.2...v1.4.0) (2026-11-28)

### Features

* **shared:** add dark mode, serve /characters/, fix filter labels ([#7](https://github.com/sinahatami/rick-and-morty-web/issues/7)) ([cafa529](https://github.com/sinahatami/rick-and-morty-web/commit/cafa529f04656cd8472b9b9abb8bc02f0f3e431f))

## [1.3.2](https://github.com/sinahatami/rick-and-morty-web/compare/v1.3.1...v1.3.2) (2026-11-28)

### Bug Fixes

* **shared:** keep the filter panel inside short windows ([d4c9389](https://github.com/sinahatami/rick-and-morty-web/commit/d4c93892c18d9b335f84e51dd3531a6a9fa6b3df))

## [1.3.1](https://github.com/sinahatami/rick-and-morty-web/compare/v1.3.0...v1.3.1) (2026-11-28)

### Performance Improvements

* **shared:** keep the list banner out of the fade-in wrapper ([fb47974](https://github.com/sinahatami/rick-and-morty-web/commit/fb479741dbc07d9b65fd8d9ba0453ef86f8cea26))

# [1.3.0](https://github.com/sinahatami/rick-and-morty-web/compare/v1.2.8...v1.3.0) (2026-11-27)

### Features

* rebuild the site on the Next.js 16 App Router ([c9a27a5](https://github.com/sinahatami/rick-and-morty-web/commit/c9a27a5870f1e8c58c8a7b78c8ec23bbda21ac8e))

## [1.2.8](https://github.com/sinahatami/rick-and-morty-web/compare/v1.2.7...v1.2.8) (2026-07-11)


### Bug Fixes

* **config:** add trailingSlash to prevent GH Pages redirect loops ([5d99da8](https://github.com/sinahatami/rick-and-morty-web/commit/5d99da8da0c4948ade503267fb4b71f761ca0111))

## [1.2.7](https://github.com/sinahatami/rick-and-morty-web/compare/v1.2.6...v1.2.7) (2026-07-10)


### Bug Fixes

* restore dynamic basePath config to fix CI e2e hydration ([3c77e0e](https://github.com/sinahatami/rick-and-morty-web/commit/3c77e0e539878170e479260f79a5290ac36b6d4c))

## [1.2.6](https://github.com/sinahatami/rick-and-morty-web/compare/v1.2.5...v1.2.6) (2026-07-10)


### Bug Fixes

* use standard local URLs and move basePath to CI env ([d413e18](https://github.com/sinahatami/rick-and-morty-web/commit/d413e1832544c46fc90c26bdf7b5655e5d7d3d69))

## [1.2.5](https://github.com/sinahatami/rick-and-morty-web/compare/v1.2.4...v1.2.5) (2026-07-10)


### Bug Fixes

* use assetPrefix for static assets instead of BASE_PATH ([4c0abf2](https://github.com/sinahatami/rick-and-morty-web/commit/4c0abf27ecad885a6b7e9a90781a251ad2a50928))

## [1.2.4](https://github.com/sinahatami/rick-and-morty-web/compare/v1.2.3...v1.2.4) (2026-07-10)

### Bug Fixes

- add .nojekyll to fix GitHub Pages Jekyll processing and ensure basePath is set ([85f9347](https://github.com/sinahatami/rick-and-morty-web/commit/85f93474b242638a405c09933a5aded310deb351))

## [1.2.3](https://github.com/sinahatami/rick-and-morty-web/compare/v1.2.2...v1.2.3) (2026-07-10)

### Bug Fixes

- replace next start with serve for static export e2e compatibility ([bbafd06](https://github.com/sinahatami/rick-and-morty-web/commit/bbafd0674fad48312e0e379f851d34e0906b1d8f))

## [1.2.2](https://github.com/sinahatami/rick-and-morty-web/compare/v1.2.1...v1.2.2) (2026-07-10)

### Bug Fixes

- convert to static export for GitHub Pages deployment ([2876730](https://github.com/sinahatami/rick-and-morty-web/commit/2876730ee197e8a70be4c212be5ffff6686b2e39))

## [1.2.1](https://github.com/sinahatami/rick-and-morty-web/compare/v1.2.0...v1.2.1) (2026-07-10)

### Performance Improvements

- optimize LCP, TBT, and a11y for perfect Lighthouse scores, add LHCI to CI ([9eae542](https://github.com/sinahatami/rick-and-morty-web/commit/9eae5422cebe4871fa3a6148b7a02c4816294a01))

# [1.2.0](https://github.com/sinahatami/rick-and-morty-web/compare/v1.1.2...v1.2.0) (2026-07-09)

### Bug Fixes

- command menu hover styles ([979d365](https://github.com/sinahatami/rick-and-morty-web/commit/979d365db2751c11cfd3fc0eee0fb87ddb37697e))
- command menu native hover styles ([c3bb6b8](https://github.com/sinahatami/rick-and-morty-web/commit/c3bb6b8edd7818dfcd7cbc090a0c51dd57475703))
- read version dynamically from package.json in footer ([3567c82](https://github.com/sinahatami/rick-and-morty-web/commit/3567c821b2e0e2b6400f36b8aa958bae3bb80d03))
- screenshot ([f486acf](https://github.com/sinahatami/rick-and-morty-web/commit/f486acfaa967c5393cc2aa9640d1e29058b66e70))
- screenshot ([64e4ca0](https://github.com/sinahatami/rick-and-morty-web/commit/64e4ca0d79870cbd09d2dc53df03d2b876604db7))
- visual contrast of nested items in command menu hover ([070562c](https://github.com/sinahatami/rick-and-morty-web/commit/070562c5909afffb3daeaace787c49b539da7448))

### Features

- add command palette, sheet, sonner, and skeleton ([cf544f4](https://github.com/sinahatami/rick-and-morty-web/commit/cf544f4f7b6c344ae398fbcdef697e2baab00682))
- integrate shadcn ui and radix primitives ([9a8ceb7](https://github.com/sinahatami/rick-and-morty-web/commit/9a8ceb7266cf92c7ff3ace49472805f8bf7863ea))
- make command menu an omnisearch ([b38c74d](https://github.com/sinahatami/rick-and-morty-web/commit/b38c74d04fd38796fe0c24176898b2faca497e06))
- replace loading spinner with shadcn skeleton grids ([85ac533](https://github.com/sinahatami/rick-and-morty-web/commit/85ac533177c4ab0c4e79838a28664a86a2b680c6))

## [1.1.2](https://github.com/sinahatami/rick-and-morty-web/compare/v1.1.1...v1.1.2) (2026-07-09)

### Bug Fixes

- change start script to serve static export for cypress e2e ([d545b90](https://github.com/sinahatami/rick-and-morty-web/commit/d545b909f72a538330de48985c74644a22bf3776))

## [1.1.1](https://github.com/sinahatami/rick-and-morty-web/compare/v1.1.0...v1.1.1) (2026-07-09)

### Bug Fixes

- add tailwind [@source](https://github.com/source) directive for proper css compilation ([736afe8](https://github.com/sinahatami/rick-and-morty-web/commit/736afe87ba7887d2d9e96e712d5213d781ff138e))

# [1.1.0](https://github.com/sinahatami/rick-and-morty-web/compare/v1.0.0...v1.1.0) (2026-07-09)

### Bug Fixes

- isolate cypress typescript config to resolve jest expect clashes ([fdb69b7](https://github.com/sinahatami/rick-and-morty-web/commit/fdb69b72d5d7902ffce481e0d499a98faab1d2e4))

### Features

- add global SEO component and fix react-query state initialization ([862ea2e](https://github.com/sinahatami/rick-and-morty-web/commit/862ea2efb1720ef896d3788e382d25b5a75c9149))
- add premium custom cursor, scrollbar, and fix vscode scss warning ([94ba319](https://github.com/sinahatami/rick-and-morty-web/commit/94ba3190759d863a590a0ead0588f8bfcbeba359))

# 1.0.0 (2026-07-09)

### Bug Fixes

- changing the paths ([7c3b1b4](https://github.com/sinahatami/rick-and-morty-web/commit/7c3b1b44e726f532930d1278e1c9274302e21a0c))
- character and location filter fixed ([47b6b42](https://github.com/sinahatami/rick-and-morty-web/commit/47b6b428289862f9405381c9f97f4d415fced8dc))
- click problem on the filter pannel ([fa17761](https://github.com/sinahatami/rick-and-morty-web/commit/fa17761bc4a9732a5936af381a01a80cbe418bbb))
- edit readme.md ([54b4935](https://github.com/sinahatami/rick-and-morty-web/commit/54b49359ebb57147e9a534f979edc8bb028898c9))
- edit readme.md ([424353b](https://github.com/sinahatami/rick-and-morty-web/commit/424353bfeda31e494439b9f5f03da7fa0a2835db))
- edit readme.md ([dce287a](https://github.com/sinahatami/rick-and-morty-web/commit/dce287a4b8810df77ad5952d173cd99ee9fe8b3b))
- edit readme.md ([b50396b](https://github.com/sinahatami/rick-and-morty-web/commit/b50396bea705a2d87ed3879514a4bca04eaa9195))
- error state filter better representation ([14e2af3](https://github.com/sinahatami/rick-and-morty-web/commit/14e2af30a10eb90af6b334a05df6328e157f394a))
- fix dependencies and unused functions by using knip ([fc9665a](https://github.com/sinahatami/rick-and-morty-web/commit/fc9665ad742662815a30f871ad1bc7de9b37847e))
- lint and formatter ([749cc69](https://github.com/sinahatami/rick-and-morty-web/commit/749cc694c5956b52eee39abd2adcd865285fea12))
- loading position ([1e4604e](https://github.com/sinahatami/rick-and-morty-web/commit/1e4604e6cef4d7a4ef0d412e803395738ff4f2e6))
- many bugs and ready for deploy mode ([093250e](https://github.com/sinahatami/rick-and-morty-web/commit/093250ecdd6927fb59fad80c07139f1e756b46ef))
- memo and optimization ([0a7532c](https://github.com/sinahatami/rick-and-morty-web/commit/0a7532cd6b97913af003e2a801dc211e3eb72e52))
- more button theme in character of episode ([5cd2ec4](https://github.com/sinahatami/rick-and-morty-web/commit/5cd2ec4e987a68a0cac2955610587c68d0868cdd))
- nothing ([f597c5c](https://github.com/sinahatami/rick-and-morty-web/commit/f597c5c56a56e8a17011a9587d49373dc7c763d5))
- path images ([b75ebf1](https://github.com/sinahatami/rick-and-morty-web/commit/b75ebf1a427c4fd0b3a05bd6a581c9444ff1bf1d))
- readme.md ([fda4f17](https://github.com/sinahatami/rick-and-morty-web/commit/fda4f17507a0510b6347e28330621cb9361007d8))
- ready for final version ([cd0f90b](https://github.com/sinahatami/rick-and-morty-web/commit/cd0f90be4f369b9cc5c13a30b7f39c0c2ce39577))
- refactoring some components ([c7ad059](https://github.com/sinahatami/rick-and-morty-web/commit/c7ad05954eb563d1e41beaa2ed0ddda277ba8a8c))
- remove mock ([6422cd8](https://github.com/sinahatami/rick-and-morty-web/commit/6422cd8bf92b59b7ce68e028c554ecde81580d4b))
- remove unusabe comment ([27139dd](https://github.com/sinahatami/rick-and-morty-web/commit/27139ddc95fd83104f1808d580f9b1cd0af67220))
- remove unusabe comment ([9677b64](https://github.com/sinahatami/rick-and-morty-web/commit/9677b645d8ccf92ff1163a625bf9f2993ceae866))
- remove unusable import and fix the CharacterCard definition function ([53204d3](https://github.com/sinahatami/rick-and-morty-web/commit/53204d3139efc5cf3eba24832a79e0839177e278))
- rename the context directory ([b35d085](https://github.com/sinahatami/rick-and-morty-web/commit/b35d085429d74b99f27bf7ece0f8c76cd88c6ea5))
- Setup deployment ([9b26a75](https://github.com/sinahatami/rick-and-morty-web/commit/9b26a75d60f49a1e4460389e27c1a0a931d2c8f6))
- Setup deployment ([931ace2](https://github.com/sinahatami/rick-and-morty-web/commit/931ace260020422ab8ffee735bdfc1c2ab6b7248))
- Setup deployment ([1d9053a](https://github.com/sinahatami/rick-and-morty-web/commit/1d9053a7d921d714a1e692b1d2fd7cb110edafd1))
- Setup deployment ([204ce5a](https://github.com/sinahatami/rick-and-morty-web/commit/204ce5a578a98e673d344aa49c38bfcccf85268a))
- Setup deployment ([3f4563a](https://github.com/sinahatami/rick-and-morty-web/commit/3f4563af5f0fe6295a79d1df32dd5a272652420c))
- silence sass deprecation warning for tailwind import ([f39e682](https://github.com/sinahatami/rick-and-morty-web/commit/f39e6826a39908b60ea7427ab03c0fba41fb1e70))
- some bugs and added some shared components ([f4e062d](https://github.com/sinahatami/rick-and-morty-web/commit/f4e062ded93b8195abc57c42cc052f111f3499fe))
- some bugs related to imports ([f1d4b82](https://github.com/sinahatami/rick-and-morty-web/commit/f1d4b821decfbeff6b7a6fbec47ac6da542a6e18))
- temporary push ([52c1d98](https://github.com/sinahatami/rick-and-morty-web/commit/52c1d9890698af5f439a3bce245431e3ad196566))
- toggle menu ([6ed3c80](https://github.com/sinahatami/rick-and-morty-web/commit/6ed3c80b3719fcea7cf0e947811f4216f8fd0585))

### Features

- add react-toastify for graceful error handling ([2423cbf](https://github.com/sinahatami/rick-and-morty-web/commit/2423cbfa935f6444702e7d93d3210c657b716e39))
- added many interfaces and imprted ([5aaee86](https://github.com/sinahatami/rick-and-morty-web/commit/5aaee8691282f4a249cab97e373015b52e7d4f3e))
- adding banners and icon ([e9b9b91](https://github.com/sinahatami/rick-and-morty-web/commit/e9b9b91319a3c597b558f9a97e9cf59044a57785))
- api client test implementation ([ac74134](https://github.com/sinahatami/rick-and-morty-web/commit/ac74134bee1ea67ed82ff144d86bd1ca2a5ad8a0))
- banners updated ([14f6cb6](https://github.com/sinahatami/rick-and-morty-web/commit/14f6cb69797988ebf9b3b834b58b7ded813a5a46))
- change the style and also add CharacterGridSection component ([1865fb5](https://github.com/sinahatami/rick-and-morty-web/commit/1865fb58c577e34711e24f8876c302358df7a391))
- character component (not completed) ([2ae9c4e](https://github.com/sinahatami/rick-and-morty-web/commit/2ae9c4e6f895b55a0296689063842f621cf7f567))
- episode filter added ([1da48f2](https://github.com/sinahatami/rick-and-morty-web/commit/1da48f21946eb363baec6e4987bae7fab0f6f5c9))
- fix some bugs in characters ([797be21](https://github.com/sinahatami/rick-and-morty-web/commit/797be219322d76cdd578eaa5e3da1fb55cf88990))
- initialization: characters, locations, episodes with details page ([bd37005](https://github.com/sinahatami/rick-and-morty-web/commit/bd37005244d85d415b9f8b87caf9903452b757ab))
- install vite-ui and improve unit tests ([181793e](https://github.com/sinahatami/rick-and-morty-web/commit/181793ef48f0804155996799dc2ca214e92e02fa))
- modal for filter pannel on mobile mode ([de5d813](https://github.com/sinahatami/rick-and-morty-web/commit/de5d81383d16f04cf6f92dc850e3f85b59764e1c))
- readme.md added ([1ca9de7](https://github.com/sinahatami/rick-and-morty-web/commit/1ca9de7ac044fdf62cfc05ceb3b218052e1098c8))
- remove unuseful comment ([0e512c4](https://github.com/sinahatami/rick-and-morty-web/commit/0e512c46c3706ac61d002f67a970b9eacb8b5b74))
- remove unuseful console.log ([060218b](https://github.com/sinahatami/rick-and-morty-web/commit/060218b570afa5a6823bafe0bf7abd227d25905e))
- Setup deployment ([b0da607](https://github.com/sinahatami/rick-and-morty-web/commit/b0da607fde7f292a590228b6f78c5cb5dbe67757))
- theme added ([c0ff2fd](https://github.com/sinahatami/rick-and-morty-web/commit/c0ff2fd16505beeb17b3cc62bf3f453330115e14))
