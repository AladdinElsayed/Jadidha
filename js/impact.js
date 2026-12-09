/**
 * impact.js
 * حاسبة الأثر البيئي التفاعلية ولوحة إحصائيات المجتمع.
 */
const ImpactModule = (() => {
  const FACTORS = {
    books: { wasteKg: 0.85, co2Kg: 2.4, waterL: 45 },
    elec: { wasteKg: 1.4, co2Kg: 8.5, waterL: 120 },
    tools: { wasteKg: 0.6, co2Kg: 1.9, waterL: 30 },
    other: { wasteKg: 1.8, co2Kg: 4.2, waterL: 60 }
  };

  function updateCalculator() {
    const books = Number(document.getElementById('calcBooks')?.value || 0);
    const elec = Number(document.getElementById('calcElec')?.value || 0);
    const tools = Number(document.getElementById('calcTools')?.value || 0);
    const other = Number(document.getElementById('calcOther')?.value || 0);

    document.getElementById('calcBooksVal').textContent = books;
    document.getElementById('calcElecVal').textContent = elec;
    document.getElementById('calcToolsVal').textContent = tools;
    document.getElementById('calcOtherVal').textContent = other;

    const totalItems = books + elec + tools + other;
    const totalWaste = (
      books * FACTORS.books.wasteKg +
      elec * FACTORS.elec.wasteKg +
      tools * FACTORS.tools.wasteKg +
      other * FACTORS.other.wasteKg
    ).toFixed(1);

    const totalCo2 = (
      books * FACTORS.books.co2Kg +
      elec * FACTORS.elec.co2Kg +
      tools * FACTORS.tools.co2Kg +
      other * FACTORS.other.co2Kg
    ).toFixed(1);

    const totalWater = Math.round(
      books * FACTORS.books.waterL +
      elec * FACTORS.elec.waterL +
      tools * FACTORS.tools.waterL +
      other * FACTORS.other.waterL
    );

    const resultsGrid = document.getElementById('calcResultsGrid');
    if (resultsGrid) {
      resultsGrid.innerHTML = `
        <div class="kpi-box"><strong>${totalItems} غرض</strong><span>إجمالي الأغراض المنقذة</span></div>
        <div class="kpi-box"><strong>${totalWaste} كجم</strong><span>نفايات تم تقليلها (تقديري)</span></div>
        <div class="kpi-box"><strong>${totalCo2} كجم</strong><span>انبعاثات CO₂ تم تجنبها</span></div>
        <div class="kpi-box"><strong>${totalWater} لتر</strong><span>مياه تم توفيرها في التصنيع</span></div>
      `;
    }
  }

  function renderCommunityDashboard() {
    const items = StorageManager.getItems();
    const total = items.length;
    const reused = items.filter(i => i.status !== 'متاح').length + 24;
    const donations = items.filter(i => i.listingType === 'تبرع مجاني').length;
    const exchanges = items.filter(i => i.listingType === 'تبادل').length;

    const kpisEl = document.getElementById('communityKpis');
    if (kpisEl) {
      kpisEl.innerHTML = `
        <div class="kpi-box"><strong>${total}</strong><span>إجمالي الأغراض المعروضة</span></div>
        <div class="kpi-box"><strong>${reused}</strong><span>أغراض أُعيد استخدامها</span></div>
        <div class="kpi-box"><strong>${donations} تبرع / ${exchanges} تبادل</strong><span>توزيع المبادرات</span></div>
        <div class="kpi-box"><strong>${(reused * 1.15).toFixed(1)} كجم</strong><span>إجمالي النفايات الموفرة للمجتمع</span></div>
      `;
    }

    const chartEl = document.getElementById('categoryChartContainer');
    if (chartEl) {
      const maxCount = Math.max(1, ...StorageManager.CATEGORIES.map(c => items.filter(i => i.category === c.id).length));
      chartEl.innerHTML = StorageManager.CATEGORIES.map(cat => {
        const count = items.filter(i => i.category === cat.id).length;
        const pct = Math.round((count / maxCount) * 100);
        return `
          <div class="bar-row">
            <div class="bar-meta"><span>${cat.icon} ${cat.label}</span><strong>${count}</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      }).join('');
    }
  }

  function init() {
    ['calcBooks', 'calcElec', 'calcTools', 'calcOther'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', updateCalculator);
    });
    updateCalculator();
    renderCommunityDashboard();
  }

  return {
    init,
    updateCalculator,
    renderCommunityDashboard
  };
})();
