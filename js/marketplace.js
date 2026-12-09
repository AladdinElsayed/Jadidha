/**
 * marketplace.js
 * عرض البطاقات، داشبورد التصنيفات التفاعلي داخل السوق، البحث الفوري، والفلترة.
 */
const MarketplaceModule = (() => {
  let activeStudentCat = 'all';

  function getTypeBadgeClass(type) {
    if (type === 'تبرع مجاني') return 'type-donation';
    if (type === 'إعارة') return 'type-lending';
    return 'type-exchange';
  }

  function escapeHTML(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createItemCardHTML(item, options = {}) {
    const isFav = FavoritesModule.isFavorite(item.id);
    const initials = item.owner?.name ? item.owner.name.slice(0, 2) : 'م';
    const isCompleted = item.status !== 'متاح';

    return `
      <article class="item-card" data-id="${item.id}">
        <div class="item-thumb">
          <img src="${item.image}" alt="${escapeHTML(item.title)}" loading="lazy" />
          <span class="type-badge ${getTypeBadgeClass(item.listingType)}">
            ${isCompleted ? '✓ تمت الاستفادة' : escapeHTML(item.listingType)}
          </span>
          <button class="fav-float-btn ${isFav ? 'active' : ''}" data-action="toggle-fav" data-id="${item.id}" title="إضافة للمفضلة">
            ${isFav ? '❤️' : '🤍'}
          </button>
        </div>
        <div class="item-body">
          <div class="item-meta-top">
            <span>${escapeHTML(item.category)}</span>
            <span>الحالة: <strong>${escapeHTML(item.condition)}</strong></span>
          </div>
          <h3 class="item-title">${escapeHTML(item.title)}</h3>
          <p class="item-desc">${escapeHTML(item.description)}</p>
          ${item.listingType === 'تبادل' && item.desiredText ? `
            <div class="desired-tag">
              <strong>المطلوب:</strong> ${escapeHTML(item.desiredText)}
            </div>
          ` : ''}
          <div class="item-footer">
            <div class="owner-chip">
              <span class="avatar-circle">${escapeHTML(initials)}</span>
              <span>${escapeHTML(item.owner?.name || 'عضو')}</span>
            </div>
            <div style="display:flex; gap:6px;">
              ${options.showOwnerControls ? `
                ${item.status === 'متاح' ? `<button class="btn btn-secondary btn-sm" data-action="mark-reused" data-id="${item.id}">تمت الاستفادة</button>` : ''}
                <button class="btn btn-danger btn-sm" data-action="delete-item" data-id="${item.id}">حذف</button>
              ` : `
                <button class="btn btn-outline btn-sm" data-action="view-details" data-id="${item.id}">التفاصيل</button>
              `}
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderHomeSections() {
    const items = StorageManager.getItems();
    const reusedCount = items.filter(i => i.status !== 'متاح').length + 24;

    const quickStats = document.getElementById('homeQuickStats');
    if (quickStats) {
      quickStats.innerHTML = `
        <div class="stat-mini"><strong>${items.length}</strong><span>غرض متاح حالياً</span></div>
        <div class="stat-mini"><strong>${reusedCount}</strong><span>غرض أُنقذ من الهدر</span></div>
        <div class="stat-mini"><strong>${items.filter(i => i.listingType === 'تبرع مجاني').length}</strong><span>مبادرة تبرع مجاني</span></div>
      `;
    }

    const catGrid = document.getElementById('homeCategoriesGrid');
    if (catGrid) {
      catGrid.innerHTML = StorageManager.CATEGORIES.map(cat => {
        const count = items.filter(i => i.category === cat.id).length;
        return `
          <div class="cat-card" data-jump-category="${cat.id}">
            <span class="cat-icon">${cat.icon}</span>
            <h3>${cat.label}</h3>
            <span>${count} غرض متاح</span>
          </div>
        `;
      }).join('');
    }

    const featuredGrid = document.getElementById('homeFeaturedGrid');
    if (featuredGrid) {
      featuredGrid.innerHTML = items.slice(0, 6).map(item => createItemCardHTML(item)).join('');
    }
  }

  // داشبورد التصنيفات وأنواع العروض داخل صفحة السوق
  function renderMarketDashboard(allItems, selectedCat, selectedType) {
    const stripEl = document.getElementById('dashCatsStrip');
    const pillsEl = document.getElementById('dashTypePills');
    if (!stripEl || !pillsEl) return;

    const types = [
      { id: 'all', label: `الكل (${allItems.length})` },
      { id: 'تبادل', label: `⇄ تبادل (${allItems.filter(i => i.listingType === 'تبادل').length})` },
      { id: 'تبرع مجاني', label: `🎁 تبرع (${allItems.filter(i => i.listingType === 'تبرع مجاني').length})` },
      { id: 'إعارة', label: `⏳ إعارة (${allItems.filter(i => i.listingType === 'إعارة').length})` }
    ];

    pillsEl.innerHTML = types.map(t => `
      <button type="button" class="dash-type-btn ${selectedType === t.id ? 'active' : ''}" data-dash-type="${t.id}">
        ${t.label}
      </button>
    `).join('');

    const total = Math.max(1, allItems.length);
    const tiles = [
      {
        id: 'all',
        icon: '🌐',
        label: 'كل التصنيفات',
        count: allItems.length,
        pct: 100
      },
      ...StorageManager.CATEGORIES.map(cat => {
        const count = allItems.filter(i => i.category === cat.id).length;
        return {
          id: cat.id,
          icon: cat.icon,
          label: cat.label,
          count,
          pct: Math.round((count / total) * 100)
        };
      })
    ];

    stripEl.innerHTML = tiles.map(tile => `
      <button type="button" class="dash-cat-tile ${selectedCat === tile.id ? 'active' : ''}" data-dash-cat="${tile.id}">
        <div class="tile-top">
          <span>${tile.icon}</span>
          <span class="tile-count">${tile.count}</span>
        </div>
        <span class="tile-name" title="${tile.label}">${tile.label}</span>
        <div class="tile-bar"><div class="tile-bar-fill" style="width:${tile.pct}%"></div></div>
      </button>
    `).join('');
  }

  function renderMarketplace() {
    const grid = document.getElementById('marketplaceGrid');
    if (!grid) return;

    const allItems = StorageManager.getItems();
    const query = (document.getElementById('marketSearch')?.value || '').trim().toLowerCase();
    const cat = document.getElementById('marketCategoryFilter')?.value || 'all';
    const type = document.getElementById('marketTypeFilter')?.value || 'all';
    const cond = document.getElementById('marketConditionFilter')?.value || 'all';
    const sort = document.getElementById('marketSort')?.value || 'newest';

    renderMarketDashboard(allItems, cat, type);

    let filtered = allItems.filter(item => {
      const matchQuery = !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        (item.owner?.faculty && item.owner.faculty.toLowerCase().includes(query)) ||
        (item.desiredText && item.desiredText.toLowerCase().includes(query));
      const matchCat = cat === 'all' || item.category === cat;
      const matchType = type === 'all' || item.listingType === type;
      const matchCond = cond === 'all' || item.condition === cond;
      return matchQuery && matchCat && matchType && matchCond;
    });

    filtered.sort((a, b) => {
      const tA = new Date(a.createdAt).getTime();
      const tB = new Date(b.createdAt).getTime();
      return sort === 'newest' ? tB - tA : tA - tB;
    });

    const countEl = document.getElementById('marketResultsCount');
    if (countEl) countEl.textContent = `عرض ${filtered.length} من إجمالي ${allItems.length} غرض متاح`;

    const hintEl = document.getElementById('activeFilterHint');
    if (hintEl) {
      const hints = [];
      if (cat !== 'all') hints.push(`التصنيف: ${cat}`);
      if (type !== 'all') hints.push(`النوع: ${type}`);
      hintEl.textContent = hints.length ? `الفلتر النشط ← ${hints.join(' | ')}` : '';
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>لا توجد أغراض مطابقة لبحثك</h3>
          <p class="muted">جرّب تغيير كلمات البحث أو الضغط على «كل التصنيفات» في الداشبورد أعلاه.</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered.map(item => createItemCardHTML(item)).join('');
  }

  function renderStudentCorner() {
    const tabsEl = document.getElementById('studentCategoryTabs');
    const gridEl = document.getElementById('studentGrid');
    if (!tabsEl || !gridEl) return;

    const studentCats = StorageManager.CATEGORIES.filter(c => c.isStudent);
    tabsEl.innerHTML = [
      `<button class="tab-chip ${activeStudentCat === 'all' ? 'active' : ''}" data-student-cat="all">الكل (${studentCats.length} أقسام)</button>`,
      ...studentCats.map(c => `<button class="tab-chip ${activeStudentCat === c.id ? 'active' : ''}" data-student-cat="${c.id}">${c.icon} ${c.label}</button>`)
    ].join('');

    const studentCatIds = studentCats.map(c => c.id);
    const items = StorageManager.getItems().filter(item => {
      if (activeStudentCat === 'all') return studentCatIds.includes(item.category);
      return item.category === activeStudentCat;
    });

    if (items.length === 0) {
      gridEl.innerHTML = `<div class="empty-state"><h3>لا توجد أدوات دراسية في هذا القسم حالياً</h3></div>`;
      return;
    }

    gridEl.innerHTML = items.map(item => createItemCardHTML(item)).join('');
  }

  function setStudentCategory(cat) {
    activeStudentCat = cat;
    renderStudentCorner();
  }

  function openItemModal(itemId) {
    const item = StorageManager.getItems().find(i => i.id === itemId);
    const modal = document.getElementById('itemModal');
    const body = document.getElementById('modalBody');
    if (!item || !modal || !body) return;

    body.innerHTML = `
      <img class="modal-hero-img" src="${item.image}" alt="${escapeHTML(item.title)}" />
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <span class="pill-tag" style="margin:0;">${escapeHTML(item.category)}</span>
        <span class="pill-tag" style="margin:0;">الحالة: ${escapeHTML(item.condition)}</span>
        <span class="pill-tag" style="margin:0;">${escapeHTML(item.listingType)}</span>
      </div>
      <h2>${escapeHTML(item.title)}</h2>
      <p class="muted" style="margin:10px 0 16px;">${escapeHTML(item.description)}</p>
      ${item.desiredText ? `<div class="desired-tag"><strong>الغرض المطلوب في المقابل:</strong> ${escapeHTML(item.desiredText)}</div>` : ''}
      <div class="kpi-box" style="margin-bottom:16px;">
        <strong>المُعلن: ${escapeHTML(item.owner?.name || 'عضو')}</strong>
        <span>الكلية / الجهة: ${escapeHTML(item.owner?.faculty || 'مجتمع جدّدها')}</span>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-primary" data-action="request-exchange" data-id="${item.id}">
          ${item.listingType === 'تبرع مجاني' ? 'طلب استلام التبرع' : item.listingType === 'إعارة' ? 'طلب استعارة الغرض' : 'إرسال طلب تبادل'}
        </button>
        <button class="btn btn-outline" data-action="toggle-fav" data-id="${item.id}">
          ${FavoritesModule.isFavorite(item.id) ? 'إزالة من المفضلة ❤️' : 'حفظ في المفضلة 🤍'}
        </button>
      </div>
    `;
    modal.classList.remove('hidden');
  }

  return {
    createItemCardHTML,
    renderHomeSections,
    renderMarketplace,
    renderStudentCorner,
    setStudentCategory,
    openItemModal
  };
})();
