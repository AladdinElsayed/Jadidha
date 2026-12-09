/**
 * app.js
 * المنسق الرئيسي للتطبيق: التنقل، داشبورد السوق، المطابقة المتقدمة، الوضع الليلي، والإشعارات.
 */
document.addEventListener('DOMContentLoaded', () => {
  StorageManager.init();
  let uploadedImageDataUrl = null;

  function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function populateCategorySelects(selectedItemCat = null, selectedDesiredCat = null) {
    const marketCat = document.getElementById('marketCategoryFilter');
    const itemCat = document.getElementById('itemCategory');
    const desiredCat = document.getElementById('itemDesiredCategory');

    const prevMarketVal = marketCat?.value || 'all';
    const prevItemVal = selectedItemCat !== null ? selectedItemCat : (itemCat?.value || '');
    const prevDesiredVal = selectedDesiredCat !== null ? selectedDesiredCat : (desiredCat?.value || 'أي تصنيف');

    if (marketCat) marketCat.innerHTML = '<option value="all">كل التصنيفات</option>';
    if (itemCat) itemCat.innerHTML = '<option value="">-- اختر التصنيف --</option>';
    if (desiredCat) desiredCat.innerHTML = '<option value="أي تصنيف">أي تصنيف مناسب</option>';

    StorageManager.getCategories().forEach(cat => {
      marketCat?.insertAdjacentHTML('beforeend', `<option value="${cat.id}">${cat.icon} ${cat.label}</option>`);
      itemCat?.insertAdjacentHTML('beforeend', `<option value="${cat.id}">${cat.icon} ${cat.label}</option>`);
      desiredCat?.insertAdjacentHTML('beforeend', `<option value="${cat.id}">${cat.icon} ${cat.label}</option>`);
    });

    if (itemCat) {
      itemCat.insertAdjacentHTML('beforeend', '<option value="__add_new__">➕ إضافة تصنيف جديد...</option>');
      if (prevItemVal && prevItemVal !== '__add_new__') {
        itemCat.value = prevItemVal;
      }
    }
    if (marketCat && [...marketCat.options].some(o => o.value === prevMarketVal)) {
      marketCat.value = prevMarketVal;
    }
    if (desiredCat && [...desiredCat.options].some(o => o.value === prevDesiredVal)) {
      desiredCat.value = prevDesiredVal;
    }
  }

  function navigateTo(viewName) {
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nav === viewName);
    });

    document.getElementById('navLinks')?.classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewName === 'home') MarketplaceModule.renderHomeSections();
    if (viewName === 'marketplace') MarketplaceModule.renderMarketplace();
    if (viewName === 'student') MarketplaceModule.renderStudentCorner();
    if (viewName === 'matching') MatchingModule.renderMatchingView();
    if (viewName === 'impact') ImpactModule.renderCommunityDashboard();
    if (viewName === 'favorites') FavoritesModule.renderFavoritesView();
    if (viewName === 'profile') ProfileModule.renderProfileView();
  }

  function initTheme() {
    const saved = localStorage.getItem(StorageManager.KEYS.THEME) || 'light';
    applyTheme(saved);

    document.getElementById('themeToggle')?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(StorageManager.KEYS.THEME, next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.getElementById('sunIcon')?.classList.toggle('hidden', theme === 'dark');
    document.getElementById('moonIcon')?.classList.toggle('hidden', theme !== 'dark');
  }

  function initAddItemForm() {
    const form = document.getElementById('addItemForm');
    const typeSelect = document.getElementById('itemType');
    const itemCatSelect = document.getElementById('itemCategory');
    const newCatPanel = document.getElementById('newCategoryPanel');
    const newCatNameInput = document.getElementById('newCategoryName');
    const newCatIconSelect = document.getElementById('newCategoryIcon');
    const newCatStudentCheck = document.getElementById('newCategoryIsStudent');
    const newCatErrEl = document.getElementById('err-newCategory');
    const imageInput = document.getElementById('itemImageInput');
    const previewBox = document.getElementById('imagePreviewBox');
    const previewImg = document.getElementById('imagePreview');

    function openNewCategoryPanel() {
      newCatPanel?.classList.remove('hidden');
      if (newCatErrEl) newCatErrEl.textContent = '';
      newCatNameInput?.focus();
    }

    function closeNewCategoryPanel() {
      newCatPanel?.classList.add('hidden');
      if (newCatNameInput) newCatNameInput.value = '';
      if (newCatStudentCheck) newCatStudentCheck.checked = false;
      if (newCatErrEl) newCatErrEl.textContent = '';
      if (itemCatSelect?.value === '__add_new__') {
        itemCatSelect.value = '';
      }
    }

    function commitNewCategory() {
      if (newCatErrEl) newCatErrEl.textContent = '';
      const rawName = newCatNameInput?.value.trim() || '';
      if (rawName.length < 2) {
        if (newCatErrEl) newCatErrEl.textContent = 'يرجى كتابة اسم التصنيف الجديد (حرفان على الأقل).';
        newCatNameInput?.focus();
        return null;
      }
      const res = StorageManager.addCategory(
        rawName,
        newCatIconSelect?.value || '🏷️',
        newCatStudentCheck?.checked || false
      );
      if (!res.ok) {
        if (newCatErrEl) newCatErrEl.textContent = res.error;
        return null;
      }
      populateCategorySelects(res.category.id);
      closeNewCategoryPanel();
      if (itemCatSelect) itemCatSelect.value = res.category.id;
      const catErr = document.getElementById('err-itemCategory');
      if (catErr) catErr.textContent = '';

      MarketplaceModule.renderHomeSections();
      MarketplaceModule.renderMarketplace();
      MarketplaceModule.renderStudentCorner();
      ImpactModule.renderCommunityDashboard();

      showToast(
        res.alreadyExists
          ? `التصنيف «${res.category.label}» موجود بالفعل وتم اختياره.`
          : `✨ تم إضافة التصنيف الجديد «${res.category.label}» وحفظه ليظهر لجميع المستخدمين!`
      );
      return res.category;
    }

    document.getElementById('toggleNewCatBtn')?.addEventListener('click', () => {
      if (newCatPanel?.classList.contains('hidden')) {
        openNewCategoryPanel();
      } else {
        closeNewCategoryPanel();
      }
    });

    itemCatSelect?.addEventListener('change', () => {
      if (itemCatSelect.value === '__add_new__') {
        openNewCategoryPanel();
      }
    });

    document.getElementById('saveNewCategoryBtn')?.addEventListener('click', () => {
      commitNewCategory();
    });

    document.getElementById('cancelNewCategoryBtn')?.addEventListener('click', () => {
      closeNewCategoryPanel();
    });

    newCatNameInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitNewCategory();
      }
    });

    typeSelect?.addEventListener('change', () => {
      const isExchange = typeSelect.value === 'تبادل';
      document.getElementById('desiredCategoryGroup')?.classList.toggle('hidden', !isExchange);
      document.getElementById('desiredItemGroup')?.classList.toggle('hidden', !isExchange);
    });

    imageInput?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      const errEl = document.getElementById('err-itemImage');
      if (errEl) errEl.textContent = '';
      if (!file) return;

      try {
        uploadedImageDataUrl = await ValidationModule.compressImage(file);
        previewImg.src = uploadedImageDataUrl;
        previewBox.classList.remove('hidden');
      } catch (errMsg) {
        if (errEl) errEl.textContent = errMsg;
        imageInput.value = '';
        uploadedImageDataUrl = null;
      }
    });

    document.getElementById('removeImageBtn')?.addEventListener('click', () => {
      uploadedImageDataUrl = null;
      if (imageInput) imageInput.value = '';
      previewBox?.classList.add('hidden');
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      document.querySelectorAll('.error-msg').forEach(el => (el.textContent = ''));

      if (!newCatPanel?.classList.contains('hidden') && newCatNameInput?.value.trim()) {
        const created = commitNewCategory();
        if (!created) return;
      }

      const selectedCategory = document.getElementById('itemCategory').value;
      const formData = {
        title: document.getElementById('itemTitle').value.trim(),
        category: selectedCategory === '__add_new__' ? '' : selectedCategory,
        condition: document.getElementById('itemCondition').value,
        listingType: document.getElementById('itemType').value,
        desiredCategory: document.getElementById('itemDesiredCategory').value,
        desiredText: document.getElementById('itemDesiredText').value.trim(),
        description: document.getElementById('itemDescription').value.trim()
      };

      const { isValid, errors } = ValidationModule.validateItemForm(formData);
      if (!isValid) {
        Object.entries(errors).forEach(([fieldId, msg]) => {
          const errEl = document.getElementById(`err-${fieldId}`);
          if (errEl) errEl.textContent = msg;
        });
        showToast('يرجى تصحيح الحقول المطلوبة أولاً.');
        return;
      }

      const user = StorageManager.getUser();
      const newItem = {
        id: 'itm_' + Date.now(),
        ...formData,
        image: uploadedImageDataUrl || StorageManager.getCategoryPlaceholder(formData.category),
        owner: { id: user.id, name: user.name, faculty: user.faculty },
        status: 'متاح',
        createdAt: new Date().toISOString()
      };

      const saved = StorageManager.addItem(newItem);
      if (!saved) {
        showToast('تعذر الحفظ بسبب امتلاء ذاكرة المتصفح. جرّب صورة أصغر.');
        return;
      }

      form.reset();
      uploadedImageDataUrl = null;
      previewBox?.classList.add('hidden');
      showToast('🎉 تم نشر غرضك بنجاح في منصة جدّدها!');
      navigateTo('marketplace');
    });
  }

  // تفويض الأحداث العام
  document.body.addEventListener('click', (e) => {
    const navTrigger = e.target.closest('[data-nav]');
    if (navTrigger) {
      e.preventDefault();
      navigateTo(navTrigger.dataset.nav);
      return;
    }

    const catJump = e.target.closest('[data-jump-category]');
    if (catJump) {
      const cat = catJump.dataset.jumpCategory;
      navigateTo('marketplace');
      const filter = document.getElementById('marketCategoryFilter');
      if (filter) {
        filter.value = cat;
        MarketplaceModule.renderMarketplace();
      }
      return;
    }

    const dashCat = e.target.closest('[data-dash-cat]');
    if (dashCat) {
      const filter = document.getElementById('marketCategoryFilter');
      if (filter) {
        filter.value = dashCat.dataset.dashCat;
        MarketplaceModule.renderMarketplace();
      }
      return;
    }

    const dashType = e.target.closest('[data-dash-type]');
    if (dashType) {
      const typeFilter = document.getElementById('marketTypeFilter');
      if (typeFilter) {
        typeFilter.value = dashType.dataset.dashType;
        MarketplaceModule.renderMarketplace();
      }
      return;
    }

    const studentTab = e.target.closest('[data-student-cat]');
    if (studentTab) {
      MarketplaceModule.setStudentCategory(studentTab.dataset.studentCat);
      return;
    }

    const matchTab = e.target.closest('[data-match-mode]');
    if (matchTab) {
      MatchingModule.setMatchMode(matchTab.dataset.matchMode);
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.dataset.action;
      const id = actionEl.dataset.id;

      if (action === 'toggle-fav') {
        const added = FavoritesModule.toggle(id);
        showToast(added ? 'تمت الإضافة إلى المفضلة ❤️' : 'تمت الإزالة من المفضلة');
        MarketplaceModule.renderHomeSections();
        MarketplaceModule.renderMarketplace();
        MarketplaceModule.renderStudentCorner();
        FavoritesModule.renderFavoritesView();
      } else if (action === 'view-details') {
        MarketplaceModule.openItemModal(id);
      } else if (action === 'request-exchange') {
        document.getElementById('itemModal')?.classList.add('hidden');
        showToast('✅ تم إرسال طلبك لصاحب الغرض بنجاح! سيتواصل معك قريباً.');
      } else if (action === 'mark-reused') {
        StorageManager.updateItemStatus(id, 'تمت الاستفادة');
        const user = StorageManager.getUser();
        StorageManager.updateUser({ completedSwaps: user.completedSwaps + 1 });
        ProfileModule.renderProfileView();
        showToast('🌱 رائع! تم تسجيل الغرض كـ «تمت الاستفادة منه» وتحديث إحصائياتك.');
      } else if (action === 'delete-item') {
        StorageManager.deleteItem(id);
        ProfileModule.renderProfileView();
        showToast('تم حذف الغرض من قائمتك.');
      }
      return;
    }

    if (e.target.id === 'resetDemoBtn') {
      StorageManager.resetDemoData();
      populateCategorySelects('all', 'أي تصنيف');
      FavoritesModule.updateBadge();
      MarketplaceModule.renderHomeSections();
      MarketplaceModule.renderMarketplace();
      MarketplaceModule.renderStudentCorner();
      ImpactModule.renderCommunityDashboard();
      ProfileModule.renderProfileView();
      showToast('تمت إعادة ضبط البيانات والتصنيفات التجريبية بنجاح.');
    }
  });

  ['marketSearch', 'marketCategoryFilter', 'marketTypeFilter', 'marketConditionFilter', 'marketSort'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => MarketplaceModule.renderMarketplace());
    document.getElementById(id)?.addEventListener('change', () => MarketplaceModule.renderMarketplace());
  });

  document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
    document.getElementById('marketSearch').value = '';
    document.getElementById('marketCategoryFilter').value = 'all';
    document.getElementById('marketTypeFilter').value = 'all';
    document.getElementById('marketConditionFilter').value = 'all';
    document.getElementById('marketSort').value = 'newest';
    MarketplaceModule.renderMarketplace();
  });

  document.getElementById('matchSourceSelect')?.addEventListener('change', () => MatchingModule.renderMatchingView());
  document.getElementById('matchMinScore')?.addEventListener('input', () => MatchingModule.renderMatchingView());
  document.getElementById('runMatchBtn')?.addEventListener('click', () => {
    MatchingModule.renderMatchingView();
    showToast('تم تحديث تحليل المطابقة الذكية ⚡');
  });

  document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
    document.getElementById('navLinks')?.classList.toggle('open');
  });

  document.getElementById('closeModalBtn')?.addEventListener('click', () => {
    document.getElementById('itemModal')?.classList.add('hidden');
  });

  document.getElementById('itemModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'itemModal') e.target.classList.add('hidden');
  });

  populateCategorySelects();
  initTheme();
  initAddItemForm();
  FavoritesModule.updateBadge();
  MarketplaceModule.renderHomeSections();
  ImpactModule.init();
});