import {
  BRAND_NAME,
  CRAFTS,
  DIE_PERSONAS,
  GAMES,
  GENRE_LEDGER,
  PLAY_SESSIONS,
  PLAYERS_LIST,
  STAT_CARDS,
  STUDIO_EMAIL,
  STUDIO_NAME,
  STUDIO_PILLARS,
  formatDuration,
  type BoardGame,
  type PlaySession,
  type RoutePath,
} from '../data/archive';
import { getGameBoxArtSvg } from '../art/BoxArt';
import {
  getCrestSvg,
  getDiamondSeparatorSvg,
  getHeroMuseSvg,
  getNotchedFrameSvg,
} from '../art/Ornaments';
import { mountHeroPieces } from '../webgl/HeroPiecesScene';
import {
  mountAboutHeroChessboard,
  mountCraftsTurntable,
  mountRollableDieScene,
} from '../webgl/AboutScenes';
import { mountFooterTable } from '../webgl/FooterTableCanvas';

type FilterField = 'year' | 'player' | 'game' | 'sort';

interface PlaysFilterState {
  year: 'any' | '2026';
  player: string; // 'anyone' | player name
  gameId: string; // 'any' | game.id
  sort: 'newest' | 'oldest' | 'longest';
  openDrawer: FilterField | null;
  page: number;
  expandedIds: Set<string>;
}

const VALID_ROUTES: RoutePath[] = ['/', '/collection', '/plays', '/about'];

