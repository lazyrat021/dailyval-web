param(
    [int]$Port = 3847,
    [switch]$OpenBrowser,
    [string]$BindHost = "localhost"
)

$ErrorActionPreference = "Stop"

# Ensure TLS 1.2+ and UTF-8 console output
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 -bor [Net.SecurityProtocolType]::Tls13
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Add-Type -AssemblyName System.Net.Http
Add-Type -AssemblyName System.Web

$ScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$PublicDir = Join-Path $ScriptRoot "public"

# Constants
$VP_UUID = "85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741"
$RP_UUID = "e59aa87c-4cbf-517a-5983-6e81511be9b7"
$KC_UUID = "85ca954a-41f2-ce94-9b45-8ca3dd39a00d"
$RIOT_AUTH_URL = "https://auth.riotgames.com/authorize?redirect_uri=https%3A%2F%2Fplayvalorant.com%2Fopt_in&client_id=play-valorant-web-prod&response_type=token%20id_token&nonce=1&scope=account%20openid"
$CLIENT_PLATFORM = "ew0KCSJwbGF0Zm9ybVR5cGUiOiAiUEMiLA0KCSJwbGF0Zm9ybU9TIjogIldpbmRvd3MiLA0KCSJwbGF0Zm9ybU9TVmVyc2lvbiI6ICIxMC4wLjE5MDQyLjEuMjU2LjY0Yml0IiwNCgkicGxhdGZvcm1DaGlwc2V0IjogIlVua25vd24iDQp9"

# Reusable HttpClient (does not auto-follow weird redirects unexpectedly, supports UTF-8 reliably)
$HttpClientHandler = New-Object System.Net.Http.HttpClientHandler
$HttpClientHandler.AutomaticDecompression = [System.Net.DecompressionMethods]::GZip -bor [System.Net.DecompressionMethods]::Deflate
$HttpClient = New-Object System.Net.Http.HttpClient($HttpClientHandler)
$HttpClient.Timeout = [TimeSpan]::FromSeconds(25)

# In-memory metadata cache
$script:Cache = @{
    Version = $null
    VersionFetchedAt = [DateTime]::MinValue
    Catalog = @{} # keyed by language: "zh-TW", "en-US"
}

function Invoke-HttpJson {
    param(
        [Parameter(Mandatory=$true)][string]$Method,
        [Parameter(Mandatory=$true)][string]$Url,
        [hashtable]$Headers = @{},
        [string]$Body = $null
    )

    $req = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::new($Method), $Url)
    foreach ($k in $Headers.Keys) {
        if ($k -ieq "Content-Type") { continue }
        [void]$req.Headers.TryAddWithoutValidation($k, [string]$Headers[$k])
    }

    if ($Method -in @("POST", "PUT", "PATCH")) {
        $payload = if ([string]::IsNullOrEmpty($Body)) { "{}" } else { $Body }
        $req.Content = New-Object System.Net.Http.StringContent($payload, [System.Text.Encoding]::UTF8, "application/json")
    }

    $resp = $HttpClient.SendAsync($req).GetAwaiter().GetResult()
    $bytes = $resp.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
    $text = [System.Text.Encoding]::UTF8.GetString($bytes)

    $parsed = $null
    if (-not [string]::IsNullOrWhiteSpace($text)) {
        try {
            $parsed = $text | ConvertFrom-Json
        } catch {
            $parsed = $null
        }
    }

    return @{
        StatusCode = [int]$resp.StatusCode
        IsSuccess  = $resp.IsSuccessStatusCode
        Raw        = $text
        Data       = $parsed
    }
}

function Get-ValorantVersion {
    $now = [DateTime]::UtcNow
    if ($script:Cache.Version -and ($now - $script:Cache.VersionFetchedAt).TotalHours -lt 6) {
        return $script:Cache.Version
    }

    $res = Invoke-HttpJson -Method "GET" -Url "https://valorant-api.com/v1/version"
    if ($res.IsSuccess -and $res.Data -and $res.Data.data -and $res.Data.data.riotClientVersion) {
        $script:Cache.Version = $res.Data.data.riotClientVersion
        $script:Cache.VersionFetchedAt = $now
        return $script:Cache.Version
    }

    if ($script:Cache.Version) { return $script:Cache.Version }
    return "release-13.11-shipping-8-6022148"
}

