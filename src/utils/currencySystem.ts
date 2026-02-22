import type { CurrencyAsset, CurrencySettings, Inventory } from '@/types/game';

// 将基准货币改为黑龙币
export const DEFAULT_BASE_CURRENCY_ID = '黑龙币';

export type DefaultCurrencyId =
  | '地球币'
  | '黑龙币'
  | '乾巫币'
  | '宇宙晶'
  | '积分';

export const DEFAULT_CURRENCIES: Record<DefaultCurrencyId, Omit<CurrencyAsset, '数量'>> = {
  地球币: { 币种: '地球币', 名称: '地球币', 价值度: 0.00001, 描述: '地球内部基础货币', 图标: 'Coins' },
  黑龙币: { 币种: '黑龙币', 名称: '黑龙币', 价值度: 1, 描述: '黑龙山帝国通用货币（基准单位）', 图标: 'CircleDollarSign' },
  乾巫币: { 币种: '乾巫币', 名称: '乾巫币', 价值度: 100, 描述: '乾巫宇宙国高级货币', 图标: 'Gem' },
  宇宙晶: { 币种: '宇宙晶', 名称: '宇宙晶', 价值度: 10000, 描述: '宇宙本源能量结晶，硬通货', 图标: 'Hexagon' },
  积分: { 币种: '积分', 名称: '虚拟宇宙积分', 价值度: 1, 描述: '虚拟宇宙公司内部积分，极为珍贵', 图标: 'Star' },
};

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(min, Math.min(max, value));
  if (typeof value === 'string') {
    const n = Number(value.trim());
    if (Number.isFinite(n)) return Math.max(min, Math.min(max, n));
  }
  return fallback;
}

function normalizeString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function ensureCurrencySettings(backpack: any): CurrencySettings {
  const raw = backpack?.货币设置;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    backpack.货币设置 = { 禁用币种: [], 基准币种: DEFAULT_BASE_CURRENCY_ID };
    return backpack.货币设置 as CurrencySettings;
  }
  if (!Array.isArray(raw.禁用币种)) raw.禁用币种 = [];
  raw.禁用币种 = raw.禁用币种.filter((v: any) => typeof v === 'string' && v.trim());
  if (typeof raw.基准币种 !== 'string' || !raw.基准币种.trim()) raw.基准币种 = DEFAULT_BASE_CURRENCY_ID;
  return raw as CurrencySettings;
}

export function ensureCurrencyWallet(backpack: any): Record<string, CurrencyAsset> {
  const raw = backpack?.货币;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    backpack.货币 = {};
    return backpack.货币 as Record<string, CurrencyAsset>;
  }
  return raw as Record<string, CurrencyAsset>;
}

export function normalizeCurrencyAsset(id: string, value: any): CurrencyAsset | null {
  const keyId = normalizeString(id);
  if (!keyId) return null;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;

  const 币种 = normalizeString(value.币种) || keyId;
  const 名称 = normalizeString(value.名称) || keyId;
  const 数量 = clampNumber(value.数量, 0, 9e15, 0);
  const 价值度 = clampNumber(value.价值度, 0, 9e15, 0);
  const 描述 = normalizeString(value.描述) || undefined;
  const 图标 = normalizeString(value.图标) || undefined;

  return { 币种, 名称, 数量, 价值度, 描述, 图标 };
}

export function ensureDefaultCurrencies(backpack: any) {
  const settings = ensureCurrencySettings(backpack);
  const wallet = ensureCurrencyWallet(backpack);
  const disabled = new Set(settings.禁用币种);

  for (const [id, def] of Object.entries(DEFAULT_CURRENCIES)) {
    const existing = wallet[id];
    if (existing == null || typeof existing !== 'object') {
      if (disabled.has(id)) continue;
      wallet[id] = { ...def, 数量: 0 };
    } else {
      const normalized = normalizeCurrencyAsset(id, existing);
      wallet[id] = normalized ? { ...def, ...normalized, 数量: normalized.数量 } : { ...def, 数量: 0 };
      if (wallet[id].价值度 <= 0) wallet[id].价值度 = def.价值度;
      if (!wallet[id].名称) wallet[id].名称 = def.名称;
      if (!wallet[id].图标) wallet[id].图标 = def.图标;
    }
  }
}

