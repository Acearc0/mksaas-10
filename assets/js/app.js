/*
 * LeTianArt single-page interactions and localizations.
 * Plain JavaScript only: no framework, API, database, analytics, or third-party script.
 */
(function () {
  'use strict';

  var STORAGE_THEME = 'letianart-theme';
  var STORAGE_LANG = 'letianart-lang';

  var messages = {
    en: {
      meta: {
        title: 'LeTianArt - The Best Wheat Straw Paintings',
        description:
          'LeTianArt is the best Wheat Straw Paintings. Create beautiful wheat straw paintings with AI'
      },
      ui: {
        skip: 'Skip to content',
        primaryNav: 'Primary',
        mobileNav: 'Mobile',
        footerNav: 'Footer',
        themeToLight: 'Switch to light theme',
        themeToDark: 'Switch to dark theme',
        languageToZh: 'Switch language to Chinese',
        languageToEn: 'Switch language to English',
        menuOpen: 'Open menu',
        menuClose: 'Close menu',
        viewArtwork: 'View {name} in large preview'
      },
      nav: {
        features: 'Features',
        collection: 'Collection',
        heritage: 'Heritage'
      },
      hero: {
        badge: 'AI-Powered Traditional Art',
        title: 'Create Beautiful Wheat Straw Paintings with AI',
        description:
          'Transform your ideas into stunning traditional Chinese wheat straw paintings using cutting-edge AI technology. Handcrafted and delivered to your door.',
        primary: 'Explore Gallery',
        secondary: 'Learn More',
        cards: [
          {
            title: 'AI Design',
            description: 'Generate unique wheat straw painting with AI'
          },
          {
            title: 'Fast Production',
            description: 'Professional handcrafted production within days'
          },
          {
            title: 'Worldwide Delivery',
            description: 'Secure packaging and reliable shipping'
          }
        ]
      },
      gallery: {
        title: 'Straw Art Collection',
        description:
          'Crafted with intangible cultural heritage straw technique, these delicate jewelry and paintings hold oriental ingenuity in the texture of plants',
        currency: '$',
        close: 'Close',
        items: [
          { name: 'Summer Pond with Fish & Lotus' },
          { name: 'Straw Misty Blue' },
          { name: 'Ambitions Unfolding' },
          { name: 'Spring Blossoms & Two Birds' },
          { name: 'Welcome Spring' },
          { name: 'Flowers and Birds' },
          { name: 'Pine and Crane' },
          { name: 'Landscape' }
        ]
      },
      stats: {
        title: 'Our Achievements',
        subtitle: 'Heritage & Innovation',
        description:
          'Numbers that showcase our dedication to the art of wheat straw painting',
        items: [
          { label: 'Years of Traditional Craftsmanship' },
          { label: 'Satisfied Customers' },
          { label: 'Exquisite Artworks Created' }
        ]
      },
      features: {
        title: 'Wheat Straw Painting Features',
        subtitle: 'Traditional Art Meets Modern Innovation',
        description:
          'Discover the unique features that make our wheat straw paintings exceptional works of art',
        items: [
          {
            title: 'Traditional Handcrafted Art',
            description:
              'Each wheat straw painting is meticulously handcrafted by skilled artisans using traditional techniques passed down through generations. Every piece is a unique work of art that showcases the natural beauty and texture of wheat straw.'
          },
          {
            title: 'AI-Powered Design',
            description:
              'Combine traditional craftsmanship with cutting-edge AI technology. Our AI design tool helps you create custom wheat straw painting designs, allowing you to bring your creative vision to life with unprecedented ease and precision.'
          },
          {
            title: 'Fully Customizable',
            description:
              'Choose from various sizes, frames, and mounting options to perfectly match your space and style. Whether for home decoration or as a meaningful gift, we offer complete customization to meet your specific needs and preferences.'
          },
          {
            title: 'Premium Quality Materials',
            description:
              'We use only the finest quality wheat straw and eco-friendly materials to ensure durability and longevity. Each painting is carefully preserved and protected, maintaining its vibrant colors and intricate details for years to come.'
          }
        ]
      },
      footer: {
        tagline: 'Make Wheat straw painting in days, simply and effortlessly',
        rights: 'All Rights Reserved.'
      }
    },
    zh: {
      meta: {
        title: 'LeTianArt - 最好的麦秆画 AI 创作工具',
        description:
          'LeTianArt 是精选麦秆画作品集。以 AI 赋能传统艺术，创作精美的中国麦秆画，手工制作并配送上门。'
      },
      ui: {
        skip: '跳至正文',
        primaryNav: '主导航',
        mobileNav: '移动导航',
        footerNav: '页脚导航',
        themeToLight: '切换到浅色主题',
        themeToDark: '切换到深色主题',
        languageToZh: 'Switch language to Chinese',
        languageToEn: '切换为英文',
        menuOpen: '打开菜单',
        menuClose: '关闭菜单',
        viewArtwork: '查看 {name} 的大图预览'
      },
      nav: {
        features: '工艺特色',
        collection: '作品集',
        heritage: '匠心传承'
      },
      hero: {
        badge: 'AI 赋能传统艺术',
        title: '用 AI 创作精美的麦秆画',
        description:
          '使用前沿 AI 技术，将您的创意转化为精美的传统中国麦秆画。手工制作，送货上门。',
        primary: '探索作品集',
        secondary: '了解更多',
        cards: [
          {
            title: 'AI 设计',
            description: '使用 AI 生成独特的麦秆画'
          },
          {
            title: '快速制作',
            description: '专业手工制作，数天内完成'
          },
          {
            title: '全球配送',
            description: '安全包装，可靠物流'
          }
        ]
      },
      gallery: {
        title: '商品展示',
        description:
          '以非遗麦秆工艺，交织成精美的饰件与画作，藏着草木肌理里的东方巧思',
        currency: '￥',
        close: '关闭',
        items: [
          { name: '夏塘鱼趣' },
          { name: '寒梅迎春' },
          { name: '大展宏图' },
          { name: '春枝双雀' },
          { name: '报春' },
          { name: '花鸟' },
          { name: '松鹤' },
          { name: '山水' }
        ]
      },
      stats: {
        title: '我们的成就',
        subtitle: '传承与创新',
        description: '用数字见证我们在麦秆画艺术领域的深耕与成长',
        items: [
          { label: '年传统工艺传承' },
          { label: '满意客户' },
          { label: '精美作品创作' }
        ]
      },
      features: {
        title: '麦秆画特色',
        subtitle: '传统艺术与现代创新的完美结合',
        description: '探索让我们的麦秆画成为卓越艺术品的独特特色',
        items: [
          {
            title: '传统手工艺术',
            description:
              '每一幅麦秆画都由技艺精湛的工匠采用代代相传的传统技法精心手工制作。每件作品都是独一无二的艺术品，展现了麦秆的天然美感和质感。'
          },
          {
            title: 'AI 智能设计',
            description:
              '将传统工艺与前沿 AI 技术完美结合。我们的 AI 设计工具帮助您创作定制麦秆画设计，让您以前所未有的便捷和精准度将创意愿景变为现实。'
          },
          {
            title: '完全可定制',
            description:
              '可选择多种尺寸、边框和装裱方式，完美匹配您的空间和风格。无论是家居装饰还是馈赠佳品，我们提供全方位定制服务，满足您的特定需求和偏好。'
          },
          {
            title: '优质环保材料',
            description:
              '我们只使用最优质的麦秆和环保材料，确保作品的耐用性和持久性。每幅画作都经过精心保护处理，使其鲜艳的色彩和精致的细节能够历久弥新。'
          }
        ]
      },
      footer: {
        tagline: '数天内，轻松打造属于您的麦秆画。',
        rights: '保留所有权利。'
      }
    }
  };

  var root = document.documentElement;
  var header = document.getElementById('site-header');
  var themeToggle = document.getElementById('theme-toggle');
  var langToggle = document.getElementById('lang-toggle');
  var mobileToggle = document.getElementById('mobile-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  var galleryCards = Array.prototype.slice.call(document.querySelectorAll('.gallery-card'));
  var dialog = document.getElementById('gallery-dialog');
  var dialogImage = document.getElementById('gallery-dialog-image');
  var dialogTitle = document.getElementById('gallery-dialog-title');
  var dialogPrice = document.getElementById('gallery-dialog-price');
  var dialogClose = document.getElementById('gallery-dialog-close');
  var featureItems = Array.prototype.slice.call(document.querySelectorAll('.accordion-item'));
  var featureImage = document.getElementById('feature-image');
  var heroSlides = Array.prototype.slice.call(document.querySelectorAll('.hero-bg'));
  var metaDescription = document.querySelector('meta[name="description"]');
  var themeColor = document.querySelector('meta[name="theme-color"]');
  var footerYear = document.getElementById('footer-year');

  var state = {
    lang: root.lang.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en',
    theme: root.classList.contains('dark') ? 'dark' : 'light',
    menuOpen: false,
    activeFeature: 0,
    galleryIndex: null,
    lastGalleryTrigger: null,
    heroSlide: 0
  };

  function getPath(object, path) {
    return path.split('.').reduce(function (value, key) {
      return value === null || value === undefined ? undefined : value[key];
    }, object);
  }

  function each(selector, callback) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), callback);
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // The page still works when storage is blocked or unavailable.
    }
  }

  function reducedMotion() {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Theme                                                                  */
  /* ---------------------------------------------------------------------- */

  function updateThemeControl() {
    var t = messages[state.lang];
    var label = state.theme === 'dark' ? t.ui.themeToLight : t.ui.themeToDark;
    themeToggle.setAttribute('aria-label', label);
    themeToggle.setAttribute('title', label);
  }

  function applyTheme(theme, persist) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    root.classList.toggle('dark', state.theme === 'dark');
    if (themeColor) {
      themeColor.setAttribute('content', state.theme === 'dark' ? '#0d0d0d' : '#ffffff');
    }
    updateThemeControl();
    if (persist) writeStorage(STORAGE_THEME, state.theme);
  }

  /* ---------------------------------------------------------------------- */
  /* Localization                                                           */
  /* ---------------------------------------------------------------------- */

  function updateLanguageControl() {
    var t = messages[state.lang];
    var label = state.lang === 'en' ? t.ui.languageToZh : t.ui.languageToEn;
    langToggle.setAttribute('aria-label', label);
    langToggle.setAttribute('title', label);
  }

  function updateMenuControl() {
    var t = messages[state.lang];
    var label = state.menuOpen ? t.ui.menuClose : t.ui.menuOpen;
    mobileToggle.setAttribute('aria-label', label);
    mobileToggle.setAttribute('title', label);
    mobileToggle.setAttribute('aria-expanded', state.menuOpen ? 'true' : 'false');
  }

  function updateFeatureImage() {
    var t = messages[state.lang];
    var item = t.features.items[state.activeFeature];
    if (item) {
      featureImage.alt = item.title;
    }
  }

  function applyLanguage(lang, persist) {
    state.lang = messages[lang] ? lang : 'en';
    var t = messages[state.lang];

    root.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t.meta.title;
    if (metaDescription) {
      metaDescription.setAttribute('content', t.meta.description);
    }

    each('[data-i18n]', function (element) {
      var value = getPath(t, element.getAttribute('data-i18n'));
      if (typeof value === 'string') {
        element.textContent = value;
      }
    });

    each('[data-i18n-alt]', function (element) {
      var value = getPath(t, element.getAttribute('data-i18n-alt'));
      if (typeof value === 'string') {
        element.setAttribute('alt', value);
      }
    });

    each('[data-i18n-aria]', function (element) {
      var value = getPath(t, element.getAttribute('data-i18n-aria'));
      if (typeof value === 'string') {
        element.setAttribute('aria-label', value);
      }
    });

    galleryCards.forEach(function (card, index) {
      var item = t.gallery.items[index];
      if (item) {
        card.setAttribute('aria-label', t.ui.viewArtwork.replace('{name}', item.name));
      }
    });

    updateThemeControl();
    updateLanguageControl();
    updateMenuControl();
    updateFeatureImage();

    if (dialog.open && state.galleryIndex !== null) {
      updateDialogContent(state.galleryIndex);
    }

    if (persist) writeStorage(STORAGE_LANG, state.lang);
  }

  /* ---------------------------------------------------------------------- */
  /* Header and mobile navigation                                           */
  /* ---------------------------------------------------------------------- */

  function updateHeaderOnScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 50);
  }

  function setMenuOpen(open) {
    var next = Boolean(open);
    if (state.menuOpen === next) return;
    state.menuOpen = next;
    mobileNav.hidden = !next;
    header.classList.toggle('is-open', next);
    updateMenuControl();
  }

  function closeMenuAndRestoreFocus() {
    if (!state.menuOpen) return;
    setMenuOpen(false);
    mobileToggle.focus();
  }

  /* ---------------------------------------------------------------------- */
  /* Gallery lightbox                                                       */
  /* ---------------------------------------------------------------------- */

  function updateDialogContent(index) {
    var t = messages[state.lang];
    var item = t.gallery.items[index];
    var card = galleryCards[index];
    if (!item || !card) return;

    var source = card.querySelector('img');
    dialogImage.setAttribute('src', source.getAttribute('src'));
    dialogImage.setAttribute('width', source.getAttribute('width') || '');
    dialogImage.setAttribute('height', source.getAttribute('height') || '');
    dialogImage.setAttribute('alt', item.name);
    dialogTitle.textContent = item.name;

    var price = card.querySelector('.gallery-price');
    if (price) {
      dialogPrice.textContent = price.textContent.replace(/\s+/g, ' ').trim();
    }
  }

  function openGallery(index, trigger) {
    if (!galleryCards[index]) return;
    state.galleryIndex = index;
    state.lastGalleryTrigger = trigger;
    updateDialogContent(index);
    document.body.classList.add('modal-open');

    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeGallery() {
    if (!dialog.open) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      handleDialogClosed();
    }
  }

  function handleDialogClosed() {
    document.body.classList.remove('modal-open');
    state.galleryIndex = null;
    var trigger = state.lastGalleryTrigger;
    state.lastGalleryTrigger = null;
    if (trigger && typeof trigger.focus === 'function') {
      trigger.focus({ preventScroll: true });
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Feature accordion                                                      */
  /* ---------------------------------------------------------------------- */

  function setActiveFeature(index) {
    if (index < 0 || index >= featureItems.length || index === state.activeFeature) {
      return;
    }
    state.activeFeature = index;

    featureItems.forEach(function (item, itemIndex) {
      var open = itemIndex === index;
      item.classList.toggle('is-open', open);
      var trigger = item.querySelector('.accordion-trigger');
      var panel = item.querySelector('.accordion-panel');
      if (trigger) trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (panel) panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    });

    updateFeatureImage();
  }

  /* ---------------------------------------------------------------------- */
  /* Hero background carousel                                               */
  /* ---------------------------------------------------------------------- */

  function advanceHeroSlide() {
    if (heroSlides.length < 2 || reducedMotion() || document.hidden) return;
    heroSlides[state.heroSlide].classList.remove('is-active');
    state.heroSlide = (state.heroSlide + 1) % heroSlides.length;
    heroSlides[state.heroSlide].classList.add('is-active');
  }

  /* ---------------------------------------------------------------------- */
  /* Wire up the page                                                       */
  /* ---------------------------------------------------------------------- */

  applyTheme(state.theme, false);
  applyLanguage(state.lang, false);

  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  themeToggle.addEventListener('click', function () {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark', true);
  });

  langToggle.addEventListener('click', function () {
    applyLanguage(state.lang === 'en' ? 'zh' : 'en', true);
  });

  mobileToggle.addEventListener('click', function () {
    setMenuOpen(!state.menuOpen);
  });

  mobileNav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenuOpen(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && state.menuOpen) {
      closeMenuAndRestoreFocus();
    }
  });

  document.addEventListener('pointerdown', function (event) {
    if (state.menuOpen && !header.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  var desktopQuery = window.matchMedia('(min-width: 1024px)');
  function handleDesktopChange(event) {
    if (event.matches && state.menuOpen) setMenuOpen(false);
  }
  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', handleDesktopChange);
  } else if (typeof desktopQuery.addListener === 'function') {
    desktopQuery.addListener(handleDesktopChange);
  }

  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  galleryCards.forEach(function (card) {
    card.addEventListener('click', function () {
      openGallery(Number(card.getAttribute('data-gallery-index')), card);
    });
  });

  dialogClose.addEventListener('click', closeGallery);

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) closeGallery();
  });

  dialog.addEventListener('close', handleDialogClosed);

  featureItems.forEach(function (item, index) {
    var trigger = item.querySelector('.accordion-trigger');
    if (trigger) {
      trigger.addEventListener('click', function () {
        setActiveFeature(index);
      });
    }
  });

  if (heroSlides.length > 1) {
    window.setInterval(advanceHeroSlide, 5000);
  }

})();
