/**
 * ============================================================================
 * BEATDROP DESIGN-ADDON FÜR "FAMILIEN-HITSTER"
 * ============================================================================
 * Überträgt das BeatDrop-UI (3 Live-Themes: Neon, Vinyl, Frost + Ambient Orbs,
 * Glassmorphism, Vinyl-Lichtreflex & SVG-Fortschrittsring, Live-Equalizer und
 * Konfetti beim Sieg) auf deine bestehende index.html – ohne die Spiellogik,
 * Spotify-Anbindung, Teams oder den 500-Hit-Katalog zu verändern.
 *
 * EINBINDUNG:
 * Option A (2 Dateien auf Webserver):
 *   <script src="beatdrop-design-addon.js"></script> direkt vor </body>.
 * Option B (empfohlen für iPad / lokale Einzeldatei):
 *   Den gesamten Code dieser Datei direkt zwischen <script> ... </script>
 *   ganz unten vor </body> in deine index.html einfügen.
 * ============================================================================
 */
(function () {
    'use strict';

    const THEME_STORAGE_KEY = 'fh_beatdrop_theme';
    let eqInterval = null;
    let isConfettiRunning = false;

    /* ========================================================================
       1. GOOGLE FONT (Playfair Display für das Retro-Vinyl-Theme)
       ======================================================================== */
    function injectFonts() {
        if (document.getElementById('bd-retro-font')) return;
        const link = document.createElement('link');
        link.id = 'bd-retro-font';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&display=swap';
        document.head.appendChild(link);
    }

    /* ========================================================================
       2. KOMPLETTES DESIGN-CSS (THEMES, GLASSMORPHISM & ANIMATIONEN)
       ======================================================================== */
    function injectStyles() {
        if (document.getElementById('bd-design-styles')) return;
        const style = document.createElement('style');
        style.id = 'bd-design-styles';
        style.textContent = `
            /* --- THEME TOKENS --- */
            :root,
            body[data-bd-theme="neon"] {
                --bd-bg: #090912;
                --bd-orb-1: rgba(139, 92, 246, 0.52);
                --bd-orb-2: rgba(236, 72, 153, 0.42);
                --bd-orb-3: rgba(6, 182, 212, 0.34);
                --bd-glass: rgba(255, 255, 255, 0.065);
                --bd-glass-strong: rgba(18, 16, 32, 0.78);
                --bd-glass-inner: rgba(255, 255, 255, 0.05);
                --bd-glass-hover: rgba(255, 255, 255, 0.13);
                --bd-border: rgba(255, 255, 255, 0.15);
                --bd-accent-from: #8b5cf6;
                --bd-accent-to: #ec4899;
                --bd-accent-solid: #c084fc;
                --bd-accent-soft: rgba(139, 92, 246, 0.18);
                --bd-accent-glow: rgba(236, 72, 153, 0.45);
                --bd-shadow: 0 16px 40px -8px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.12);
                --bd-font-display: 'Space Grotesk', sans-serif;
            }

            body[data-bd-theme="retro"] {
                --bd-bg: #181311;
                --bd-orb-1: rgba(217, 119, 6, 0.42);
                --bd-orb-2: rgba(255, 79, 43, 0.32);
                --bd-orb-3: rgba(245, 158, 11, 0.25);
                --bd-glass: rgba(255, 243, 224, 0.065);
                --bd-glass-strong: rgba(31, 24, 20, 0.82);
                --bd-glass-inner: rgba(255, 243, 224, 0.045);
                --bd-glass-hover: rgba(255, 243, 224, 0.13);
                --bd-border: rgba(251, 191, 36, 0.22);
                --bd-accent-from: #f59e0b;
                --bd-accent-to: #ea580c;
                --bd-accent-solid: #f59e0b;
                --bd-accent-soft: rgba(245, 158, 11, 0.18);
                --bd-accent-glow: rgba(245, 158, 11, 0.40);
                --bd-shadow: 0 16px 38px -8px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(254, 243, 199, 0.10);
                --bd-font-display: 'Playfair Display', Georgia, serif;
            }

            body[data-bd-theme="frost"] {
                --bd-bg: #eef2f7;
                --bd-orb-1: rgba(251, 113, 133, 0.40);
                --bd-orb-2: rgba(96, 165, 250, 0.40);
                --bd-orb-3: rgba(167, 139, 250, 0.34);
                --bd-glass: rgba(255, 255, 255, 0.74);
                --bd-glass-strong: rgba(255, 255, 255, 0.90);
                --bd-glass-inner: rgba(255, 255, 255, 0.65);
                --bd-glass-hover: rgba(255, 255, 255, 0.96);
                --bd-border: rgba(15, 23, 42, 0.10);
                --bd-accent-from: #f43f5e;
                --bd-accent-to: #fb7185;
                --bd-accent-solid: #f43f5e;
                --bd-accent-soft: rgba(244, 63, 94, 0.14);
                --bd-accent-glow: rgba(244, 63, 94, 0.32);
                --bd-shadow: 0 14px 34px -8px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.9);
                --bd-font-display: 'Space Grotesk', sans-serif;
            }

            /* --- BASIS & AMBIENT BACKGROUND --- */
            body[data-bd-theme] {
                background-color: var(--bd-bg) !important;
                background-image: none !important;
                transition: background-color 0.5s ease, color 0.35s ease;
            }

            body[data-bd-theme="retro"] .font-display {
                font-family: var(--bd-font-display) !important;
            }

            body[data-bd-theme] main {
                position: relative;
                z-index: 10;
                padding-top: calc(env(safe-area-inset-top) + 3.85rem) !important;
            }

            .bd-ambient-bg {
                position: fixed;
                inset: 0;
                z-index: 0;
                overflow: hidden;
                pointer-events: none;
            }

            .bd-orb {
                position: absolute;
                border-radius: 50%;
                filter: blur(85px);
                transition: background 0.6s ease;
                animation: bdFloatOrb 13s infinite alternate ease-in-out;
                will-change: transform;
            }

            .bd-orb-1 {
                width: 55vw;
                height: 55vw;
                max-width: 500px;
                max-height: 500px;
                background: var(--bd-orb-1);
                top: -15%;
                left: -10%;
            }

            .bd-orb-2 {
                width: 50vw;
            /* --- BASIS & AMBIENT BACKGROUND (iPadOS-Safari GPU-sicher) --- */
            body[data-bd-theme] {
                background-color: var(--bd-bg) !important;
                background-image:
                    radial-gradient(circle at 12% 8%, var(--bd-orb-1) 0%, transparent 48%),
                    radial-gradient(circle at 88% 90%, var(--bd-orb-2) 0%, transparent 50%),
                    radial-gradient(circle at 52% 45%, var(--bd-orb-3) 0%, transparent 55%) !important;
                background-attachment: scroll !important;
                transition: background-color 0.4s ease, color 0.3s ease;
            }

            body[data-bd-theme="retro"] .font-display {
                font-family: var(--bd-font-display) !important;
            }

            body[data-bd-theme] main {
                position: relative;
                z-index: 10;
                padding-top: calc(env(safe-area-inset-top) + 0.75rem) !important;
            }

            /* --- KONFETTI CANVAS --- */
            #bd-confetti-canvas {
                position: fixed;
                inset: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                z-index: 100;
            }

            /* --- LIVE THEME-SWITCHER (im Dokumentfluss, verdeckt niemals das Scoreboard) --- */
            #bd-theme-bar-wrap {
                position: relative;
                z-index: 20;
                max-width: 72rem;
                margin: 0 auto;
                padding: calc(env(safe-area-inset-top) + 0.75rem) 1rem 0 1rem;
                display: flex;
                align-items: center;
                justify-content: flex-start;
            }

            #bd-theme-switcher {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                padding: 4px;
                border-radius: 9999px;
                background: var(--bd-glass-strong);
                border: 1px solid var(--bd-border);
                box-shadow: var(--bd-shadow);
            }

            .bd-theme-pill {
                padding: 6px 12px;
                border-radius: 9999px;
                font-size: 11px;
                font-weight: 700;
                letter-spacing: 0.02em;
                border: none;
                background: transparent;
                color: inherit;
                opacity: 0.6;
                cursor: pointer;
                transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1);
            }

            .bd-theme-pill:hover {
                opacity: 0.95;
            }

            .bd-theme-pill.active {
                opacity: 1;
                background: linear-gradient(135deg, var(--bd-accent-from), var(--bd-accent-to));
                color: #ffffff !important;
                box-shadow: 0 4px 14px -2px var(--bd-accent-glow);
            }

            /* --- GLASSMORPHISM (KEIN verschachteltes backdrop-filter für 100% iPad-Stabilität) --- */
            body[data-bd-theme] .bg-surface,
            body[data-bd-theme] .bg-surface\\/80,
            body[data-bd-theme] .bg-surface\\/60,
            body[data-bd-theme] .bg-surface\\/90 {
                background-color: var(--bd-glass-strong) !important;
                backdrop-filter: none !important;
                -webkit-backdrop-filter: none !important;
                border-color: var(--bd-border);
                box-shadow: var(--bd-shadow);
            }

            body[data-bd-theme] .bg-surface2,
            body[data-bd-theme] .bg-surface2\\/70,
            body[data-bd-theme] .bg-table,
            body[data-bd-theme] .bg-table\\/80,
            body[data-bd-theme] .bg-table\\/60 {
                background-color: var(--bd-glass-inner) !important;
                backdrop-filter: none !important;
                -webkit-backdrop-filter: none !important;
            }

            body[data-bd-theme] #top-menu-bar {
                background-color: var(--bd-glass-strong) !important;
                border-bottom-color: var(--bd-border) !important;
            }

            /* Modals mit hoher Deckkraft & ohne WebKit-Blur-Artefakte */
            body[data-bd-theme] [id$="-modal"] > div {
                background-color: var(--bd-glass-strong) !important;
                backdrop-filter: none !important;
                -webkit-backdrop-filter: none !important;
                border-color: var(--bd-border) !important;
            }

            /* Verhindert iPad-Layer-Drop bei der drehbaren Zeitlinie */
            body[data-bd-theme] #timeline-rotatable {
                will-change: auto !important;
            }

            /* --- BUTTON-VEREDELUNG & TAKTILES FEEDBACK --- */
            body[data-bd-theme] button {
                transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1),
                            background-color 0.2s ease,
                            box-shadow 0.2s ease,
                            filter 0.2s ease,
                            border-color 0.2s ease;
            }

            /* Primäre Start- & Weiter-Buttons mit BeatDrop-Gradient */
            body[data-bd-theme] #screen-setup > button[onclick="Game.start()"],
            body[data-bd-theme] #btn-next-turn,
            body[data-bd-theme] #btn-steal-skip {
                background: linear-gradient(135deg, var(--bd-accent-from), var(--bd-accent-to)) !important;
                color: #ffffff !important;
                box-shadow: 0 12px 28px -6px var(--bd-accent-glow) !important;
                border: none !important;
            }

            body[data-bd-theme] #screen-setup > button[onclick="Game.start()"] svg {
                color: #ffffff !important;
            }

            /* Akzentfarben-Transformation (Coral -> aktives BeatDrop-Theme) */
            body[data-bd-theme="neon"] .bg-coral,
            body[data-bd-theme="frost"] .bg-coral,
            body[data-bd-theme="retro"] .bg-coral {
                background: linear-gradient(135deg, var(--bd-accent-from), var(--bd-accent-to)) !important;
                box-shadow: 0 8px 22px -6px var(--bd-accent-glow);
            }

            body[data-bd-theme] .bg-coral\\/15 {
                background-color: var(--bd-accent-soft) !important;
            }

            body[data-bd-theme] .text-coral {
                color: var(--bd-accent-solid) !important;
            }

            body[data-bd-theme] .border-coral,
            body[data-bd-theme] .border-coral\\/30,
            body[data-bd-theme] .border-coral\\/40 {
                border-color: var(--bd-accent-from) !important;
            }

            /* Play-Button Glow beim Abspielen */
            #btn-play.bd-playing-glow {
                box-shadow: 0 0 0 6px rgba(29, 185, 84, 0.22), 0 14px 32px -4px rgba(29, 185, 84, 0.55) !important;
                animation: bdPulseBtn 2s infinite ease-in-out;
            }

            /* Play-Button Glow beim Abspielen (ohne scale-Animation, um WebKit-Repaints zu vermeiden) */
            #btn-play.bd-playing-glow {
                box-shadow: 0 0 0 6px rgba(29, 185, 84, 0.24), 0 12px 28px -4px rgba(29, 185, 84, 0.5) !important;
            }

            /* --- SCHALLPLATTE MIT LICHTREFLEX, SMOOTH-PAUSE & FORTSCHRITTSRING --- */
            .bd-vinyl-stage {
                position: relative;
                border-radius: 9999px !important;
                background: var(--bd-glass-inner) !important;
                border: 1px solid var(--bd-border) !important;
                box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.25), var(--bd-shadow) !important;
            }

            body[data-bd-theme] #vinyl-disc,
            body[data-bd-theme] #showdown-vinyl {
                position: relative;
                animation: spinVinyl 4.8s linear infinite !important;
                animation-play-state: paused !important;
            }

            body[data-bd-theme] #vinyl-disc.vinyl-spinning,
            body[data-bd-theme] #showdown-vinyl.vinyl-spinning {
                animation-play-state: running !important;
            }

            /* Realistischer Vinyl-Lichtreflex */
            body[data-bd-theme] #vinyl-disc::after,
            body[data-bd-theme] #showdown-vinyl::after {
                content: '';
                position: absolute;
                inset: 0;
                border-radius: 50%;
                background: conic-gradient(
                    from 45deg,
                    transparent 0deg,
                    rgba(255, 255, 255, 0.18) 25deg,
                    transparent 60deg,
                    transparent 180deg,
                    rgba(255, 255, 255, 0.14) 205deg,
                    transparent 240deg
                );
                pointer-events: none;
            }

            .bd-progress-ring {
                position: absolute;
                inset: -5px;
                width: calc(100% + 10px);
                height: calc(100% + 10px);
                transform: rotate(-90deg);
                pointer-events: none;
                z-index: 3;
            }

            .bd-progress-ring circle.bd-ring-bar {
                transition: stroke-dashoffset 0.2s linear;
            }

            /* --- LIVE EQUALIZER BALKEN --- */
            #bd-equalizer {
                display: flex;
                align-items: flex-end;
                justify-content: center;
                gap: 5px;
                height: 24px;
                margin-bottom: 4px;
            }

            .bd-eq-bar {
                width: 4px;
                height: 5px;
                border-radius: 9999px;
                background: linear-gradient(to top, var(--bd-accent-from), var(--bd-accent-to));
                transition: height 0.12s ease;
                opacity: 0.85;
            }

            /* --- ZEITLINIEN-KARTEN & ANIMATIONEN --- */
            body[data-bd-theme] .hit-card {
                transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;
            }

            body[data-bd-theme] .hit-card:hover {
                transform: translateY(-4px);
            }

            @keyframes bdCardPop {
                0% { opacity: 0; transform: translateY(12px) scale(0.94); }
                60% { opacity: 1; transform: translateY(-2px) scale(1.02); }
                100% { opacity: 1; transform: translateY(0) scale(1); }
            }

            body[data-bd-theme] .animate-pop {
                animation: bdCardPop 0.38s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
            }

            /* --- FROST-THEME (HELLER APPLE-MUSIC-MODUS) KONTRAST-ANPASSUNGEN --- */
            body[data-bd-theme="frost"] {
                color: #111827 !important;
            }

            body[data-bd-theme="frost"] .text-paper {
                color: #111827 !important;
            }
            body[data-bd-theme="frost"] .text-paper\\/90,
            body[data-bd-theme="frost"] .text-paper\\/85,
            body[data-bd-theme="frost"] .text-paper\\/80 {
                color: #1f2937 !important;
            }
            body[data-bd-theme="frost"] .text-paper\\/75,
            body[data-bd-theme="frost"] .text-paper\\/70,
            body[data-bd-theme="frost"] .text-paper\\/65,
            body[data-bd-theme="frost"] .text-paper\\/60 {
                color: #4b5563 !important;
            }
            body[data-bd-theme="frost"] .text-paper\\/55,
            body[data-bd-theme="frost"] .text-paper\\/50,
            body[data-bd-theme="frost"] .text-paper\\/45,
            body[data-bd-theme="frost"] .text-paper\\/40 {
                color: #6b7280 !important;
            }

            /* Weiße Schrift auf farbigen Badges/Buttons im Frost-Modus erhalten */
            body[data-bd-theme="frost"] .bg-coral,
            body[data-bd-theme="frost"] .bg-coral.text-paper,
            body[data-bd-theme="frost"] .bg-coral .text-paper {
                color: #ffffff !important;
            }

            body[data-bd-theme="frost"] input,
            body[data-bd-theme="frost"] select {
                color: #111827 !important;
                border-color: rgba(15, 23, 42, 0.14) !important;
            }

            body[data-bd-theme="frost"] input::placeholder {
                color: #9ca3af !important;
            }

            body[data-bd-theme="frost"] .border-white\\/10,
            body[data-bd-theme="frost"] .border-white\\/15 {
                border-color: rgba(15, 23, 42, 0.10) !important;
            }

            body[data-bd-theme="frost"] .bg-white\\/10 {
                background-color: rgba(15, 23, 42, 0.06) !important;
            }

            body[data-bd-theme="frost"] #toast-text {
                background-color: #111827 !important;
                color: #ffffff !important;
            }

            body[data-bd-theme="frost"] .hit-card {
                background: #ffffff !important;
                box-shadow: 0 10px 24px rgba(15, 23, 42, 0.10), 0 0 0 1px rgba(15, 23, 42, 0.06) !important;
            }
        `;
        document.head.appendChild(style);
    }

    /* ========================================================================
       3. DOM-ELEMENTE EINBAUEN (KONFETTI, SWITCHER, VINYL-RING, EQUALIZER)
       ======================================================================== */
    function injectAmbientAndConfetti() {
        // Alte blur-Orbs entfernen, falls sie noch im DOM existieren
        const oldBg = document.querySelector('.bd-ambient-bg');
        if (oldBg) oldBg.remove();

        if (!document.getElementById('bd-confetti-canvas')) {
            const canvas = document.createElement('canvas');
            canvas.id = 'bd-confetti-canvas';
            document.body.appendChild(canvas);
        }
    }

    function applyTheme(theme) {
        const valid = ['neon', 'retro', 'frost'].includes(theme) ? theme : 'neon';
        document.body.setAttribute('data-bd-theme', valid);
        try { localStorage.setItem(THEME_STORAGE_KEY, valid); } catch (e) {}

        // Theme-Color Meta-Tag für iOS/iPadOS Statusleiste aktualisieren
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.setAttribute('content', valid === 'frost' ? '#eef2f7' : (valid === 'retro' ? '#181311' : '#090912'));
        }

        document.querySelectorAll('.bd-theme-pill').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.bdSetTheme === valid);
        });
    }

    function injectThemeSwitcher() {
        if (document.getElementById('bd-theme-switcher')) return;
        const wrap = document.createElement('div');
        wrap.id = 'bd-theme-bar-wrap';

        const bar = document.createElement('div');
        bar.id = 'bd-theme-switcher';
        bar.setAttribute('role', 'group');
        bar.setAttribute('aria-label', 'Design-Theme wählen');
        bar.innerHTML = `
            <button type="button" class="bd-theme-pill" data-bd-set-theme="neon">Neon</button>
            <button type="button" class="bd-theme-pill" data-bd-set-theme="retro">Vinyl</button>
            <button type="button" class="bd-theme-pill" data-bd-set-theme="frost">Frost</button>
        `;
        bar.querySelectorAll('.bd-theme-pill').forEach(btn => {
            btn.addEventListener('click', () => applyTheme(btn.dataset.bdSetTheme));
        });

        wrap.appendChild(bar);
        const mainEl = document.querySelector('main');
        if (mainEl && mainEl.parentNode) {
            mainEl.parentNode.insertBefore(wrap, mainEl);
        } else {
            document.body.prepend(wrap);
        }

        let saved = 'neon';
        try { saved = localStorage.getItem(THEME_STORAGE_KEY) || 'neon'; } catch (e) {}
        applyTheme(saved);
    }

    function enhanceTurntableAndEqualizer() {
        const vinyl = document.getElementById('vinyl-disc');
        if (vinyl && vinyl.parentElement && !document.getElementById('bd-vinyl-ring')) {
            const stage = vinyl.parentElement;
            stage.classList.add('bd-vinyl-stage');

            // Kreisförmiger Fortschrittsring um die Schallplatte
            const svgNS = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(svgNS, 'svg');
            svg.setAttribute('id', 'bd-vinyl-ring');
            svg.setAttribute('class', 'bd-progress-ring');
            svg.setAttribute('viewBox', '0 0 120 120');
            svg.innerHTML = `
                <defs>
                    <linearGradient id="bdRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="var(--bd-accent-from)" />
                        <stop offset="100%" stop-color="var(--bd-accent-to)" />
                    </linearGradient>
                </defs>
                <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-opacity="0.12" stroke-width="4"></circle>
                <circle id="bd-vinyl-ring-bar" class="bd-ring-bar" cx="60" cy="60" r="54" fill="none" stroke="url(#bdRingGrad)" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="339.29" stroke-dashoffset="339.29"></circle>
            `;
            stage.appendChild(svg);
        }

        // Live-Equalizer direkt über der Fortschrittsleiste einfügen
        const progressEl = document.getElementById('audio-progress');
        const progressContainer = progressEl && progressEl.parentElement && progressEl.parentElement.parentElement;
        if (progressContainer && !document.getElementById('bd-equalizer')) {
            const eq = document.createElement('div');
            eq.id = 'bd-equalizer';
            eq.setAttribute('aria-hidden', 'true');
            eq.innerHTML = Array.from({ length: 7 }, () => '<div class="bd-eq-bar"></div>').join('');
            progressContainer.prepend(eq);
        }
    }

    function setEqualizerActive(playing) {
        const bars = document.querySelectorAll('#bd-equalizer .bd-eq-bar');
        const playBtn = document.getElementById('btn-play');
        if (playBtn) playBtn.classList.toggle('bd-playing-glow', playing);

        if (playing) {
            if (!eqInterval) {
                eqInterval = setInterval(() => {
                    bars.forEach(bar => {
                        const h = Math.floor(Math.random() * 19) + 5;
                        bar.style.height = `${h}px`;
                    });
                }, 130);
            }
        } else {
            if (eqInterval) {
                clearInterval(eqInterval);
                eqInterval = null;
            }
            bars.forEach(bar => { bar.style.height = '5px'; });
        }
    }

    /* ========================================================================
       4. KONFETTI-FEUERWERK FÜR DEN GEWINNER-BILDSCHIRM
       ======================================================================== */
    function launchConfetti() {
        const canvas = document.getElementById('bd-confetti-canvas');
        if (!canvas || isConfettiRunning) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        isConfettiRunning = true;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const colors = ['#8b5cf6', '#ec4899', '#1DB954', '#EAB308', '#FF4F2B', '#38BDF8'];
        const pieces = Array.from({ length: 95 }, () => ({
            x: Math.random() * canvas.width,
            y: -20 - Math.random() * 240,
            w: Math.random() * 9 + 5,
            h: Math.random() * 5 + 4,
            vx: (Math.random() - 0.5) * 4.5,
            vy: Math.random() * 3.5 + 2.6,
            rot: Math.random() * 360,
            vRot: (Math.random() - 0.5) * 9,
            color: colors[Math.floor(Math.random() * colors.length)]
        }));

        let frames = 0;
        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            pieces.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.rot += p.vRot;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rot * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            });
            frames++;
            if (frames < 170) {
                requestAnimationFrame(draw);
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                isConfettiRunning = false;
            }
        }
        requestAnimationFrame(draw);
    }

    /* ========================================================================
       5. SAUBERES WRAPPING DER BESTEHENDEN HOOKS (100 % LOGIK-ERHALT)
       ======================================================================== */
    function hookExistingApp() {
        try {
            // Verhindert Spotify-SDK-Fehler, falls das SDK vor SpotifyAuth.initWebPlayer() feuert
            if (typeof window.onSpotifyWebPlaybackSDKReady !== 'function') {
                window.onSpotifyWebPlaybackSDKReady = function () {};
            }

            if (window.AudioEngine && typeof window.AudioEngine.syncPlayStateUI === 'function') {
                const origSync = window.AudioEngine.syncPlayStateUI.bind(window.AudioEngine);
                window.AudioEngine.syncPlayStateUI = function (playing) {
                    origSync(playing);
                    if (!window.AudioEngine.isShowdown) {
                        setEqualizerActive(Boolean(playing));
                    }
                };
            }

            if (window.AudioEngine && typeof window.AudioEngine.updateProgressBar === 'function') {
                const origProgress = window.AudioEngine.updateProgressBar.bind(window.AudioEngine);
                window.AudioEngine.updateProgressBar = function (pct) {
                    origProgress(pct);
                    if (!window.AudioEngine.isShowdown) {
                        const ring = document.getElementById('bd-vinyl-ring-bar');
                        if (ring) {
                            const clamped = Math.max(0, Math.min(100, pct || 0));
                            const circumference = 339.29;
                            ring.style.strokeDashoffset = (circumference * (1 - clamped / 100)).toFixed(2);
                        }
                    }
                };
            }

            if (window.Game && typeof window.Game.showWinner === 'function') {
                const origWinner = window.Game.showWinner.bind(window.Game);
                window.Game.showWinner = function (winner) {
                    origWinner(winner);
                    launchConfetti();
                };
            }
        } catch (err) {
            console.warn('BeatDrop Design-Addon Hook-Hinweis:', err);
        }
    }

    /* ========================================================================
       6. INITIALISIERUNG
       ======================================================================== */
    function initAddon() {
        try {
            injectFonts();
            injectStyles();
            injectAmbientAndConfetti();
            injectThemeSwitcher();
            enhanceTurntableAndEqualizer();
            hookExistingApp();
            console.info('[BeatDrop Design-Addon] erfolgreich geladen.');
        } catch (err) {
            console.warn('BeatDrop Design-Addon Init-Hinweis:', err);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAddon);
    } else {
        initAddon();
    }
})();