/**
 * profile.js
 * إدارة الملف الشخصي للمستخدم، إحصائياته، وأغراضه المنشورة.
 */
const ProfileModule = (() => {
  function renderProfileView() {
    const headerCard = document.getElementById('profileHeaderCard');
    const grid = document.getElementById('userListingsGrid');
    if (!headerCard || !grid) return;

    const user = StorageManager.getUser();
    const allItems = StorageManager.getItems();
    const myItems = allItems.filter(i => i.owner?.id === user.id);
    const favCount = StorageManager.getFavorites().length;
    const avatarText = (user.name || 'م').trim().slice(0, 2);

    headerCard.innerHTML = `
      <div class="profile-identity">
        <div class="profile-avatar-lg">${avatarText}</div>
        <div>
          <h2>${user.name}</h2>
          <p class="muted">${user.faculty} • ${user.bio}</p>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:10px;">
            <span class="pill-tag" style="margin:0;">📦 أغراضي: ${myItems.length}</span>
            <span class="pill-tag" style="margin:0;">❤️ المفضلة: ${favCount}</span>
            <span class="pill-tag" style="margin:0;">🤝 عمليات ناجحة: ${user.completedSwaps}</span>
          </div>
        </div>
      </div>
      <div>
        <button class="btn btn-outline btn-sm" id="resetDemoBtn">إعادة ضبط البيانات التجريبية</button>
      </div>
    `;

    if (myItems.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>لم تقم بإضافة أي أغراض بعد</h3>
          <button class="btn btn-primary mt-24" data-nav="add-item">+ أضف غرضك الأول</button>
        </div>`;
      return;
    }

    grid.innerHTML = myItems.map(item =>
      MarketplaceModule.createItemCardHTML(item, { showOwnerControls: true })
    ).join('');
  }

  return {
    renderProfileView
  };
})();