export function migrateLegacySpiritStonesToWallet(backpack: any) {
  if (!backpack || typeof backpack !== 'object') return;
  ensureCurrencySettings(backpack);
  const wallet = ensureCurrencyWallet(backpack);

  const legacy = backpack.灵石;
  const hasLegacy = legacy && typeof legacy === 'object' && !Array.isArray(legacy);

  const legacyLow = hasLegacy ? clampNumber(legacy.下品, 0, 9e15, 0) : 0;
  const legacyMid = hasLegacy ? clampNumber(legacy.中品, 0, 9e15, 0) : 0;
  const legacyHigh = hasLegacy ? clampNumber(legacy.上品, 0, 9e15, 0) : 0;
  const legacySupreme = hasLegacy ? clampNumber(legacy.极品, 0, 9e15, 0) : 0;
  const legacySum = legacyLow + legacyMid + legacyHigh + legacySupreme;

  const walletBase = clampNumber(wallet['黑龙币']?.数量, 0, 9e15, 0);
  const walletMid = clampNumber(wallet['乾巫币']?.数量, 0, 9e15, 0);
  const walletHigh = clampNumber(wallet['宇宙晶']?.数量, 0, 9e15, 0);
  const walletSupreme = clampNumber(wallet['积分']?.数量, 0, 9e15, 0);
  const walletSum = walletBase + walletMid + walletHigh + walletSupreme;

  // 如果有旧版存档的灵石，把它转化为吞噬星空的货币
  const walletHasStoneKey = '黑龙币' in wallet || '乾巫币' in wallet || '宇宙晶' in wallet || '积分' in wallet;

  if (hasLegacy && legacySum > 0 && (!walletHasStoneKey || walletSum === 0)) {
    wallet['黑龙币'] = { ...(DEFAULT_CURRENCIES.黑龙币 as any), ...wallet['黑龙币'], 数量: legacyLow };
    wallet['乾巫币'] = { ...(DEFAULT_CURRENCIES.乾巫币 as any), ...wallet['乾巫币'], 数量: legacyMid };
    wallet['宇宙晶'] = { ...(DEFAULT_CURRENCIES.宇宙晶 as any), ...wallet['宇宙晶'], 数量: legacyHigh };
    wallet['积分'] = { ...(DEFAULT_CURRENCIES.积分 as any), ...wallet['积分'], 数量: legacySupreme };
  }
}

export function syncWalletToLegacySpiritStones(backpack: any) {
  if (!backpack || typeof backpack !== 'object') return;
  const wallet = backpack.货币;
  if (!wallet || typeof wallet !== 'object' || Array.isArray(wallet)) return;

  // 将吞噬星空货币临时映射回旧版灵石字段，防止极少数未改造的旧UI报错
  const low = clampNumber(wallet['黑龙币']?.数量, 0, 9e15, 0);
  const mid = clampNumber(wallet['乾巫币']?.数量, 0, 9e15, 0);
  const high = clampNumber(wallet['宇宙晶']?.数量, 0, 9e15, 0);
  const supreme = clampNumber(wallet['积分']?.数量, 0, 9e15, 0);

  if (!backpack.灵石 || typeof backpack.灵石 !== 'object' || Array.isArray(backpack.灵石)) {
    backpack.灵石 = { 下品: 0, 中品: 0, 上品: 0, 极品: 0 };
  }
  backpack.灵石.下品 = low;
  backpack.灵石.中品 = mid;
  backpack.灵石.上品 = high;
  backpack.灵石.极品 = supreme;
}

export function normalizeBackpackCurrencies(backpack: any) {
  if (!backpack || typeof backpack !== 'object') return;

  ensureCurrencySettings(backpack);
  ensureCurrencyWallet(backpack);

  // 1) 兼容旧存档：先把旧版数据迁移到货币里（仅在货币未初始化时）
  migrateLegacySpiritStonesToWallet(backpack);

  // 2) 规范化 wallet（剔除无效项）
  const wallet = backpack.货币 as Record<string, any>;
  const normalizedWallet: Record<string, CurrencyAsset> = {};
  for (const [id, raw] of Object.entries(wallet)) {
    const normalized = normalizeCurrencyAsset(id, raw);
    if (!normalized) continue;
    normalizedWallet[id] = normalized;
  }
  backpack.货币 = normalizedWallet;

  // 3) 补默认币种（尊重禁用列表）
  ensureDefaultCurrencies(backpack);

  // 4) 同步回旧字段，保证旧 UI/逻辑仍可用
  syncWalletToLegacySpiritStones(backpack);
}

export function normalizeInventoryCurrencies(inventory: Inventory | null | undefined) {
  if (!inventory || typeof inventory !== 'object') return;
  normalizeBackpackCurrencies(inventory as any);
}
