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

    // Verhindert doppelte Initialisierung (z. B. bei doppeltem Script-Tag)
    if (window.__BD_DESIGN_ADDON_LOADED__) return;
    window.__BD_DESIGN_ADDON_LOADED__ = true;

    const THEME_STORAGE_KEY = 'fh_beatdrop_theme';
    let eqInterval = null;
    let isConfettiRunning = false;
    let openColorPickerId = null;
    let addPlayerPanelOpen = false;
    let newPlayerColorPickerOpen = false;
    let optionsPanelOpen = false;

    const BD_FALLBACK_COLORS = [
        { id: 'yellow',  name: 'Sonnengelb', hex: '#EAB308', bg: 'rgba(234, 179, 8, 0.16)',   border: 'rgba(234, 179, 8, 0.55)',   textOnSolid: '#171614' },
        { id: 'teal',    name: 'Petrol',     hex: '#14B8A6', bg: 'rgba(20, 184, 166, 0.16)',  border: 'rgba(20, 184, 166, 0.55)',  textOnSolid: '#171614' },
        { id: 'coral',   name: 'Korallrot',  hex: '#FF4F2B', bg: 'rgba(255, 79, 43, 0.16)',   border: 'rgba(255, 79, 43, 0.55)',   textOnSolid: '#F6F1E7' },
        { id: 'sky',     name: 'Himmelblau', hex: '#38BDF8', bg: 'rgba(56, 189, 248, 0.16)',  border: 'rgba(56, 189, 248, 0.55)',  textOnSolid: '#171614' },
        { id: 'berry',   name: 'Beere',      hex: '#EC4899', bg: 'rgba(236, 72, 153, 0.16)',  border: 'rgba(236, 72, 153, 0.55)',  textOnSolid: '#F6F1E7' },
        { id: 'violet',  name: 'Violett',    hex: '#A78BFA', bg: 'rgba(167, 139, 250, 0.16)', border: 'rgba(167, 139, 250, 0.55)', textOnSolid: '#171614' },
        { id: 'emerald', name: 'Smaragd',    hex: '#34D399', bg: 'rgba(52, 211, 153, 0.16)',  border: 'rgba(52, 211, 153, 0.55)',  textOnSolid: '#171614' },
        { id: 'amber',   name: 'Bernstein',  hex: '#F97316', bg: 'rgba(249, 115, 22, 0.16)',  border: 'rgba(249, 115, 22, 0.55)',  textOnSolid: '#171614' }
    ];

    function getColorsList() {
        return (typeof PLAYER_COLORS !== 'undefined' && Array.isArray(PLAYER_COLORS)) ? PLAYER_COLORS : BD_FALLBACK_COLORS;
    }

    function getColorById(id) {
        const list = getColorsList();
        return list.find(c => c.id === id) || list[2];
    }

    function hexToRgba(hex, alpha) {
        const clean = String(hex || '#c084fc').replace('#', '').trim();
        const full = clean.length === 3
            ? clean.split('').map(c => c + c).join('')
            : clean.padEnd(6, '0').slice(0, 6);
        const r = parseInt(full.slice(0, 2), 16) || 192;
        const g = parseInt(full.slice(2, 4), 16) || 132;
        const b = parseInt(full.slice(4, 6), 16) || 252;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    // Deutsche Filmtitel für Filmmusik, Disney & Serien-Hits (Auflösung + Zeitlinie + Showdown)
    const FILM_TITLES_DE = {
        'probier s mal mit gemutlichkeit': 'Das Dschungelbuch',
        'hey pippi langstrumpf': 'Pippi Langstrumpf',
        'die biene maja': 'Die Biene Maja',
        'the imperial march': 'Star Wars',
        'eye of the tiger': 'Rocky III',
        'flashdance what a feeling': 'Flashdance',
        'ghostbusters': 'Ghostbusters',
        'footloose': 'Footloose',
        'purple rain': 'Purple Rain',
        'the power of love': 'Zurück in die Zukunft',
        'johnny b goode': 'Zurück in die Zukunft',
        'don t you forget about me': 'The Breakfast Club',
        'take my breath away': 'Top Gun',
        'danger zone': 'Top Gun',
        'i ve had the time of my life': 'Dirty Dancing',
        'be my baby': 'Dirty Dancing',
        'under the sea': 'Arielle, die Meerjungfrau',
        'i will always love you': 'Bodyguard',
        'a whole new world': 'Aladdin',
        'circle of life': 'Der König der Löwen',
        'hakuna matata': 'Der König der Löwen',
        'i like to move it': 'Madagascar',
        'you ve got a friend in me': 'Toy Story',
        'i ll be there for you': 'Friends',
        'my heart will go on': 'Titanic',
        'i don t want to miss a thing': 'Armageddon',
        'all star': 'Shrek',
        'i m a believer': 'Shrek',
        'lady marmalade': 'Moulin Rouge',
        'lose yourself': '8 Mile',
        'he s a pirate': 'Fluch der Karibik',
        'axel f': 'Beverly Hills Cop',
        'skyfall': 'James Bond: Skyfall',
        'let it go': 'Die Eiskönigin',
        'into the unknown': 'Die Eiskönigin 2',
        'happy': 'Ich – Einfach unverbesserlich 2',
        'see you again': 'Fast & Furious 7',
        'how far i ll go': 'Vaiana',
        'can t stop the feeling': 'Trolls',
        'try everything': 'Zoomania',
        'shallow': 'A Star Is Born',
        'sunflower': 'Spider-Man: A New Universe',
        'we don t talk about bruno': 'Encanto',
        'what was i made for': 'Barbie',
        'dance the night': 'Barbie',
        'oh pretty woman': 'Pretty Woman',
        'stand by me': 'Stand by Me',
        'my girl': 'My Girl',
        'mrs robinson': 'Die Reifeprüfung',
        'stayin alive': 'Saturday Night Fever',
        'you re the one that i want': 'Grease',
        'mamma mia': 'Mamma Mia!',
        'kung fu fighting': 'Kung Fu Panda',
        'hooked on a feeling': 'Guardians of the Galaxy',
        'mr blue sky': 'Guardians of the Galaxy Vol. 2',
        'born to be wild': 'Easy Rider',
        'gangsta s paradise': 'Dangerous Minds',
        'bitter sweet symphony': 'Eiskalte Engel',
        'bye bye bye': 'Deadpool & Wolverine',
        'should i stay or should i go': 'Stranger Things',
        'running up that hill': 'Stranger Things',
        'hedwig s theme': 'Harry Potter',
        'theme from jurassic park': 'Jurassic Park',
        'mission impossible': 'Mission: Impossible',
        'the pink panther theme': 'Der rosarote Panther',
        'remember me': 'Coco',
        'beauty and the beast': 'Die Schöne und das Biest',
        'can you feel the love tonight': 'Der König der Löwen',
        'colors of the wind': 'Pocahontas',
        'reflection': 'Mulan',
        'kiss the girl': 'Arielle, die Meerjungfrau',
        'part of your world': 'Arielle, die Meerjungfrau',
        'a million dreams': 'The Greatest Showman',
        'this is me': 'The Greatest Showman',
        'city of stars': 'La La Land',
        'no time to die': 'James Bond: Keine Zeit zu sterben'
    };

    function normalizeFilmKey(title) {
        return String(title || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\([^)]*\)/g, ' ')
            .replace(/\[[^\]]*\]/g, ' ')
            .replace(/\s-\s*(from |remaster|radio edit|single|album|original).*$/i, '')
            .replace(/[^a-z0-9]+/g, ' ')
            .trim();
    }

    function getGermanFilmTitle(song) {
        if (!song || !song.title) return null;
        const key = normalizeFilmKey(song.title);
        if (FILM_TITLES_DE[key]) return FILM_TITLES_DE[key];
        // Teil-Abgleich für Spotify-Varianten (z. B. "Let It Go - From Frozen")
        for (const [k, film] of Object.entries(FILM_TITLES_DE)) {
            if (k.length >= 6 && (key.startsWith(k + ' ') || key === k)) {
                return film;
            }
        }
        return null;
    }

    function escapeHtmlSafe(str) {
        if (window.UI && typeof window.UI.escapeHtml === 'function') return window.UI.escapeHtml(str);
        return String(str || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] || ch));
    }

    /* ========================================================================
       1. GOOGLE FONT & HOME-SCREEN APP ICON (180x180 PNG via Canvas)
       ======================================================================== */
    function injectFonts() {
        if (document.getElementById('bd-retro-font')) return;
        const link = document.createElement('link');
        link.id = 'bd-retro-font';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&display=swap';
        document.head.appendChild(link);
    }

    function createVinylIconDataUrl(theme) {
        const size = 180;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        const palettes = {
            neon:  { bg1: '#151029', bg2: '#090912', glow: 'rgba(236, 72, 153, 0.42)', acc1: '#8b5cf6', acc2: '#ec4899', ring: 'rgba(255,255,255,0.16)' },
            retro: { bg1: '#261b15', bg2: '#140f0d', glow: 'rgba(245, 158, 11, 0.38)', acc1: '#f59e0b', acc2: '#ea580c', ring: 'rgba(251,191,36,0.22)' },
            frost: { bg1: '#f8fafc', bg2: '#e2e8f0', glow: 'rgba(244, 63, 94, 0.25)',  acc1: '#f43f5e', acc2: '#fb7185', ring: 'rgba(15,23,42,0.14)' }
        };
        const p = palettes[theme] || palettes.neon;

        // Hintergrund
        const bgGrad = ctx.createLinearGradient(0, 0, size, size);
        bgGrad.addColorStop(0, p.bg1);
        bgGrad.addColorStop(1, p.bg2);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, size, size);

        // Ambient Glow hinter der Schallplatte
        const glow = ctx.createRadialGradient(90, 90, 18, 90, 90, 88);
        glow.addColorStop(0, p.glow);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, size, size);

        // Schallplatte (dunkles Vinyl)
        ctx.beginPath();
        ctx.arc(90, 90, 68, 0, Math.PI * 2);
        ctx.fillStyle = '#111116';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = p.ring;
        ctx.stroke();

        // Feine Vinyl-Rillen
        [58, 50, 42, 34].forEach((r, idx) => {
            ctx.beginPath();
            ctx.arc(90, 90, r, 0, Math.PI * 2);
            ctx.lineWidth = 1.2;
            ctx.strokeStyle = idx % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.04)';
            ctx.stroke();
        });

        // Diagonaler Lichtreflex auf der Platte
        ctx.save();
        ctx.beginPath();
        ctx.arc(90, 90, 66, 0, Math.PI * 2);
        ctx.clip();
        const sheen = ctx.createLinearGradient(25, 25, 155, 155);
        sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
        sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
        sheen.addColorStop(0.65, 'rgba(255,255,255,0)');
        sheen.addColorStop(1, 'rgba(255,255,255,0.12)');
        ctx.fillStyle = sheen;
        ctx.fillRect(20, 20, 140, 140);
        ctx.restore();

        // BeatDrop-Label in der Mitte
        const labelGrad = ctx.createLinearGradient(62, 62, 118, 118);
        labelGrad.addColorStop(0, p.acc1);
        labelGrad.addColorStop(1, p.acc2);
        ctx.beginPath();
        ctx.arc(90, 90, 27, 0, Math.PI * 2);
        ctx.fillStyle = labelGrad;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255,255,255,0.32)';
        ctx.stroke();

        // Play-Dreieck im Zentrum
        ctx.beginPath();
        ctx.moveTo(84, 78);
        ctx.lineTo(103, 90);
        ctx.lineTo(84, 102);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        return canvas.toDataURL('image/png');
    }

    function injectAppleTouchIcon(theme) {
        try {
            const activeTheme = theme || document.body.getAttribute('data-bd-theme') || 'neon';
            const dataUrl = createVinylIconDataUrl(activeTheme);
            if (!dataUrl) return;
            let appleLink = document.querySelector('link[rel="apple-touch-icon"]');
            if (!appleLink) {
                appleLink = document.createElement('link');
                appleLink.rel = 'apple-touch-icon';
                appleLink.sizes = '180x180';
                document.head.appendChild(appleLink);
            }
            appleLink.href = dataUrl;
        } catch (e) {}
    }

    function downloadAppIconPng() {
        try {
            const activeTheme = document.body.getAttribute('data-bd-theme') || 'neon';
            const dataUrl = createVinylIconDataUrl(activeTheme);
            if (!dataUrl) return;
            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = 'apple-touch-icon.png';
            document.body.appendChild(a);
            a.click();
            a.remove();
            if (window.UI && typeof window.UI.toast === 'function') {
                window.UI.toast('apple-touch-icon.png heruntergeladen – einfach neben index.html auf GitHub laden!');
            }
        } catch (e) {}
    }

    window.downloadHitsterAppIcon = downloadAppIconPng;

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

            /* --- BASIS & AMBIENT BACKGROUND (iPadOS-Safari GPU-sicher) --- */
            body[data-bd-theme] {
                background-color: var(--bd-bg) !important;
                background-image:
                    radial-gradient(circle at 12% 8%, var(--bd-orb-1) 0%, transparent 48%),
                    radial-gradient(circle at 88% 90%, var(--bd-orb-2) 0%, transparent 50%),
                    radial-gradient(circle at 52% 45%, var(--bd-orb-3) 0%, transparent 55%) !important;
                background-size: 100% 100% !important;
                background-repeat: no-repeat !important;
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

            /* --- SPIELERFARBEN-SPOTLIGHT & SCHLANKER SPIEL-HEADER --- */
            body[data-bd-theme] #active-seat-pill,
            body[data-bd-theme] #active-team-sub,
            body[data-bd-theme] #btn-toggle-continue,
            body[data-bd-theme] .bd-old-player-header {
                display: none !important;
            }

            /* Integrierter Spielstand direkt oben im Haupt-Deck */
            body[data-bd-theme] .bd-integrated-scoreboard {
                background: transparent !important;
                border: none !important;
                box-shadow: none !important;
                border-bottom: 1px solid var(--bd-border) !important;
                border-radius: 0 !important;
                padding: 0 0 0.85rem 0 !important;
                margin-bottom: 0.75rem !important;
            }

            body[data-bd-theme] .bd-integrated-scoreboard > div:first-child {
                padding-right: 0 !important;
            }

            body[data-bd-theme] #scoreboard {
                align-items: center !important;
                gap: 0.65rem !important;
                padding: 0.2rem 0 !important;
            }

            body[data-bd-theme] #scoreboard > div {
                transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
                            opacity 0.25s ease,
                            box-shadow 0.28s ease,
                            border-color 0.25s ease !important;
            }

            body[data-bd-theme] #scoreboard > div.bd-sb-active {
                transform: scale(1.06);
                opacity: 1 !important;
                z-index: 2;
                box-shadow: 0 10px 26px -6px var(--bd-player-glow, var(--bd-accent-glow)),
                            0 0 0 1px var(--bd-player-hex, var(--bd-accent-from));
            }

            body[data-bd-theme] #scoreboard > div.bd-sb-inactive {
                transform: scale(0.95);
                opacity: 0.68;
            }

            .bd-sb-turn-pill {
                display: inline-flex;
                align-items: center;
                padding: 1px 6px;
                border-radius: 9999px;
                font-size: 9px;
                font-weight: 800;
                letter-spacing: 0.06em;
                text-transform: uppercase;
                background: var(--bd-player-hex, var(--bd-accent-from));
                color: var(--bd-player-text, #ffffff);
                margin-left: 4px;
                flex-shrink: 0;
            }

            #bd-player-color-bar {
                display: none !important;
            }

            body[data-bd-theme] #active-deck-card {
                background-image: radial-gradient(
                    circle at 50% 60%,
                    var(--bd-player-spotlight, transparent) 0%,
                    var(--bd-player-spotlight-soft, transparent) 38%,
                    transparent 72%
                ) !important;
                transition: border-color 0.3s ease, background-image 0.35s ease;
            }

            /* Film-Badge bei Soundtracks (Auflösung, Showdown & Zeitlinie) */
            .bd-film-badge {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                margin-left: 6px;
                padding: 2px 8px;
                border-radius: 9999px;
                font-size: 11px;
                font-weight: 700;
                background: var(--bd-accent-soft);
                color: var(--bd-accent-solid);
                border: 1px solid var(--bd-border);
                vertical-align: middle;
            }

            .bd-card-film {
                margin-top: 4px;
                font-size: 10px;
                font-weight: 700;
                color: #4f46e5;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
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

            /* --- SEMANTISCHE FARBEN FÜR AUFLÖSUNG (immer klar Grün / Rot) --- */
            body[data-bd-theme] #reveal-box.bd-reveal-success {
                background-color: rgba(16, 185, 129, 0.14) !important;
                border-color: rgba(16, 185, 129, 0.48) !important;
            }
            body[data-bd-theme] #reveal-box.bd-reveal-success #reveal-verdict {
                color: #10b981 !important;
            }

            body[data-bd-theme] #reveal-box.bd-reveal-fail {
                background-color: rgba(244, 63, 94, 0.14) !important;
                border-color: rgba(244, 63, 94, 0.48) !important;
            }
            body[data-bd-theme] #reveal-box.bd-reveal-fail #reveal-verdict {
                color: #fb7185 !important;
            }
            body[data-bd-theme="frost"] #reveal-box.bd-reveal-fail #reveal-verdict {
                color: #e11d48 !important;
            }

            /* --- ZENTRALER PLATTENSPIELER MIT INTEGRIERTEM PLAY/PAUSE-BUTTON --- */
            .bd-turntable-wrap {
                position: relative;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 0 !important;
                width: 100%;
                padding: 4px 0;
            }

            .bd-vinyl-stage {
                position: relative;
                width: 158px !important;
                height: 158px !important;
                border-radius: 9999px !important;
                background: var(--bd-glass-inner) !important;
                border: 1px solid var(--bd-border) !important;
                box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.28), var(--bd-shadow) !important;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            @media (min-width: 640px) {
                .bd-vinyl-stage {
                    width: 178px !important;
                    height: 178px !important;
                }
            }

            body[data-bd-theme] #vinyl-disc {
                width: 84% !important;
                height: 84% !important;
                position: relative;
                background:
                    radial-gradient(circle at center, #141418 0%, #141418 32%, transparent 33%),
                    repeating-radial-gradient(circle at center, #111114 0px, #111114 2px, #212126 3px, #111114 4px) !important;
                animation: spinVinyl 5.2s linear infinite !important;
                animation-play-state: paused !important;
            }

            body[data-bd-theme] #showdown-vinyl {
                width: 100% !important;
                height: 100% !important;
                position: relative;
                background:
                    radial-gradient(circle at center, #141418 0%, #141418 32%, transparent 33%),
                    repeating-radial-gradient(circle at center, #111114 0px, #111114 2px, #212126 3px, #111114 4px) !important;
                animation: spinVinyl 5.2s linear infinite !important;
                animation-play-state: paused !important;
            }

            /* Showdown-Modal: Zentrierter Play/Pause-Button direkt in der Schallplatte */
            .bd-sd-vinyl-stage {
                position: relative;
                width: 68px;
                height: 68px;
                flex-shrink: 0;
                border-radius: 9999px;
                display: flex;
                align-items: center;
                justify-content: center;
                border: 1px solid var(--bd-border);
                box-shadow: var(--bd-shadow);
            }

            body[data-bd-theme] #showdown-btn-play.bd-sd-center-play {
                position: absolute !important;
                top: 50% !important;
                left: 50% !important;
                transform: translate(-50%, -50%) !important;
                width: 34px !important;
                height: 34px !important;
                border-radius: 9999px !important;
                background: linear-gradient(135deg, var(--bd-accent-from), var(--bd-accent-to)) !important;
                color: #ffffff !important;
                border: 2px solid rgba(255, 255, 255, 0.3) !important;
                box-shadow: 0 6px 16px -3px var(--bd-accent-glow) !important;
                z-index: 4;
                padding: 0 !important;
            }

            body[data-bd-theme] #showdown-btn-play.bd-sd-center-play:active {
                transform: translate(-50%, -50%) scale(0.92) !important;
            }

            body[data-bd-theme] #showdown-btn-play.bd-sd-center-play svg {
                width: 15px !important;
                height: 15px !important;
            }

            body[data-bd-theme] #showdown-audio-progress {
                background: linear-gradient(90deg, var(--bd-accent-from), var(--bd-accent-to)) !important;
            }

            /* Gewinner-Mini-Player & Showdown-Buttons im Theme-Stil */
            body[data-bd-theme] #winner-btn-play {
                background: linear-gradient(135deg, var(--bd-accent-from), var(--bd-accent-to)) !important;
                color: #ffffff !important;
                border-radius: 9999px !important;
                box-shadow: 0 6px 18px -4px var(--bd-accent-glow) !important;
            }

            /* Aufklappbare Spiel-Optionen auf der Startseite */
            .bd-options-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 0.75rem;
                width: 100%;
                text-align: left;
                cursor: pointer;
                background: transparent;
                border: none;
                padding: 0;
                color: inherit;
            }

            .bd-options-chevron {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 28px;
                height: 28px;
                border-radius: 9999px;
                background: var(--bd-glass);
                border: 1px solid var(--bd-border);
                transition: transform 0.22s ease;
                flex-shrink: 0;
            }

            .bd-options-chevron.open {
                transform: rotate(180deg);
            }

            body[data-bd-theme] #vinyl-disc.vinyl-spinning,
            body[data-bd-theme] #showdown-vinyl.vinyl-spinning {
                animation-play-state: running !important;
            }

            /* Mittleres Loch ausblenden, da dort der Play/Pause-Button sitzt */
            body[data-bd-theme] #vinyl-disc > div {
                display: none !important;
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
                    rgba(255, 255, 255, 0.16) 25deg,
                    transparent 60deg,
                    transparent 180deg,
                    rgba(255, 255, 255, 0.12) 205deg,
                    transparent 240deg
                );
                pointer-events: none;
            }

            /* Moderner Play/Pause-Button direkt im Zentrum der Schallplatte */
            body[data-bd-theme] #btn-play.bd-center-play {
                position: absolute !important;
                top: 50% !important;
                left: 50% !important;
                transform: translate(-50%, -50%) !important;
                width: 62px !important;
                height: 62px !important;
                border-radius: 9999px !important;
                background: linear-gradient(135deg, var(--bd-accent-from), var(--bd-accent-to)) !important;
                color: #ffffff !important;
                border: 3px solid rgba(255, 255, 255, 0.28) !important;
                box-shadow: 0 10px 26px -4px var(--bd-accent-glow), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
                z-index: 6;
                padding: 0 !important;
            }

            body[data-bd-theme] #btn-play.bd-center-play:active {
                transform: translate(-50%, -50%) scale(0.93) !important;
            }

            body[data-bd-theme] #btn-play.bd-center-play svg {
                width: 26px !important;
                height: 26px !important;
            }

            body[data-bd-theme] #btn-play.bd-center-play.bd-playing-glow {
                box-shadow: 0 0 0 6px var(--bd-accent-soft), 0 12px 30px -4px var(--bd-accent-glow) !important;
            }

            /* Dezenter "Ab 0:00"-Button neben der Platte */
            body[data-bd-theme] #btn-restart.bd-restart-pill {
                position: absolute !important;
                right: -52px;
                top: 50%;
                transform: translateY(-50%);
                width: 40px !important;
                height: 40px !important;
                border-radius: 9999px !important;
                background: var(--bd-glass-inner) !important;
                border: 1px solid var(--bd-border) !important;
                z-index: 5;
            }

            body[data-bd-theme] #btn-restart.bd-restart-pill:active {
                transform: translateY(-50%) scale(0.92) !important;
            }

            body[data-bd-theme] #turntable-arm {
                z-index: 4;
                opacity: 0.88;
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

            /* --- LIVE EQUALIZER BALKEN (100% reflow-frei per scaleY) --- */
            #bd-equalizer {
                display: flex;
                align-items: flex-end;
                justify-content: center;
                gap: 5px;
                height: 24px;
                min-height: 24px;
                max-height: 24px;
                overflow: hidden;
                margin-bottom: 4px;
                contain: layout size style;
            }

            .bd-eq-bar {
                width: 4px;
                height: 24px;
                border-radius: 9999px;
                background: linear-gradient(to top, var(--bd-accent-from), var(--bd-accent-to));
                transform-origin: bottom center;
                transform: scaleY(0.2);
                transition: transform 0.12s ease;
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

            /* --- RUHIGE MITSPIELER-KARTEN & FARB-POPOVER --- */
            .bd-player-card {
                background: var(--bd-glass-inner);
                border: 1px solid var(--bd-border);
                border-radius: 1.15rem;
                padding: 0.85rem 1rem;
                transition: border-color 0.2s ease, background-color 0.2s ease;
            }

            .bd-swatch-btn {
                width: 28px;
                height: 28px;
                border-radius: 9999px;
                border: 2px solid rgba(255, 255, 255, 0.35);
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
                cursor: pointer;
                flex-shrink: 0;
                display: inline-flex;
                align-items: center;
                justify-content: center;
            }

            .bd-swatch-btn:hover {
                transform: scale(1.08);
            }

            .bd-color-drawer {
                display: flex;
                align-items: center;
                gap: 8px;
                flex-wrap: wrap;
                margin-top: 0.7rem;
                padding-top: 0.7rem;
                border-top: 1px solid var(--bd-border);
            }

            .bd-quiet-btn {
                padding: 0.42rem 0.7rem;
                border-radius: 0.75rem;
                font-size: 12px;
                font-weight: 700;
                background: var(--bd-glass);
                border: 1px solid var(--bd-border);
                color: inherit;
                opacity: 0.85;
            }

            .bd-quiet-btn:hover {
                opacity: 1;
                background: var(--bd-glass-hover);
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

            body[data-bd-theme="frost"] input[type="range"].year-slider {
                background: rgba(15, 23, 42, 0.14) !important;
            }

            body[data-bd-theme="frost"] #btn-open-top-menu {
                color: #111827 !important;
            }

            body[data-bd-theme="frost"] #screen-winner .bg-paper {
                background: linear-gradient(135deg, var(--bd-accent-from), var(--bd-accent-to)) !important;
                color: #ffffff !important;
            }

            /* --- RESPONSIVE QUERFORMAT (iPad & Laptop: zentral, kompakt & 100% ohne Scrollen) --- */
            @media (orientation: landscape) and (max-height: 900px) {
                body[data-bd-theme] #bd-theme-bar-wrap {
                    padding-top: calc(env(safe-area-inset-top) + 0.35rem) !important;
                }
                body[data-bd-theme] main {
                    padding-top: 0.35rem !important;
                    padding-bottom: 0.5rem !important;
                }
                body[data-bd-theme] #screen-game {
                    gap: 0 !important;
                }
                body[data-bd-theme] #screen-game > * + * {
                    margin-top: 0.6rem !important;
                }
                /* Integrierter Spielstand & Haupt-Deck mit fester Mindesthöhe (kein Springen) */
                body[data-bd-theme] #active-deck-card {
                    padding: 0.75rem 1.15rem !important;
                    min-height: 365px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    background-image: radial-gradient(
                        circle at 50% 58%,
                        var(--bd-player-spotlight, transparent) 0%,
                        var(--bd-player-spotlight-soft, transparent) 36%,
                        transparent 68%
                    ) !important;
                }
                body[data-bd-theme] .bd-integrated-scoreboard {
                    padding-bottom: 0.55rem !important;
                    margin-bottom: 0.45rem !important;
                }
                body[data-bd-theme] .bd-integrated-scoreboard > div:first-child {
                    margin-bottom: 0.35rem !important;
                }
                body[data-bd-theme] #scoreboard > div {
                    padding: 0.42rem 0.7rem !important;
                }
                body[data-bd-theme] .bd-deck-body {
                    flex-direction: column !important;
                    align-items: center !important;
                    justify-content: center !important;
                    gap: 0.45rem !important;
                    margin: auto 0;
                }
                body[data-bd-theme] .bd-turntable-wrap {
                    width: 100% !important;
                    padding: 0 !important;
                }
                body[data-bd-theme] .bd-vinyl-stage {
                    width: 124px !important;
                    height: 124px !important;
                }
                body[data-bd-theme] #btn-play.bd-center-play {
                    width: 50px !important;
                    height: 50px !important;
                }
                body[data-bd-theme] #btn-play.bd-center-play svg {
                    width: 22px !important;
                    height: 22px !important;
                }
                body[data-bd-theme] #btn-restart.bd-restart-pill {
                    right: -46px;
                    width: 34px !important;
                    height: 34px !important;
                }
                body[data-bd-theme] .bd-deck-side {
                    width: 100%;
                    max-width: 440px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 0.4rem;
                }
                body[data-bd-theme] #bd-equalizer {
                    height: 16px;
                    min-height: 16px;
                    max-height: 16px;
                    margin-bottom: 2px;
                }
                body[data-bd-theme] .bd-eq-bar {
                    height: 16px;
                }
                body[data-bd-theme] #guessing-controls {
                    padding-top: 0 !important;
                    justify-content: center !important;
                }
                body[data-bd-theme] #guessing-controls button {
                    padding: 0.38rem 0.8rem !important;
                    font-size: 0.75rem !important;
                }
                body[data-bd-theme] #reveal-box,
                body[data-bd-theme] #steal-prompt-box,
                body[data-bd-theme] #second-chance-box {
                    margin-top: 0.4rem !important;
                    padding: 0.6rem 0.95rem !important;
                }
                body[data-bd-theme] #reveal-verdict {
                    font-size: 1.15rem !important;
                    margin-bottom: 0.1rem !important;
                }
                /* Kompakte Zeitlinie (passt komplett ins Bild & bleibt ruhig stehen) */
                body[data-bd-theme] #timeline-rotatable {
                    padding: 0.65rem 1rem !important;
                }
                body[data-bd-theme] #timeline-rotatable > div:first-child {
                    margin-bottom: 0.4rem !important;
                }
                body[data-bd-theme] #timeline-rotatable h3 {
                    font-size: 1rem !important;
                }
                body[data-bd-theme] #timeline-container {
                    padding-bottom: 0.25rem !important;
                    padding-top: 0.1rem !important;
                }
                body[data-bd-theme] #timeline-container .hit-card {
                    width: 8.25rem !important;
                }
                body[data-bd-theme] #timeline-container .hit-card > div:last-child {
                    padding: 0.55rem 0.7rem !important;
                }
                body[data-bd-theme] #timeline-container .hit-card .text-3xl {
                    font-size: 1.45rem !important;
                }
                body[data-bd-theme] #timeline-container .hit-card .mt-4 {
                    margin-top: 0.4rem !important;
                }
                body[data-bd-theme] #timeline-container .min-h-\\[146px\\] {
                    min-height: 104px !important;
                    width: 3.75rem !important;
                }
            }

            /* --- KLEINE SMARTPHONES (Hochformat: sauber lesbar & kompakt) --- */
            @media (max-width: 480px) {
                body[data-bd-theme] main {
                    padding-left: 0.65rem !important;
                    padding-right: 0.65rem !important;
                }
                body[data-bd-theme] #bd-theme-bar-wrap {
                    padding-left: 0.65rem !important;
                    padding-right: 0.65rem !important;
                }
                body[data-bd-theme] #active-deck-card,
                body[data-bd-theme] #timeline-rotatable {
                    padding: 0.9rem !important;
                    border-radius: 1.35rem !important;
                }
                body[data-bd-theme] #active-player-name {
                    font-size: 1.35rem !important;
                }
                body[data-bd-theme] .bd-vinyl-stage {
                    width: 132px !important;
                    height: 132px !important;
                }
                body[data-bd-theme] #btn-play.bd-center-play {
                    width: 52px !important;
                    height: 52px !important;
                }
                body[data-bd-theme] #btn-restart.bd-restart-pill {
                    right: -44px;
                    width: 34px !important;
                    height: 34px !important;
                }
                body[data-bd-theme] #timeline-container .hit-card {
                    width: 7.75rem !important;
                }
                body[data-bd-theme] #timeline-container .hit-card .text-3xl {
                    font-size: 1.55rem !important;
                }
                body[data-bd-theme] #timeline-container .min-h-\\[146px\\] {
                    min-height: 124px !important;
                    width: 3.65rem !important;
                }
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

        // Spielerfarben-Spotlight bei laufendem Spiel sofort an das neue Theme anpassen
        try {
            if (window.Game && Array.isArray(window.Game.players) && window.Game.players.length > 0 && typeof window.Game.renderHeaderAndScoreboard === 'function') {
                window.Game.renderHeaderAndScoreboard();
            }
        } catch (e) {}

        injectAppleTouchIcon(valid);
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
        const playBtn = document.getElementById('btn-play');
        const restartBtn = document.getElementById('btn-restart');

        if (vinyl && vinyl.parentElement) {
            const stage = vinyl.parentElement;
            stage.classList.add('bd-vinyl-stage');

            if (stage.parentElement) {
                stage.parentElement.classList.add('bd-turntable-wrap');
            }

            // Play/Pause-Button direkt zentral in die Schallplatte verschieben
            if (playBtn && playBtn.parentElement !== stage) {
                const oldControlsWrap = playBtn.parentElement;
                playBtn.classList.add('bd-center-play');
                stage.appendChild(playBtn);

                if (restartBtn) {
                    restartBtn.classList.add('bd-restart-pill');
                    stage.appendChild(restartBtn);
                }
                if (oldControlsWrap && oldControlsWrap !== stage && oldControlsWrap.children.length === 0) {
                    oldControlsWrap.style.display = 'none';
                }
            }

            // Kreisförmiger Fortschrittsring um die Schallplatte
            if (!document.getElementById('bd-vinyl-ring')) {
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

        // Player-Bereich für kompaktes Querformat strukturieren (alle Original-IDs bleiben erhalten)
        const deckBody = progressContainer && progressContainer.parentElement;
        if (deckBody && !deckBody.classList.contains('bd-deck-body')) {
            deckBody.classList.add('bd-deck-body');
            const controlsEl = document.getElementById('guessing-controls');
            const hintEl = document.getElementById('kids-hint-result');
            const sideWrap = document.createElement('div');
            sideWrap.className = 'bd-deck-side w-full max-w-md flex flex-col items-center gap-3';
            deckBody.appendChild(sideWrap);
            if (progressContainer) sideWrap.appendChild(progressContainer);
            if (controlsEl) sideWrap.appendChild(controlsEl);
            if (hintEl) sideWrap.appendChild(hintEl);
        }

        // Spielstand nahtlos oben in das Haupt-Deck integrieren & alte doppelte Kopfzeile ausblenden
        const deckCard = document.getElementById('active-deck-card');
        const scoreboardEl = document.getElementById('scoreboard');
        const scoreboardCard = scoreboardEl && scoreboardEl.parentElement;
        if (deckCard && scoreboardCard && scoreboardCard.parentElement !== deckCard) {
            const oldHeader = deckCard.firstElementChild;
            if (oldHeader && oldHeader.querySelector('#active-player-name')) {
                oldHeader.classList.add('bd-old-player-header');
            }
            scoreboardCard.classList.add('bd-integrated-scoreboard');
            deckCard.insertBefore(scoreboardCard, deckCard.firstElementChild);
        }

        // Showdown-Modal: Play/Pause-Button ebenfalls sauber in die Schallplatte setzen
        const sdVinyl = document.getElementById('showdown-vinyl');
        const sdPlay = document.getElementById('showdown-btn-play');
        if (sdVinyl && sdPlay && !document.getElementById('bd-sd-vinyl-stage')) {
            const sdStage = document.createElement('div');
            sdStage.id = 'bd-sd-vinyl-stage';
            sdStage.className = 'bd-sd-vinyl-stage';
            sdVinyl.parentNode.insertBefore(sdStage, sdVinyl);
            sdStage.appendChild(sdVinyl);
            sdPlay.classList.add('bd-sd-center-play');
            sdStage.appendChild(sdPlay);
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
                        const scale = (0.2 + Math.random() * 0.8).toFixed(2);
                        bar.style.transform = `scaleY(${scale})`;
                    });
                }, 130);
            }
        } else {
            if (eqInterval) {
                clearInterval(eqInterval);
                eqInterval = null;
            }
            bars.forEach(bar => { bar.style.transform = 'scaleY(0.2)'; });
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
       4B. RUHIGERES UX-DESIGN FÜR DIE STARTSEITE ("MITSPIELER") & OHNE WEIHNACHTEN
       ======================================================================== */
    function renderCalmPlayersList() {
        if (!window.Setup) return;
        const container = document.getElementById('setup-teams-list');
        if (!container) return;

        const entries = window.Setup.entries || [];
        if (entries.length === 0) {
            container.innerHTML = '<div class="text-center py-6 text-sm text-paper/45">Noch keine Mitspieler. Tippe unten auf „+ Mitspieler hinzufügen“.</div>';
            return;
        }

        const colors = getColorsList();

        container.innerHTML = entries.map((entry, idx) => {
            const prof = (typeof AgeEngine !== 'undefined') ? AgeEngine.getTeamProfile(entry.members) : { allKids: false, hasKids: false };
            const seatArrow = entry.seat === 'top' ? '↑' : '↓';
            const seatLabel = entry.seat === 'top' ? 'Gegenüber' : 'Hier';
            const color = getColorById(entry.color);
            const name = window.Setup.getEntryDisplayName(entry);
            const isColorOpen = openColorPickerId === entry.id;

            // Nur bei echten Teams (2+ Personen) kompakte Mitglieder-Chips ohne Jahreszahl zum Entfernen anzeigen
            const teamChips = entry.members.length > 1
                ? `<div class="flex flex-wrap items-center gap-1.5 mt-1.5">
                    ${entry.members.map((m, mIdx) => `
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 text-[11px] font-semibold text-paper/80">
                            <span>${escapeHtmlSafe(m.name)}</span>
                            <button type="button" onclick="Setup.removeMember('${entry.id}', ${mIdx})" class="text-paper/50 hover:text-rose-400 font-bold ml-0.5" title="Aus Team entfernen">×</button>
                        </span>
                    `).join('')}
                   </div>`
                : '';

            const colorDrawer = isColorOpen
                ? `<div class="bd-color-drawer">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-paper/50 mr-1">Farbe:</span>
                    ${colors.map(c => {
                        const sel = c.id === color.id;
                        return `<button type="button" data-bd-pick-color="${c.id}" data-bd-team-id="${entry.id}" title="${c.name}" aria-label="Farbe ${c.name}"
                            class="w-6 h-6 rounded-full transition-transform active:scale-90 ${sel ? 'ring-2 ring-white ring-offset-2 ring-offset-black/40 scale-110' : 'opacity-75 hover:opacity-100'}"
                            style="background:${c.hex};"></button>`;
                    }).join('')}
                   </div>`
                : '';

            return `
                <div class="bd-player-card" style="border-color:${isColorOpen ? color.hex : color.border};">
                    <div class="flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3 min-w-0 flex-1">
                            <button type="button" data-bd-toggle-color="${entry.id}" title="Spielerfarbe ändern" aria-label="Farbe von ${escapeHtmlSafe(name)} ändern"
                                class="bd-swatch-btn" style="background:${color.hex};"></button>
                            <div class="min-w-0">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span class="font-display font-bold text-base sm:text-lg text-paper truncate">${escapeHtmlSafe(name)}</span>
                                    ${prof.allKids ? '<span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-mustard/20 text-mustard">Kids</span>' : ''}
                                </div>
                                ${teamChips}
                            </div>
                        </div>

                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="Setup.toggleSeat('${entry.id}')" title="Tischseite wechseln"
                                class="bd-quiet-btn transition active:scale-95">
                                ${seatArrow} ${seatLabel}
                            </button>
                            <button type="button" onclick="Setup.openAddMemberModal('${entry.id}')" title="Partner ins Team holen"
                                class="bd-quiet-btn transition active:scale-95">
                                + Partner
                            </button>
                            ${entries.length > 1 ? `
                                <button type="button" onclick="Setup.removeEntry(${idx})" aria-label="Mitspieler entfernen"
                                    class="w-8 h-8 rounded-xl bg-white/5 hover:bg-rose-500/20 text-paper/45 hover:text-rose-400 flex items-center justify-center text-xs font-bold transition">
                                    ✕
                                </button>
                            ` : ''}
                        </div>
                    </div>
                    ${colorDrawer}
                </div>
            `;
        }).join('');

        // Klick-Handler für aufklappbare Farbauswahl
        container.querySelectorAll('[data-bd-toggle-color]').forEach(btn => {
            btn.addEventListener('click', () => {
                const tid = btn.dataset.bdToggleColor;
                openColorPickerId = (openColorPickerId === tid) ? null : tid;
                renderCalmPlayersList();
            });
        });

        container.querySelectorAll('[data-bd-pick-color]').forEach(btn => {
            btn.addEventListener('click', () => {
                const tid = btn.dataset.bdTeamId;
                const cid = btn.dataset.bdPickColor;
                openColorPickerId = null;
                window.Setup.setColor(tid, cid);
            });
        });
    }

    function enhanceSetupScreen() {
        const setupScreen = document.getElementById('screen-setup');
        if (!setupScreen) return;

        // 1. Überschrift verschlanken: "Mitspieler" statt "Wer sitzt heute am Tisch?"
        const heading = setupScreen.querySelector('h2');
        if (heading) heading.textContent = 'Mitspieler';

        const introBlock = heading && heading.parentElement;
        if (introBlock) {
            const subP = introBlock.querySelector('p');
            if (subP) subP.style.display = 'none';
            const eyebrow = introBlock.querySelector('div');
            if (eyebrow) eyebrow.innerHTML = '<span class="w-2 h-2 rounded-full bg-coral"></span>Familien-Hitster';
        }

        // Redundanten "Spieler & Teams" + "Auto-Gespeichert"-Header beruhigen
        const listEl = document.getElementById('setup-teams-list');
        if (listEl && listEl.previousElementSibling) {
            const headerRow = listEl.previousElementSibling;
            const h3 = headerRow.querySelector('h3');
            if (h3) h3.textContent = 'Am Tisch';
            const badge = headerRow.querySelector('span');
            if (badge) badge.style.display = 'none';
        }

        // 2. "Neuen Platz hinzufügen"-Box hinter einem ruhigen Toggle-Button einklappen
        const nameInput = document.getElementById('input-player-name');
        const addBox = nameInput && nameInput.closest('.p-4');
        if (addBox && !document.getElementById('bd-toggle-add-player')) {
            const toggleBtn = document.createElement('button');
            toggleBtn.type = 'button';
            toggleBtn.id = 'bd-toggle-add-player';
            toggleBtn.className = 'w-full py-3 px-4 rounded-2xl border border-dashed border-white/20 hover:border-white/40 text-xs sm:text-sm font-display font-bold text-paper/75 hover:text-paper transition flex items-center justify-center gap-2';
            toggleBtn.innerHTML = '<span>+ Mitspieler hinzufügen</span>';

            addBox.parentNode.insertBefore(toggleBtn, addBox);
            addBox.style.display = addPlayerPanelOpen ? '' : 'none';
            addBox.style.marginTop = '0.75rem';

            toggleBtn.addEventListener('click', () => {
                addPlayerPanelOpen = !addPlayerPanelOpen;
                addBox.style.display = addPlayerPanelOpen ? '' : 'none';
                toggleBtn.innerHTML = addPlayerPanelOpen
                    ? '<span>− Eingabe ausblenden</span>'
                    : '<span>+ Mitspieler hinzufügen</span>';
                if (addPlayerPanelOpen && nameInput) nameInput.focus();
            });

            // Auch im "Neu hinzufügen"-Bereich die 8 Farben hinter 1 Farbpunkt verstecken
            const newPicker = document.getElementById('new-player-color-picker');
            if (newPicker && !document.getElementById('bd-new-color-trigger')) {
                const trigger = document.createElement('button');
                trigger.type = 'button';
                trigger.id = 'bd-new-color-trigger';
                trigger.className = 'bd-swatch-btn';
                trigger.title = 'Spielerfarbe wählen';
                newPicker.parentNode.insertBefore(trigger, newPicker);
                newPicker.style.display = 'none';

                const syncTriggerColor = () => {
                    const c = getColorById(window.Setup && window.Setup.newPlayerColor);
                    trigger.style.background = c.hex;
                };
                syncTriggerColor();

                trigger.addEventListener('click', () => {
                    newPlayerColorPickerOpen = !newPlayerColorPickerOpen;
                    newPicker.style.display = newPlayerColorPickerOpen ? 'flex' : 'none';
                });

                newPicker.addEventListener('click', () => {
                    setTimeout(() => {
                        syncTriggerColor();
                        newPlayerColorPickerOpen = false;
                        newPicker.style.display = 'none';
                    }, 20);
                });
            }
        }

        // 3. Spiel-Optionen (Ziel-Karten, Showdown, Wiedergabe, Rotation) platzsparend einklappen
        const targetCardsInput = document.getElementById('input-target-cards');
        const optionsCard = targetCardsInput && targetCardsInput.closest('.bg-surface');
        if (optionsCard && !document.getElementById('bd-options-wrapper')) {
            const wrapper = document.createElement('div');
            wrapper.id = 'bd-options-wrapper';
            wrapper.className = 'bg-surface border border-white/10 rounded-3xl p-4 sm:p-5 shadow-xl mb-5';

            const headerBtn = document.createElement('button');
            headerBtn.type = 'button';
            headerBtn.className = 'bd-options-header';
            headerBtn.innerHTML = `
                <div class="min-w-0">
                    <div class="font-display font-bold text-base sm:text-lg text-paper">Einstellungen</div>
                    <div id="bd-options-summary" class="text-xs text-paper/60 mt-0.5 truncate"></div>
                </div>
                <span id="bd-options-chevron" class="bd-options-chevron" aria-hidden="true">
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 12 15 18 9"/>
                    </svg>
                </span>
            `;

            optionsCard.parentNode.insertBefore(wrapper, optionsCard);
            wrapper.appendChild(headerBtn);

            // Innere Optionen-Grid-Box ohne doppelten Rahmen einbetten
            optionsCard.classList.remove('bg-surface', 'border', 'border-white/10', 'rounded-3xl', 'p-5', 'sm:p-6', 'shadow-xl', 'mb-5');
            optionsCard.classList.add('pt-4', 'mt-4', 'border-t', 'border-white/10');
            optionsCard.style.display = optionsPanelOpen ? '' : 'none';
            wrapper.appendChild(optionsCard);

            const updateOptionsSummary = () => {
                const sumEl = document.getElementById('bd-options-summary');
                if (!sumEl) return;
                const cards = document.getElementById('input-target-cards')?.value || '10';
                const sd = document.getElementById('select-showdown-freq')?.value || '3';
                const pb = document.getElementById('select-playback-mode')?.value || 'continue';
                const rot = document.getElementById('select-rotation-mode')?.value || 'off';
                const kids = document.getElementById('checkbox-kids-bonus')?.checked;

                const parts = [`${cards} Karten`];
                if (kids) parts.push('Kids −2');
                parts.push(sd === '0' ? 'Ohne Showdown' : `Showdown alle ${sd} Rd.`);
                parts.push(pb === 'continue' ? 'Läuft durch' : 'Auto-Stop');
                if (rot === 'timeline') parts.push('Leiste 180°');
                sumEl.textContent = parts.join(' • ');
            };

            updateOptionsSummary();
            optionsCard.addEventListener('change', updateOptionsSummary);
            optionsCard.addEventListener('click', () => setTimeout(updateOptionsSummary, 25));

            headerBtn.addEventListener('click', () => {
                optionsPanelOpen = !optionsPanelOpen;
                optionsCard.style.display = optionsPanelOpen ? '' : 'none';
                document.getElementById('bd-options-chevron')?.classList.toggle('open', optionsPanelOpen);
            });
        }

        // 4. Dezenter 1-Klick-Export für die echte apple-touch-icon.png (neben "Gedächtnis leeren")
        const resetMemBtn = document.querySelector('button[onclick="Game.resetSongMemory()"]');
        if (resetMemBtn && resetMemBtn.parentElement && !document.getElementById('bd-btn-download-icon')) {
            const dlBtn = document.createElement('button');
            dlBtn.type = 'button';
            dlBtn.id = 'bd-btn-download-icon';
            dlBtn.className = 'text-paper/55 hover:text-paper font-bold transition';
            dlBtn.title = '180×180 App-Icon als apple-touch-icon.png für GitHub & iPad speichern';
            dlBtn.textContent = '⬇ App-Icon (.png)';
            dlBtn.addEventListener('click', downloadAppIconPng);
            resetMemBtn.parentElement.prepend(dlBtn);
        }
    }

    function hideChristmasDom() {
        // Tab-Beschriftung auf 11 Pakete anpassen
        const hitsterTab = document.getElementById('tab-source-hitster');
        if (hitsterTab) hitsterTab.textContent = 'Hitster-Pakete (11)';

        // "Alle (12)" -> "Alle (11)" & "Ohne Weihnachten" ausblenden
        const allBtn = document.querySelector('button[onclick="Setup.selectAllHitsterPacks()"]');
        if (allBtn) allBtn.textContent = 'Alle (11)';
        const noXmasBtn = document.querySelector('button[onclick="Setup.selectHitsterWithoutChristmas()"]');
        if (noXmasBtn) noXmasBtn.style.display = 'none';

        // Christmas-Kachel im Selector ausblenden
        const xmasCard = document.querySelector('#hitster-pack-selector button[onclick*="christmas"]');
        if (xmasCard) xmasCard.style.display = 'none';

        // Zähler sauber auf "... von 11 Paketen aktiv" setzen
        const countEl = document.getElementById('hitster-selection-count');
        if (countEl && window.Setup && Array.isArray(window.Setup.selectedHitsterPacks)) {
            const activeCount = window.Setup.selectedHitsterPacks.filter(id => id !== 'christmas').length;
            countEl.textContent = `${activeCount} von 11 Paketen aktiv`;
        }
    }

    function removeChristmasPack() {
        if (!window.Setup) return;

        // 1. Weihnachten aus den ausgewählten Paketen entfernen
        if (Array.isArray(window.Setup.selectedHitsterPacks) && window.Setup.selectedHitsterPacks.includes('christmas')) {
            window.Setup.selectedHitsterPacks = window.Setup.selectedHitsterPacks.filter(id => id !== 'christmas');
            if (window.Setup.selectedHitsterPacks.length === 0) {
                window.Setup.selectedHitsterPacks = ['original'];
            }
            if (typeof window.Setup.saveOptions === 'function') {
                window.Setup.saveOptions();
            }
        }

        // 2. "Alle"-Button so anpassen, dass Weihnachten nicht wieder aktiviert wird
        if (typeof window.Setup.selectAllHitsterPacks === 'function') {
            window.Setup.selectAllHitsterPacks = function () {
                if (typeof HITSTER_PACKS !== 'undefined' && Array.isArray(HITSTER_PACKS)) {
                    window.Setup.selectedHitsterPacks = HITSTER_PACKS.filter(p => p.id !== 'christmas').map(p => p.id);
                }
                if (typeof window.Setup.saveOptions === 'function') window.Setup.saveOptions();
                if (typeof window.Setup.renderHitsterPacks === 'function') window.Setup.renderHitsterPacks();
                if (window.SpotifyAuth && typeof window.SpotifyAuth.updatePoolBadge === 'function') {
                    window.SpotifyAuth.updatePoolBadge();
                }
            };
        }

        hideChristmasDom();
    }

    /* ========================================================================
       5. SAUBERE HOOKS IN DIE BESTEHENDE APP (OHNE SPIELLOGIK ZU ÄNDERN)
       ======================================================================== */
    function hookExistingApp() {
        try {
            // Fallback für Spotify Web Playback SDK (verhindert Konsolen-Fehler)
            if (typeof window.onSpotifyWebPlaybackSDKReady !== 'function') {
                window.onSpotifyWebPlaybackSDKReady = function () {};
            }

            // Ruhige Mitspieler-Liste auf der Startseite einklinken
            if (window.Setup && typeof window.Setup.renderList === 'function') {
                window.Setup.renderList = function () {
                    renderCalmPlayersList();
                };
                renderCalmPlayersList();
            }

            // Hitster-Pakete: Weihnachten auch nach jedem Neurendern ausgeblendet halten
            if (window.Setup && typeof window.Setup.renderHitsterPacks === 'function') {
                const origRenderPacks = window.Setup.renderHitsterPacks.bind(window.Setup);
                window.Setup.renderHitsterPacks = function () {
                    origRenderPacks();
                    hideChristmasDom();
                };
                hideChristmasDom();
            }

            // "Jg. 1983"-Badge ausblenden + Spielerfarben-Spotlight hinter der Schallplatte setzen
            if (window.Game && typeof window.Game.renderHeaderAndScoreboard === 'function') {
                const origHeader = window.Game.renderHeaderAndScoreboard.bind(window.Game);
                window.Game.renderHeaderAndScoreboard = function () {
                    origHeader();
                    const badge = document.getElementById('active-player-badge');
                    if (badge) {
                        const txt = (badge.textContent || '').trim();
                        badge.style.display = txt.startsWith('Jg.') ? 'none' : '';
                    }

                    const activePlayer = window.Game.players && window.Game.players[window.Game.activeIdx];
                    if (activePlayer) {
                        const pColor = getColorById(activePlayer.color);
                        const isFrost = document.body.getAttribute('data-bd-theme') === 'frost';
                        const deckCard = document.getElementById('active-deck-card');
                        if (deckCard) {
                            deckCard.style.setProperty('--bd-player-hex', pColor.hex);
                            deckCard.style.setProperty('--bd-player-text', pColor.textOnSolid || '#ffffff');
                            deckCard.style.setProperty('--bd-player-glow', hexToRgba(pColor.hex, 0.55));
                            deckCard.style.setProperty('--bd-player-spotlight', hexToRgba(pColor.hex, isFrost ? 0.16 : 0.24));
                            deckCard.style.setProperty('--bd-player-spotlight-soft', hexToRgba(pColor.hex, isFrost ? 0.06 : 0.09));
                        }
                        const timelineCard = document.getElementById('timeline-rotatable');
                        if (timelineCard) {
                            timelineCard.style.borderColor = pColor.border;
                        }

                        // Aktiven Spieler im integrierten Spielstand prominent hervorheben
                        const sbCards = document.querySelectorAll('#scoreboard > div');
                        sbCards.forEach((card, idx) => {
                            const isAct = idx === window.Game.activeIdx;
                            card.classList.toggle('bd-sb-active', isAct);
                            card.classList.toggle('bd-sb-inactive', !isAct);
                            if (isAct && !card.querySelector('.bd-sb-turn-pill')) {
                                const nameGroup = card.querySelector('.flex.items-center.gap-1\\.5.min-w-0');
                                if (nameGroup) {
                                    const pill = document.createElement('span');
                                    pill.className = 'bd-sb-turn-pill';
                                    pill.textContent = 'Am Zug';
                                    nameGroup.appendChild(pill);
                                }
                            }
                        });
                    }
                };
            }

            // Zeitlinien-Karten bei Filmmusik um den deutschen Filmtitel ergänzen
            if (window.Game && typeof window.Game.renderTimeline === 'function') {
                const origTimeline = window.Game.renderTimeline.bind(window.Game);
                window.Game.renderTimeline = function () {
                    origTimeline();
                    const activePlayer = window.Game.players && window.Game.players[window.Game.activeIdx];
                    if (!activePlayer || !Array.isArray(activePlayer.timeline)) return;
                    const cardEls = document.querySelectorAll('#timeline-container .hit-card');
                    activePlayer.timeline.forEach((song, idx) => {
                        const film = getGermanFilmTitle(song);
                        const cardEl = cardEls[idx];
                        if (film && cardEl && !cardEl.querySelector('.bd-card-film')) {
                            const textWrap = cardEl.querySelector('.mt-4');
                            if (textWrap) {
                                const filmEl = document.createElement('div');
                                filmEl.className = 'bd-card-film';
                                filmEl.textContent = `🎬 ${film}`;
                                textWrap.appendChild(filmEl);
                            }
                        }
                    });
                };
            }

            // Knackige Auflösungs-Texte ("Volltreffer!" / "Daneben!"), kurzer Weiter-Button & deutscher Filmtitel
            if (window.Game && typeof window.Game.resolveTurn === 'function') {
                const origResolve = window.Game.resolveTurn.bind(window.Game);
                window.Game.resolveTurn = function (slotIdx, stealInfo) {
                    origResolve(slotIdx, stealInfo);
                    const revealBox = document.getElementById('reveal-box');
                    const verdictEl = document.getElementById('reveal-verdict');
                    const infoEl = document.getElementById('reveal-song-info');
                    const nextBtn = document.getElementById('btn-next-turn');

                    if (revealBox && verdictEl) {
                        revealBox.classList.remove('bd-reveal-success', 'bd-reveal-fail');
                        const raw = (verdictEl.textContent || '').toLowerCase();

                        if (raw.includes('volltreffer') || raw.includes('richtig')) {
                            verdictEl.textContent = raw.includes('toleranz') ? 'Volltreffer! (Toleranz)' : 'Volltreffer!';
                            revealBox.classList.add('bd-reveal-success');
                        } else if (raw.includes('geklaut')) {
                            verdictEl.textContent = '⚡ Geklaut!';
                        } else if (raw.includes('daneben')) {
                            verdictEl.textContent = raw.includes('beide') ? 'Beide daneben!' : 'Daneben!';
                            revealBox.classList.add('bd-reveal-fail');
                        }
                    }

                    // Kurzer Button-Text nach dem Raten
                    if (nextBtn) {
                        const txt = (nextBtn.textContent || '').trim();
                        if (txt.includes('Nächster Platz')) nextBtn.textContent = 'Nächster ➔';
                        else if (txt.includes('Ausgleichsrunde')) nextBtn.textContent = 'Ausgleich ➔';
                        else if (txt.includes('Stechen')) nextBtn.textContent = 'Stechen ➔';
                        else if (txt.includes('Siegerehrung')) nextBtn.textContent = 'Siegerehrung ➔';
                    }

                    // Deutscher Filmtitel bei Filmmusik in der Auflösung ergänzen
                    const song = window.Game.currentSong;
                    const film = getGermanFilmTitle(song);
                    if (film && infoEl && !infoEl.querySelector('.bd-film-badge')) {
                        const badge = document.createElement('span');
                        badge.className = 'bd-film-badge';
                        badge.textContent = `🎬 ${film}`;
                        infoEl.appendChild(badge);
                    }
                };
            }

            // Auch im Showdown-Ergebnis den deutschen Filmtitel anzeigen
            if (window.Showdown && typeof window.Showdown.reveal === 'function') {
                const origSdReveal = window.Showdown.reveal.bind(window.Showdown);
                window.Showdown.reveal = function () {
                    origSdReveal();
                    const film = getGermanFilmTitle(window.Showdown.song);
                    const heading = document.querySelector('#showdown-result > div:first-child');
                    if (film && heading && !heading.querySelector('.bd-film-badge')) {
                        const badge = document.createElement('span');
                        badge.className = 'bd-film-badge';
                        badge.textContent = `🎬 ${film}`;
                        heading.appendChild(badge);
                    }
                };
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
            injectAppleTouchIcon();
            injectStyles();
            injectAmbientAndConfetti();
            injectThemeSwitcher();
            enhanceSetupScreen();
            removeChristmasPack();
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