function Get-ValorantCatalog {
    param([string]$Lang = "zh-TW")

    if ($Lang -notin @("zh-TW", "en-US")) { $Lang = "zh-TW" }
    $now = [DateTime]::UtcNow
    if ($script:Cache.Catalog.ContainsKey($Lang)) {
        $entry = $script:Cache.Catalog[$Lang]
        if (($now - $entry.FetchedAt).TotalHours -lt 6) {
            return $entry
        }
    }

    Write-Host "[Catalog] Fetching Valorant metadata ($Lang) from valorant-api.com..." -ForegroundColor Cyan

    $tiersRes = Invoke-HttpJson -Method "GET" -Url "https://valorant-api.com/v1/contenttiers?language=$Lang"
    $weaponsRes = Invoke-HttpJson -Method "GET" -Url "https://valorant-api.com/v1/weapons?language=$Lang"
    $currenciesRes = Invoke-HttpJson -Method "GET" -Url "https://valorant-api.com/v1/currencies?language=$Lang"

    if (-not $tiersRes.IsSuccess -or -not $weaponsRes.IsSuccess) {
        throw "Failed to fetch metadata from valorant-api.com."
    }

    $tierMap = @{}
    foreach ($t in $tiersRes.Data.data) {
        $hex = "#8b949e"
        if ($t.highlightColor -and $t.highlightColor.Length -ge 6) {
            $hex = "#" + $t.highlightColor.Substring(0, 6)
        }
        $tierMap[$t.uuid.ToLower()] = @{
            uuid        = $t.uuid
            displayName = $t.displayName
            devName     = $t.devName
            color       = $hex
            icon        = $t.displayIcon
        }
    }

    $currencyMap = @{}
    if ($currenciesRes.IsSuccess -and $currenciesRes.Data -and $currenciesRes.Data.data) {
        foreach ($c in $currenciesRes.Data.data) {
            $currencyMap[$c.uuid.ToLower()] = @{
                uuid        = $c.uuid
                displayName = $c.displayName
                icon        = $c.displayIcon
            }
        }
    }

    $skinByUuid = @{}
    $purchasableSkins = New-Object System.Collections.Generic.List[object]

    foreach ($weapon in $weaponsRes.Data.data) {
        $weaponName = $weapon.displayName
        $weaponCategory = $weapon.category
        foreach ($skin in $weapon.skins) {
            $tier = $null
            if ($skin.contentTierUuid) {
                $tk = $skin.contentTierUuid.ToLower()
                if ($tierMap.ContainsKey($tk)) { $tier = $tierMap[$tk] }
            }

            $image = $null
            if ($skin.chromas -and $skin.chromas.Count -gt 0) {
                if ($skin.chromas[0].fullRender) { $image = $skin.chromas[0].fullRender }
                elseif ($skin.chromas[0].displayIcon) { $image = $skin.chromas[0].displayIcon }
            }
            if (-not $image -and $skin.levels -and $skin.levels.Count -gt 0 -and $skin.levels[0].displayIcon) {
                $image = $skin.levels[0].displayIcon
            }
            if (-not $image) { $image = $skin.displayIcon }

            $chromas = @()
            if ($skin.chromas) {
                foreach ($ch in $skin.chromas) {
                    $chromas += @{
                        uuid        = $ch.uuid
                        displayName = $ch.displayName
                        swatch      = $ch.swatch
                        image       = if ($ch.fullRender) { $ch.fullRender } elseif ($ch.displayIcon) { $ch.displayIcon } else { $image }
                        video       = $ch.streamedVideo
                    }
                }
            }

            $levels = @()
            if ($skin.levels) {
                $idx = 1
                foreach ($lv in $skin.levels) {
                    $levels += @{
                        index       = $idx
                        uuid        = $lv.uuid
                        displayName = $lv.displayName
                        levelItem   = $lv.levelItem
                        video       = $lv.streamedVideo
                    }
                    $idx++
                }
            }

            $level0Uuid = if ($skin.levels -and $skin.levels.Count -gt 0) { $skin.levels[0].uuid } else { $skin.uuid }

            $record = @{
                uuid           = $skin.uuid
                level0Uuid     = $level0Uuid
                displayName    = $skin.displayName
                weaponName     = $weaponName
                weaponCategory = $weaponCategory
                image          = $image
                tier           = $tier
                chromas        = $chromas
                levels         = $levels
            }

            $skinByUuid[$skin.uuid.ToLower()] = $record
            if ($skin.levels) {
                foreach ($lv in $skin.levels) {
                    if ($lv.uuid) {
                        $skinByUuid[$lv.uuid.ToLower()] = $record
                    }
                }
            }

            if ($tier -and $image -and ($skin.displayName -notmatch "標準|Standard|Random")) {
                $purchasableSkins.Add($record)
            }
        }
    }

    $entry = @{
        FetchedAt        = $now
        TierMap          = $tierMap
        CurrencyMap      = $currencyMap
        SkinByUuid       = $skinByUuid
        PurchasableSkins = $purchasableSkins
    }
    $script:Cache.Catalog[$Lang] = $entry
    Write-Host "[Catalog] Loaded $($skinByUuid.Count) indexed skin IDs ($Lang)." -ForegroundColor Green
    return $entry
}

