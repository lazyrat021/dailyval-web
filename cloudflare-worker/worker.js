/**
 * VALSHOP Cloudflare Worker Proxy (Free Tier Friendly)
 *
 * Optional: Deploy this single file to Cloudflare Workers so you can query
 * your live VALORANT daily store directly from GitHub Pages on your phone or PC
 * without needing to keep your local PC server running.
 */

const VP_UUID = '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741';
const RP_UUID = 'e59aa87c-4cbf-517a-5983-6e81511be9b7';
const KC_UUID = '85ca954a-41f2-ce94-9b45-8ca3dd39a00d';
const CLIENT_PLATFORM =
  'ew0KCSJwbGF0Zm9ybVR5cGUiOiAiUEMiLA0KCSJwbGF0Zm9ybU9TIjogIldpbmRvd3MiLA0KCSJwbGF0Zm9ybU9TVmVyc2lvbiI6ICIxMC4wLjE5MDQyLjEuMjU2LjY0Yml0IiwNCgkicGxhdGZvcm1DaGlwc2V0IjogIlVua25vd24iDQp9';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function jsonResp(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS
    }
  });
}

function parseRiotInput(text) {
  const trimmed = String(text || '').trim();
  const accessMatch = trimmed.match(/access_token=([^&\s]+)/);
  const idMatch = trimmed.match(/id_token=([^&\s]+)/);
  const expMatch = trimmed.match(/expires_in=(\d+)/);
  let accessToken = accessMatch ? decodeURIComponent(accessMatch[1]) : null;
  if (!accessToken && /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(trimmed)) {
    accessToken = trimmed;
  }
  if (!accessToken) {
    throw new Error('在貼上的內容中找不到 access_token，請完整複製 Riot 登入後的跳轉網址。');
  }
  return {
    accessToken,
    idToken: idMatch ? decodeURIComponent(idMatch[1]) : null,
    expiresIn: expMatch ? parseInt(expMatch[1], 10) : 3600
  };
}

function resolveShard(raw) {
  const r = String(raw || 'ap').toLowerCase().trim();
  if (r === 'latam' || r === 'br') return 'na';
  if (['na', 'eu', 'ap', 'kr'].includes(r)) return r;
  return 'ap';
}

function getOfferPrice(costObj) {
  if (!costObj) return null;
  for (const [k, v] of Object.entries(costObj)) {
    if (k.toLowerCase() === VP_UUID) return Number(v);
  }
  const vals = Object.values(costObj);
  return vals.length ? Number(vals[0]) : null;
}

