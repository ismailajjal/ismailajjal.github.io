(() => {
  const FRAME_COUNT = 149;
  const FOLDER_PATH = './compressedImages';
  const LERP_FACTOR = 0.085;

  const canvas = document.getElementById('animation-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const images = new Array(FRAME_COUNT);
  let targetProgress = 0;
  let currentProgress = 0;
  let lastRenderedIndex = -1;

  function getFrameUrl(index) {
    const frameNum = String(index + 1).padStart(3, '0');
    return `${FOLDER_PATH}/ezgif-frame-${frameNum}.png`;
  }

  function drawImageCover(img) {
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const isMobile = window.innerWidth <= 768;
    const scale = Math.max(cw / iw, ch / ih);
    const sw = iw * scale;
    const sh = ih * scale;
    const sx = (cw - sw) * 0.5;
    const sy = isMobile ? (ch - sh) * 0.22 : (ch - sh) * 0.5;

    ctx.drawImage(img, 0, 0, iw, ih, sx, sy, sw, sh);
  }

  function getBestAvailableFrame(targetIndex) {
    if (images[targetIndex] && images[targetIndex].complete && images[targetIndex].naturalWidth > 0) {
      return { img: images[targetIndex], index: targetIndex };
    }

    for (let offset = 1; offset < FRAME_COUNT; offset++) {
      const prev = targetIndex - offset;
      if (prev >= 0 && images[prev] && images[prev].complete && images[prev].naturalWidth > 0) {
        return { img: images[prev], index: prev };
      }
      const next = targetIndex + offset;
      if (next < FRAME_COUNT && images[next] && images[next].complete && images[next].naturalWidth > 0) {
        return { img: images[next], index: next };
      }
    }

    return null;
  }

  function renderFrame(index) {
    const best = getBestAvailableFrame(index);
    if (!best) return;

    drawImageCover(best.img);
    lastRenderedIndex = best.index;
  }

  function handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    if (lastRenderedIndex >= 0) {
      renderFrame(lastRenderedIndex);
    }
  }

  function updateScrollTarget() {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollHeight > 0) {
      targetProgress = Math.min(Math.max(window.scrollY / scrollHeight, 0), 1);
    } else {
      targetProgress = 0;
    }
  }

  function preloadImages() {
    const firstImg = new Image();
    firstImg.src = getFrameUrl(0);
    firstImg.onload = () => {
      images[0] = firstImg;
      handleResize();
      renderFrame(0);
    };

    for (let i = 1; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.src = getFrameUrl(i);
      img.onload = () => {
        images[i] = img;
        const currentTargetIndex = Math.min(
          FRAME_COUNT - 1,
          Math.max(0, Math.round(currentProgress * (FRAME_COUNT - 1)))
        );
        if (currentTargetIndex === i) {
          renderFrame(i);
        }
      };
    }
  }

  function tick() {
    const delta = targetProgress - currentProgress;

    if (Math.abs(delta) > 0.0001) {
      currentProgress += delta * LERP_FACTOR;
    } else {
      currentProgress = targetProgress;
    }

    const frameIndex = Math.min(
      FRAME_COUNT - 1,
      Math.max(0, Math.round(currentProgress * (FRAME_COUNT - 1)))
    );

    if (frameIndex !== lastRenderedIndex) {
      renderFrame(frameIndex);
    }

    requestAnimationFrame(tick);
  }

  // Mobile Menu Hamburger Toggle
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      mobileToggle.classList.toggle('active', isOpen);
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        mobileToggle.classList.remove('active');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Active navigation link tracking on scroll
  const sections = document.querySelectorAll('section[id], div[id="skills"]');

  function updateActiveNavLink() {
    let current = 'home';
    const scrollPos = window.scrollY + 250;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener('scroll', () => {
    updateScrollTarget();
    updateActiveNavLink();
  }, { passive: true });

  // ==========================================================================
  // Système Bilingue Dynamique FR / EN
  // ==========================================================================
  const translations = {
    fr: {
      nav_home: "Accueil",
      nav_about: "À propos",
      nav_skills: "Compétences",
      nav_projects: "Projets",
      nav_background: "Parcours",
      nav_contact: "Contact",
      btn_cv: "Télécharger CV",
      hero_role: "Stage PFE • Février 2027",
      hero_title: "Transformer les données<br>en solutions <span class='gradient-text'>d'IA</span><br>intelligentes.",
      hero_subtitle: "Je conçois des pipelines de données, des modèles prédictifs et des systèmes d'IA générative orientés production — de l'exploration jusqu'au déploiement.",
      hero_cta_projects: "Voir mes projets",
      hero_cta_contact: "Me contacter",
      badge_1_lbl: "FSDM Fès (2025 – Présent)",
      badge_2_lbl: "Projets IA, NLP &amp; Big Data",
      about_badge: "À propos de moi",
      about_desc: "Après une Licence en Ingénierie de Données et Développement Logiciel, je me spécialise en <strong>Master Machine Learning Avancé et Application (MLAA)</strong> à la FSDM Fès. Mon parcours allie ingénierie des données, modélisation statistique et conception d'applications intelligentes.",
      info_name_lbl: "Nom",
      info_loc_lbl: "Localisation",
      info_loc_val: "Al Hoceima / Fès, Maroc",
      info_email_lbl: "E-mail",
      info_avail_lbl: "Disponibilité PFE",
      info_avail_val: "Février 2027",
      about_cta: "Discuter d'un stage PFE",
      skills_badge: "Compétences Techniques",
      sk_cat_1: "Langages",
      sk_cat_2: "ML / Deep Learning",
      sk_cat_3: "NLP / GenAI",
      sk_cat_4: "Big Data &amp; Data Science",
      sk_cat_5: "Bases de données",
      sk_cat_6: "Développement, BI &amp; Cloud",
      projects_badge: "Projets Sélectionnés",
      projects_github: "Voir mon profil GitHub",
      p1_metric: "F1 Macro : 95,32%",
      p1_title: "Plateforme intelligente de recherche et d'analyse juridique",
      p1_desc: "Recherche et classification sur un corpus de 730 arrêts de la Cour de Cassation marocaine (TF-IDF, annotation BIO NER à <strong>95,32% F1 Macro</strong>) et assistant RAG hybride générant des réponses sourcées.",
      p2_metric: "LSTM R² : 0,9984",
      p2_title: "Prédiction du marché de l'or par Deep Learning",
      p2_desc: "Pipeline Batch de traitement de données financières avec Databricks, Spark, Delta Lake et AWS S3 orchestré par Airflow. Comparaison LSTM, GRU &amp; Transformer atteignant un <strong>R² de 0,9984</strong> sous Power BI.",
      p3_metric: "LLM Locaux Ollama",
      p3_title: "Assistant intelligent pour l'interrogation de documents",
      p3_desc: "Assistant conversationnel inspiré de NotebookLM conçu avec LangChain et ChromaDB, intégrant des LLM locaux via Ollama pour générer des réponses sourcées sur interface Streamlit.",
      p5_metric: "Accuracy : 97,4%",
      p5_title: "Détection de Phishing par Machine Learning",
      p5_desc: "Traitement d'un dataset équilibré de 11 430 URLs et extraction de 87 caractéristiques structurelles. Benchmark de 8 modèles de classification où XGBoost atteint <strong>97,4% d'Accuracy</strong> et 97,35% de Recall.",
      p6_metric: "OLAP · DAX / MDX",
      p6_title: "Data Warehouse Ventes (BI End-to-End)",
      p6_desc: "Mise en place d'un processus ETL complet entre les bases de données sources et un Data Warehouse sous SSIS, modélisation OLAP en schéma en étoile avec SSAS et création d'un tableau de bord interactif Power BI (DAX / MDX).",
      p4_metric: "Compétitions ML",
      p4_title: "Compétitions Machine Learning",
      p4_bullets: "<li><strong>OTTO — Recommender System (Kaggle) :</strong> modèle Transformer causal multitâche (clic, panier, commande) atteignant un <strong>Recall@20 de 0,48935</strong> (score officiel Kaggle : 0,48905).</li><li><strong>MM CTR — Click-Through Rate Prediction (Codabench) :</strong> architecture hybride combinant Transformer avec Target Attention, CNN et MLP avec SENet atteignant un <strong>ROC-AUC de 0,8933</strong>.</li>",
      edu_badge: "Formation",
      t1_date: "2025 – Présent",
      t1_title: "Master — Machine Learning Avancé et Application",
      t1_sub: "Faculté des Sciences Dhar El Mahraz (FSDM), Fès",
      t3_title: "Licence — Ingénierie de Données et Développement Logiciel",
      t3_sub: "Faculté des Sciences et Techniques (FSTH), Al Hoceima",
      t4_title: "DEUST — Mathématiques, Informatique et Physique (MIP)",
      t4_sub: "Faculté des Sciences et Techniques (FSTH), Al Hoceima",
      exp_badge: "Expérience Professionnelle",
      t2_date: "Juin – Sept. 2025 • Stage",
      t2_title: "Agent de Collecte et Analyse de Données",
      t2_company: "ADIL Logistique Maritime (sous-traitant Armas Trasmediterranea), Port d'Al Hoceima",
      t2_bullets: "<li>Collecte, structuration et préparation des données de trafic maritime (passagers, véhicules et remorques).</li><li>Analyse des données avec Excel et Python et création de tableaux de bord Power BI pour le suivi des KPI.</li>",
      pub_badge: "Contribution &amp; Veille Technologique",
      pub_tag: "Article Technique Dev.to",
      pub_desc: "Guide pratique sur l'utilisation de Claude Code avec un modèle de langage local open-source via Ollama.",
      pub_link: "Lire l'article sur Dev.to",
      contact_badge: "Collaborons Ensemble",
      contact_desc: "Vous recherchez un stagiaire <strong>PFE à partir de février 2027</strong> en Intelligence Artificielle, Data Science ou Data Engineering ? N'hésitez pas à me contacter !",
      c_email_lbl: "E-mail",
      c_phone_lbl: "Téléphone",
      c_loc_lbl: "Localisation",
      c_loc_val: "Al Hoceima / Fès, Maroc (Mobile)",
      c_avail_lbl: "Disponibilité",
      c_avail_val: "Stage PFE — Février 2027",
      form_name: "Votre nom",
      form_email: "Votre e-mail",
      form_subject: "Objet (ex. Opportunité de stage PFE)",
      form_message: "Votre message...",
      form_submit: "Envoyer le message",
      footer_copy: "© 2026 Ismail Ajjal. Tous droits réservés."
    },
    en: {
      nav_home: "Home",
      nav_about: "About",
      nav_skills: "Skills",
      nav_projects: "Projects",
      nav_background: "Background",
      nav_contact: "Contact",
      btn_cv: "Download CV",
      hero_role: "PFE Internship • February 2027",
      hero_title: "Turning raw data<br>into intelligent <span class='gradient-text'>AI</span><br>solutions.",
      hero_subtitle: "Building end-to-end data pipelines, predictive models, and production-ready Generative AI systems — from raw data exploration to deployment.",
      hero_cta_projects: "Explore Projects",
      hero_cta_contact: "Contact Me",
      badge_1_lbl: "FSDM Fes (2025 – Present)",
      badge_2_lbl: "AI, NLP &amp; Big Data Projects",
      about_badge: "About Me",
      about_desc: "Following a Bachelor's degree in Data Engineering &amp; Software Development, I am pursuing a <strong>Master's in Advanced Machine Learning &amp; Applications (MLAA)</strong> at FSDM Fes. My work bridges data engineering, statistical modeling, and applied AI systems.",
      info_name_lbl: "Name",
      info_loc_lbl: "Location",
      info_loc_val: "Al Hoceima / Fes, Morocco",
      info_email_lbl: "Email",
      info_avail_lbl: "PFE Availability",
      info_avail_val: "February 2027",
      about_cta: "Discuss a PFE Internship",
      skills_badge: "Technical Skills",
      sk_cat_1: "Languages",
      sk_cat_2: "ML / Deep Learning",
      sk_cat_3: "NLP / GenAI",
      sk_cat_4: "Big Data &amp; Data Science",
      sk_cat_5: "Databases",
      sk_cat_6: "Development, BI &amp; Cloud",
      projects_badge: "Selected Projects",
      projects_github: "Explore GitHub Profile",
      p1_metric: "Macro F1: 95.32%",
      p1_title: "Intelligent Legal Search & Analysis Platform",
      p1_desc: "Search and classification across 730 Moroccan Court of Cassation rulings (TF-IDF, BIO NER annotation at <strong>95.32% Macro F1</strong>) and a hybrid RAG assistant generating source-grounded answers.",
      p2_metric: "LSTM R²: 0.9984",
      p2_title: "Gold Market Prediction with Deep Learning",
      p2_desc: "Batch financial data pipeline built with Databricks, Spark, Delta Lake, and AWS S3 orchestrated by Airflow. Evaluated LSTM, GRU &amp; Transformer models achieving <strong>R² = 0.9984</strong> with Power BI dashboards.",
      p3_metric: "Local Ollama LLMs",
      p3_title: "Intelligent Document Q&A Assistant",
      p3_desc: "NotebookLM-inspired conversational assistant built with LangChain and ChromaDB, integrating local LLMs via Ollama to generate source-grounded answers on a Streamlit UI.",
      p5_metric: "Accuracy: 97.4%",
      p5_title: "Phishing Detection via Machine Learning",
      p5_desc: "Processed a balanced dataset of 11,430 URLs and extracted 87 structural features. Benchmarked 8 classification models where XGBoost achieved <strong>97.4% Accuracy</strong> and 97.35% Recall.",
      p6_metric: "OLAP · DAX / MDX",
      p6_title: "Sales Data Warehouse (End-to-End BI)",
      p6_desc: "Built an end-to-end ETL pipeline from source databases to a Data Warehouse using SSIS, star-schema OLAP modeling in SSAS, and an interactive Power BI KPI dashboard (DAX / MDX).",
      p4_metric: "ML Competitions",
      p4_title: "Machine Learning Competitions",
      p4_bullets: "<li><strong>OTTO — Recommender System (Kaggle):</strong> multi-task causal Transformer model (clicks, carts, orders) achieving <strong>Recall@20 of 0.48935</strong> (official Kaggle score: 0.48905).</li><li><strong>MM CTR — Click-Through Rate Prediction (Codabench):</strong> hybrid architecture combining Transformer with Target Attention, CNN, and MLP with SENet achieving <strong>ROC-AUC of 0.8933</strong>.</li>",
      edu_badge: "Education",
      t1_date: "2025 – Present",
      t1_title: "Master's — Advanced Machine Learning &amp; Applications",
      t1_sub: "Faculty of Sciences Dhar El Mahraz (FSDM), Fes",
      t3_title: "Bachelor's — Data Engineering &amp; Software Development",
      t3_sub: "Faculty of Sciences and Techniques (FSTH), Al Hoceima",
      t4_title: "DEUST — Mathematics, Computer Science &amp; Physics (MIP)",
      t4_sub: "Faculty of Sciences and Techniques (FSTH), Al Hoceima",
      exp_badge: "Professional Experience",
      t2_date: "June – Sept. 2025 • Internship",
      t2_title: "Data Collection &amp; Analysis Intern",
      t2_company: "ADIL Maritime Logistics (Armas Trasmediterranea subcontractor), Port of Al Hoceima",
      t2_bullets: "<li>Collected, structured, and prepared maritime traffic data (passengers, vehicles, and trailers).</li><li>Analyzed data using Excel and Python and built Power BI dashboards to monitor key KPIs.</li>",
      pub_badge: "Contribution &amp; Tech Watch",
      pub_tag: "Dev.to Technical Article",
      pub_desc: "Practical guide on running Claude Code with a local open-source LLM via Ollama.",
      pub_link: "Read Article on Dev.to",
      contact_badge: "Let's Work Together",
      contact_desc: "Looking for a <strong>PFE intern starting February 2027</strong> in Artificial Intelligence, Data Science, or Data Engineering? Feel free to reach out!",
      c_email_lbl: "Email",
      c_phone_lbl: "Phone",
      c_loc_lbl: "Location",
      c_loc_val: "Al Hoceima / Fes, Morocco (Relocatable)",
      c_avail_lbl: "Availability",
      c_avail_val: "PFE Internship — February 2027",
      form_name: "Your Name",
      form_email: "Your Email",
      form_subject: "Subject (e.g., PFE Internship Opportunity)",
      form_message: "Your Message...",
      form_submit: "Send Message",
      footer_copy: "© 2026 Ismail Ajjal. All rights reserved."
    }
  };

  function setLanguage(lang) {
    const dict = translations[lang] || translations.fr;
    document.documentElement.lang = lang;
    localStorage.setItem("portfolio_lang", lang);

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.innerHTML = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) {
        el.setAttribute("placeholder", dict[key]);
      }
    });

    document.querySelectorAll(".lang-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });
  }

  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      setLanguage(btn.getAttribute("data-lang"));
    });
  });

  const savedLang = localStorage.getItem("portfolio_lang") || "fr";
  setLanguage(savedLang);

  // Init
  handleResize();
  preloadImages();
  updateScrollTarget();
  currentProgress = targetProgress;
  requestAnimationFrame(tick);
})();