function Parse-RiotAuthInput {
    param([string]$InputText)

    $trimmed = $InputText.Trim()
    if ([string]::IsNullOrWhiteSpace($trimmed)) {
        throw "請貼上 Riot 登入後的跳轉網址。"
    }

    $accessToken = $null
    $idToken = $null
    $expiresIn = 3600

    # Extract from fragment or query string
    if ($trimmed -match "access_token=([^&\s]+)") {
        $accessToken = [System.Uri]::UnescapeDataString($Matches[1])
    }
    if ($trimmed -match "id_token=([^&\s]+)") {
        $idToken = [System.Uri]::UnescapeDataString($Matches[1])
    }
    if ($trimmed -match "expires_in=(\d+)") {
        $expiresIn = [int]$Matches[1]
    }

    # Allow raw JWT access token fallback
    if (-not $accessToken -and $trimmed -match "^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$") {
        $accessToken = $trimmed
    }

    if (-not $accessToken) {
        throw "在貼上的內容中找不到 access_token。請確認你登入 Riot 後，完整複製瀏覽器網址列（包含 #access_token=...）。"
    }

    return @{
        AccessToken = $accessToken
        IdToken     = $idToken
        ExpiresIn   = $expiresIn
    }
}

function Resolve-PdShard {
    param([string]$RawRegion)

    if (-not $RawRegion) { return "ap" }
    $r = $RawRegion.ToLower().Trim()
    switch ($r) {
        "latam" { return "na" }
        "br"    { return "na" }
        "na"    { return "na" }
        "eu"    { return "eu" }
        "ap"    { return "ap" }
        "kr"    { return "kr" }
        default { return "ap" }
    }
}

function Get-OfferPrice {
    param($CostObj)
    if (-not $CostObj) { return $null }
    $prop = $CostObj.PSObject.Properties | Where-Object { $_.Name -ieq $VP_UUID } | Select-Object -First 1
    if ($prop) { return [int]$prop.Value }
    $first = $CostObj.PSObject.Properties | Select-Object -First 1
    if ($first) { return [int]$first.Value }
    return $null
}