async function fetchCatalog(lang) {
  const safeLang = lang === 'en-US' ? 'en-US' : 'zh-TW';
  const [verRes, tiersRes, weaponsRes, currRes] = await Promise.all([
    fetch('https://valorant-api.com/v1/version').then((r) => r.json()),
    fetch(`https://valorant-api.com/v1/contenttiers?language=${safeLang}`).then((r) => r.json()),
    fetch(`https://valorant-api.com/v1/weapons?language=${safeLang}`).then((r) => r.json()),
    fetch(`https://valorant-api.com/v1/currencies?language=${safeLang}`).then((r) => r.json())
  ]);

  const tierMap = {};
  for (const t of tiersRes.data || []) {
    const color = t.highlightColor && t.highlightColor.length >= 6 ? `#${t.highlightColor.slice(0, 6)}` : '#5a9fe2';
    tierMap[t.uuid.toLowerCase()] = { uuid: t.uuid, displayName: t.displayName, devName: t.devName, color, icon: t.displayIcon };
  }
  const currencyMap = {};
  for (const c of currRes.data || []) {
    currencyMap[c.uuid.toLowerCase()] = { uuid: c.uuid, displayName: c.displayName, icon: c.displayIcon };
  }

  const skinByUuid = {};
  for (const w of weaponsRes.data || []) {
    for (const s of w.skins || []) {
      const tier = s.contentTierUuid ? tierMap[s.contentTierUuid.toLowerCase()] || null : null;
      const image =
        (s.chromas && s.chromas[0] && (s.chromas[0].fullRender || s.chromas[0].displayIcon)) ||
        (s.levels && s.levels[0] && s.levels[0].displayIcon) ||
        s.displayIcon ||
        '';
      const rec = {
        uuid: s.uuid,
        displayName: s.displayName,
        weaponName: w.displayName,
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
      };
      skinByUuid[s.uuid.toLowerCase()] = rec;
      for (const lv of s.levels || []) {
        if (lv.uuid) skinByUuid[lv.uuid.toLowerCase()] = rec;
      }
    }
  }

  return {
    version: (verRes.data && verRes.data.riotClientVersion) || 'release-13.11-shipping-8-6022148',
    currencyMap,
    skinByUuid
  };
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    if (url.pathname === '/api/health') {
      return jsonResp({ ok: true });
    }

    if (url.pathname === '/api/shop' && request.method === 'POST') {
      try {
        const body = await request.json();
        const { accessToken, idToken, expiresIn } = parseRiotInput(body.redirectUrl);
        const lang = body.lang || 'zh-TW';
        const reqShard = body.shard || 'auto';

        const authHeaders = { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' };

        const [entResp, userResp, catalog] = await Promise.all([
          fetch('https://entitlements.auth.riotgames.com/api/token/v1', { method: 'POST', headers: authHeaders, body: '{}' }),
          fetch('https://auth.riotgames.com/userinfo', { headers: { Authorization: `Bearer ${accessToken}` } }),
          fetchCatalog(lang)
        ]);

        if (!entResp.ok) {
          throw new Error(`Riot Token 已過期或無效（HTTP ${entResp.status}），請重新登入 Riot 並複製新網址。`);
        }
        const entJson = await entResp.json();
        const userJson = await userResp.json();
        const puuid = userJson.sub;
        const gameName = (userJson.acct && userJson.acct.game_name) || 'Player';
        const tagLine = (userJson.acct && userJson.acct.tag_line) || '';

        let detectedRegion = reqShard;
        if (reqShard === 'auto') {
          if (!idToken) throw new Error('缺少 id_token，請手動選擇伺服器區域。');
          const geoResp = await fetch('https://riot-geo.pas.si.riotgames.com/pas/v1/product/valorant', {
            method: 'PUT',
            headers: authHeaders,
            body: JSON.stringify({ id_token: idToken })
          });
          const geoJson = await geoResp.json();
          detectedRegion = (geoJson.affinities && geoJson.affinities.live) || 'ap';
        }
        const shard = resolveShard(detectedRegion);

        const pdHeaders = {
          Authorization: `Bearer ${accessToken}`,
          'X-Riot-Entitlements-JWT': entJson.entitlements_token,
          'X-Riot-ClientPlatform': CLIENT_PLATFORM,
          'X-Riot-ClientVersion': catalog.version,
          'Content-Type': 'application/json'
        };

        let storeResp = await fetch(`https://pd.${shard}.a.pvp.net/store/v3/storefront/${puuid}`, {
          method: 'POST',
          headers: pdHeaders,
          body: '{}'
        });
        if (storeResp.status === 404 || storeResp.status === 405) {
          storeResp = await fetch(`https://pd.${shard}.a.pvp.net/store/v2/storefront/${puuid}`, { headers: pdHeaders });
        }
        if (!storeResp.ok) {
          throw new Error(`無法讀取每日商店（區域：${shard}，HTTP ${storeResp.status}）。`);
        }
        const store = await storeResp.json();

        const walletResp = await fetch(`https://pd.${shard}.a.pvp.net/store/v1/wallet/${puuid}`, { headers: pdHeaders });
        const wallet = { vp: null, rp: null, kc: null };
        if (walletResp.ok) {
          const wJson = await walletResp.json();
          for (const [k, v] of Object.entries(wJson.Balances || {})) {
            if (k.toLowerCase() === VP_UUID) wallet.vp = Number(v);
            else if (k.toLowerCase() === RP_UUID) wallet.rp = Number(v);
            else if (k.toLowerCase() === KC_UUID) wallet.kc = Number(v);
          }
        }

        const lookup = (id) =>
          (id && catalog.skinByUuid[id.toLowerCase()]) || {
            uuid: id,
            displayName: `Unknown Skin (${id})`,
            weaponName: 'Weapon',
            image: '',
            tier: { displayName: 'Unknown', color: '#5a9fe2', icon: '' },
            chromas: [],
            levels: []
          };

        const panel = store.SkinsPanelLayout || {};
        const dailyOffers = (panel.SingleItemStoreOffers || []).map((offer) => {
          const itemId = (offer.Rewards && offer.Rewards[0] && offer.Rewards[0].ItemID) || offer.OfferID;
          const info = lookup(itemId);
          return {
            offerId: offer.OfferID,
            itemId,
            displayName: info.displayName,
            weaponName: info.weaponName,
            image: info.image,
            price: getOfferPrice(offer.Cost),
            tier: info.tier,
            chromas: info.chromas,
            levels: info.levels
          };
        });

        const bonus = store.BonusStore;
        const nmOffers =
          bonus && bonus.BonusStoreOffers
            ? bonus.BonusStoreOffers.map((bo) => {
                const itemId = (bo.Offer && bo.Offer.Rewards && bo.Offer.Rewards[0] && bo.Offer.Rewards[0].ItemID) || bo.Offer.OfferID;
                const info = lookup(itemId);
                return {
                  bonusOfferId: bo.BonusOfferID,
                  itemId,
                  displayName: info.displayName,
                  weaponName: info.weaponName,
                  image: info.image,
                  originalPrice: getOfferPrice(bo.Offer && bo.Offer.Cost),
                  discountPrice: getOfferPrice(bo.DiscountCosts),
                  discountPercent: Number(bo.DiscountPercent || 0),
                  isSeen: Boolean(bo.IsSeen),
                  tier: info.tier,
                  chromas: info.chromas,
                  levels: info.levels
                };
              })
            : [];

        return jsonResp({
          mode: 'live',
          fetchedAt: new Date().toISOString(),
          expiresIn,
          account: { puuid, gameName, tagLine, region: detectedRegion.toUpperCase(), shard: shard.toUpperCase() },
          wallet,
          currencies: {
            vp: catalog.currencyMap[VP_UUID],
            rp: catalog.currencyMap[RP_UUID],
            kc: catalog.currencyMap[KC_UUID]
          },
          daily: {
            remainingSeconds: Number(panel.SingleItemOffersRemainingDurationInSeconds || 0),
            offers: dailyOffers
          },
          nightMarket: {
            active: nmOffers.length > 0,
            remainingSeconds: Number((bonus && bonus.BonusStoreRemainingDurationInSeconds) || 0),
            offers: nmOffers
          }
        });
      } catch (err) {
        return jsonResp({ error: err.message || String(err) }, 400);
      }
    }

    return jsonResp({ error: 'Not Found' }, 404);
  }
};
