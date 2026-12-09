/**
 * matching.js
 * محرك المطابقة الذكية المتطور
 * المميزات:
 * 1. تطبيع النصوص العربية (إزالة التشكيل وتوحيد الألف والياء والتاء المربوطة) واستخراج الكلمات الدلالية.
 * 2. تحليل رباعي الأبعاد: توافق التصنيف (40%) + التشابه الدلالي (35%) + تكافؤ الحالة (15%) + القرب الأكاديمي (10%).
 * 3. اكتشاف التبادل الثنائي المباشر (Mutual Swap) والتبادل الثلاثي الذكي (3-Way Chain).
 */
const MatchingModule = (() => {
  let activeMatchMode = 'all';

  const STOP_WORDS = new Set([
    'من', 'في', 'على', 'او', 'مع', 'كتاب', 'ماده', 'مادة', 'اي', 'الى', 'عن', 'جدا', 'حاله', 'ممتازه', 'جيده'
  ]);

  function normalizeArabic(text = '') {
    return text
      .toLowerCase()
      .replace(/[ً-ٟ]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^؀-ۿa-z0-9\s]/g, ' ');
  }

  function tokenize(text = '') {
    return normalizeArabic(text)
      .split(/\s+/)
      .filter(w => w.length > 2 && !STOP_WORDS.has(w));
  }

  function computeJaccard(tokensA, tokensB) {
    if (!tokensA.length || !tokensB.length) return { ratio: 0, common: [] };
    const setB = new Set(tokensB);
    const common = [...new Set(tokensA.filter(t => setB.has(t)))];
    const unionSize = new Set([...tokensA, ...tokensB]).size;
    return {
      ratio: unionSize ? common.length / unionSize : 0,
      common
    };
  }

  function evaluatePair(sourceItem, candidateItem) {
    const reasons = [];

    const aWantsBCat = sourceItem.desiredCategory === candidateItem.category || sourceItem.desiredCategory === 'أي تصنيف';
    const bWantsACat = candidateItem.desiredCategory === sourceItem.category || candidateItem.desiredCategory === 'أي تصنيف';

    let catScore = 0;
    if (aWantsBCat && bWantsACat) {
      catScore = 40;
      reasons.push('توافق ثنائي مباشر في التصنيف');
    } else if (aWantsBCat || bWantsACat) {
      catScore = 22;
      reasons.push('توافق أحادي في التصنيف');
    }

    const aDesired = tokenize(sourceItem.desiredText);
    const bOffer = tokenize(`${candidateItem.title} ${candidateItem.description}`);
    const simAB = computeJaccard(aDesired, bOffer);

    const bDesired = tokenize(candidateItem.desiredText);
    const aOffer = tokenize(`${sourceItem.title} ${sourceItem.description}`);
    const simBA = computeJaccard(bDesired, aOffer);

    let semanticScore = 0;
    const allCommon = [...new Set([...simAB.common, ...simBA.common])];
    if (simAB.common.length > 0 && simBA.common.length > 0) {
      semanticScore = Math.min(35, 22 + allCommon.length * 5);
      reasons.push(`تطابق دلالي متبادل (${allCommon.slice(0, 3).join('، ')})`);
    } else if (allCommon.length > 0) {
      semanticScore = Math.min(24, 14 + allCommon.length * 4);
      reasons.push(`كلمات مفتاحية مشتركة (${allCommon.slice(0, 2).join('، ')})`);
    }

    const condRank = { 'جديد': 4, 'كالجديد': 3, 'جيد جداً': 2, 'مستعمل - بحالة جيدة': 1 };
    const diff = Math.abs((condRank[sourceItem.condition] || 2) - (condRank[candidateItem.condition] || 2));
    const condScore = diff === 0 ? 15 : diff === 1 ? 10 : 5;
    if (diff <= 1) {
      reasons.push(`تكافؤ في حالة الغرض (${candidateItem.condition})`);
    }

    let campusScore = 4;
    if (sourceItem.owner?.faculty && candidateItem.owner?.faculty &&
        normalizeArabic(sourceItem.owner.faculty) === normalizeArabic(candidateItem.owner.faculty)) {
      campusScore = 10;
      reasons.push(`نفس الكلية (${candidateItem.owner.faculty})`);
    }

    const totalScore = Math.min(99, catScore + semanticScore + condScore + campusScore);
    const isMutual = aWantsBCat && bWantsACat && (simAB.common.length > 0 || simBA.common.length > 0);

    return {
      score: totalScore,
      isMutual,
      breakdown: { catScore, semanticScore, condScore, campusScore },
      reasons: reasons.length ? reasons : ['عرض متاح للتبادل في مجتمعك']
    };
  }

  function findThreeWayChains(sourceItem, allItems) {
    const chains = [];
    const exchangeItems = allItems.filter(i => i.id !== sourceItem.id && i.listingType === 'تبادل');

    for (const itemB of exchangeItems) {
      const aWantsB = sourceItem.desiredCategory === itemB.category;
      if (!aWantsB) continue;

      for (const itemC of exchangeItems) {
        if (itemC.id === itemB.id) continue;
        const bWantsC = itemB.desiredCategory === itemC.category;
        const cWantsA = itemC.desiredCategory === sourceItem.category;

        if (bWantsC && cWantsA) {
          chains.push({
            itemB,
            itemC,
            score: 88
          });
        }
      }
    }
    return chains.slice(0, 3);
  }

  function setMatchMode(mode) {
    activeMatchMode = mode;
    renderMatchingView();
  }

  function renderMatchingView() {
    const select = document.getElementById('matchSourceSelect');
    const summary = document.getElementById('selectedSourceSummary');
    const container = document.getElementById('matchesContainer');
    const countBadge = document.getElementById('matchesCountBadge');
    const minScoreInput = document.getElementById('matchMinScore');
    const minScoreVal = document.getElementById('matchMinScoreVal');
    if (!select || !container) return;

    const minScore = Number(minScoreInput?.value || 40);
    if (minScoreVal) minScoreVal.textContent = `${minScore}%`;

    document.querySelectorAll('#matchModeTabs .tab-chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.matchMode === activeMatchMode);
    });

    const user = StorageManager.getUser();
    const allItems = StorageManager.getItems().filter(i => i.status === 'متاح');
    const userItems = allItems.filter(i => i.owner?.id === user.id);
    const pool = userItems.length > 0 ? userItems : allItems;

    const currentVal = select.value;
    select.innerHTML = pool.map(item =>
      `<option value="${item.id}">${item.title} (${item.category})</option>`
    ).join('');
    if (currentVal && pool.some(i => i.id === currentVal)) {
      select.value = currentVal;
    }

    const sourceItem = pool.find(i => i.id === select.value);
    if (!sourceItem) {
      container.innerHTML = `<div class="empty-state"><h3>لا توجد أغراض متاحة للمطابقة حالياً</h3></div>`;
      return;
    }

    if (summary) {
      summary.innerHTML = `
        <strong>الغرض المختار:</strong> ${sourceItem.title} (${sourceItem.condition}) &nbsp;|&nbsp;
        <strong>تبحث عن:</strong> ${sourceItem.desiredText || sourceItem.desiredCategory || 'أي غرض مناسب'}
      `;
    }

    let htmlParts = [];

    if (activeMatchMode === 'all' || activeMatchMode === 'chain') {
      const chains = findThreeWayChains(sourceItem, allItems);
      chains.forEach(ch => {
        htmlParts.push(`
          <div class="match-card">
            <img src="${ch.itemB.image}" alt="${ch.itemB.title}" />
            <div>
              <div class="match-badges-row">
                <span class="score-pill">توافق السلسلة: ${ch.score}%</span>
                <span class="match-type-tag">🔗 تبادل ثلاثي ذكي (3-Way Swap)</span>
              </div>
              <h3>احصل على: ${ch.itemB.title}</h3>
              <p class="muted">عبر حلقة تبادل ثلاثية ذكية تضمن حصول كل طرف على ما يحتاجه!</p>
              <div class="chain-box">
                <strong>مسار الحلقة:</strong> أنت تعطي <u>${sourceItem.title}</u> ← إلى <strong>${ch.itemC.owner.name}</strong> مقابل <u>${ch.itemC.title}</u> ← الذي يريده <strong>${ch.itemB.owner.name}</strong> ليعطيك <u>${ch.itemB.title}</u>.
              </div>
            </div>
            <div style="display:flex; flex-direction:column; gap:8px;">
              <button class="btn btn-primary btn-sm" data-action="request-exchange" data-id="${ch.itemB.id}">بدء السلسلة</button>
              <button class="btn btn-outline btn-sm" data-action="view-details" data-id="${ch.itemB.id}">التفاصيل</button>
            </div>
          </div>
        `);
      });
    }

    if (activeMatchMode === 'all' || activeMatchMode === 'mutual') {
      const candidates = allItems
        .filter(i => i.id !== sourceItem.id && i.listingType !== 'تبرع مجاني')
        .map(candidate => ({ candidate, ...evaluatePair(sourceItem, candidate) }))
        .filter(res => res.score >= minScore && (activeMatchMode !== 'mutual' || res.isMutual))
        .sort((a, b) => b.score - a.score);

      candidates.forEach(({ candidate, score, isMutual, breakdown, reasons }) => {
        htmlParts.push(`
          <div class="match-card">
            <img src="${candidate.image}" alt="${candidate.title}" />
            <div>
              <div class="match-badges-row">
                <span class="score-pill">نسبة التوافق: ${score}%</span>
                <span class="match-type-tag ${isMutual ? 'mutual' : ''}">
                  ${isMutual ? '🔄 تبادل ثنائي مثالي (Mutual)' : '✨ توافق مقترح'}
                </span>
              </div>
              <h3>${candidate.title}</h3>
              <p class="muted">${candidate.description}</p>
              <p style="font-size:0.85rem; margin-top:4px;"><strong>المُعلن (${candidate.owner.name}) يبحث عن:</strong> ${candidate.desiredText || candidate.desiredCategory}</p>
              <div class="score-breakdown">
                <span>• التصنيف: ${breakdown.catScore}/40</span>
                <span>• التشابه الدلالي: ${breakdown.semanticScore}/35</span>
                <span>• الحالة: ${breakdown.condScore}/15</span>
                <span>• القرب الأكاديمي: ${breakdown.campusScore}/10</span>
              </div>
              <div class="match-reasons">
                ${reasons.map(r => `<span class="reason-tag">✓ ${r}</span>`).join('')}
              </div>
            </div>
            <div style="display:flex; flex-direction:column; gap:8px;">
              <button class="btn btn-primary btn-sm" data-action="request-exchange" data-id="${candidate.id}">إتمام التبادل</button>
              <button class="btn btn-outline btn-sm" data-action="view-details" data-id="${candidate.id}">التفاصيل</button>
            </div>
          </div>
        `);
      });
    }

    if (countBadge) countBadge.textContent = `${htmlParts.length} اقتراح متوافق`;

    if (htmlParts.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>لا توجد تطابقات عند نسبة ${minScore}%</h3>
          <p class="muted">جرّب تقليل شريط «الحد الأدنى لنسبة التوافق» أو اختيار غرض آخر.</p>
        </div>`;
      return;
    }

    container.innerHTML = htmlParts.join('');
  }

  return {
    evaluatePair,
    renderMatchingView,
    setMatchMode
  };
})();