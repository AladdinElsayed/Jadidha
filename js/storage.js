/**
 * storage.js
 * إدارة التخزين المحلي (LocalStorage) وتهيئة 15 منتجاً واقعياً لطلاب الجامعات والمجتمع.
 */
const StorageManager = (() => {
  const KEYS = {
    ITEMS: 'jadidha_items_v2',
    FAVORITES: 'jadidha_favs_v2',
    USER: 'jadidha_user_v2',
    THEME: 'jadidha_theme_v2',
    CATEGORIES: 'jadidha_categories_v2'
  };

  const DEFAULT_CATEGORIES = [
    { id: 'كتب جامعية', label: 'كتب جامعية', icon: '📚', isStudent: true },
    { id: 'آلات حاسبة علمية', label: 'آلات حاسبة علمية', icon: '🧮', isStudent: true },
    { id: 'أدوات هندسية', label: 'أدوات هندسية', icon: '📐', isStudent: true },
    { id: 'كتب برمجة', label: 'كتب برمجة', icon: '💻', isStudent: true },
    { id: 'ملخصات ومواد دراسية', label: 'ملخصات ومواد دراسية', icon: '📝', isStudent: true },
    { id: 'إلكترونيات', label: 'إلكترونيات', icon: '🔌', isStudent: true },
    { id: 'أثاث ومستلزمات منزلية', label: 'أثاث ومستلزمات منزلية', icon: '🪑', isStudent: false },
    { id: 'أخرى', label: 'أخرى', icon: '📦', isStudent: false }
  ];

  function getCategoryPlaceholder(category) {
    const map = {
      'كتب جامعية': { bg: '#d8f3dc', fg: '#1b4332', emoji: '📚' },
      'آلات حاسبة علمية': { bg: '#dbeafe', fg: '#1e3a8a', emoji: '🧮' },
      'أدوات هندسية': { bg: '#fef3c7', fg: '#78350f', emoji: '📐' },
      'كتب برمجة': { bg: '#e0e7ff', fg: '#312e81', emoji: '💻' },
      'ملخصات ومواد دراسية': { bg: '#fce7f3', fg: '#831843', emoji: '📝' },
      'إلكترونيات': { bg: '#ccfbf1', fg: '#134e4a', emoji: '🔌' },
      'أثاث ومستلزمات منزلية': { bg: '#ffedd5', fg: '#7c2d12', emoji: '🪑' }
    };
    const style = map[category] || { bg: '#e5e7eb', fg: '#1f2937', emoji: '♻️' };
    const safeLabel = (category || 'جدّدها').replace(/[<>&'"]/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="380" viewBox="0 0 600 380">
      <rect width="600" height="380" fill="${style.bg}"/>
      <text x="300" y="170" font-size="78" text-anchor="middle" dominant-baseline="middle">${style.emoji}</text>
      <text x="300" y="255" font-family="Tahoma, Arial" font-size="24" font-weight="bold" fill="${style.fg}" text-anchor="middle">${safeLabel}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  const DEFAULT_USER = {
    id: 'usr_alaaeldin_lead',
    name: 'علاءالدين',
    faculty: 'كلية الحاسبات والمعلومات',
    bio: 'عاشق للتقنية والبرمجة، أؤمن بإعادة الحياة للأشياء القديمة عبر التبادل المجتمعي.',
    completedSwaps: 6,
    itemsDonated: 4,
    itemsLent: 3
  };

  function getSeedItems() {
    return [
      {
        id: 'itm_1',
        title: 'مرجع الخوارزميات وهياكل البيانات (CLRS)',
        description: 'نسخة ورقية نظيفة جداً لمادة تحليل وتصميم الخوارزميات وهياكل البيانات، بدون تمزيق.',
        category: 'كتب جامعية',
        condition: 'كالجديد',
        listingType: 'تبادل',
        desiredCategory: 'آلات حاسبة علمية',
        desiredText: 'آلة حاسبة علمية Casio fx-991EX أو fx-991ES',
        image: getCategoryPlaceholder('كتب جامعية'),
        owner: { id: 'usr_alaaeldin_lead', name: 'علاءالدين', faculty: 'حاسبات ومعلومات' },
        status: 'متاح',
        createdAt: '2026-12-08T10:00:00Z'
      },
      {
        id: 'itm_2',
        title: 'آلة حاسبة علمية Casio fx-991EX ClassWiz',
        description: 'أصلية بغطاء الحماية، تدعم المصفوفات والتكامل وحل المعادلات. مثالية للهندسة والحاسبات.',
        category: 'آلات حاسبة علمية',
        condition: 'كالجديد',
        listingType: 'تبادل',
        desiredCategory: 'كتب جامعية',
        desiredText: 'كتاب خوارزميات أو هياكل بيانات أو رياضيات متقطعة',
        image: getCategoryPlaceholder('آلات حاسبة علمية'),
        owner: { id: 'usr_sara', name: 'سارة محمود', faculty: 'كلية الهندسة' },
        status: 'متاح',
        createdAt: '2026-12-08T12:30:00Z'
      },
      {
        id: 'itm_3',
        title: 'حقيبة Arduino Uno R3 + حساسات ومكونات',
        description: 'بوردة أردوينو أصلية مع Breadboard، أسلاك، حساس رطوبة، وشاشة LCD 16x2 لمشاريع الكلية.',
        category: 'إلكترونيات',
        condition: 'كالجديد',
        listingType: 'تبادل',
        desiredCategory: 'كتب برمجة',
        desiredText: 'كتاب Clean Code أو مرجع C# OOP أو تطوير الويب',
        image: getCategoryPlaceholder('إلكترونيات'),
        owner: { id: 'usr_alaaeldin_lead', name: 'علاءالدين', faculty: 'حاسبات ومعلومات' },
        status: 'متاح',
        createdAt: '2026-12-07T18:20:00Z'
      },
      {
        id: 'itm_4',
        title: 'كتاب Clean Code & C# OOP بالعربي والإنجليزي',
        description: 'نسخة مطبوعة ومنسقة لتعلم البرمجة كائنية التوجه C# ومبادئ كتابة الكود النظيف.',
        category: 'كتب برمجة',
        condition: 'جيد جداً',
        listingType: 'تبادل',
        desiredCategory: 'إلكترونيات',
        desiredText: 'بوردة أردوينو أو قطع إلكترونية أو ماوس لاسلكي',
        image: getCategoryPlaceholder('كتب برمجة'),
        owner: { id: 'usr_mona', name: 'منى عبد الرحمن', faculty: 'نظم معلومات' },
        status: 'متاح',
        createdAt: '2026-12-07T15:00:00Z'
      },
      {
        id: 'itm_5',
        title: 'طقم أدوات رسم هندسي متكامل + مسطرة حرف T',
        description: 'يشمل برجل معدني، مثلثات أرسطو، ومسطرة حرف T طول 80 سم بحالة ممتازة.',
        category: 'أدوات هندسية',
        condition: 'كالجديد',
        listingType: 'تبرع مجاني',
        desiredCategory: 'أي تصنيف',
        desiredText: '',
        image: getCategoryPlaceholder('أدوات هندسية'),
        owner: { id: 'usr_omar', name: 'عمر طارق', faculty: 'هندسة مدنية' },
        status: 'متاح',
        createdAt: '2026-12-07T09:15:00Z'
      },
      {
        id: 'itm_6',
        title: 'كتاب الرياضيات المتقطعة (Discrete Mathematics)',
        description: 'كتاب شامل في المنطق الرياضي، المجموعات، ونظرية الرسوم البيانية (Graph Theory).',
        category: 'كتب جامعية',
        condition: 'جيد جداً',
        listingType: 'تبادل',
        desiredCategory: 'كتب برمجة',
        desiredText: 'كتاب أساسيات JavaScript أو Python للمبتدئين',
        image: getCategoryPlaceholder('كتب جامعية'),
        owner: { id: 'usr_kareem', name: 'كريم سامي', faculty: 'علوم الحاسب' },
        status: 'متاح',
        createdAt: '2026-12-06T20:10:00Z'
      },
      {
        id: 'itm_7',
        title: 'ملخصات شاملة لمادة التصميم المنطقي (Logic Design)',
        description: 'دفتر منظم يشرح البوابات المنطقية، خرائط كارنوف، والدوائر التتابعية مع أمثلة محلولة.',
        category: 'ملخصات ومواد دراسية',
        condition: 'كالجديد',
        listingType: 'تبرع مجاني',
        desiredCategory: 'أي تصنيف',
        desiredText: '',
        image: getCategoryPlaceholder('ملخصات ومواد دراسية'),
        owner: { id: 'usr_youssef', name: 'يوسف حسن', faculty: 'حاسبات ومعلومات' },
        status: 'متاح',
        createdAt: '2026-12-06T16:45:00Z'
      },
      {
        id: 'itm_8',
        title: 'مصباح مكتب LED قابل للشحن للدراسة الليلية',
        description: 'إضاءة مريحة للعين بثلاث درجات سطوع وبطارية تدوم 6 ساعات متواصلة.',
        category: 'أثاث ومستلزمات منزلية',
        condition: 'مستعمل - بحالة جيدة',
        listingType: 'تبادل',
        desiredCategory: 'كتب جامعية',
        desiredText: 'أي كتاب في الرياضيات المتقطعة أو التفاضل والتكامل',
        image: getCategoryPlaceholder('أثاث ومستلزمات منزلية'),
        owner: { id: 'usr_nour', name: 'نور الهدى', faculty: 'كلية العلوم' },
        status: 'متاح',
        createdAt: '2026-12-06T11:10:00Z'
      },
      {
        id: 'itm_9',
        title: 'جهاز قياس الأفوميتر الرقمي (Digital Multimeter)',
        description: 'جهاز قياس الجهد والتيار والمقاومة مع الأسلاك، مثالي لمعامل الإلكترونيات والفيزياء.',
        category: 'إلكترونيات',
        condition: 'جيد جداً',
        listingType: 'إعارة',
        desiredCategory: 'إلكترونيات',
        desiredText: 'إعارة مجانية طوال فترة مشاريع العملي',
        image: getCategoryPlaceholder('إلكترونيات'),
        owner: { id: 'usr_tarek', name: 'طارق نبيل', faculty: 'هندسة إلكترونيات' },
        status: 'متاح',
        createdAt: '2026-12-05T19:00:00Z'
      },
      {
        id: 'itm_10',
        title: 'آلة حاسبة علمية Casio fx-570ARX باللغة العربية',
        description: 'حالة ممتازة ببطارية جديدة، تدعم القوائم العربية والإنجليزية.',
        category: 'آلات حاسبة علمية',
        condition: 'كالجديد',
        listingType: 'تبادل',
        desiredCategory: 'أدوات هندسية',
        desiredText: 'طقم أدوات رسم هندسي أو مسطرة قياس',
        image: getCategoryPlaceholder('آلات حاسبة علمية'),
        owner: { id: 'usr_salma', name: 'سلمى عادل', faculty: 'هندسة معمارية' },
        status: 'متاح',
        createdAt: '2026-12-05T14:20:00Z'
      },
      {
        id: 'itm_11',
        title: 'كتاب أساسيات تطوير الويب HTML5 & CSS3 & JS',
        description: 'دليل عملي لبناء مواقع تفاعلية متكاملة مع مشاريع تطبيقية مشروحة.',
        category: 'كتب برمجة',
        condition: 'جديد',
        listingType: 'تبادل',
        desiredCategory: 'آلات حاسبة علمية',
        desiredText: 'آلة حاسبة علمية أو فلاشة USB 64GB',
        image: getCategoryPlaceholder('كتب برمجة'),
        owner: { id: 'usr_ziad', name: 'زياد محمد', faculty: 'حاسبات ومعلومات' },
        status: 'متاح',
        createdAt: '2026-12-04T21:00:00Z'
      },
      {
        id: 'itm_12',
        title: 'حامل لابتوب معدني قابل للطي والتهوية',
        description: 'يرفع اللابتوب لوضعية مريحة للرقبة أثناء البرمجة والمذاكرة الطويلة.',
        category: 'أثاث ومستلزمات منزلية',
        condition: 'كالجديد',
        listingType: 'تبادل',
        desiredCategory: 'إلكترونيات',
        desiredText: 'ماوس لاسلكي أو لوحة مفاتيح صغيرة',
        image: getCategoryPlaceholder('أثاث ومستلزمات منزلية'),
        owner: { id: 'usr_hana', name: 'هنا إبراهيم', faculty: 'تكنولوجيا المعلومات' },
        status: 'متاح',
        createdAt: '2026-12-04T13:40:00Z'
      },
      {
        id: 'itm_13',
        title: 'بنك أسئلة وامتحانات سابقة لمادة الفيزياء والاحتمالات',
        description: 'مجموعة مطبوعة محلولة بالكامل تساعد في المراجعة النهائية قبل الامتحانات.',
        category: 'ملخصات ومواد دراسية',
        condition: 'جيد جداً',
        listingType: 'تبرع مجاني',
        desiredCategory: 'أي تصنيف',
        desiredText: '',
        image: getCategoryPlaceholder('ملخصات ومواد دراسية'),
        owner: { id: 'usr_adel', name: 'عادل مصطفى', faculty: 'كلية العلوم' },
        status: 'متاح',
        createdAt: '2026-12-03T17:15:00Z'
      },
      {
        id: 'itm_14',
        title: 'لوحة تجارب إلكترونية كبيرة (830 Breadboard) + أسلاك Jumper',
        description: 'لوحة تجارب نظيفة مع 60 سلك توصيل ومقاومات ودايودات ضوئية LED.',
        category: 'إلكترونيات',
        condition: 'جديد',
        listingType: 'تبرع مجاني',
        desiredCategory: 'أي تصنيف',
        desiredText: '',
        image: getCategoryPlaceholder('إلكترونيات'),
        owner: { id: 'usr_alaaeldin_lead', name: 'علاءالدين', faculty: 'حاسبات ومعلومات' },
        status: 'متاح',
        createdAt: '2026-12-03T10:00:00Z'
      },
      {
        id: 'itm_15',
        title: 'منظم مكتب خشبي للكتب والأقلام',
        description: 'منظم عملي يرتب الكتب الجامعية والأدوات المكتبية بشكل أنيق.',
        category: 'أخرى',
        condition: 'جيد جداً',
        listingType: 'إعارة',
        desiredCategory: 'أي تصنيف',
        desiredText: 'متاح للاستعارة للسكن الطلابي',
        image: getCategoryPlaceholder('أخرى'),
        owner: { id: 'usr_mariam', name: 'مريم أشرف', faculty: 'كلية التجارة' },
        status: 'متاح',
        createdAt: '2026-12-02T09:00:00Z'
      }
    ];
  }

  function init() {
    if (!localStorage.getItem(KEYS.CATEGORIES)) {
      localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
    }
    if (!localStorage.getItem(KEYS.ITEMS)) {
      localStorage.setItem(KEYS.ITEMS, JSON.stringify(getSeedItems()));
    }
    if (!localStorage.getItem(KEYS.FAVORITES)) {
      localStorage.setItem(KEYS.FAVORITES, JSON.stringify(['itm_2', 'itm_4']));
    }
    if (!localStorage.getItem(KEYS.USER)) {
      localStorage.setItem(KEYS.USER, JSON.stringify(DEFAULT_USER));
    }
  }

  function getCategories() {
    try {
      const stored = JSON.parse(localStorage.getItem(KEYS.CATEGORIES));
      if (Array.isArray(stored) && stored.length > 0) return stored;
    } catch {}
    return [...DEFAULT_CATEGORIES];
  }

  function addCategory(label, icon = '🏷️', isStudent = false) {
    const cleanLabel = String(label || '').trim().replace(/\s+/g, ' ');
    if (!cleanLabel) return { ok: false, error: 'يرجى إدخال اسم التصنيف الجديد.' };

    const categories = getCategories();
    const existing = categories.find(
      c => c.id.toLowerCase() === cleanLabel.toLowerCase() || c.label.toLowerCase() === cleanLabel.toLowerCase()
    );
    if (existing) {
      return { ok: true, category: existing, alreadyExists: true };
    }

    const newCat = {
      id: cleanLabel,
      label: cleanLabel,
      icon: (icon || '🏷️').trim() || '🏷️',
      isStudent: Boolean(isStudent),
      isCustom: true
    };

    const otherIndex = categories.findIndex(c => c.id === 'أخرى');
    if (otherIndex !== -1) {
      categories.splice(otherIndex, 0, newCat);
    } else {
      categories.push(newCat);
    }

    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
    return { ok: true, category: newCat, alreadyExists: false };
  }

  function getItems() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.ITEMS)) || [];
    } catch {
      return [];
    }
  }

  function saveItems(items) {
    try {
      localStorage.setItem(KEYS.ITEMS, JSON.stringify(items));
      return true;
    } catch (e) {
      console.error('LocalStorage quota exceeded:', e);
      return false;
    }
  }

  function addItem(newItem) {
    const items = getItems();
    items.unshift(newItem);
    return saveItems(items);
  }

  function updateItemStatus(id, status) {
    const items = getItems().map(item =>
      item.id === id ? { ...item, status } : item
    );
    saveItems(items);
  }

  function deleteItem(id) {
    const items = getItems().filter(item => item.id !== id);
    saveItems(items);
  }

  function getFavorites() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.FAVORITES)) || [];
    } catch {
      return [];
    }
  }

  function saveFavorites(favIds) {
    localStorage.setItem(KEYS.FAVORITES, JSON.stringify(favIds));
  }

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.USER)) || DEFAULT_USER;
    } catch {
      return DEFAULT_USER;
    }
  }

  function updateUser(patch) {
    const updated = { ...getUser(), ...patch };
    localStorage.setItem(KEYS.USER, JSON.stringify(updated));
    return updated;
  }

  function resetDemoData() {
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
    localStorage.setItem(KEYS.ITEMS, JSON.stringify(getSeedItems()));
    localStorage.setItem(KEYS.FAVORITES, JSON.stringify(['itm_2', 'itm_4']));
    localStorage.setItem(KEYS.USER, JSON.stringify(DEFAULT_USER));
  }

  return {
    KEYS,
    get CATEGORIES() { return getCategories(); },
    getCategories,
    addCategory,
    init,
    getItems,
    addItem,
    updateItemStatus,
    deleteItem,
    getFavorites,
    saveFavorites,
    getUser,
    updateUser,
    getCategoryPlaceholder,
    resetDemoData
  };
})();