function Get-SkinInfoFromCatalog {
    param($Catalog, [string]$ItemUuid)
    if ($ItemUuid -and $Catalog.SkinByUuid.ContainsKey($ItemUuid.ToLower())) {
        return $Catalog.SkinByUuid[$ItemUuid.ToLower()]
    }
    return @{
        uuid           = $ItemUuid
        level0Uuid     = $ItemUuid
        displayName    = "Unknown Skin ($ItemUuid)"
        weaponName     = "Weapon"
        weaponCategory = ""
        image          = ""
        tier           = @{
            uuid        = ""
            displayName = "Unknown"
            devName     = "Select"
            color       = "#5a9fe2"
            icon        = ""
        }
        chromas        = @()
        levels         = @()
    }
}

function Handle-LiveShopRequest {
    param($BodyObj)

    $lang = if ($BodyObj.lang) { [string]$BodyObj.lang } else { "zh-TW" }
    $requestedShard = if ($BodyObj.shard) { [string]$BodyObj.shard } else { "auto" }
    $redirectUrl = if ($BodyObj.redirectUrl) { [string]$BodyObj.redirectUrl } else { "" }

    $tokens = Parse-RiotAuthInput -InputText $redirectUrl
    $accessToken = $tokens.AccessToken
    $idToken = $tokens.IdToken

    $authHeaders = @{
        "Authorization" = "Bearer $accessToken"
    }

    # 1. Entitlements Token
    $entRes = Invoke-HttpJson -Method "POST" -Url "https://entitlements.auth.riotgames.com/api/token/v1" -Headers $authHeaders -Body "{}"
    if (-not $entRes.IsSuccess -or -not $entRes.Data -or -not $entRes.Data.entitlements_token) {
        if ($entRes.StatusCode -eq 401 -or $entRes.StatusCode -eq 403) {
            throw "Riot Token 已過期或無效（HTTP $($entRes.StatusCode)），請重新開啟 Riot 登入頁並複製新的跳轉網址。"
        }
        throw "無法取得 Riot Entitlements Token（HTTP $($entRes.StatusCode)）。"
    }
    $entitlementsToken = $entRes.Data.entitlements_token

    # 2. UserInfo (PUUID + Riot ID)
    $userRes = Invoke-HttpJson -Method "GET" -Url "https://auth.riotgames.com/userinfo" -Headers $authHeaders
    if (-not $userRes.IsSuccess -or -not $userRes.Data -or -not $userRes.Data.sub) {
        throw "無法取得帳號 PUUID（HTTP $($userRes.StatusCode)）。"
    }
    $puuid = $userRes.Data.sub
    $gameName = "Player"
    $tagLine = ""
    if ($userRes.Data.acct) {
        if ($userRes.Data.acct.game_name) { $gameName = $userRes.Data.acct.game_name }
        if ($userRes.Data.acct.tag_line) { $tagLine = $userRes.Data.acct.tag_line }
    }

    # 3. Region / Shard Detection
    $detectedRegion = $null
    if ($requestedShard -eq "auto") {
        if ($idToken) {
            $geoBody = (@{ id_token = $idToken } | ConvertTo-Json -Compress)
            $geoRes = Invoke-HttpJson -Method "PUT" -Url "https://riot-geo.pas.si.riotgames.com/pas/v1/product/valorant" -Headers $authHeaders -Body $geoBody
            if ($geoRes.IsSuccess -and $geoRes.Data -and $geoRes.Data.affinities -and $geoRes.Data.affinities.live) {
                $detectedRegion = [string]$geoRes.Data.affinities.live
            }
        }
        if (-not $detectedRegion) {
            throw "無法自動偵測帳號伺服器區域（可能缺少 id_token），請在區域選單手動選擇你的伺服器（例如 AP / NA / EU / KR）。"
        }
        $shard = Resolve-PdShard -RawRegion $detectedRegion
    } else {
        $detectedRegion = $requestedShard
        $shard = Resolve-PdShard -RawRegion $requestedShard
    }

    # 4. Valorant Client Version & Catalog
    $clientVersion = Get-ValorantVersion
    $catalog = Get-ValorantCatalog -Lang $lang

    $pdHeaders = @{
        "Authorization"           = "Bearer $accessToken"
        "X-Riot-Entitlements-JWT" = $entitlementsToken
        "X-Riot-ClientPlatform"   = $CLIENT_PLATFORM
        "X-Riot-ClientVersion"    = $clientVersion
    }

    # 5. Fetch Storefront (v3 POST, fallback v2 GET)
    $storeUrlV3 = "https://pd.$shard.a.pvp.net/store/v3/storefront/$puuid"
    $storeRes = Invoke-HttpJson -Method "POST" -Url $storeUrlV3 -Headers $pdHeaders -Body "{}"
    if (-not $storeRes.IsSuccess -and ($storeRes.StatusCode -eq 404 -or $storeRes.StatusCode -eq 405)) {
        $storeUrlV2 = "https://pd.$shard.a.pvp.net/store/v2/storefront/$puuid"
        $storeRes = Invoke-HttpJson -Method "GET" -Url $storeUrlV2 -Headers $pdHeaders
    }
    if (-not $storeRes.IsSuccess -or -not $storeRes.Data) {
        throw "無法讀取每日商店資料（區域：$shard，HTTP $($storeRes.StatusCode)）。若區域不正確，請手動切換伺服器再試。"
    }
    $store = $storeRes.Data

    # 6. Fetch Wallet
    $wallet = @{ vp = $null; rp = $null; kc = $null }
    $walletRes = Invoke-HttpJson -Method "GET" -Url "https://pd.$shard.a.pvp.net/store/v1/wallet/$puuid" -Headers $pdHeaders
    if ($walletRes.IsSuccess -and $walletRes.Data -and $walletRes.Data.Balances) {
        $bal = $walletRes.Data.Balances
        foreach ($p in $bal.PSObject.Properties) {
            if ($p.Name -ieq $VP_UUID) { $wallet.vp = [int]$p.Value }
            elseif ($p.Name -ieq $RP_UUID) { $wallet.rp = [int]$p.Value }
            elseif ($p.Name -ieq $KC_UUID) { $wallet.kc = [int]$p.Value }
        }
    }

    # 7. Parse Daily 4 Skins
    $dailySkins = @()
    $dailyRemaining = 0
    if ($store.SkinsPanelLayout) {
        $panel = $store.SkinsPanelLayout
        if ($panel.SingleItemOffersRemainingDurationInSeconds) {
            $dailyRemaining = [int]$panel.SingleItemOffersRemainingDurationInSeconds
        }

        if ($panel.SingleItemStoreOffers -and $panel.SingleItemStoreOffers.Count -gt 0) {
            foreach ($offer in $panel.SingleItemStoreOffers) {
                $itemId = $offer.OfferID
                if ($offer.Rewards -and $offer.Rewards.Count -gt 0 -and $offer.Rewards[0].ItemID) {
                    $itemId = $offer.Rewards[0].ItemID
                }
                $info = Get-SkinInfoFromCatalog -Catalog $catalog -ItemUuid $itemId
                $price = Get-OfferPrice -CostObj $offer.Cost
                $dailySkins += @{
                    offerId        = $offer.OfferID
                    itemId         = $itemId
                    displayName    = $info.displayName
                    weaponName     = $info.weaponName
                    image          = $info.image
                    price          = $price
                    tier           = $info.tier
                    chromas        = $info.chromas
                    levels         = $info.levels
                }
            }
        } elseif ($panel.SingleItemOffers -and $panel.SingleItemOffers.Count -gt 0) {
            foreach ($itemId in $panel.SingleItemOffers) {
                $info = Get-SkinInfoFromCatalog -Catalog $catalog -ItemUuid $itemId
                $dailySkins += @{
                    offerId        = $itemId
                    itemId         = $itemId
                    displayName    = $info.displayName
                    weaponName     = $info.weaponName
                    image          = $info.image
                    price          = $null
                    tier           = $info.tier
                    chromas        = $info.chromas
                    levels         = $info.levels
                }
            }
        }
    }

    # 8. Parse Night Market (BonusStore) if active
    $nightMarket = @{
        active           = $false
        remainingSeconds = 0
        offers           = @()
    }

    if ($store.BonusStore -and $store.BonusStore.BonusStoreOffers -and $store.BonusStore.BonusStoreOffers.Count -gt 0) {
        $nightMarket.active = $true
        if ($store.BonusStore.BonusStoreRemainingDurationInSeconds) {
            $nightMarket.remainingSeconds = [int]$store.BonusStore.BonusStoreRemainingDurationInSeconds
        }
        $nmOffers = @()
        foreach ($bo in $store.BonusStore.BonusStoreOffers) {
            $itemId = $bo.Offer.OfferID
            if ($bo.Offer.Rewards -and $bo.Offer.Rewards.Count -gt 0 -and $bo.Offer.Rewards[0].ItemID) {
                $itemId = $bo.Offer.Rewards[0].ItemID
            }
            $info = Get-SkinInfoFromCatalog -Catalog $catalog -ItemUuid $itemId
            $origPrice = Get-OfferPrice -CostObj $bo.Offer.Cost
            $discPrice = Get-OfferPrice -CostObj $bo.DiscountCosts
            $nmOffers += @{
                bonusOfferId    = $bo.BonusOfferID
                itemId          = $itemId
                displayName     = $info.displayName
                weaponName      = $info.weaponName
                image           = $info.image
                originalPrice   = $origPrice
                discountPrice   = $discPrice
                discountPercent = [int]$bo.DiscountPercent
                isSeen          = [bool]$bo.IsSeen
                tier            = $info.tier
                chromas         = $info.chromas
                levels          = $info.levels
            }
        }
        $nightMarket.offers = $nmOffers
    }

    return @{
        mode             = "live"
        fetchedAt        = [DateTime]::UtcNow.ToString("o")
        expiresIn        = $tokens.ExpiresIn
        account          = @{
            puuid    = $puuid
            gameName = $gameName
            tagLine  = $tagLine
            region   = $detectedRegion.ToUpper()
            shard    = $shard.ToUpper()
        }
        wallet           = $wallet
        currencies       = @{
            vp = $catalog.CurrencyMap[$VP_UUID]
            rp = $catalog.CurrencyMap[$RP_UUID]
            kc = $catalog.CurrencyMap[$KC_UUID]
        }
        daily            = @{
            remainingSeconds = $dailyRemaining
            offers           = $dailySkins
        }
        nightMarket      = $nightMarket
    }
}

