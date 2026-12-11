(() => {
  const I18N = {
    'zh-TW': {
      brandSub: '特戰英豪每日商店 & 夜市查詢',
      switchAccount: '切換帳號 / 登出',
      localSecureBadge: '100% 本機運行・不經第三方伺服器',
      heroTitle: '不用開遊戲，隨時查看今日商店造型',
      heroDesc: '仿 DailyVal 極簡風格設計。透過 Riot 官方登入頁取得暫時授權網址，即可查詢你的每日 4 把造型、夜市折扣與錢包餘額。',
      step1Title: '前往 Riot 官方頁面登入',
      step1Desc: '點擊下方按鈕開啟 Riot 官方登入頁（支援二階段驗證）。登入成功後頁面會跳轉至 playvalorant.com（畫面可能顯示 404 或空白，屬正常現象）。',
      openRiotLogin: '開啟 Riot 官方登入頁',
      step2Title: '貼上登入後的完整網址',
      step2Desc: '複製跳轉後瀏覽器網址列的完整內容（包含 <code>#access_token=...</code>）並貼到下方。',
      regionLabel: '伺服器區域',
      regionAuto: '自動偵測（推薦）',
      checkShopBtn: '查詢今日商店',
      demoModeBtn: '預覽示範（Demo）',
      securityTitle: '安全性說明：',
      securityDesc: '你的密碼僅輸入於 Riot 官方網域，本程式僅在本機解析暫時性 Token（約 1 小時後自動失效）並直接向 Riot API 查詢商店，不會寫入硬碟或上傳任何資料。',
      demoActiveTitle: '目前為預覽示範模式（Demo）',
      demoActiveDesc: ' — 顯示的是從 Valorant 官方資料庫即時載入的隨機範例造型。',
      connectRealBtn: '改用我的 Riot 帳號查詢',
      refreshBtn: '↻ 重新整理',
      dailyShopTitle: '今日每日商店',
      dailyOffersCount: '4 項輪替造型',
      resetsIn: '距離刷新',
      nightMarketTitle: '夜市 Night Market',
      revealAllBtn: '全部翻牌',
      endsIn: '距離結束',
      nmInactiveText: '目前尚未開放夜市活動，開放期間將自動顯示 6 張專屬折扣卡。',
      chromasLabel: '炫彩樣式',
      levelsLabel: '升級特效預覽',
      loadingShop: '正在讀取今日商店資料...',
      affordable: 'VP 足夠',
      clickToReveal: '點擊翻開夜市卡片',
      nmActiveCount: '6 張專屬折扣',
      nmClosedCount: '未開放',
      updatedAt: '更新時間：',
      imageView: '圖片預覽',
      levelPrefix: '等級 ',
      daysUnit: '天 ',
      demoTag: '示範模式',
      proxyLabel: '遠端查詢代理網址（GitHub Pages 查真實帳號用，例如 Cloudflare Worker）',
      proxyHint: '因 Riot API 阻擋瀏覽器跨網域請求，在 GitHub Pages 上查詢真實帳號需搭配本機 <code>start.bat</code> 或免費 Cloudflare Worker 代理；「預覽示範（Demo）」可直接點擊使用。',
      proxyMissingErr: '目前運行於純靜態網頁（如 GitHub Pages），請先填入你的代理伺服器網址（可免費部署專案內的 cloudflare-worker/worker.js），或改於電腦執行 start.bat 查詢真實帳號。'
    },
    'en-US': {
      brandSub: 'VALORANT Daily Store & Night Market',
      switchAccount: 'Switch Account / Logout',
      localSecureBadge: '100% Local Server · Zero Third-Party Relay',
      heroTitle: 'Check Today’s VALORANT Shop Without Launching the Game',
      heroDesc: 'Inspired by DailyVal. Sign in via Riot’s official page, paste the redirected URL, and view your 4 daily skins, Night Market discounts, and wallet balance.',
      step1Title: 'Sign in on Riot’s Official Page',
      step1Desc: 'Open Riot’s official login page below (2FA supported). After signing in, your browser redirects to playvalorant.com (a 404 or blank page is completely normal).',
      openRiotLogin: 'Open Riot Official Login',
      step2Title: 'Paste the Redirected URL',
      step2Desc: 'Copy the entire URL from your browser address bar (including <code>#access_token=...</code>) and paste it below.',
      regionLabel: 'Server Region',
      regionAuto: 'Auto-Detect (Recommended)',
      checkShopBtn: 'Check Today’s Shop',
      demoModeBtn: 'Preview Demo',
      securityTitle: 'Security Note:',
      securityDesc: 'Your password is only entered on riotgames.com. This local app parses your temporary token (~1h expiry) in memory and queries Riot directly without saving credentials.',
      demoActiveTitle: 'Demo Preview Mode',
      demoActiveDesc: ' — Displaying live skins from valorant-api.com as a realistic sample store.',
      connectRealBtn: 'Connect My Riot Account',
      refreshBtn: '↻ Refresh',
      dailyShopTitle: 'Daily Shop',
      dailyOffersCount: '4 Rotating Offers',
      resetsIn: 'Resets in',
      nightMarketTitle: 'Night Market',
      revealAllBtn: 'Reveal All',
      endsIn: 'Ends in',
      nmInactiveText: 'Night Market is currently closed. When active, your 6 discounted offers will appear here.',
      chromasLabel: 'Chromas',
      levelsLabel: 'Level Previews',
      loadingShop: 'Loading today’s storefront...',
      affordable: 'Can Afford',
      clickToReveal: 'Click to Reveal',
      nmActiveCount: '6 Discounted Offers',
      nmClosedCount: 'Inactive',
      updatedAt: 'Updated: ',
      imageView: 'Image',
      levelPrefix: 'Level ',
      daysUnit: 'd ',
      demoTag: 'DEMO',
      proxyLabel: 'Remote Proxy URL (Required on GitHub Pages for live Riot queries)',
      proxyHint: 'Riot API blocks browser CORS requests. On GitHub Pages, configure a free Cloudflare Worker (included in <code>cloudflare-worker/worker.js</code>) or run <code>start.bat</code> locally. Demo mode works directly!',
      proxyMissingErr: 'Running on static hosting (GitHub Pages). Enter your Cloudflare Worker proxy URL above or run start.bat locally to query your real Riot store.'
    }
  };

  const RIOT_AUTH_URL_DEFAULT =
    'https://auth.riotgames.com/authorize?redirect_uri=https%3A%2F%2Fplayvalorant.com%2Fopt_in&client_id=play-valorant-web-prod&response_type=token%20id_token&nonce=1&scope=account%20openid';
  const VP_UUID = '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741';
  const RP_UUID = 'e59aa87c-4cbf-517a-5983-6e81511be9b7';
  const KC_UUID = '85ca954a-41f2-ce94-9b45-8ca3dd39a00d';

  const state = {
    lang: localStorage.getItem('valshop_lang') || 'zh-TW',
    hasLocalApi: false,
    proxyUrl: localStorage.getItem('valshop_proxy_url') || '',
    mode: null, // 'live' | 'demo'
    lastUrl: sessionStorage.getItem('valshop_redirect_url') || '',
    lastShard: sessionStorage.getItem('valshop_shard') || 'auto',
    shopData: null,
    revealedCards: new Set(),
    countdownTimer: null,
    dailyEndTime: null,
    nmEndTime: null
  };

  const el = {
    loginView: document.getElementById('loginView'),
    shopView: document.getElementById('shopView'),
    riotLoginLink: document.getElementById('riotLoginLink'),
    shopForm: document.getElementById('shopForm'),
    redirectUrlInput: document.getElementById('redirectUrlInput'),
    shardSelect: document.getElementById('shardSelect'),
    proxyConfigWrap: document.getElementById('proxyConfigWrap'),
    proxyUrlInput: document.getElementById('proxyUrlInput'),
    btnDemoMode: document.getElementById('btnDemoMode'),
    btnSwitchAccount: document.getElementById('btnSwitchAccount'),
    btnDemoToLive: document.getElementById('btnDemoToLive'),
    btnRefreshShop: document.getElementById('btnRefreshShop'),
    btnRevealAll: document.getElementById('btnRevealAll'),
    errorBanner: document.getElementById('errorBanner'),
    demoBanner: document.getElementById('demoBanner'),
    accountAvatar: document.getElementById('accountAvatar'),
    accountName: document.getElementById('accountName'),
    accountTag: document.getElementById('accountTag'),
    accountRegion: document.getElementById('accountRegion'),
    lastUpdatedText: document.getElementById('lastUpdatedText'),
    iconVP: document.getElementById('iconVP'),
    iconRP: document.getElementById('iconRP'),
    iconKC: document.getElementById('iconKC'),
    walletVP: document.getElementById('walletVP'),
    walletRP: document.getElementById('walletRP'),
    walletKC: document.getElementById('walletKC'),
    dailyCountdown: document.getElementById('dailyCountdown'),
    dailyGrid: document.getElementById('dailyGrid'),
    nmStatusPill: document.getElementById('nmStatusPill'),
    nmCountdownBox: document.getElementById('nmCountdownBox'),
    nmCountdown: document.getElementById('nmCountdown'),
    nmInactiveBox: document.getElementById('nmInactiveBox'),
    nightMarketGrid: document.getElementById('nightMarketGrid'),
    loadingOverlay: document.getElementById('loadingOverlay'),
    loadingText: document.getElementById('loadingText'),
    skinModal: document.getElementById('skinModal'),
    btnCloseModal: document.getElementById('btnCloseModal'),
    modalTier: document.getElementById('modalTier'),
    modalSkinTitle: document.getElementById('modalSkinTitle'),
    modalPrice: document.getElementById('modalPrice'),
    modalSkinImage: document.getElementById('modalSkinImage'),
    modalVideo: document.getElementById('modalVideo'),
    modalChromasWrap: document.getElementById('modalChromasWrap'),
    modalChromas: document.getElementById('modalChromas'),
    modalLevelsWrap: document.getElementById('modalLevelsWrap'),
    modalLevels: document.getElementById('modalLevels')
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N['zh-TW'][key] || key;
  }

  function toArray(val) {
    if (!val) return [];
    return Array.isArray(val) ? val : [val];
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      const val = t(key);
      if (val.includes('<code>')) {
        node.innerHTML = val;
      } else {
        node.textContent = val;
      }
    });
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === state.lang);
    });
    document.documentElement.lang = state.lang === 'zh-TW' ? 'zh-Hant' : 'en';
  }

  function showError(msg) {
    if (!msg) {
      el.errorBanner.classList.add('hidden');
      el.errorBanner.textContent = '';
      return;
    }
    el.errorBanner.textContent = msg;
    el.errorBanner.classList.remove('hidden');
  }

  function setLoading(isLoading) {
    el.loadingOverlay.classList.toggle('hidden', !isLoading);
  }

  function formatNumber(n) {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return '--';
    return Number(n).toLocaleString();
  }

  function formatDuration(totalSeconds, includeDays = false) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const days = Math.floor(s / 86400);
    const hrs = Math.floor((s % 86400) / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (v) => String(v).padStart(2, '0');
    if (includeDays && days > 0) {
      return `${days}${t('daysUnit')}${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }
    const totalHrs = days * 24 + hrs;
    return `${pad(totalHrs)}:${pad(mins)}:${pad(secs)}`;
  }

  function startCountdowns() {
    if (state.countdownTimer) clearInterval(state.countdownTimer);
    const tick = () => {
      const now = Date.now();
      if (state.dailyEndTime) {
        el.dailyCountdown.textContent = formatDuration((state.dailyEndTime - now) / 1000, false);
      }
      if (state.nmEndTime) {
        el.nmCountdown.textContent = formatDuration((state.nmEndTime - now) / 1000, true);
      }
    };
    tick();
    state.countdownTimer = setInterval(tick, 1000);
  }

  function getVpIcon(data) {
    return (data && data.currencies && data.currencies.vp && data.currencies.vp.icon)
      || 'https://media.valorant-api.com/currencies/85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741/displayicon.png';
  }

  function renderShop(data) {
    state.shopData = data;
    state.mode = data.mode;

    el.loginView.classList.add('hidden');
    el.shopView.classList.remove('hidden');
    el.btnSwitchAccount.classList.remove('hidden');
    el.demoBanner.classList.toggle('hidden', data.mode !== 'demo');

    // Account info
    const gameName = (data.account && data.account.gameName) || 'Agent';
    const tagLine = (data.account && data.account.tagLine) || '';
    el.accountAvatar.textContent = gameName.slice(0, 1).toUpperCase();
    el.accountName.textContent = gameName;
    el.accountTag.textContent = tagLine ? `#${tagLine}` : '';
    el.accountRegion.textContent = data.mode === 'demo' ? t('demoTag') : ((data.account && data.account.shard) || 'AP');

    const dt = new Date(data.fetchedAt || Date.now());
    el.lastUpdatedText.textContent = `${t('updatedAt')}${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;

    // Wallet
    const vpIcon = getVpIcon(data);
    el.iconVP.src = vpIcon;
    el.iconRP.src = (data.currencies && data.currencies.rp && data.currencies.rp.icon) || vpIcon;
    el.iconKC.src = (data.currencies && data.currencies.kc && data.currencies.kc.icon) || vpIcon;

    const walletVP = data.wallet ? data.wallet.vp : null;
    el.walletVP.textContent = formatNumber(walletVP);
    el.walletRP.textContent = formatNumber(data.wallet ? data.wallet.rp : null);
    el.walletKC.textContent = formatNumber(data.wallet ? data.wallet.kc : null);

    // Countdowns
    const now = Date.now();
    state.dailyEndTime = now + ((data.daily && data.daily.remainingSeconds) || 0) * 1000;
    state.nmEndTime = (data.nightMarket && data.nightMarket.active)
      ? now + (data.nightMarket.remainingSeconds || 0) * 1000
      : null;
    startCountdowns();

    // Render Daily 4 Skins
    const dailyOffers = toArray(data.daily && data.daily.offers);
    el.dailyGrid.innerHTML = '';
    dailyOffers.forEach((offer) => {
      const tierColor = (offer.tier && offer.tier.color) || '#5a9fe2';
      const tierName = (offer.tier && offer.tier.displayName) || '';
      const tierIcon = (offer.tier && offer.tier.icon) || '';
      const canAfford = walletVP !== null && offer.price !== null && walletVP >= offer.price;

      const card = document.createElement('article');
      card.className = 'skin-card';
      card.style.setProperty('--tier-color', tierColor);
      card.innerHTML = `
        <div class="card-top">
          <div class="tier-pill">
            ${tierIcon ? `<img src="${tierIcon}" alt="" />` : ''}
            <span>${escapeHtml(tierName)}</span>
          </div>
          ${canAfford ? `<span class="affordable-tag">${escapeHtml(t('affordable'))}</span>` : ''}
        </div>
        <div class="card-media">
          <img src="${offer.image || ''}" alt="${escapeHtml(offer.displayName)}" loading="lazy" />
        </div>
        <div class="card-bottom">
          <div class="skin-info">
            <div class="skin-weapon">${escapeHtml(offer.weaponName || '')}</div>
            <div class="skin-name" title="${escapeHtml(offer.displayName)}">${escapeHtml(offer.displayName)}</div>
          </div>
          <div class="skin-price">
            <img src="${vpIcon}" alt="VP" />
            <span>${formatNumber(offer.price)}</span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => openSkinModal(offer, offer.price, vpIcon));
      el.dailyGrid.appendChild(card);
    });

    // Render Night Market
    const nm = data.nightMarket;
    const nmOffers = toArray(nm && nm.offers);
    el.nightMarketGrid.innerHTML = '';

    if (nm && nm.active && nmOffers.length > 0) {
      el.nmInactiveBox.classList.add('hidden');
      el.nmCountdownBox.classList.remove('hidden');
      el.nmStatusPill.textContent = t('nmActiveCount');

      let hasUnrevealed = false;
      nmOffers.forEach((offer) => {
        const key = offer.bonusOfferId || offer.itemId;
        const isRevealed = offer.isSeen || state.revealedCards.has(key);
        if (!isRevealed) hasUnrevealed = true;

        const tierColor = (offer.tier && offer.tier.color) || '#d1548d';
        const tierIcon = (offer.tier && offer.tier.icon) || '';
        const tierName = (offer.tier && offer.tier.displayName) || '';

        const card = document.createElement('article');
        card.className = `nm-card${isRevealed ? ' revealed' : ''}`;
        card.style.setProperty('--tier-color', tierColor);
        card.innerHTML = `
          <div class="nm-cover">
            <div class="nm-cover-diamond"><span>✦</span></div>
            <div class="nm-cover-text">${escapeHtml(t('clickToReveal'))}</div>
          </div>
          <div class="nm-content">
            <div class="card-top">
              <div class="tier-pill">
                ${tierIcon ? `<img src="${tierIcon}" alt="" />` : ''}
                <span>${escapeHtml(tierName)}</span>
              </div>
              <span class="discount-badge">-${offer.discountPercent}%</span>
            </div>
            <div class="card-media">
              <img src="${offer.image || ''}" alt="${escapeHtml(offer.displayName)}" loading="lazy" />
            </div>
            <div class="card-bottom">
              <div class="skin-info">
                <div class="skin-weapon">${escapeHtml(offer.weaponName || '')}</div>
                <div class="skin-name" title="${escapeHtml(offer.displayName)}">${escapeHtml(offer.displayName)}</div>
              </div>
              <div class="nm-prices">
                <span class="nm-orig">${formatNumber(offer.originalPrice)} VP</span>
                <span class="nm-disc">
                  <img src="${vpIcon}" alt="VP" />
                  <span>${formatNumber(offer.discountPrice)}</span>
                </span>
              </div>
            </div>
          </div>
        `;
        card.addEventListener('click', () => {
          if (!card.classList.contains('revealed')) {
            card.classList.add('revealed');
            state.revealedCards.add(key);
            updateRevealAllButton(nmOffers);
          } else {
            openSkinModal(offer, offer.discountPrice, vpIcon);
          }
        });
        el.nightMarketGrid.appendChild(card);
      });

      el.btnRevealAll.classList.toggle('hidden', !hasUnrevealed);
    } else {
      el.nmInactiveBox.classList.remove('hidden');
      el.nmCountdownBox.classList.add('hidden');
      el.btnRevealAll.classList.add('hidden');
      el.nmStatusPill.textContent = t('nmClosedCount');
    }
  }

  function updateRevealAllButton(nmOffers) {
    const remaining = nmOffers.some((o) => !o.isSeen && !state.revealedCards.has(o.bonusOfferId || o.itemId));
    el.btnRevealAll.classList.toggle('hidden', !remaining);
  }

  function openSkinModal(offer, price, vpIcon) {
    const tierColor = (offer.tier && offer.tier.color) || '#5a9fe2';
    const tierIcon = (offer.tier && offer.tier.icon) || '';
    const tierName = (offer.tier && offer.tier.displayName) || '';

    el.modalTier.innerHTML = `
      <span class="tier-pill" style="--tier-color:${tierColor}">
        ${tierIcon ? `<img src="${tierIcon}" alt="" />` : ''}
        <span>${escapeHtml(tierName)}</span>
      </span>
    `;
    el.modalSkinTitle.textContent = offer.displayName;
    el.modalPrice.innerHTML = `<img src="${vpIcon}" alt="VP" /> <span>${formatNumber(price)} VP</span>`;

    // Reset media to base image
    el.modalVideo.pause();
    el.modalVideo.src = '';
    el.modalVideo.classList.add('hidden');
    el.modalSkinImage.classList.remove('hidden');
    el.modalSkinImage.src = offer.image || '';
    el.modalSkinImage.alt = offer.displayName;

    // Chromas
    const chromas = toArray(offer.chromas).filter((c) => c && (c.swatch || c.image));
    el.modalChromas.innerHTML = '';
    if (chromas.length > 1) {
      el.modalChromasWrap.classList.remove('hidden');
      chromas.forEach((ch, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `chroma-btn${idx === 0 ? ' active' : ''}`;
        btn.title = ch.displayName || `Chroma ${idx + 1}`;
        btn.innerHTML = `<img src="${ch.swatch || ch.image}" alt="" />`;
        btn.addEventListener('click', () => {
          el.modalChromas.querySelectorAll('.chroma-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          showModalImage(ch.image || offer.image);
          el.modalLevels.querySelectorAll('.level-btn').forEach((b, i) => b.classList.toggle('active', i === 0));
        });
        el.modalChromas.appendChild(btn);
      });
    } else {
      el.modalChromasWrap.classList.add('hidden');
    }

    // Levels with preview video
    const levels = toArray(offer.levels).filter((lv) => lv && lv.video);
    el.modalLevels.innerHTML = '';
    if (levels.length > 0) {
      el.modalLevelsWrap.classList.remove('hidden');

      const imgBtn = document.createElement('button');
      imgBtn.type = 'button';
      imgBtn.className = 'level-btn active';
      imgBtn.textContent = t('imageView');
      imgBtn.addEventListener('click', () => {
        el.modalLevels.querySelectorAll('.level-btn').forEach((b) => b.classList.remove('active'));
        imgBtn.classList.add('active');
        showModalImage(el.modalSkinImage.src || offer.image);
      });
      el.modalLevels.appendChild(imgBtn);

      levels.forEach((lv) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'level-btn';
        btn.textContent = `${t('levelPrefix')}${lv.index}`;
        btn.addEventListener('click', () => {
          el.modalLevels.querySelectorAll('.level-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          el.modalSkinImage.classList.add('hidden');
          el.modalVideo.classList.remove('hidden');
          el.modalVideo.src = lv.video;
          el.modalVideo.play().catch(() => {});
        });
        el.modalLevels.appendChild(btn);
      });
    } else {
      el.modalLevelsWrap.classList.add('hidden');
    }

    el.skinModal.classList.remove('hidden');
  }

  function showModalImage(src) {
    el.modalVideo.pause();
    el.modalVideo.src = '';
    el.modalVideo.classList.add('hidden');
    el.modalSkinImage.src = src;
    el.modalSkinImage.classList.remove('hidden');
  }

  function closeSkinModal() {
    el.modalVideo.pause();
    el.modalVideo.src = '';
    el.skinModal.classList.add('hidden');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getApiBase() {
    if (state.hasLocalApi) return '.';
    const cleaned = (el.proxyUrlInput ? el.proxyUrlInput.value : state.proxyUrl || '').trim().replace(/\/+$/, '');
    return cleaned;
  }

  function defaultTierPrice(devName, category) {
    const isMelee = String(category || '').includes('Melee');
    switch (devName) {
      case 'Select': return isMelee ? 1750 : 875;
      case 'Deluxe': return isMelee ? 2550 : 1275;
      case 'Premium': return isMelee ? 3550 : 1775;
      case 'Exclusive': return isMelee ? 4350 : 2175;
      case 'Ultra': return isMelee ? 4950 : 2475;
      default: return 1775;
    }
  }

  async function buildClientSideDemo(lang) {
    const [tiersRes, weaponsRes, currRes] = await Promise.all([
      fetch(`https://valorant-api.com/v1/contenttiers?language=${encodeURIComponent(lang)}`).then((r) => r.json()),
      fetch(`https://valorant-api.com/v1/weapons?language=${encodeURIComponent(lang)}`).then((r) => r.json()),
      fetch(`https://valorant-api.com/v1/currencies?language=${encodeURIComponent(lang)}`).then((r) => r.json())
    ]);

    const tierMap = {};
    (tiersRes.data || []).forEach((tr) => {
      const hex = tr.highlightColor && tr.highlightColor.length >= 6 ? `#${tr.highlightColor.slice(0, 6)}` : '#5a9fe2';
      tierMap[tr.uuid.toLowerCase()] = {
        uuid: tr.uuid,
        displayName: tr.displayName,
        devName: tr.devName,
        color: hex,
        icon: tr.displayIcon
      };
    });

    const currMap = {};
    (currRes.data || []).forEach((c) => {
      currMap[c.uuid.toLowerCase()] = { uuid: c.uuid, displayName: c.displayName, icon: c.displayIcon };
    });

    const pool = [];
    (weaponsRes.data || []).forEach((w) => {
      (w.skins || []).forEach((s) => {
        const tier = s.contentTierUuid ? tierMap[s.contentTierUuid.toLowerCase()] : null;
        const image = (s.chromas && s.chromas[0] && (s.chromas[0].fullRender || s.chromas[0].displayIcon))
          || (s.levels && s.levels[0] && s.levels[0].displayIcon)
          || s.displayIcon;
        if (!tier || !image || /標準|Standard|Random/i.test(s.displayName)) return;
        pool.push({
          uuid: s.uuid,
          level0Uuid: (s.levels && s.levels[0] && s.levels[0].uuid) || s.uuid,
          displayName: s.displayName,
          weaponName: w.displayName,
          weaponCategory: w.category,
          image,
          tier,
          chromas: (s.chromas || []).map((ch) => ({
            uuid: ch.uuid,
            displayName: ch.displayName,
            swatch: ch.swatch,
            image: ch.fullRender || ch.displayIcon || image,
            video: ch.streamedVideo
          })),
          levels: (s.levels || []).map((lv, idx) => ({
            index: idx + 1,
            uuid: lv.uuid,
            displayName: lv.displayName,
            levelItem: lv.levelItem,
            video: lv.streamedVideo
          }))
        });
      });
    });

    const now = new Date();
    let seed = now.getUTCFullYear() * 10000 + (now.getUTCMonth() + 1) * 100 + now.getUTCDate();
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const used = new Set();
    const pick = (tierName) => {
      const candidates = pool.filter((p) => p.tier.devName === tierName && !used.has(p.uuid));
      const arr = candidates.length ? candidates : pool.filter((p) => !used.has(p.uuid));
      const chosen = arr[Math.floor(rand() * arr.length)] || pool[0];
      used.add(chosen.uuid);
      return chosen;
    };

    const dailyOffers = ['Exclusive', 'Ultra', 'Premium', 'Deluxe'].map((tierName) => {
      const s = pick(tierName);
      return {
        offerId: s.level0Uuid,
        itemId: s.level0Uuid,
        displayName: s.displayName,
        weaponName: s.weaponName,
        image: s.image,
        price: defaultTierPrice(s.tier.devName, s.weaponCategory),
        tier: s.tier,
        chromas: s.chromas,
        levels: s.levels
      };
    });

    const nmTiers = ['Premium', 'Premium', 'Deluxe', 'Deluxe', 'Select', 'Premium'];
    const discounts = [42, 31, 48, 22, 36, 17];
    const nmOffers = nmTiers.map((tierName, i) => {
      const s = pick(tierName);
      const orig = defaultTierPrice(s.tier.devName, s.weaponCategory);
      const pct = discounts[i];
      return {
        bonusOfferId: `demo-nm-${i}`,
        itemId: s.level0Uuid,
        displayName: s.displayName,
        weaponName: s.weaponName,
        image: s.image,
        originalPrice: orig,
        discountPrice: Math.floor((orig * (100 - pct)) / 100),
        discountPercent: pct,
        isSeen: false,
        tier: s.tier,
        chromas: s.chromas,
        levels: s.levels
      };
    });

    const nextReset = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    const remainingSec = Math.max(0, Math.floor((nextReset - now.getTime()) / 1000));

    return {
      mode: 'demo',
      fetchedAt: now.toISOString(),
      expiresIn: 3600,
      account: { puuid: 'demo-account', gameName: 'DemoAgent', tagLine: 'VAL', region: 'AP', shard: 'AP' },
      wallet: { vp: 2450, rp: 165, kc: 7420 },
      currencies: { vp: currMap[VP_UUID], rp: currMap[RP_UUID], kc: currMap[KC_UUID] },
      daily: { remainingSeconds: remainingSec, offers: dailyOffers },
      nightMarket: { active: true, remainingSeconds: remainingSec + 86400 * 11, offers: nmOffers }
    };
  }

  async function fetchLiveShop(redirectUrl, shard) {
    showError('');
    const apiBase = getApiBase();
    if (!apiBase) {
      showError(t('proxyMissingErr'));
      return;
    }
    if (!state.hasLocalApi && apiBase) {
      state.proxyUrl = apiBase;
      localStorage.setItem('valshop_proxy_url', apiBase);
    }

    setLoading(true);
    try {
      const resp = await fetch(`${apiBase}/api/shop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          redirectUrl,
          shard,
          lang: state.lang
        })
      });
      const json = await resp.json();
      if (!resp.ok || json.error) {
        throw new Error(json.error || `HTTP ${resp.status}`);
      }
      state.lastUrl = redirectUrl;
      state.lastShard = shard;
      sessionStorage.setItem('valshop_redirect_url', redirectUrl);
      sessionStorage.setItem('valshop_shard', shard);
      renderShop(json);
    } catch (err) {
      showError(err.message || String(err));
      // If we were already on shopView and token expired, switch back to loginView so user sees error
      if (!el.shopView.classList.contains('hidden')) {
        el.shopView.classList.add('hidden');
        el.loginView.classList.remove('hidden');
        el.btnSwitchAccount.classList.add('hidden');
      }
    } finally {
      setLoading(false);
    }
  }

  async function fetchDemoShop() {
    showError('');
    setLoading(true);
    try {
      if (state.hasLocalApi) {
        const resp = await fetch(`./api/demo?lang=${encodeURIComponent(state.lang)}`);
        const json = await resp.json();
        if (!resp.ok || json.error) {
          throw new Error(json.error || `HTTP ${resp.status}`);
        }
        renderShop(json);
      } else {
        const demoJson = await buildClientSideDemo(state.lang);
        renderShop(demoJson);
      }
    } catch (err) {
      showError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  function logoutToLogin() {
    state.mode = null;
    state.shopData = null;
    state.revealedCards.clear();
    sessionStorage.removeItem('valshop_redirect_url');
    if (state.countdownTimer) clearInterval(state.countdownTimer);
    el.shopView.classList.add('hidden');
    el.loginView.classList.remove('hidden');
    el.btnSwitchAccount.classList.add('hidden');
    el.redirectUrlInput.value = '';
    showError('');
  }

  async function init() {
    applyTranslations();

    if (state.lastShard) {
      el.shardSelect.value = state.lastShard;
    }
    if (el.proxyUrlInput && state.proxyUrl) {
      el.proxyUrlInput.value = state.proxyUrl;
    }
    el.riotLoginLink.href = RIOT_AUTH_URL_DEFAULT;

    // Event bindings (bind immediately before any async network call)
    el.shopForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const url = el.redirectUrlInput.value.trim();
      if (!url) {
        showError(state.lang === 'zh-TW' ? '請先貼上 Riot 登入後的跳轉網址。' : 'Please paste the redirected Riot login URL first.');
        return;
      }
      fetchLiveShop(url, el.shardSelect.value);
    });

    el.btnDemoMode.addEventListener('click', () => {
      state.revealedCards.clear();
      fetchDemoShop();
    });

    el.btnSwitchAccount.addEventListener('click', logoutToLogin);
    el.btnDemoToLive.addEventListener('click', logoutToLogin);

    el.btnRefreshShop.addEventListener('click', () => {
      if (state.mode === 'demo') {
        fetchDemoShop();
      } else if (state.lastUrl) {
        fetchLiveShop(state.lastUrl, state.lastShard);
      } else {
        logoutToLogin();
      }
    });

    el.btnRevealAll.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!state.shopData || !state.shopData.nightMarket) return;
      toArray(state.shopData.nightMarket.offers).forEach((o) => {
        state.revealedCards.add(o.bonusOfferId || o.itemId);
      });
      document.querySelectorAll('.nm-card').forEach((c) => c.classList.add('revealed'));
      el.btnRevealAll.classList.add('hidden');
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.getAttribute('data-lang');
        if (nextLang === state.lang) return;
        state.lang = nextLang;
        localStorage.setItem('valshop_lang', nextLang);
        applyTranslations();
        if (state.mode === 'demo') {
          fetchDemoShop();
        } else if (state.mode === 'live' && state.lastUrl) {
          fetchLiveShop(state.lastUrl, state.lastShard);
        }
      });
    });

    el.btnCloseModal.addEventListener('click', (e) => {
      e.stopPropagation();
      closeSkinModal();
    });
    el.skinModal.addEventListener('click', (e) => {
      if (e.target === el.skinModal) closeSkinModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !el.skinModal.classList.contains('hidden')) {
        closeSkinModal();
      }
    });

    // Detect whether local PowerShell API server is running (vs static GitHub Pages)
    try {
      const resp = await fetch('./api/config');
      if (resp.ok) {
        const cfg = await resp.json();
        if (cfg && cfg.riotAuthUrl) {
          state.hasLocalApi = true;
          el.riotLoginLink.href = cfg.riotAuthUrl;
          if (el.proxyConfigWrap) el.proxyConfigWrap.classList.add('hidden');
        }
      }
    } catch (e) {
      state.hasLocalApi = false;
    }
    if (!state.hasLocalApi && el.proxyConfigWrap) {
      el.proxyConfigWrap.classList.remove('hidden');
    }
  }

  init();
})();
