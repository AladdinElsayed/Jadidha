/**
 * favorites.js
 * إدارة المفضلة وحفظها في LocalStorage وتحديث العداد.
 */
const FavoritesModule = (() => {
  function isFavorite(itemId) {
    return StorageManager.getFavorites().includes(itemId);
  }

  function toggle(itemId) {
    const favs = StorageManager.getFavorites();
    const index = favs.indexOf(itemId);
    let added = false;

    if (index === -1) {
      favs.push(itemId);
      added = true;
    } else {
      favs.splice(index, 1);
    }

    StorageManager.saveFavorites(favs);
    updateBadge();
    return added;
  }

  function updateBadge() {
    const badge = document.getElementById('navFavCount');
    if (badge) {
      badge.textContent = StorageManager.getFavorites().length;
    }
  }

  function renderFavoritesView() {
    const grid = document.getElementById('favoritesGrid');
    if (!grid) return;

    const favIds = StorageManager.getFavorites();
    const allItems = StorageManager.getItems();
    const favItems = allItems.filter(item => favIds.includes(item.id));

    if (favItems.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>قائمة المفضلة فارغة حالياً</h3>
          <p class="muted">اضغط على أيقونة القلب ❤️ في أي بطاقة لحفظ الأغراض التي تهمك هنا.</p>
          <button class="btn btn-primary mt-24" data-nav="marketplace">تصفح السوق</button>
        </div>`;
      return;
    }

    grid.innerHTML = favItems.map(item => MarketplaceModule.createItemCardHTML(item)).join('');
  }

  return {
    isFavorite,
    toggle,
    updateBadge,
    renderFavoritesView
  };
})();
