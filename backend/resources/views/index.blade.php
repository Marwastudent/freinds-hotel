<!DOCTYPE html>
<html lang="fr" dir="ltr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Atlas Glow — Cosmétiques Naturels du Maroc</title>
    <meta name="description" content="Rituels de beauté marocains ancestraux : huile d'argan bio, eau de rose de Damas, savon noir beldi, ghassoul de l'Atlas.">

    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">

    <style>
        /* ═══════════ RESET & BASE ═══════════ */
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body {
            font-family: 'Inter', system-ui, sans-serif;
            background: #faf8f5;
            color: #1c1917;
            line-height: 1.6;
            overflow-x: hidden;
        }

        /* ═══════════ VARIABLES ═══════════ */
        :root {
            --amber-500: #f59e0b;
            --amber-600: #d97706;
            --amber-700: #b45309;
            --emerald-500: #10b981;
            --stone-900: #1c1917;
            --stone-800: #292524;
            --stone-600: #57534e;
            --stone-500: #78716c;
            --stone-400: #a8a29e;
            --stone-200: #e7e5e4;
            --stone-100: #f5f5f4;
            --bg: #faf8f5;
            --white: #ffffff;
        }

        .font-serif { font-family: 'Cormorant Garamond', serif; }

        /* ═══════════ UTILITIES ═══════════ */
        .container { max-width: 1280px; margin: 0 auto; padding: 0 1rem; }
        .btn {
            display: inline-flex; align-items: center; gap: 8px;
            padding: 14px 32px; border-radius: 999px; font-size: 14px;
            font-weight: 700; cursor: pointer; border: none;
            transition: all 0.3s ease; text-decoration: none;
        }
        .btn-primary { background: var(--stone-900); color: white; }
        .btn-primary:hover { background: var(--stone-800); transform: translateY(-2px); box-shadow: 0 10px 25px rgba(0,0,0,0.15); }
        .btn-outline { background: transparent; color: var(--stone-900); border: 2px solid var(--stone-200); }
        .btn-outline:hover { background: white; }
        .btn-amber { background: var(--amber-600); color: white; }
        .btn-amber:hover { background: var(--amber-500); }

        .text-amber { color: var(--amber-600); }
        .text-stone { color: var(--stone-500); }
        .text-white { color: white; }

        .grid { display: grid; gap: 24px; }
        .grid-2 { grid-template-columns: repeat(2, 1fr); }
        .grid-3 { grid-template-columns: repeat(3, 1fr); }
        .grid-4 { grid-template-columns: repeat(4, 1fr); }
        @media (max-width: 768px) { .grid-2, .grid-3, .grid-4 { grid-template-columns: 1fr; } }
        @media (min-width: 768px) and (max-width: 1024px) { .grid-4 { grid-template-columns: repeat(2, 1fr); } }

        /* ═══════════ SCROLL PROGRESS ═══════════ */
        #scroll-progress {
            position: fixed; top: 0; left: 0; height: 3px; z-index: 100;
            background: linear-gradient(90deg, var(--amber-500), var(--emerald-500), var(--amber-500));
            transition: width 0.1s; width: 0;
        }

        /* ═══════════ HEADER ═══════════ */
        header {
            position: fixed; top: 0; left: 0; right: 0; z-index: 50;
            transition: all 0.5s ease;
            background: transparent;
        }
        header.scrolled {
            background: rgba(255,255,255,0.95);
            backdrop-filter: blur(20px);
            box-shadow: 0 1px 3px rgba(0,0,0,0.08);
            border-bottom: 1px solid rgba(0,0,0,0.05);
        }
        .header-inner {
            display: flex; align-items: center; justify-content: space-between;
            height: 80px;
        }
        .logo { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .logo-circle {
            width: 36px; height: 36px; border-radius: 50%;
            background: linear-gradient(135deg, var(--amber-500), #ea580c);
            display: flex; align-items: center; justify-content: center;
            color: white; font-weight: 700; font-size: 13px;
        }
        .logo-text { font-family: 'Cormorant Garamond', serif; font-size: 24px; font-weight: 600; color: white; transition: color 0.3s; }
        header.scrolled .logo-text { color: var(--stone-900); }
        header.scrolled .logo-circle { background: linear-gradient(135deg, var(--amber-500), #ea580c); }

        nav { display: flex; align-items: center; gap: 32px; }
        nav a {
            font-size: 14px; font-weight: 500; text-decoration: none;
            color: rgba(255,255,255,0.7); transition: color 0.3s;
        }
        nav a:hover, nav a.active { color: white; }
        header.scrolled nav a { color: var(--stone-500); }
        header.scrolled nav a:hover, header.scrolled nav a.active { color: var(--stone-900); }

        .header-actions { display: flex; align-items: center; gap: 8px; }
        .header-actions button, .header-actions a {
            padding: 10px; border-radius: 50%; border: none; cursor: pointer;
            background: none; color: rgba(255,255,255,0.8); transition: all 0.3s; font-size: 18px;
            text-decoration: none;
        }
        .header-actions button:hover, .header-actions a:hover { color: white; background: rgba(255,255,255,0.1); }
        header.scrolled .header-actions button,
        header.scrolled .header-actions a { color: var(--stone-600); }
        header.scrolled .header-actions button:hover,
        header.scrolled .header-actions a:hover { color: var(--stone-900); background: var(--stone-100); }

        /* ═══════════ HERO ═══════════ */
        .hero {
            min-height: 100vh; position: relative; display: flex;
            align-items: center; justify-content: center; overflow: hidden;
        }
        .hero-bg {
            position: absolute; inset: 0;
            background: url('https://images.pexels.com/photos/5244567/pexels-photo-5244567.png?auto=compress&cs=tinysrgb&w=1920') center/cover;
            transform: scale(1.1); will-change: transform;
        }
        .hero-overlay { position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,0.55), rgba(0,0,0,0.4), rgba(0,0,0,0.65)); }
        .hero-content { position: relative; z-index: 10; text-align: center; padding: 2rem; max-width: 800px; }
        .hero-badge {
            display: inline-flex; align-items: center; gap: 8px;
            padding: 10px 20px; border-radius: 999px;
            background: rgba(255,255,255,0.12); backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.18);
            color: rgba(255,255,255,0.9); font-size: 14px; font-weight: 500;
            margin-bottom: 24px;
        }
        .hero h1 {
            font-family: 'Cormorant Garamond', serif;
            font-size: clamp(48px, 8vw, 96px); font-weight: 600;
            color: white; line-height: 1.05; margin-bottom: 20px;
        }
        .hero h1 span {
            background: linear-gradient(90deg, #fbbf24, #f59e0b, #ea580c);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .hero p { font-size: 18px; color: rgba(255,255,255,0.7); max-width: 600px; margin: 0 auto 32px; }
        .hero-btns { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }

        /* ═══════════ PARALLAX SECTION ═══════════ */
        .parallax-section {
            position: relative; overflow: hidden;
            padding: 120px 0;
        }
        .parallax-section .parallax-bg {
            position: absolute; inset: -10% 0; height: 120%;
            background-size: cover; background-position: center;
            will-change: transform;
        }
        .parallax-section .overlay {
            position: absolute; inset: 0;
            background: linear-gradient(135deg, rgba(28,25,23,0.75), rgba(28,25,23,0.6));
        }
        .parallax-section .content { position: relative; z-index: 10; }

        /* ═══════════ PRODUCT CARD ═══════════ */
        .product-card {
            background: white; border-radius: 24px; overflow: hidden;
            border: 1px solid var(--stone-100); transition: all 0.5s;
            cursor: pointer;
        }
        .product-card:hover { transform: translateY(-8px); box-shadow: 0 20px 40px rgba(0,0,0,0.08); }
        .product-card .card-img { position: relative; aspect-ratio: 4/5; overflow: hidden; }
        .product-card .card-img img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s; }
        .product-card:hover .card-img img { transform: scale(1.1); }
        .product-card .card-badge {
            position: absolute; top: 12px; left: 12px;
            padding: 6px 14px; border-radius: 999px;
            font-size: 11px; font-weight: 700; color: white;
            background: linear-gradient(135deg, var(--amber-500), #ea580c);
        }
        .product-card .card-body { padding: 20px; }
        .product-card .card-cat { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: var(--amber-600); margin-bottom: 6px; }
        .product-card .card-title { font-weight: 600; font-size: 14px; color: var(--stone-900); margin-bottom: 8px; }
        .product-card .card-stars { color: #fbbf24; font-size: 12px; margin-bottom: 8px; }
        .product-card .card-price { font-size: 20px; font-weight: 700; color: var(--stone-900); }
        .product-card .card-price del { font-size: 14px; color: var(--stone-400); margin-left: 8px; }

        /* ═══════════ SECTIONS ═══════════ */
        .section { padding: 96px 0; }
        .section-title { font-family: 'Cormorant Garamond', serif; font-size: 40px; font-weight: 600; color: var(--stone-900); margin-bottom: 8px; }
        .section-sub { color: var(--stone-500); margin-bottom: 48px; }
        .section-label { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 3px; color: var(--amber-600); margin-bottom: 8px; }
        .section-line { width: 60px; height: 2px; background: var(--amber-500); margin: 16px auto; border-radius: 999px; }

        /* ═══════════ FEATURES ═══════════ */
        .feature { display: flex; align-items: flex-start; gap: 16px; }
        .feature-icon {
            width: 48px; height: 48px; border-radius: 16px; flex-shrink: 0;
            display: flex; align-items: center; justify-content: center;
            font-size: 22px; color: white;
            background: linear-gradient(135deg, var(--amber-500), #ea580c);
        }
        .feature h4 { font-size: 14px; font-weight: 700; color: var(--stone-900); }
        .feature p { font-size: 12px; color: var(--stone-500); }

        /* ═══════════ TESTIMONIALS ═══════════ */
        .testimonial {
            background: white; border-radius: 24px; padding: 32px;
            border: 1px solid var(--stone-100); transition: all 0.5s;
        }
        .testimonial:hover { box-shadow: 0 15px 30px rgba(0,0,0,0.06); transform: translateY(-4px); }
        .testimonial .quote { font-size: 14px; color: var(--stone-600); font-style: italic; line-height: 1.7; margin-bottom: 20px; }
        .testimonial .author { display: flex; align-items: center; gap: 12px; }
        .testimonial .avatar {
            width: 44px; height: 44px; border-radius: 50%;
            background: linear-gradient(135deg, var(--amber-500), #ea580c);
            display: flex; align-items: center; justify-content: center;
            color: white; font-weight: 700;
        }

        /* ═══════════ FOOTER ═══════════ */
        footer { background: var(--stone-900); color: var(--stone-400); padding: 80px 0 32px; }
        footer h4 { color: white; font-size: 13px; text-transform: uppercase; letter-spacing: 2px; font-weight: 700; margin-bottom: 20px; }
        footer a { color: var(--stone-400); text-decoration: none; font-size: 14px; transition: color 0.3s; }
        footer a:hover { color: var(--amber-500); }
        footer ul { list-style: none; }
        footer ul li { margin-bottom: 12px; }
        .footer-bottom { border-top: 1px solid var(--stone-800); margin-top: 48px; padding-top: 24px; text-align: center; font-size: 12px; }

        /* ═══════════ WHATSAPP BUTTON ═══════════ */
        .whatsapp-btn {
            position: fixed; bottom: 24px; right: 24px; z-index: 50;
            width: 56px; height: 56px; border-radius: 50%;
            background: linear-gradient(135deg, #25d366, #128c7e);
            box-shadow: 0 4px 20px rgba(37,211,102,0.3);
            display: flex; align-items: center; justify-content: center;
            color: white; font-size: 28px; text-decoration: none;
            transition: transform 0.3s; cursor: pointer; border: none;
        }
        .whatsapp-btn:hover { transform: scale(1.1); }

        /* ═══════════ ANIMATIONS ═══════════ */
        .fade-up { opacity: 0; transform: translateY(40px); transition: all 0.8s cubic-bezier(0.22,1,0.36,1); }
        .fade-up.visible { opacity: 1; transform: translateY(0); }

        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        .float { animation: float 5s ease-in-out infinite; }

        @media (max-width: 768px) {
            nav { display: none; }
            .hero h1 { font-size: 40px; }
            .section-title { font-size: 28px; }
        }
    </style>
</head>
<body>

    <!-- Scroll Progress -->
    <div id="scroll-progress"></div>

    <!-- Header -->
    <header id="header">
        <div class="container">
            <div class="header-inner">
                <a href="/" class="logo">
                    <div class="logo-circle">AG</div>
                    <span class="logo-text">Atlas Glow</span>
                </a>
                <nav>
                    <a href="/" class="active">Accueil</a>
                    <a href="/boutique">Boutique</a>
                    <a href="/quiz">Quiz Beauté</a>
                    <a href="/contact">Contact</a>
                </nav>
                <div class="header-actions">
                    <button title="Rechercher">🔍</button>
                    <a href="/favoris" title="Favoris">❤️</a>
                    <a href="/panier" title="Panier">🛒</a>
                    <a href="/connexion" title="Compte">👤</a>
                </div>
            </div>
        </div>
    </header>

    <!-- Hero -->
    <section class="hero">
        <div class="hero-bg" id="hero-bg"></div>
        <div class="hero-overlay"></div>
        <div class="hero-content">
            <div class="hero-badge">✨ Cosmétiques Naturels du Maroc 🇲🇦</div>
            <h1>L'Or Vert<br><span>du Maroc</span></h1>
            <p>Rituels de beauté ancestraux réinventés par la science. Huile d'argan, eau de rose, ghassoul — les trésors de l'Atlas livrés chez vous depuis Tanger.</p>
            <div class="hero-btns">
                <a href="/boutique" class="btn btn-primary">Découvrir →</a>
                <a href="#produits" class="btn btn-outline" style="color:white;border-color:rgba(255,255,255,0.3)">Explorer la Collection</a>
            </div>
        </div>
    </section>

    <!-- Features -->
    <section style="background:white;border-bottom:1px solid #f5f5f4;padding:40px 0">
        <div class="container">
            <div class="grid grid-4">
                <div class="feature"><div class="feature-icon">🚚</div><div><h4>Livraison Maroc</h4><p>Partout au Maroc</p></div></div>
                <div class="feature"><div class="feature-icon">🔒</div><div><h4>Paiement Sécurisé</h4><p>100% protégé</p></div></div>
                <div class="feature"><div class="feature-icon">🌿</div><div><h4>Beauté Naturelle</h4><p>Ingrédients bio</p></div></div>
                <div class="feature"><div class="feature-icon">✨</div><div><h4>Qualité Premium</h4><p>Fait à la main</p></div></div>
            </div>
        </div>
    </section>

    <!-- Products -->
    <section class="section" id="produits">
        <div class="container">
            <div style="text-align:center" class="fade-up">
                <div class="section-label">Nos Produits</div>
                <h2 class="section-title">Trésors du Maroc</h2>
                <div class="section-line"></div>
                <p class="section-sub">Des cosmétiques naturels inspirés des rituels ancestraux</p>
            </div>
            <div class="grid grid-4" id="products-grid">
                <!-- Products loaded via JavaScript / API -->
            </div>
        </div>
    </section>

    <!-- Parallax Banner -->
    <section class="parallax-section">
        <div class="parallax-bg" id="parallax-ritual" style="background-image:url('https://images.pexels.com/photos/7175386/pexels-photo-7175386.jpeg?auto=compress&cs=tinysrgb&w=1920')"></div>
        <div class="overlay"></div>
        <div class="content" style="text-align:center;color:white">
            <div class="container">
                <div class="section-label" style="color:#fbbf24">Le Rituel</div>
                <h2 class="section-title" style="color:white;font-size:clamp(32px,5vw,56px)">Transformez Votre<br>Routine Beauté</h2>
                <p style="color:rgba(255,255,255,0.7);max-width:600px;margin:20px auto 32px;font-size:18px">
                    Du hammam traditionnel à votre salle de bain — vivez l'expérience ancestrale marocaine.
                </p>
                <a href="/boutique" class="btn" style="background:white;color:#1c1917">Découvrir nos Coffrets</a>
            </div>
        </div>
    </section>

    <!-- Testimonials -->
    <section class="section" style="background:white">
        <div class="container">
            <div style="text-align:center" class="fade-up">
                <div class="section-label">Témoignages</div>
                <h2 class="section-title">Ce que disent nos clientes</h2>
                <div class="section-line"></div>
            </div>
            <div class="grid grid-3" style="margin-top:48px">
                <div class="testimonial fade-up">
                    <div style="color:#fbbf24;margin-bottom:12px">★★★★★</div>
                    <p class="quote">"L'huile d'argan Atlas Glow est incroyable ! Ma peau n'a jamais été aussi douce et lumineuse. Qualité 100% marocaine !"</p>
                    <div class="author"><div class="avatar">F</div><div><strong style="color:#1c1917;font-size:14px">Fatima Z.</strong><br><span style="font-size:12px;color:#d97706">Cliente fidèle</span></div></div>
                </div>
                <div class="testimonial fade-up">
                    <div style="color:#fbbf24;margin-bottom:12px">★★★★★</div>
                    <p class="quote">"Le coffret hammam est une merveille ! J'ai l'impression d'être au hammam traditionnel chez moi. Merci Soukaina !"</p>
                    <div class="author"><div class="avatar">A</div><div><strong style="color:#1c1917;font-size:14px">Amina B.</strong><br><span style="font-size:12px;color:#d97706">Vérifiée</span></div></div>
                </div>
                <div class="testimonial fade-up">
                    <div style="color:#fbbf24;margin-bottom:12px">★★★★★</div>
                    <p class="quote">"L'huile de figue de barbarie a transformé ma peau. Les rides autour des yeux ont diminué. Un vrai miracle marocain !"</p>
                    <div class="author"><div class="avatar">K</div><div><strong style="color:#1c1917;font-size:14px">Khadija E.</strong><br><span style="font-size:12px;color:#d97706">Experte skincare</span></div></div>
                </div>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer>
        <div class="container">
            <div class="grid grid-4">
                <div>
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">
                        <div class="logo-circle">AG</div>
                        <span style="font-family:'Cormorant Garamond';font-size:22px;color:white;font-weight:600">Atlas Glow</span>
                    </div>
                    <p style="font-size:14px;line-height:1.7">Cosmétiques naturels 100% marocains. Depuis Tanger 🇲🇦</p>
                    <div style="margin-top:16px;display:flex;gap:8px">
                        <a href="https://www.instagram.com/atlasglowbysoukaina" target="_blank" style="width:36px;height:36px;border-radius:10px;background:#292524;display:flex;align-items:center;justify-content:center;color:white;font-size:14px">IG</a>
                        <a href="#" style="width:36px;height:36px;border-radius:10px;background:#292524;display:flex;align-items:center;justify-content:center;color:white;font-size:14px">FB</a>
                        <a href="#" style="width:36px;height:36px;border-radius:10px;background:#292524;display:flex;align-items:center;justify-content:center;color:white;font-size:14px">TT</a>
                    </div>
                </div>
                <div>
                    <h4>Liens Rapides</h4>
                    <ul><li><a href="/">Accueil</a></li><li><a href="/boutique">Boutique</a></li><li><a href="/quiz">Quiz Beauté</a></li><li><a href="/contact">Contact</a></li></ul>
                </div>
                <div>
                    <h4>Catégories</h4>
                    <ul><li><a href="#">Huiles</a></li><li><a href="#">Savons</a></li><li><a href="#">Hammam</a></li><li><a href="#">Soins Visage</a></li><li><a href="#">Coffrets</a></li></ul>
                </div>
                <div>
                    <h4>Contact</h4>
                    <ul>
                        <li>📍 Tanger, Maroc</li>
                        <li>📞 +212 6 00 00 00 00</li>
                        <li>✉️ contact@atlasglow.ma</li>
                        <li style="margin-top:12px"><a href="https://www.instagram.com/atlasglowbysoukaina" target="_blank" style="color:#d97706">@atlasglowbysoukaina</a></li>
                    </ul>
                </div>
            </div>
            <div class="footer-bottom">
                <p>© 2025 Atlas Glow by Soukaina. Tous droits réservés.</p>
            </div>
        </div>
    </footer>

    <!-- WhatsApp Button -->
    <a href="https://wa.me/212600000000?text=Bonjour ! Je suis intéressé(e) par vos produits Atlas Glow." target="_blank" class="whatsapp-btn" title="Contactez-nous sur WhatsApp">
        💬
    </a>

    <!-- JavaScript -->
    <script>
        // ═══════════ SCROLL PROGRESS ═══════════
        window.addEventListener('scroll', function() {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (scrollTop / docHeight) * 100;
            document.getElementById('scroll-progress').style.width = progress + '%';
        });

        // ═══════════ HEADER SCROLL ═══════════
        window.addEventListener('scroll', function() {
            const header = document.getElementById('header');
            if (window.scrollY > 80) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });

        // ═══════════ PARALLAX ═══════════
        window.addEventListener('scroll', function() {
            const scrollY = window.scrollY;
            const heroBg = document.getElementById('hero-bg');
            const ritualBg = document.getElementById('parallax-ritual');

            if (heroBg) heroBg.style.transform = 'scale(1.1) translateY(' + (scrollY * 0.3) + 'px)';
            if (ritualBg) {
                const rect = ritualBg.parentElement.getBoundingClientRect();
                const offset = (window.innerHeight - rect.top) * 0.2;
                ritualBg.style.transform = 'translateY(' + (-offset) + 'px)';
            }
        });

        // ═══════════ SCROLL REVEAL ═══════════
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.15 });

        document.querySelectorAll('.fade-up').forEach(function(el) {
            observer.observe(el);
        });

        // ═══════════ LOAD PRODUCTS FROM API ═══════════
        const API_URL = '/api';

        async function loadProducts() {
            try {
                const response = await fetch(API_URL + '/products');
                const data = await response.json();
                const products = data.data || data;
                renderProducts(products);
            } catch (error) {
                // Fallback: show demo products
                renderDemoProducts();
            }
        }

        function renderProducts(products) {
            const grid = document.getElementById('products-grid');
            grid.innerHTML = products.slice(0, 8).map(function(p) {
                return `
                    <div class="product-card fade-up" onclick="window.location='/produit/${p.id}'">
                        <div class="card-img">
                            <img src="${p.image}" alt="${p.name}" loading="lazy">
                            ${p.badge ? '<div class="card-badge">' + p.badge + '</div>' : ''}
                        </div>
                        <div class="card-body">
                            <div class="card-cat">${p.category ? p.category.name : ''}</div>
                            <div class="card-title">${p.name}</div>
                            <div class="card-stars">★★★★★ <span style="color:#a8a29e;font-size:11px">(${p.review_count})</span></div>
                            <div class="card-price">
                                ${p.price} DH
                                ${p.original_price ? '<del>' + p.original_price + ' DH</del>' : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

            // Re-observe new elements
            document.querySelectorAll('.fade-up:not(.visible)').forEach(function(el) {
                observer.observe(el);
            });
        }

        function renderDemoProducts() {
            const demo = [
                { id:1, name:"Huile d'Argan Bio", price:149, original_price:189, badge:"Bestseller", review_count:342, category:{name:"Huiles"}, image:"https://images.pexels.com/photos/5244567/pexels-photo-5244567.png?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
                { id:2, name:"Eau de Rose de Damas", price:79, badge:null, review_count:287, category:{name:"Soins Visage"}, image:"https://images.pexels.com/photos/7796812/pexels-photo-7796812.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
                { id:3, name:"Savon Noir Beldi", price:59, badge:"Traditionnel", review_count:198, category:{name:"Savons"}, image:"https://images.pexels.com/photos/7175389/pexels-photo-7175389.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
                { id:4, name:"Ghassoul de l'Atlas", price:49, badge:null, review_count:156, category:{name:"Hammam"}, image:"https://images.pexels.com/photos/7175383/pexels-photo-7175383.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
                { id:5, name:"Huile Figue de Barbarie", price:249, original_price:299, badge:"Premium", review_count:189, category:{name:"Huiles"}, image:"https://images.pexels.com/photos/7796985/pexels-photo-7796985.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
                { id:6, name:"Savon au Nila Bleu", price:69, badge:"Nouveau", review_count:134, category:{name:"Savons"}, image:"https://images.pexels.com/photos/31517861/pexels-photo-31517861.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
                { id:7, name:"Sérum au Safran", price:179, badge:"Luxe", review_count:98, category:{name:"Soins Visage"}, image:"https://images.pexels.com/photos/10110225/pexels-photo-10110225.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
                { id:8, name:"Coffret Rituel Hammam", price:199, original_price:259, badge:"Coffret", review_count:312, category:{name:"Coffrets"}, image:"https://images.pexels.com/photos/9909784/pexels-photo-9909784.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
            ];
            renderProducts(demo);
        }

        // Init
        loadProducts();
    </script>
</body>
</html>