function normalizeRoute(path: string): RoutePath {
  const clean = path.replace(/\/+$/, '') || '/';
  return (VALID_ROUTES.includes(clean as RoutePath) ? clean : '/') as RoutePath;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rollTextHtml(label: string): string {
  const safe = escapeHtml(label);
  return `<span class="roll-text"><span class="roll-text__front">${safe}</span><span class="roll-text__back" aria-hidden="true">${safe}</span></span>`;
}

export class BoardFolioApp {
  private root: HTMLElement;
  private mainEl!: HTMLElement;
  private headerEl!: HTMLElement;
  private menuDrawerEl!: HTMLElement;
  private menuBackdropEl!: HTMLElement;
  private curtainEl!: HTMLElement;
  private modalEl!: HTMLElement;
  private modalBodyEl!: HTMLElement;

  private currentRoute: RoutePath = '/';
  private isTransitioning = false;
  private isMenuOpen = false;
  private activeModalGameId: string | null = null;
  private routeCleanups: Array<() => void> = [];

  // Collection route state
  private collectionGenre = 'All';
  private collectionShowAll = false;

  // Play Log route state
  private playsState: PlaysFilterState = {
    year: 'any',
    player: 'anyone',
    gameId: 'any',
    sort: 'newest',
    openDrawer: null,
    page: 1,
    expandedIds: new Set<string>(['s-1']),
  };

  // About route die discovery state
  private currentDieFace = 5;
  private discoveredFaces = new Set<number>([5]);

  constructor(root: HTMLElement) {
    this.root = root;
    this.currentRoute = normalizeRoute(window.location.pathname);

    this.buildShell();
    this.bindGlobalEvents();
    this.renderCurrentRoute();
    this.runPreloader();
  }

  private buildShell(): void {
    this.root.innerHTML = `
      <div class="bf-preloader" id="bf-preloader" aria-hidden="true">
        <div class="bf-preloader__inner">
          ${getCrestSvg('gold', 76)}
          <span class="bf-preloader__label">${BRAND_NAME}</span>
        </div>
      </div>

      <div class="bf-curtain" id="bf-curtain" aria-hidden="true">
        <div class="bf-curtain__layer bf-curtain__layer--1"></div>
        <div class="bf-curtain__layer bf-curtain__layer--2"></div>
        <div class="bf-curtain__layer bf-curtain__layer--3"></div>
        <div class="bf-curtain__layer bf-curtain__layer--4">
          <div class="bf-curtain__crest">${getCrestSvg('gold', 68)}</div>
        </div>
      </div>

      <header class="bf-header" id="bf-header" data-theme="dark">
        <button type="button" class="bf-header__brand" data-nav="/" aria-label="Board Folio Home">
          <span class="bf-header__crest-wrap">
            <span class="bf-header__crest-layer bf-header__crest-layer--gold">${getCrestSvg('gold', 42)}</span>
            <span class="bf-header__crest-layer bf-header__crest-layer--navy">${getCrestSvg('navy', 42)}</span>
          </span>
          <span class="bf-header__wordmark">${BRAND_NAME}</span>
        </button>

        <button type="button" class="bf-header__menu-btn" id="bf-menu-toggle" aria-expanded="false" aria-label="Toggle navigation menu">
          <span class="bf-header__menu-label" id="bf-menu-label">Menu</span>
          <span class="bf-hamburger" aria-hidden="true">
            <span></span>
            <span></span>
          </span>
        </button>
      </header>

      <div class="bf-menu-backdrop" id="bf-menu-backdrop"></div>
      <aside class="bf-menu-drawer" id="bf-menu-drawer" aria-hidden="true">
        <div class="bf-menu-drawer__grid">
          <div class="bf-menu-drawer__meta">
            <div class="bf-menu-drawer__socials">
              <span class="eyebrow eyebrow--gold">Follow the table</span>
              <a class="roll-link" href="https://instagram.com" target="_blank" rel="noreferrer">${rollTextHtml('Instagram')}<span class="roll-arrow">↗</span></a>
              <a class="roll-link" href="https://linkedin.com" target="_blank" rel="noreferrer">${rollTextHtml('LinkedIn')}<span class="roll-arrow">↗</span></a>
              <a class="roll-link" href="https://x.com" target="_blank" rel="noreferrer">${rollTextHtml('X')}<span class="roll-arrow">↗</span></a>
            </div>
            <p class="bf-menu-drawer__credit">A project by <strong>${STUDIO_NAME}</strong></p>
          </div>

          <nav class="bf-menu-drawer__nav" aria-label="Primary">
            ${this.renderMenuNavLink('/', '01', 'Home')}
            ${this.renderMenuNavLink('/collection', '02', 'Collection')}
            ${this.renderMenuNavLink('/plays', '03', 'Play Log')}
            ${this.renderMenuNavLink('/about', '04', 'About')}
          </nav>
        </div>
      </aside>

      <main id="bf-main"></main>

      <div class="bf-modal" id="bf-modal" role="dialog" aria-modal="true" aria-hidden="true">
        <div class="bf-modal__backdrop" data-modal-close></div>
        <div class="bf-modal__layer bf-modal__layer--1"></div>
        <div class="bf-modal__layer bf-modal__layer--2"></div>
        <div class="bf-modal__layer bf-modal__layer--3"></div>
        <div class="bf-modal__layer bf-modal__layer--4" id="bf-modal-body"></div>
      </div>
    `;

    this.mainEl = this.root.querySelector('#bf-main') as HTMLElement;
    this.headerEl = this.root.querySelector('#bf-header') as HTMLElement;
    this.menuDrawerEl = this.root.querySelector('#bf-menu-drawer') as HTMLElement;
    this.menuBackdropEl = this.root.querySelector('#bf-menu-backdrop') as HTMLElement;
    this.curtainEl = this.root.querySelector('#bf-curtain') as HTMLElement;
    this.modalEl = this.root.querySelector('#bf-modal') as HTMLElement;
    this.modalBodyEl = this.root.querySelector('#bf-modal-body') as HTMLElement;
  }

  private renderMenuNavLink(route: RoutePath, num: string, label: string): string {
    return `
      <button type="button" class="bf-menu-nav-link" data-nav="${route}">
        <span class="bf-menu-nav-link__num">${num}</span>
        ${rollTextHtml(label)}
      </button>
    `;
  }

  private runPreloader(): void {
    const preloader = this.root.querySelector('#bf-preloader') as HTMLElement | null;
    if (!preloader) return;
    window.setTimeout(() => {
      preloader.classList.add('is-done');
      window.setTimeout(() => {
        preloader.remove();
      }, 950);
    }, 700);
  }

  private bindGlobalEvents(): void {
    // Delegate navigation & game modal triggers across the entire app
    this.root.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const navTrigger = target.closest<HTMLElement>('[data-nav]');
      if (navTrigger) {
        e.preventDefault();
        const dest = normalizeRoute(navTrigger.dataset.nav || '/');
        this.navigateTo(dest);
        return;
      }

      const gameTrigger = target.closest<HTMLElement>('[data-open-game]');
      if (gameTrigger) {
        const gameId = gameTrigger.dataset.openGame;
        if (gameId) this.openGameModal(gameId);
        return;
      }

      if (target.closest('[data-modal-close]')) {
        this.closeGameModal();
        return;
      }

      const modalCycle = target.closest<HTMLElement>('[data-modal-game]');
      if (modalCycle) {
        const nextId = modalCycle.dataset.modalGame;
        if (nextId) this.renderGameModalContent(nextId);
      }
    });

    const menuToggle = this.root.querySelector('#bf-menu-toggle') as HTMLElement;
    menuToggle.addEventListener('click', () => this.toggleMenu());
    this.menuBackdropEl.addEventListener('click', () => this.setMenuOpen(false));

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.activeModalGameId) this.closeGameModal();
        else if (this.isMenuOpen) this.setMenuOpen(false);
      }
    });

    window.addEventListener('popstate', () => {
      const next = normalizeRoute(window.location.pathname);
      if (next !== this.currentRoute) {
        this.navigateTo(next, false);
      }
    });
  }

  private toggleMenu(): void {
    this.setMenuOpen(!this.isMenuOpen);
  }

  private setMenuOpen(open: boolean): void {
    this.isMenuOpen = open;
    this.menuDrawerEl.classList.toggle('is-open', open);
    this.menuDrawerEl.setAttribute('aria-hidden', String(!open));
    this.menuBackdropEl.classList.toggle('is-open', open);
    this.headerEl.classList.toggle('is-menu-open', open);
    const toggleBtn = this.root.querySelector('#bf-menu-toggle');
    const labelEl = this.root.querySelector('#bf-menu-label');
    toggleBtn?.setAttribute('aria-expanded', String(open));
    if (labelEl) labelEl.textContent = open ? 'Close' : 'Menu';
    document.body.classList.toggle('no-scroll', open || Boolean(this.activeModalGameId));
  }

  private updateActiveMenuLinks(): void {
    this.menuDrawerEl.querySelectorAll<HTMLElement>('[data-nav]').forEach((el) => {
      const route = normalizeRoute(el.dataset.nav || '/');
      el.classList.toggle('is-active', route === this.currentRoute);
    });
  }

  public navigateTo(dest: RoutePath, pushHistory = true): void {
    if (this.isTransitioning) return;
    if (this.activeModalGameId) this.closeGameModal();
    if (this.isMenuOpen) this.setMenuOpen(false);

    if (dest === this.currentRoute) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    this.isTransitioning = true;
    this.curtainEl.classList.remove('is-leaving');
    this.curtainEl.classList.add('is-active');
    // Force reflow before sweeping layers in
    void this.curtainEl.offsetWidth;
    this.curtainEl.classList.add('is-entering');

    window.setTimeout(() => {
      this.disposeRoute();
      this.currentRoute = dest;
      if (pushHistory) {
        try {
          window.history.pushState({ route: dest }, '', dest);
        } catch {
          // Ignore pushState restrictions on non-standard origins
        }
      }
      window.scrollTo(0, 0);
      this.renderCurrentRoute();

      this.curtainEl.classList.remove('is-entering');
      this.curtainEl.classList.add('is-leaving');

      window.setTimeout(() => {
        this.curtainEl.classList.remove('is-active', 'is-leaving');
        this.isTransitioning = false;
      }, 760);
    }, 640);
  }

  private disposeRoute(): void {
    while (this.routeCleanups.length > 0) {
      const fn = this.routeCleanups.pop();
      try {
        fn?.();
      } catch {
        // Keep disposal resilient
      }
    }
  }

  private registerCleanup(fn: () => void): void {
    this.routeCleanups.push(fn);
  }

  private renderCurrentRoute(): void {
    this.updateActiveMenuLinks();
    switch (this.currentRoute) {
      case '/':
        this.renderHomeRoute();
        break;
      case '/collection':
        this.renderCollectionRoute();
        break;
      case '/plays':
        this.renderPlaysRoute();
        break;
      case '/about':
        this.renderAboutRoute();
        break;
    }
    this.mountFooterCanvas();
    this.setupDynamicHeaderTheme();
  }

  private setupDynamicHeaderTheme(): void {
    const updateTheme = () => {
      const probeY = 44;
      const sections = Array.from(
        this.mainEl.querySelectorAll<HTMLElement>('[data-header-theme]')
      );
      let resolved: 'dark' | 'light' = 'light';
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          resolved = sec.dataset.headerTheme === 'dark' ? 'dark' : 'light';
          break;
        }
      }
      this.headerEl.dataset.theme = resolved;
    };

    updateTheme();
    window.addEventListener('scroll', updateTheme, { passive: true });
    window.addEventListener('resize', updateTheme, { passive: true });
    this.registerCleanup(() => {
      window.removeEventListener('scroll', updateTheme);
      window.removeEventListener('resize', updateTheme);
    });
  }

  // ========================================================================
  // HOME ROUTE (/)
  // ========================================================================

  private renderHomeRoute(): void {
    const featuredGames = GAMES.filter((g) => g.featured).slice(0, 6);
    const latestSession = PLAY_SESSIONS[0];
    const recentSessions = PLAY_SESSIONS.slice(0, 9);

    this.mainEl.innerHTML = `
      <!-- 1. Hero (#08335d) -->
      <section class="home-hero" data-header-theme="dark">
        <canvas class="home-hero__canvas" id="home-hero-canvas"></canvas>

        <div class="home-hero__top">
          <p class="eyebrow eyebrow--gold">BOARD GAMES ARE ART MADE ALIVE BY THE HANDS THAT PLAY THEM</p>
        </div>

        <div class="home-hero__center">
          <div class="home-hero__muse" aria-hidden="true">${getHeroMuseSvg()}</div>
          <div class="home-hero__title-wrap">
            <div class="home-hero__title-echo" aria-hidden="true">${BRAND_NAME}</div>
            <h1 class="home-hero__title">${BRAND_NAME}</h1>
          </div>
        </div>

        <div class="home-hero__bottom">
          <span>Archive · 13 Works · 83 Nights</span>
          <span class="home-hero__scroll-cue">
            <span class="home-hero__scroll-line"></span>
            Scroll to enter
          </span>
          <span>${STUDIO_NAME}</span>
        </div>
      </section>

      <!-- 2. Portal Interlude (#08335d -> #fdffff) -->
      <section class="portal-section" id="home-portal-section" data-header-theme="dark">
        <div class="portal-sticky">
          <div class="portal-bg-light" id="portal-bg-light"></div>
          <div class="portal-frame" id="portal-frame">
            <div class="portal-frame__ornament" aria-hidden="true">
              ${getNotchedFrameSvg('gold', true)}
            </div>
            <div class="portal-frame__content">
              ${getDiamondSeparatorSvg('gold')}
              <p class="portal-frame__quote">
                “Every board is a canvas waiting for its players, every piece a small sculpture shaped to fit a hand, and every evening a story only that table could tell.”
              </p>
              <span class="portal-frame__caption">Enter the Archive</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. Featured Games (#fdffff) -->
      <section class="featured-section" data-header-theme="light">
        <div class="container">
          <div class="section-header-12">
            <div class="section-header-12__left">
              ${getDiamondSeparatorSvg('gold')}
              <h2 class="editorial-h2">Chosen for the worlds they build and the stories they leave behind.</h2>
            </div>
            <div class="section-header-12__right">
              <span class="eyebrow eyebrow--muted">${GAMES.length} works on the shelf</span>
              <button type="button" class="roll-link" data-nav="/collection">
                ${rollTextHtml('Enter the collection')}
                <span class="roll-arrow">→</span>
              </button>
            </div>
          </div>

          <div class="bento-grid">
            ${featuredGames
              .map(
                (game, idx) => `
              <button type="button" class="bento-card bento-card--${idx}" data-open-game="${game.id}">
                <div class="bento-card__top">
                  <span>${escapeHtml(game.players)}</span>
                  <span class="bento-card__nights">${game.nightsPlayed} ${game.nightsPlayed === 1 ? 'night' : 'nights'}</span>
                </div>
                <div class="bento-card__art">
                  ${getGameBoxArtSvg(game)}
                </div>
                <div class="bento-card__footer">
                  <div>
                    <h3 class="bento-card__title">${escapeHtml(game.title)}</h3>
                    <p class="bento-card__genres">${escapeHtml(game.genres.join(' · '))}</p>
                  </div>
                  <span class="bento-card__inspect">Inspect →</span>
                </div>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </section>

      <!-- 4. PLAY Draggable Stat Cards (#fdffff) -->
      <section class="play-stage-section" data-header-theme="light">
        <div class="container">
          <div class="play-stage" id="play-stat-stage">
            <div class="play-stage__bg-word" aria-hidden="true">PLAY</div>
            ${STAT_CARDS.map(
              (card, idx) => `
              <article
                class="stat-card ${card.primary ? 'stat-card--primary' : ''}"
                data-stat-id="${card.id}"
                data-init-x="${card.xPct}"
                data-init-y="${card.yPct}"
                data-init-rot="${card.rotDeg}"
                style="left: ${card.xPct}%; top: ${card.yPct}%; transform: translate(-50%, -50%) rotate(${card.rotDeg}deg); z-index: ${card.primary ? 12 : idx + 2};"
              >
                <div class="stat-card__frame" aria-hidden="true">
                  ${getNotchedFrameSvg(card.primary ? 'gold' : 'navy', false)}
                </div>
                <span class="stat-card__label">${escapeHtml(card.label)}</span>
                <div class="stat-card__value">${escapeHtml(card.value)}</div>
                <span class="stat-card__sub">${escapeHtml(card.sublabel)}</span>
              </article>
            `
            ).join('')}
          </div>
          <div class="play-stage__caption-row">
            <span>Pick up a card and move it around the table.</span>
            <button type="button" class="play-stage__reset" id="reset-stat-cards">Reset cards</button>
          </div>
        </div>
      </section>

      <!-- 5. Play Logs (#fdffff) -->
      <section class="playlog-section" data-header-theme="light">
        <div class="container">
          <div class="latest-session-card">
            <div>
              <p class="latest-session-card__kicker">Latest session</p>
              <h2 class="latest-session-card__title">${escapeHtml(latestSession.games.map((g) => g.gameTitle).join(' & '))}</h2>
            </div>
            <div class="latest-session-card__meta">
              <span>${escapeHtml(latestSession.date)}</span>
              <span>Won by <strong>${escapeHtml(latestSession.winner)}</strong></span>
              <span>${formatDuration(latestSession.totalMinutes)}</span>
            </div>
            <button type="button" class="roll-link" data-open-game="${latestSession.games[0].gameId}">
              ${rollTextHtml('Inspect work')}
              <span class="roll-arrow">→</span>
            </button>
          </div>

          <div class="log-table-header">
            <div>
              <span class="eyebrow eyebrow--muted">Archive ledger</span>
              <h2 class="editorial-h2">The play log</h2>
            </div>
            <button type="button" class="roll-link" data-nav="/plays">
              ${rollTextHtml('View all 83 nights')}
              <span class="roll-arrow">→</span>
            </button>
          </div>

          <div class="log-table" id="home-log-table">
            ${recentSessions.map((s, idx) => this.renderLogRowHtml(s, idx === 0)).join('')}
          </div>
        </div>
      </section>

      ${this.renderFooterHtml()}
    `;

    // Mount Hero WebGL canvas
    const heroCanvas = this.mainEl.querySelector('#home-hero-canvas') as HTMLCanvasElement | null;
    if (heroCanvas) {
      const disposeHero = mountHeroPieces(heroCanvas);
      this.registerCleanup(disposeHero);
    }

    // Bind Portal scroll animation
    this.setupPortalScroll();

    // Bind Draggable Stat Cards
    this.setupDraggableCards();

    // Bind Home Play Log accordion
    const homeLogTable = this.mainEl.querySelector('#home-log-table');
    if (homeLogTable) {
      this.bindLogAccordion(homeLogTable as HTMLElement);
    }
  }

  private setupPortalScroll(): void {
    const section = this.mainEl.querySelector('#home-portal-section') as HTMLElement | null;
    const frame = this.mainEl.querySelector('#portal-frame') as HTMLElement | null;
    const bgLight = this.mainEl.querySelector('#portal-bg-light') as HTMLElement | null;
    if (!section || !frame || !bgLight) return;

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      const eased = raw * raw * (3 - 2 * raw);
      const bgAlpha = Math.min(1, Math.max(0, (raw - 0.58) / 0.36));
      const textFade = Math.min(1, Math.max(0, (raw - 0.48) / 0.35));

      frame.style.setProperty('--portal-p', eased.toFixed(4));
      frame.style.setProperty('--portal-fade', textFade.toFixed(4));
      bgLight.style.setProperty('--portal-bg', bgAlpha.toFixed(4));

      section.dataset.headerTheme = bgAlpha > 0.55 ? 'light' : 'dark';
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    this.registerCleanup(() => window.removeEventListener('scroll', onScroll));
  }

  private setupDraggableCards(): void {
    const stage = this.mainEl.querySelector('#play-stat-stage') as HTMLElement | null;
    const resetBtn = this.mainEl.querySelector('#reset-stat-cards') as HTMLElement | null;
    if (!stage) return;

    let topZ = 20;
    const cards = Array.from(stage.querySelectorAll<HTMLElement>('.stat-card'));

    cards.forEach((card) => {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let originLeft = 0;
      let originTop = 0;
      let baseRot = parseFloat(card.dataset.initRot || '0');

      const onPointerDown = (e: PointerEvent) => {
        dragging = true;
        topZ += 1;
        card.style.zIndex = String(topZ);
        card.classList.add('is-dragging');
        card.setPointerCapture(e.pointerId);

        const stageRect = stage.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        originLeft = cardRect.left - stageRect.left + cardRect.width / 2;
        originTop = cardRect.top - stageRect.top + cardRect.height / 2;
        startX = e.clientX;
        startY = e.clientY;
        card.style.left = `${originLeft}px`;
        card.style.top = `${originTop}px`;
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const stageRect = stage.getBoundingClientRect();
        const nextX = Math.max(60, Math.min(stageRect.width - 60, originLeft + dx));
        const nextY = Math.max(50, Math.min(stageRect.height - 50, originTop + dy));
        const tilt = Math.max(-14, Math.min(14, baseRot + dx * 0.04));

        card.style.left = `${nextX}px`;
        card.style.top = `${nextY}px`;
        card.style.transform = `translate(-50%, -50%) rotate(${tilt.toFixed(2)}deg) scale(1.04)`;
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!dragging) return;
        dragging = false;
        card.classList.remove('is-dragging');
        try {
          card.releasePointerCapture(e.pointerId);
        } catch {
          // Pointer already released
        }
        const dx = e.clientX - startX;
        baseRot = Math.max(-10, Math.min(10, baseRot + dx * 0.018));
        card.style.transform = `translate(-50%, -50%) rotate(${baseRot.toFixed(2)}deg) scale(1)`;
      };

      card.addEventListener('pointerdown', onPointerDown);
      card.addEventListener('pointermove', onPointerMove);
      card.addEventListener('pointerup', onPointerUp);
      card.addEventListener('pointercancel', onPointerUp);
    });

    resetBtn?.addEventListener('click', () => {
      cards.forEach((card, idx) => {
        const x = card.dataset.initX || '50';
        const y = card.dataset.initY || '50';
        const rot = card.dataset.initRot || '0';
        card.style.transition = 'left 0.65s var(--ease-out), top 0.65s var(--ease-out), transform 0.65s var(--ease-out)';
        card.style.left = `${x}%`;
        card.style.top = `${y}%`;
        card.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;
        card.style.zIndex = String(card.classList.contains('stat-card--primary') ? 12 : idx + 2);
        window.setTimeout(() => {
          card.style.transition = '';
        }, 680);
      });
    });
  }

  // ========================================================================
  // COLLECTION ROUTE (/collection)
  // ========================================================================

  private renderCollectionRoute(): void {
    const filtered =
      this.collectionGenre === 'All'
        ? GAMES
        : GAMES.filter((g) => g.genres.includes(this.collectionGenre));

    const limit = this.collectionGenre === 'All' && !this.collectionShowAll ? 12 : filtered.length;
    const visibleGames = filtered.slice(0, limit);
    const hasMore = this.collectionGenre === 'All' && !this.collectionShowAll && filtered.length > 12;

    this.mainEl.innerHTML = `
      <section class="page-hero-light" data-header-theme="light">
        <div class="container">
          <div class="page-hero-light__row">
            <div>
              ${getDiamondSeparatorSvg('gold')}
              <h1 class="editorial-h1" style="margin-top: 14px;">THE COLLECTION</h1>
            </div>
            <p class="page-hero-light__sub">
              Thirteen curated boxes arranged by genre, player count, and the evenings they have held together.
            </p>
          </div>
        </div>
      </section>

      <section class="collection-layout" data-header-theme="light">
        <div class="container">
          <div class="collection-grid-wrap">
            <aside class="genre-ledger" aria-label="Filter by genre">
              <span class="genre-ledger__heading">Genre Ledger</span>
              <button type="button" class="genre-ledger__btn ${this.collectionGenre === 'All' ? 'is-active' : ''}" data-genre="All">
                <span>All works</span>
                <span class="genre-ledger__count">${String(GAMES.length).padStart(2, '0')}</span>
              </button>
              ${GENRE_LEDGER.map(
                (g) => `
                <button type="button" class="genre-ledger__btn ${this.collectionGenre === g.name ? 'is-active' : ''}" data-genre="${escapeHtml(g.name)}">
                  <span>${escapeHtml(g.name)}</span>
                  <span class="genre-ledger__count">${g.count}</span>
                </button>
              `
              ).join('')}
            </aside>

            <div>
              <div class="collection-cards">
                ${visibleGames
                  .map(
                    (game) => `
                  <button type="button" class="collection-card" data-open-game="${game.id}">
                    <div class="bento-card__top">
                      <span>${escapeHtml(game.players)}</span>
                      <span class="bento-card__nights">${game.nightsPlayed} ${game.nightsPlayed === 1 ? 'night' : 'nights'}</span>
                    </div>
                    <div class="collection-card__art">
                      ${getGameBoxArtSvg(game)}
                    </div>
                    <div class="bento-card__footer">
                      <div>
                        <h2 class="bento-card__title">${escapeHtml(game.title)}</h2>
                        <p class="bento-card__genres">${escapeHtml(game.genres.join(' · '))}</p>
                      </div>
                      <span class="bento-card__inspect">Inspect →</span>
                    </div>
                  </button>
                `
                  )
                  .join('')}

                <button type="button" class="collection-promo-tile" data-nav="/plays">
                  <div>
                    <span class="eyebrow eyebrow--gold">Off the shelf</span>
                    <h2 class="collection-promo-tile__title">83 nights logged across every box on the wall.</h2>
                  </div>
                  <span class="roll-link">
                    ${rollTextHtml('The play log')}
                    <span class="roll-arrow">→</span>
                  </span>
                </button>
              </div>

              ${
                hasMore
                  ? `
                <div class="collection-more-row">
                  <button type="button" class="editorial-btn" id="collection-show-more">
                    <span>Show more games · ${visibleGames.length} of ${filtered.length}</span>
                    <span>+</span>
                  </button>
                </div>
              `
                  : ''
              }
            </div>
          </div>
        </div>
      </section>

      ${this.renderFooterHtml()}
    `;

    this.mainEl.querySelectorAll<HTMLElement>('[data-genre]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.collectionGenre = btn.dataset.genre || 'All';
        this.collectionShowAll = false;
        this.disposeRoute();
        this.renderCurrentRoute();
      });
    });

    const moreBtn = this.mainEl.querySelector('#collection-show-more');
    moreBtn?.addEventListener('click', () => {
      this.collectionShowAll = true;
      this.disposeRoute();
      this.renderCurrentRoute();
    });
  }

  // ========================================================================
  // PLAY LOG ROUTE (/plays)
  // ========================================================================

  private getFilteredSessions(): PlaySession[] {
    let list = [...PLAY_SESSIONS];

    if (this.playsState.year !== 'any') {
      list = list.filter((s) => String(s.year) === this.playsState.year);
    }
    if (this.playsState.player !== 'anyone') {
      list = list.filter((s) => s.players.includes(this.playsState.player));
    }
    if (this.playsState.gameId !== 'any') {
      list = list.filter((s) => s.games.some((g) => g.gameId === this.playsState.gameId));
    }

    if (this.playsState.sort === 'oldest') {
      list.sort((a, b) => b.index - a.index);
    } else if (this.playsState.sort === 'longest') {
      list.sort((a, b) => b.totalMinutes - a.totalMinutes);
    } else {
      list.sort((a, b) => a.index - b.index);
    }

    return list;
  }

  private renderPlaysRoute(): void {
    const filtered = this.getFilteredSessions();
    const pageSize = 10;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (this.playsState.page > totalPages) this.playsState.page = totalPages;
    const start = (this.playsState.page - 1) * pageSize;
    const pageSessions = filtered.slice(start, start + pageSize);
    const latest = PLAY_SESSIONS[0];
    const maxMins = Math.max(...PLAY_SESSIONS.map((s) => s.totalMinutes), 1);

    const yearLabel = this.playsState.year === 'any' ? 'in any year' : `in ${this.playsState.year}`;
    const playerLabel = this.playsState.player === 'anyone' ? 'anyone' : this.playsState.player;
    const activeGame = GAMES.find((g) => g.id === this.playsState.gameId);
    const gameLabel = activeGame ? activeGame.title : 'any game';
    const sortLabel =
      this.playsState.sort === 'newest'
        ? 'newest first'
        : this.playsState.sort === 'oldest'
          ? 'oldest first'
          : 'longest first';

    this.mainEl.innerHTML = `
      <section class="page-hero-light" data-header-theme="light">
        <div class="container">
          <div class="page-hero-light__row">
            <div>
              ${getDiamondSeparatorSvg('gold')}
              <h1 class="editorial-h1" style="margin-top: 14px;">THE PLAY LOG</h1>
            </div>
            <p class="page-hero-light__sub">
              83 nights on record, since January 2026 — every session timed, every winner remembered.
            </p>
          </div>
        </div>
      </section>

      <section class="plays-summary-ledger" data-header-theme="light">
        <div class="plays-summary-cell">
          <span class="eyebrow eyebrow--muted">Sessions</span>
          <div class="plays-summary-cell__val">83 nights</div>
        </div>
        <div class="plays-summary-cell">
          <span class="eyebrow eyebrow--muted">Total Time</span>
          <div class="plays-summary-cell__val">155h 25m</div>
        </div>
        <div class="plays-summary-cell">
          <span class="eyebrow eyebrow--muted">Average Night</span>
          <div class="plays-summary-cell__val">1h 52m</div>
        </div>
        <div class="plays-summary-cell">
          <span class="eyebrow eyebrow--muted">House Champion</span>
          <div class="plays-summary-cell__val" style="color: var(--color-ochre);">Ale · 51</div>
        </div>
      </section>

      <!-- Interactive 83-Session Timeline -->
      <section class="timeline-block" data-header-theme="light">
        <div class="container">
          <div class="timeline-header">
            <span class="eyebrow eyebrow--muted">83-Night Duration Cadence</span>
            <span class="eyebrow eyebrow--muted">Hover to inspect · Click to jump</span>
          </div>
          <div class="timeline-bars" id="plays-timeline-bars">
            <div class="timeline-tooltip" id="plays-timeline-tooltip"></div>
            ${[...PLAY_SESSIONS]
              .reverse()
              .map((s) => {
                const pct = Math.max(14, Math.round((s.totalMinutes / maxMins) * 100));
                const isLongest = s.totalMinutes === maxMins;
                return `<button
                  type="button"
                  class="timeline-bar ${isLongest ? 'timeline-bar--longest' : ''}"
                  style="--bar-h: ${pct}%;"
                  data-session-id="${s.id}"
                  data-tip-title="#${String(s.index).padStart(2, '0')} · ${escapeHtml(s.date)}"
                  data-tip-sub="${formatDuration(s.totalMinutes)} · ${escapeHtml(s.games.map((g) => g.gameTitle).join(', '))}"
                  aria-label="Session ${s.index} on ${escapeHtml(s.date)}"
                ></button>`;
              })
              .join('')}
          </div>
          <div class="timeline-axis">
            <span>Jan 2026 · Night 83</span>
            <span>Longest: 03 May 2026 (3h 50m)</span>
            <span>Dec 2026 · Night 01</span>
          </div>
        </div>
      </section>

      <section class="playlog-section" data-header-theme="light">
        <div class="container">
          <!-- Double-gold-framed Latest Night Card -->
          <div class="latest-session-card latest-session-card--navy">
            <div>
              <p class="latest-session-card__kicker">The latest night</p>
              <h2 class="latest-session-card__title">${escapeHtml(latest.games[0].gameTitle)}</h2>
            </div>
            <div class="latest-session-card__meta">
              <span>${escapeHtml(latest.date)}</span>
              <span>Table: <strong>${escapeHtml(latest.players.join(', '))}</strong></span>
              <span>Won by <strong>${escapeHtml(latest.winner)}</strong> · ${formatDuration(latest.totalMinutes)}</span>
            </div>
            <button type="button" class="roll-link" data-open-game="${latest.games[0].gameId}">
              ${rollTextHtml('Open dossier')}
              <span class="roll-arrow">→</span>
            </button>
          </div>
        </div>

        <!-- Natural-Language Filter Bar & Full-Width Navy Drawer -->
        <div class="nl-filter-wrap">
          <div class="container">
            <div class="nl-filter-sentence">
              Every night
              <button type="button" class="nl-token ${this.playsState.openDrawer === 'year' ? 'is-open' : ''}" data-nl-field="year">${escapeHtml(yearLabel)}</button>,
              with
              <button type="button" class="nl-token ${this.playsState.openDrawer === 'player' ? 'is-open' : ''}" data-nl-field="player">${escapeHtml(playerLabel)}</button>
              at the table, playing
              <button type="button" class="nl-token ${this.playsState.openDrawer === 'game' ? 'is-open' : ''}" data-nl-field="game">${escapeHtml(gameLabel)}</button>,
              <button type="button" class="nl-token ${this.playsState.openDrawer === 'sort' ? 'is-open' : ''}" data-nl-field="sort">${escapeHtml(sortLabel)}</button>.
            </div>
          </div>

          <div class="nl-drawer ${this.playsState.openDrawer ? 'is-open' : ''}" id="nl-drawer">
            <div class="nl-drawer__inner">
              <div class="nl-drawer__content">
                ${this.renderNlDrawerContent()}
              </div>
            </div>
          </div>
        </div>

        <div class="container">
          <div class="log-table-header">
            <span class="eyebrow eyebrow--muted">Showing ${filtered.length} matching ${filtered.length === 1 ? 'night' : 'nights'}</span>
            ${
              this.playsState.player !== 'anyone' || this.playsState.gameId !== 'any' || this.playsState.year !== 'any' || this.playsState.sort !== 'newest'
                ? `<button type="button" class="play-stage__reset" id="nl-reset-all">Reset filters</button>`
                : ''
            }
          </div>

          <div class="log-table" id="plays-log-table">
            ${
              pageSessions.length > 0
                ? pageSessions
                    .map((s) => this.renderLogRowHtml(s, this.playsState.expandedIds.has(s.id)))
                    .join('')
                : `<p style="padding: 40px 0; font-family: var(--font-serif); font-size: 1.4rem; color: var(--muted-light);">No nights match this combination. Try widening the table above.</p>`
            }
          </div>

          <div class="pagination-bar">
            <button type="button" class="editorial-btn pagination-btn" id="plays-prev-page" ${this.playsState.page <= 1 ? 'disabled' : ''}>
              ← Newer nights
            </button>
            <span class="pagination-bar__info">Page ${this.playsState.page} of ${totalPages}</span>
            <button type="button" class="editorial-btn pagination-btn" id="plays-next-page" ${this.playsState.page >= totalPages ? 'disabled' : ''}>
              Older nights →
            </button>
          </div>
        </div>
      </section>

      ${this.renderFooterHtml()}
    `;

    this.bindPlaysInteractions(filtered);
  }

  private renderNlDrawerContent(): string {
    const field = this.playsState.openDrawer;
    if (!field) return '';

    if (field === 'year') {
      return `
        <div class="nl-drawer__top">
          <span class="eyebrow eyebrow--gold">Select year</span>
          <button type="button" class="eyebrow eyebrow--muted-dark" data-nl-close>Close ×</button>
        </div>
        <div class="nl-drawer__chips">
          <button type="button" class="nl-chip ${this.playsState.year === 'any' ? 'is-active' : ''}" data-nl-val="any">In any year</button>
          <button type="button" class="nl-chip ${this.playsState.year === '2026' ? 'is-active' : ''}" data-nl-val="2026">2026</button>
        </div>
      `;
    }

    if (field === 'player') {
      return `
        <div class="nl-drawer__top">
          <span class="eyebrow eyebrow--gold">Who was at the table?</span>
          <button type="button" class="eyebrow eyebrow--muted-dark" data-nl-close>Close ×</button>
        </div>
        <div class="nl-drawer__chips">
          <button type="button" class="nl-chip ${this.playsState.player === 'anyone' ? 'is-active' : ''}" data-nl-val="anyone">Anyone</button>
          ${PLAYERS_LIST.map(
            (p) =>
              `<button type="button" class="nl-chip ${this.playsState.player === p ? 'is-active' : ''}" data-nl-val="${escapeHtml(p)}">${escapeHtml(p)}</button>`
          ).join('')}
        </div>
      `;
    }

    if (field === 'game') {
      return `
        <div class="nl-drawer__top">
          <span class="eyebrow eyebrow--gold">Which box came off the shelf?</span>
          <button type="button" class="eyebrow eyebrow--muted-dark" data-nl-close>Close ×</button>
        </div>
        <div class="nl-drawer__chips">
          <button type="button" class="nl-chip ${this.playsState.gameId === 'any' ? 'is-active' : ''}" data-nl-val="any">Any game</button>
          ${GAMES.map(
            (g) =>
              `<button type="button" class="nl-chip ${this.playsState.gameId === g.id ? 'is-active' : ''}" data-nl-val="${g.id}">${escapeHtml(g.title)}</button>`
          ).join('')}
        </div>
      `;
    }

    return `
      <div class="nl-drawer__top">
        <span class="eyebrow eyebrow--gold">Order nights</span>
        <button type="button" class="eyebrow eyebrow--muted-dark" data-nl-close>Close ×</button>
      </div>
      <div class="nl-drawer__chips">
        <button type="button" class="nl-chip ${this.playsState.sort === 'newest' ? 'is-active' : ''}" data-nl-val="newest">Newest first</button>
        <button type="button" class="nl-chip ${this.playsState.sort === 'oldest' ? 'is-active' : ''}" data-nl-val="oldest">Oldest first</button>
        <button type="button" class="nl-chip ${this.playsState.sort === 'longest' ? 'is-active' : ''}" data-nl-val="longest">Longest first</button>
      </div>
    `;
  }

  private bindPlaysInteractions(filtered: PlaySession[]): void {
    // Timeline hover & click
    const barsWrap = this.mainEl.querySelector('#plays-timeline-bars') as HTMLElement | null;
    const tooltip = this.mainEl.querySelector('#plays-timeline-tooltip') as HTMLElement | null;
    if (barsWrap && tooltip) {
      barsWrap.querySelectorAll<HTMLElement>('.timeline-bar').forEach((bar) => {
        bar.addEventListener('mouseenter', () => {
          const rect = bar.getBoundingClientRect();
          const parentRect = barsWrap.getBoundingClientRect();
          const leftPx = Math.max(90, Math.min(parentRect.width - 90, rect.left - parentRect.left + rect.width / 2));
          tooltip.style.left = `${leftPx}px`;
          tooltip.innerHTML = `<strong>${bar.dataset.tipTitle || ''}</strong><br>${bar.dataset.tipSub || ''}`;
          tooltip.classList.add('is-visible');
        });
        bar.addEventListener('click', () => {
          const sid = bar.dataset.sessionId;
          if (!sid) return;
          // Ensure session is visible in current filtered list
          let idx = filtered.findIndex((s) => s.id === sid);
          if (idx === -1) {
            this.playsState.year = 'any';
            this.playsState.player = 'anyone';
            this.playsState.gameId = 'any';
            this.playsState.sort = 'newest';
            const fresh = this.getFilteredSessions();
            idx = fresh.findIndex((s) => s.id === sid);
          }
          if (idx >= 0) {
            this.playsState.page = Math.floor(idx / 10) + 1;
            this.playsState.expandedIds.add(sid);
            this.disposeRoute();
            this.renderCurrentRoute();
            window.setTimeout(() => {
              const row = this.mainEl.querySelector(`[data-log-row="${sid}"]`);
              row?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 60);
          }
        });
      });

      barsWrap.addEventListener('mouseleave', () => {
        tooltip.classList.remove('is-visible');
      });
    }

    // Natural-language sentence tokens
    this.mainEl.querySelectorAll<HTMLElement>('[data-nl-field]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.nlField as FilterField;
        this.playsState.openDrawer = this.playsState.openDrawer === f ? null : f;
        this.disposeRoute();
        this.renderCurrentRoute();
      });
    });

    this.mainEl.querySelector('[data-nl-close]')?.addEventListener('click', () => {
      this.playsState.openDrawer = null;
      this.disposeRoute();
      this.renderCurrentRoute();
    });

    this.mainEl.querySelectorAll<HTMLElement>('[data-nl-val]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const val = chip.dataset.nlVal || '';
        const field = this.playsState.openDrawer;
        if (field === 'year') this.playsState.year = val === '2026' ? '2026' : 'any';
        else if (field === 'player') this.playsState.player = val;
        else if (field === 'game') this.playsState.gameId = val;
        else if (field === 'sort') this.playsState.sort = val as 'newest' | 'oldest' | 'longest';
        this.playsState.page = 1;
        this.playsState.openDrawer = null;
        this.disposeRoute();
        this.renderCurrentRoute();
      });
    });

    this.mainEl.querySelector('#nl-reset-all')?.addEventListener('click', () => {
      this.playsState.year = 'any';
      this.playsState.player = 'anyone';
      this.playsState.gameId = 'any';
      this.playsState.sort = 'newest';
      this.playsState.page = 1;
      this.playsState.openDrawer = null;
      this.disposeRoute();
      this.renderCurrentRoute();
    });

    // Accordion
    const table = this.mainEl.querySelector('#plays-log-table') as HTMLElement | null;
    if (table) {
      this.bindLogAccordion(table, (sid, open) => {
        if (open) this.playsState.expandedIds.add(sid);
        else this.playsState.expandedIds.delete(sid);
      });
    }

    // Pagination
    this.mainEl.querySelector('#plays-prev-page')?.addEventListener('click', () => {
      if (this.playsState.page > 1) {
        this.playsState.page -= 1;
        this.disposeRoute();
        this.renderCurrentRoute();
        this.mainEl.querySelector('#plays-log-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    this.mainEl.querySelector('#plays-next-page')?.addEventListener('click', () => {
      this.playsState.page += 1;
      this.disposeRoute();
      this.renderCurrentRoute();
      this.mainEl.querySelector('#plays-log-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // ========================================================================
  // ABOUT ROUTE (/about)
  // ========================================================================

  private renderAboutRoute(): void {
    const persona = DIE_PERSONAS.find((p) => p.face === this.currentDieFace) || DIE_PERSONAS[4];
    const foundCount = this.discoveredFaces.size;
    const leftCount = 6 - foundCount;

    this.mainEl.innerHTML = `
      <!-- 1. Hero (#08335d) -->
      <section class="about-hero" data-header-theme="dark">
        <canvas class="about-hero__canvas" id="about-hero-canvas"></canvas>

        <div class="about-hero__title-box">
          <span class="eyebrow eyebrow--gold">Manifesto</span>
          <h1 class="editorial-h1" style="color: var(--color-azure); margin-top: 12px;">THE ART OF PLAY</h1>
        </div>

        <div class="about-hero__bottom">
          <p class="about-hero__statement">Small pieces. Entire worlds.</p>
          <span class="eyebrow eyebrow--muted-dark">${BRAND_NAME} · ${STUDIO_NAME}</span>
        </div>
      </section>

      <!-- 2. Crafts Showcase (#fdffff) -->
      <section class="about-section" data-header-theme="light">
        <div class="container">
          ${getDiamondSeparatorSvg('gold')}
          <h2 class="editorial-h2" style="margin-top: 16px;">Art you can put your hands on.</h2>

          <div class="crafts-grid">
            <div class="crafts-stage">
              <canvas class="crafts-stage__canvas" id="about-crafts-canvas"></canvas>
            </div>

            <div class="crafts-tabs" id="about-crafts-tabs">
              ${CRAFTS.map(
                (craft, idx) => `
                <button type="button" class="craft-tab ${idx === 0 ? 'is-active' : ''}" data-craft-type="${craft.objectType}">
                  <div class="craft-tab__head">
                    <span class="craft-tab__num">${craft.num}</span>
                    <span class="craft-tab__title">${escapeHtml(craft.title)}</span>
                  </div>
                  <p class="craft-tab__desc">${escapeHtml(craft.description)}</p>
                </button>
              `
              ).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- 3. Interactive 3D Die Game (#fdffff) -->
      <section class="about-section" data-header-theme="light">
        <div class="container">
          <div class="section-header-12" style="margin-bottom: 0;">
            <div class="section-header-12__left">
              ${getDiamondSeparatorSvg('gold')}
              <h2 class="editorial-h2">The rules are fixed. The story isn’t.</h2>
            </div>
            <div class="section-header-12__right">
              <button type="button" class="editorial-btn editorial-btn--gold" id="about-roll-die-btn">
                Roll the die →
              </button>
            </div>
          </div>

          <div class="die-grid">
            <div class="die-stage" id="about-die-stage" title="Click to roll the die">
              <canvas class="die-stage__canvas" id="about-die-canvas"></canvas>
            </div>

            <div class="die-persona-card" id="about-die-persona">
              <span class="die-persona-card__face" id="die-face-label">${persona.face} — ${escapeHtml(persona.title)}</span>
              <h3 class="die-persona-card__title" id="die-face-title">${escapeHtml(persona.title)}</h3>
              <p class="die-persona-card__quote" id="die-face-quote">${escapeHtml(persona.quote)}</p>
              <p class="die-persona-card__note" id="die-face-note">${escapeHtml(persona.note)}</p>

              <div class="die-pips-row">
                <div class="die-pips" id="die-pips">
                  ${[1, 2, 3, 4, 5, 6]
                    .map(
                      (n) =>
                        `<span class="die-pip ${this.discoveredFaces.has(n) ? 'is-found' : ''} ${n === this.currentDieFace ? 'is-current' : ''}" data-pip="${n}">${n}</span>`
                    )
                    .join('')}
                </div>
                <span class="eyebrow eyebrow--muted" id="die-progress-label">
                  ${foundCount} of 6 · ${leftCount === 0 ? 'All tables found' : `${leftCount} ${leftCount === 1 ? 'table' : 'tables'} left to find`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. Studio Philosophy (ATELIER FOLIO) -->
      <section class="about-section" data-header-theme="light">
        <div class="container">
          <span class="eyebrow eyebrow--gold">${STUDIO_NAME}</span>
          <h2 class="editorial-h2" style="margin-top: 12px;">How we build worlds worth staying in.</h2>

          <div class="pillars-grid">
            ${STUDIO_PILLARS.map(
              (p) => `
              <article class="pillar-cell">
                <span class="pillar-cell__num">${p.num}</span>
                <h3 class="pillar-cell__title">${escapeHtml(p.title)}</h3>
                <p class="pillar-cell__body">${escapeHtml(p.body)}</p>
              </article>
            `
            ).join('')}
          </div>

          <div class="studio-cta-box">
            <p class="studio-cta-box__text">Have a world in mind? Let’s make something worth spending time with.</p>
            <a class="roll-link" href="mailto:${STUDIO_EMAIL}" style="color: var(--color-golden); font-size: 1.05rem;">
              ${rollTextHtml(STUDIO_EMAIL)}
              <span class="roll-arrow">→</span>
            </a>
          </div>
        </div>
      </section>

      ${this.renderFooterHtml()}
    `;

    // Mount About Hero Chessboard
    const heroCanvas = this.mainEl.querySelector('#about-hero-canvas') as HTMLCanvasElement | null;
    if (heroCanvas) {
      const dispose = mountAboutHeroChessboard(heroCanvas);
      this.registerCleanup(dispose);
    }

    // Mount Crafts Turntable + Tabs
    const craftsCanvas = this.mainEl.querySelector('#about-crafts-canvas') as HTMLCanvasElement | null;
    if (craftsCanvas) {
      const turntable = mountCraftsTurntable(craftsCanvas);
      this.registerCleanup(() => turntable.dispose());

      const tabs = Array.from(this.mainEl.querySelectorAll<HTMLElement>('.craft-tab'));
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          tabs.forEach((t) => t.classList.remove('is-active'));
          tab.classList.add('is-active');
          const type = tab.dataset.craftType as 'card' | 'king' | 'book' | 'tokens';
          turntable.setCraft(type);
        });
      });
    }

    // Mount Rollable 3D Die
    const dieCanvas = this.mainEl.querySelector('#about-die-canvas') as HTMLCanvasElement | null;
    const rollBtn = this.mainEl.querySelector('#about-roll-die-btn') as HTMLElement | null;
    const dieStage = this.mainEl.querySelector('#about-die-stage') as HTMLElement | null;
    if (dieCanvas) {
      const updateDieUi = (face: number) => {
        const clamped = Math.max(1, Math.min(6, Math.round(face)));
        this.currentDieFace = clamped;
        this.discoveredFaces.add(clamped);
        const found = DIE_PERSONAS.find((p) => p.face === clamped) || DIE_PERSONAS[0];

        const faceLabel = this.mainEl.querySelector('#die-face-label');
        const faceTitle = this.mainEl.querySelector('#die-face-title');
        const faceQuote = this.mainEl.querySelector('#die-face-quote');
        const faceNote = this.mainEl.querySelector('#die-face-note');
        const progressEl = this.mainEl.querySelector('#die-progress-label');

        if (faceLabel) faceLabel.textContent = `${found.face} — ${found.title}`;
        if (faceTitle) faceTitle.textContent = found.title;
        if (faceQuote) faceQuote.textContent = found.quote;
        if (faceNote) faceNote.textContent = found.note;

        this.mainEl.querySelectorAll<HTMLElement>('[data-pip]').forEach((pip) => {
          const n = Number(pip.dataset.pip);
          pip.classList.toggle('is-found', this.discoveredFaces.has(n));
          pip.classList.toggle('is-current', n === clamped);
        });

        const total = this.discoveredFaces.size;
        const left = 6 - total;
        if (progressEl) {
          progressEl.textContent =
            left === 0
              ? '6 of 6 · All tables found'
              : `${total} of 6 · ${left} ${left === 1 ? 'table' : 'tables'} left to find`;
        }
      };

      const dieCtrl = mountRollableDieScene(dieCanvas, updateDieUi);
      this.registerCleanup(() => dieCtrl.dispose());

      rollBtn?.addEventListener('click', () => dieCtrl.roll());
      dieStage?.addEventListener('click', () => dieCtrl.roll());
    }
  }

  // ========================================================================
  // SHARED RENDERERS (Log Table, Footer, Game Detail Modal)
  // ========================================================================

  private renderLogRowHtml(session: PlaySession, isOpen: boolean): string {
    const idxStr = String(session.index).padStart(2, '0');
    const titles = session.games.map((g) => g.gameTitle).join(', ');
    const total = Math.max(1, session.totalMinutes);

    return `
      <div class="log-row ${isOpen ? 'is-open' : ''}" data-log-row="${session.id}">
        <button type="button" class="log-row__trigger" aria-expanded="${isOpen}">
          <span class="log-row__index">${idxStr}</span>
          <span class="log-row__date">${escapeHtml(session.date)}</span>
          <span class="log-row__games">${escapeHtml(titles)}</span>
          <span class="log-row__winner">Won by <strong>${escapeHtml(session.winner)}</strong></span>
          <span class="log-row__duration">${formatDuration(session.totalMinutes)}</span>
          <span class="log-row__chevron" aria-hidden="true">+</span>
        </button>
        <div class="log-row__gold-rule"></div>
        <div class="log-row__body">
          <div class="log-row__body-inner">
            <div class="log-row__panel">
              <p class="log-row__players-line">
                At the table (${escapeHtml(session.weekday)}): <strong>${escapeHtml(session.players.join(', '))}</strong>
              </p>
              <div class="log-breakdown-list">
                ${session.games
                  .map((g) => {
                    const pct = Math.max(12, Math.round((g.minutes / total) * 100));
                    return `
                      <div class="log-breakdown-item">
                        <span class="log-breakdown-item__name">
                          <button type="button" data-open-game="${g.gameId}">${escapeHtml(g.gameTitle)}</button>
                        </span>
                        <span class="log-breakdown-item__meta">
                          Won by <strong>${escapeHtml(g.winner)}</strong> · ${formatDuration(g.minutes)} (${pct}%)
                        </span>
                        <div class="log-breakdown-bar">
                          <div class="log-breakdown-bar__fill" style="--bar-pct: ${pct}%;"></div>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private bindLogAccordion(
    container: HTMLElement,
    onToggle?: (sessionId: string, isOpen: boolean) => void
  ): void {
    container.querySelectorAll<HTMLElement>('.log-row').forEach((row) => {
      const trigger = row.querySelector<HTMLElement>('.log-row__trigger');
      const sid = row.dataset.logRow || '';
      trigger?.addEventListener('click', () => {
        const nextOpen = !row.classList.contains('is-open');
        row.classList.toggle('is-open', nextOpen);
        trigger.setAttribute('aria-expanded', String(nextOpen));
        onToggle?.(sid, nextOpen);
      });
    });
  }

  private renderFooterHtml(): string {
    return `
      <footer class="bf-footer" data-header-theme="dark">
        <div class="container">
          <div class="bf-footer__top">
            ${getCrestSvg('gold', 56)}
            <h2 class="bf-footer__heading">Take your seat</h2>
            <p class="bf-footer__subtitle">The table is set, the pieces are waiting.</p>
          </div>

          <div class="bf-footer__cards">
            <button type="button" class="bf-footer-card" data-nav="/collection">
              <span class="bf-footer-card__num">01</span>
              <div>
                <h3 class="bf-footer-card__title">The Collection</h3>
                <p class="bf-footer-card__desc">13 curated boxes on the shelf, indexed by genre and table history.</p>
              </div>
              <span class="roll-link">${rollTextHtml('Browse shelf')}<span class="roll-arrow">→</span></span>
            </button>

            <button type="button" class="bf-footer-card" data-nav="/plays">
              <span class="bf-footer-card__num">02</span>
              <div>
                <h3 class="bf-footer-card__title">The Play Log</h3>
                <p class="bf-footer-card__desc">83 recorded evenings, 155 hours at the table, filterable by sentence.</p>
              </div>
              <span class="roll-link">${rollTextHtml('Read ledger')}<span class="roll-arrow">→</span></span>
            </button>

            <button type="button" class="bf-footer-card" data-nav="/about">
              <span class="bf-footer-card__num">03</span>
              <div>
                <h3 class="bf-footer-card__title">About</h3>
                <p class="bf-footer-card__desc">Craft, sculpture, a rollable die, and the studio behind the archive.</p>
              </div>
              <span class="roll-link">${rollTextHtml('Read manifesto')}<span class="roll-arrow">→</span></span>
            </button>
          </div>

          <div class="bf-footer__contact-row">
            <a class="bf-footer__email roll-link" href="mailto:${STUDIO_EMAIL}">
              ${rollTextHtml(STUDIO_EMAIL)}
              <span class="roll-arrow">→</span>
            </a>
            <div class="bf-footer__socials">
              <a class="roll-link" href="https://instagram.com" target="_blank" rel="noreferrer">${rollTextHtml('Instagram')}</a>
              <a class="roll-link" href="https://linkedin.com" target="_blank" rel="noreferrer">${rollTextHtml('LinkedIn')}</a>
              <a class="roll-link" href="https://x.com" target="_blank" rel="noreferrer">${rollTextHtml('X')}</a>
            </div>
          </div>

          <div class="bf-footer__table-stage">
            <div class="bf-footer__table-ring">
              <canvas class="bf-footer__table-canvas" id="bf-footer-table-canvas"></canvas>
            </div>
            <span class="bf-footer__table-hint">Move across the tabletop to trace the gilding</span>
          </div>

          <div class="bf-footer__colophon">
            <span>© 2026 Board Folio · Design &amp; Development by <strong>${STUDIO_NAME}</strong></span>
            <span>All 83 nights preserved in the archive</span>
          </div>
        </div>
      </footer>
    `;
  }

  private mountFooterCanvas(): void {
    const canvas = this.mainEl.querySelector('#bf-footer-table-canvas') as HTMLCanvasElement | null;
    if (!canvas) return;
    const dispose = mountFooterTable(canvas);
    this.registerCleanup(dispose);
  }

  // ========================================================================
  // GAME DETAIL MODAL (4-Layer Staggered Slide-In)
  // ========================================================================

  private openGameModal(gameId: string): void {
    this.activeModalGameId = gameId;
    this.renderGameModalContent(gameId);
    this.modalEl.classList.remove('is-closing');
    this.modalEl.classList.add('is-open');
    this.modalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  private closeGameModal(): void {
    if (!this.activeModalGameId) return;
    this.activeModalGameId = null;
    this.modalEl.classList.add('is-closing');
    this.modalEl.classList.remove('is-open');
    this.modalEl.setAttribute('aria-hidden', 'true');
    if (!this.isMenuOpen) {
      document.body.classList.remove('no-scroll');
    }
  }

  private renderGameModalContent(gameId: string): void {
    const idx = GAMES.findIndex((g) => g.id === gameId);
    const game: BoardGame = GAMES[idx >= 0 ? idx : 0];
    const prevGame = GAMES[(idx - 1 + GAMES.length) % GAMES.length];
    const nextGame = GAMES[(idx + 1) % GAMES.length];

    this.modalBodyEl.innerHTML = `
      <div class="bf-modal__shell">
        <div class="bf-modal__topbar">
          <span class="eyebrow eyebrow--muted-dark">
            Archive Dossier · ${String((idx >= 0 ? idx : 0) + 1).padStart(2, '0')} / ${String(GAMES.length).padStart(2, '0')}
          </span>
          <button type="button" class="bf-modal__close" data-modal-close>
            <span>Close</span>
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div class="bf-modal__content">
          <div class="bf-modal__plinth">
            <div class="bf-modal__art">
              ${getGameBoxArtSvg(game)}
            </div>
            <div class="bf-modal__plinth-meta">
              <span>${escapeHtml(game.publisher)}</span>
              <span>${escapeHtml(game.players)}</span>
            </div>
          </div>

          <div class="bf-modal__dossier">
            <span class="eyebrow eyebrow--gold">${escapeHtml(game.genres.join(' · '))}</span>
            <h2 class="bf-modal__title">${escapeHtml(game.title)}</h2>
            <p class="bf-modal__desc">${escapeHtml(game.description)}</p>

            <div class="bf-modal__nights-hero">
              <span class="bf-modal__nights-num">${game.nightsPlayed}</span>
              <span class="bf-modal__nights-label">${game.nightsPlayed === 1 ? 'Night at the table' : 'Nights at the table'}</span>
            </div>

            <div class="bf-modal__provenance">
              <div class="bf-modal__prov-cell">
                <span class="bf-modal__prov-label">Last played</span>
                <span class="bf-modal__prov-val">${escapeHtml(game.lastPlayed)}</span>
              </div>
              <div class="bf-modal__prov-cell">
                <span class="bf-modal__prov-label">House champion</span>
                <span class="bf-modal__prov-val bf-modal__prov-val--gold">${escapeHtml(game.houseChampion)}</span>
              </div>
              <div class="bf-modal__prov-cell">
                <span class="bf-modal__prov-label">Time at the table</span>
                <span class="bf-modal__prov-val">${escapeHtml(game.totalTime)}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="bf-modal__nav">
          <button type="button" class="roll-link" data-modal-game="${prevGame.id}">
            <span>←</span>
            ${rollTextHtml(`Previous · ${prevGame.title}`)}
          </button>
          <button type="button" class="roll-link" data-modal-game="${nextGame.id}">
            ${rollTextHtml(`Next · ${nextGame.title}`)}
            <span class="roll-arrow">→</span>
          </button>
        </div>
      </div>
    `;
  }
}