function Get-DefaultPriceForTier {
    param([string]$DevName, [string]$WeaponCategory)
    $isMelee = ($WeaponCategory -match "Melee")
    switch ($DevName) {
        "Select"    { if ($isMelee) { return 1750 } return 875 }
        "Deluxe"    { if ($isMelee) { return 2550 } return 1275 }
        "Premium"   { if ($isMelee) { return 3550 } return 1775 }
        "Exclusive" { if ($isMelee) { return 4350 } return 2175 }
        "Ultra"     { if ($isMelee) { return 4950 } return 2475 }
        default     { return 1775 }
    }
}

function Handle-DemoShopRequest {
    param([string]$Lang = "zh-TW")

    $catalog = Get-ValorantCatalog -Lang $Lang
    $pool = $catalog.PurchasableSkins
    if ($pool.Count -lt 10) {
        throw "Metadata catalog is empty."
    }

    # Pick varied high-tier skins deterministically per day + variety of tiers
    $seed = [int]([DateTime]::UtcNow.Date.Ticks % 100000)
    $rng = New-Object System.Random($seed)

    $tierGroups = @{
        "Ultra"     = @($pool | Where-Object { $_.tier.devName -eq "Ultra" })
        "Exclusive" = @($pool | Where-Object { $_.tier.devName -eq "Exclusive" })
        "Premium"   = @($pool | Where-Object { $_.tier.devName -eq "Premium" })
        "Deluxe"    = @($pool | Where-Object { $_.tier.devName -eq "Deluxe" })
        "Select"    = @($pool | Where-Object { $_.tier.devName -eq "Select" })
    }

    $pickedIds = New-Object System.Collections.Generic.HashSet[string]
    function Pick-FromTier([string]$TierName) {
        $list = $tierGroups[$TierName]
        if (-not $list -or $list.Count -eq 0) { $list = $pool }
        for ($i = 0; $i -lt 30; $i++) {
            $cand = $list[$rng.Next(0, $list.Count)]
            if ($pickedIds.Add($cand.uuid)) { return $cand }
        }
        return $list[0]
    }

    $dailyPicked = @(
        (Pick-FromTier "Exclusive"),
        (Pick-FromTier "Ultra"),
        (Pick-FromTier "Premium"),
        (Pick-FromTier "Deluxe")
    )

    $dailyOffers = @()
    foreach ($s in $dailyPicked) {
        $dailyOffers += @{
            offerId     = $s.level0Uuid
            itemId      = $s.level0Uuid
            displayName = $s.displayName
            weaponName  = $s.weaponName
            image       = $s.image
            price       = (Get-DefaultPriceForTier -DevName $s.tier.devName -WeaponCategory $s.weaponCategory)
            tier        = $s.tier
            chromas     = $s.chromas
            levels      = $s.levels
        }
    }

    # Night market only has Select, Deluxe, Premium skins (authentic Valorant rule!)
    $nmTiers = @("Premium", "Premium", "Deluxe", "Deluxe", "Select", "Premium")
    $discounts = @(42, 31, 48, 22, 36, 17)
    $nmOffers = @()
    for ($i = 0; $i -lt 6; $i++) {
        $s = Pick-FromTier $nmTiers[$i]
        $orig = Get-DefaultPriceForTier -DevName $s.tier.devName -WeaponCategory $s.weaponCategory
        $pct = $discounts[$i]
        $disc = [int][Math]::Floor($orig * (100 - $pct) / 100.0)
        $nmOffers += @{
            bonusOfferId    = "demo-nm-$i"
            itemId          = $s.level0Uuid
            displayName     = $s.displayName
            weaponName      = $s.weaponName
            image           = $s.image
            originalPrice   = $orig
            discountPrice   = $disc
            discountPercent = $pct
            isSeen          = $false
            tier            = $s.tier
            chromas         = $s.chromas
            levels          = $s.levels
        }
    }

    # Calculate seconds until next UTC 00:00 (Valorant daily store reset time!)
    $nowUtc = [DateTime]::UtcNow
    $nextReset = $nowUtc.Date.AddDays(1)
    $remainingSec = [int]($nextReset - $nowUtc).TotalSeconds

    return @{
        mode        = "demo"
        fetchedAt   = $nowUtc.ToString("o")
        expiresIn   = 3600
        account     = @{
            puuid    = "demo-account"
            gameName = "DemoAgent"
            tagLine  = "VAL"
            region   = "AP"
            shard    = "AP"
        }
        wallet      = @{
            vp = 2450
            rp = 165
            kc = 7420
        }
        currencies  = @{
            vp = $catalog.CurrencyMap[$VP_UUID]
            rp = $catalog.CurrencyMap[$RP_UUID]
            kc = $catalog.CurrencyMap[$KC_UUID]
        }
        daily       = @{
            remainingSeconds = $remainingSec
            offers           = $dailyOffers
        }
        nightMarket = @{
            active           = $true
            remainingSeconds = ($remainingSec + 86400 * 11)
            offers           = $nmOffers
        }
    }
}

