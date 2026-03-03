import type { CurrencyAsset, CurrencySettings, Inventory } from '@/types/game';

// 将基准货币改为黑龙币
export const DEFAULT_BASE_CURRENCY_ID = '黑龙币';

export type DefaultCurrencyId =
  | '华夏币'
  | '黑龙币'
  | '乾巫币'
  | '宇宙币'
  | '宇宙晶'
  | '混元单位'
  | '重宝点'
  | '至宝点'
  | '积分';

export const DEFAULT_CURRENCIES: Record<DefaultCurrencyId, Omit<CurrencyAsset, '数量'>> = {
  华夏币: { 币种: '华夏币', 名称: '华夏币', 价值度: 0.000001, 描述: '地球篇基础货币（1黑龙币=100万华夏币）', 图标: 'Coins' },
  黑龙币: { 币种: '黑龙币', 名称: '黑龙币', 价值度: 1, 描述: '黑龙山帝国通用货币（基准单位）', 图标: 'CircleDollarSign' },
  乾巫币: { 币种: '乾巫币', 名称: '乾巫币', 价值度: 1000, 描述: '乾巫宇宙国高级货币（1乾巫币=1000黑龙币）', 图标: 'Gem' },
  宇宙币: { 币种: '宇宙币', 名称: '宇宙币', 价值度: 3300000, 描述: '宇宙国通用货币（1宇宙币=3300乾巫币=330万黑龙币）', 图标: 'BadgeDollarSign' },
  宇宙晶: { 币种: '宇宙晶', 名称: '宇宙晶(方)', 价值度: 10890000000, 描述: '硬通货（1方宇宙晶=3300宇宙币）', 图标: 'Hexagon' },
  混元单位: { 币种: '混元单位', 名称: '混元单位', 价值度: 3.3e18, 描述: '高阶计价单位（1混元=1万亿宇宙币）', 图标: 'Crown' },
  重宝点: { 币种: '重宝点', 名称: '重宝点', 价值度: 3.3e29, 描述: '极高阶计价点（约=1e11混元单位）', 图标: 'Shield' },
  至宝点: { 币种: '至宝点', 名称: '至宝点', 价值度: 9.9e32, 描述: '顶级计价点（约=3e14混元单位）', 图标: 'Sparkles' },
  积分: { 币种: '积分', 名称: '积分', 价值度: 1, 描述: '势力/系统内部积分（不与通用货币强绑定）', 图标: 'Star' },
};

const isForbiddenCurrencyId = (id: string): boolean => {
  if (!id) return true;
  if (id === '铜币' || id === '银两' || id === '金锭') return true;
  if (id === '地球币') return true;
  if (id.startsWith('灵石_')) return true;
  if (id === '灵石') return true;
  return false;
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
  if (isForbiddenCurrencyId(keyId)) return null;
  if (!keyId) return null;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;

  const 币种 = normalizeString(value.币种) || keyId;
  const 名称 = normalizeString(value.名称) || keyId;
  const 数量 = clampNumber(value.数量, 0, 1e36, 0);
  const 价值度 = clampNumber(value.价值度, 0, 1e36, 0);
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
      const amount = normalized ? normalized.数量 : 0;
      wallet[id] = { ...def, 数量: amount };
    }
  }
}

export function normalizeBackpackCurrencies(backpack: any) {
  if (!backpack || typeof backpack !== 'object') return;

  ensureCurrencySettings(backpack);
  ensureCurrencyWallet(backpack);

  // 1.5) 兼容旧吞噬星空版本：地球币 -> 华夏币
  const walletBefore = backpack.货币 as Record<string, any>;
  if (walletBefore && typeof walletBefore === 'object' && !Array.isArray(walletBefore)) {
    const hasHuaxia = '华夏币' in walletBefore;
    const earth = walletBefore['地球币'];
    if (!hasHuaxia && earth && typeof earth === 'object' && !Array.isArray(earth)) {
      walletBefore['华夏币'] = { ...earth, 币种: '华夏币', 名称: (earth.名称 || '华夏币') as any };
      delete walletBefore['地球币'];
    }
  }

  // 2) 规范化 wallet（剔除无效项）
  const wallet = backpack.货币 as Record<string, any>;
  const normalizedWallet: Record<string, CurrencyAsset> = {};
  for (const [id, raw] of Object.entries(wallet)) {
    if (isForbiddenCurrencyId(id)) continue;
    const normalized = normalizeCurrencyAsset(id, raw);
    if (!normalized) continue;
    normalizedWallet[id] = normalized;
  }
  backpack.货币 = normalizedWallet;

  // 3) 补默认币种（尊重禁用列表）
  ensureDefaultCurrencies(backpack);
  if (backpack.灵石 && typeof backpack.灵石 === 'object' && !Array.isArray(backpack.灵石)) {
    delete backpack.灵石;
  }
}

export function normalizeInventoryCurrencies(inventory: Inventory | null | undefined) {
  if (!inventory || typeof inventory !== 'object') return;
  normalizeBackpackCurrencies(inventory as any);
}