function Send-JsonResponse {
    param(
        [System.Net.HttpListenerResponse]$Response,
        [int]$StatusCode,
        $Payload
    )
    $json = $Payload | ConvertTo-Json -Depth 12 -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $Response.StatusCode = $StatusCode
    $Response.ContentType = "application/json; charset=utf-8"
    $Response.Headers["Cache-Control"] = "no-store"
    $Response.ContentLength64 = $bytes.Length
    $Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $Response.OutputStream.Close()
}

function Get-MimeType {
    param([string]$Path)
    switch ([System.IO.Path]::GetExtension($Path).ToLower()) {
        ".html" { return "text/html; charset=utf-8" }
        ".css"  { return "text/css; charset=utf-8" }
        ".js"   { return "application/javascript; charset=utf-8" }
        ".json" { return "application/json; charset=utf-8" }
        ".svg"  { return "image/svg+xml" }
        ".png"  { return "image/png" }
        ".ico"  { return "image/x-icon" }
        ".webmanifest" { return "application/manifest+json; charset=utf-8" }
        default { return "application/octet-stream" }
    }
}

# Start HTTP Listener
$prefix = "http://${BindHost}:${Port}/"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
} catch {
    Write-Host "ERROR: 無法監聽 $prefix — $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "提示：若埠號被佔用，可加上參數 -Port 3848；若要讓同 Wi-Fi 手機連線，需以系統管理員身分執行並加上 -BindHost '+'。" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "  VALSHOP — 仿 DailyVal 每日商店查詢器 已啟動" -ForegroundColor White
Write-Host "  網址：http://localhost:$Port" -ForegroundColor Green
Write-Host "  按 Ctrl+C 即可停止伺服器" -ForegroundColor DarkGray
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""

# Warm up zh-TW catalog in background? Keep it synchronous on first call or quick warmup
if ($OpenBrowser) {
    Start-Process "http://localhost:$Port"
}

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $req = $context.Request
        $res = $context.Response
        $path = $req.Url.AbsolutePath

        try {
            if ($path -eq "/api/health" -and $req.HttpMethod -eq "GET") {
                Send-JsonResponse -Response $res -StatusCode 200 -Payload @{
                    ok      = $true
                    version = (Get-ValorantVersion)
                }
                continue
            }

            if ($path -eq "/api/config" -and $req.HttpMethod -eq "GET") {
                Send-JsonResponse -Response $res -StatusCode 200 -Payload @{
                    riotAuthUrl = $RIOT_AUTH_URL
                    shards      = @("auto", "ap", "na", "eu", "kr")
                }
                continue
            }

            if ($path -eq "/api/demo" -and $req.HttpMethod -eq "GET") {
                $lang = $req.QueryString["lang"]
                if (-not $lang) { $lang = "zh-TW" }
                $demoData = Handle-DemoShopRequest -Lang $lang
                Send-JsonResponse -Response $res -StatusCode 200 -Payload $demoData
                continue
            }

            if ($path -eq "/api/shop" -and $req.HttpMethod -eq "POST") {
                $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
                $rawBody = $reader.ReadToEnd()
                $reader.Close()
                $bodyObj = $rawBody | ConvertFrom-Json
                $shopData = Handle-LiveShopRequest -BodyObj $bodyObj
                Send-JsonResponse -Response $res -StatusCode 200 -Payload $shopData
                continue
            }

            # Static files
            $relPath = if ($path -eq "/" -or [string]::IsNullOrWhiteSpace($path)) { "index.html" } else { $path.TrimStart("/") }
            # Prevent directory traversal
            if ($relPath -match "\.\.") {
                Send-JsonResponse -Response $res -StatusCode 403 -Payload @{ error = "Forbidden" }
                continue
            }

            $fullPath = Join-Path $PublicDir $relPath
            if (Test-Path -LiteralPath $fullPath -PathType Leaf) {
                $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                $res.StatusCode = 200
                $res.ContentType = Get-MimeType -Path $fullPath
                $res.ContentLength64 = $bytes.Length
                $res.OutputStream.Write($bytes, 0, $bytes.Length)
                $res.OutputStream.Close()
            } else {
                Send-JsonResponse -Response $res -StatusCode 404 -Payload @{ error = "Not Found" }
            }
        } catch {
            $errMsg = $_.Exception.Message
            Write-Host "[ERROR] $path -> $errMsg" -ForegroundColor Red
            try {
                Send-JsonResponse -Response $res -StatusCode 400 -Payload @{
                    error = $errMsg
                }
            } catch {}
        }
    }
} finally {
    $listener.Stop()
    $listener.Close()
    $HttpClient.Dispose()
}
