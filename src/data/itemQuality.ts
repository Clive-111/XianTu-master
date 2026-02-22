/**
 * 物品品质系统定义
 * 品质等级：神、仙、天、地、玄、黄、凡
 * 品级：0 残缺；1-3 下品；4-6 中品；7-9 上品；10 极品
 */

export interface QualityInfo {
  color: string;
  rarity: string; // 文案描述
}

export interface GradeInfo {
  name: string; // 残缺/下品/中品/上品/极品
  description: string;
  effect: string; // 可用于UI特效描述
}

export interface ItemQualitySystem {
  // 品质等级（神、仙、天、地、玄、黄、凡）
  qualities: {
    神: QualityInfo;
    仙: QualityInfo;
    天: QualityInfo;
    地: QualityInfo;
    玄: QualityInfo;
    黄: QualityInfo;
    凡: QualityInfo;
  };

  // 品级（0 残缺；1-3 下品；4-6 中品；7-9 上品；10 极品）
  grades: {
    0: GradeInfo;
    1: GradeInfo;
    2: GradeInfo;
    3: GradeInfo;
    4: GradeInfo;
    5: GradeInfo;
    6: GradeInfo;
    7: GradeInfo;
    8: GradeInfo;
    9: GradeInfo;
    10: GradeInfo;
  };
}

export const ITEM_QUALITY_SYSTEM: ItemQualitySystem = {
  qualities: {
    神: { color: '#9932CC', rarity: '宇宙本源孕育的奇物，蕴含完整的宇宙法则，亿万年难得一见的禁忌存在。' },
    仙: { color: '#FFD700', rarity: '源自高等宇宙文明或界主以上强者的传承，汇聚精纯本源能量，是无数进化者梦寐以求的至宝。' },
    天: { color: '#FF69B4', rarity: '由虚拟宇宙公司等超级势力倾力打造，采用稀有宇宙晶与特种合金，足以作为一方统领的底牌。' },
    地: { color: '#00CED1', rarity: '产自大型星际财团或高等基地市，材质与科技融合俱佳，是高阶武者与精神念师的中坚装备。' },
    玄: { color: '#9370DB', rarity: '出自高级机械师或药剂师之手，蕴含奇特基因序列或高频震荡科技，是荒野历练的必备利器。' },
    黄: { color: '#DAA520', rarity: '各大基地市与武馆广泛流通的精良产品，虽非顶尖，但已具备增幅原能与念力的效力。' },
    凡: { color: '#808080', rarity: '基础工业量产的常规装备或初级药剂，仅具基本防护与恢复功能，适合初级武者。' },
  },

  grades: {
    0: { name: '残缺', description: '破损不堪', effect: '破损效果' },
    1: { name: '下品', description: '品质一般', effect: '淡色光效' },
    2: { name: '下品', description: '品质一般', effect: '淡色光效' },
    3: { name: '下品', description: '品质一般', effect: '淡色光效' },
    4: { name: '中品', description: '品质中等', effect: '中等光效' },
    5: { name: '中品', description: '品质中等', effect: '中等光效' },
    6: { name: '中品', description: '品质中等', effect: '中等光效' },
    7: { name: '上品', description: '品质上乘', effect: '强烈光效' },
    8: { name: '上品', description: '品质上乘', effect: '强烈光效' },
    9: { name: '上品', description: '品质上乘', effect: '强烈光效' },
    10: { name: '极品', description: '完美无瑕', effect: '炫目特效' },
  },
};

export type QualityType = keyof typeof ITEM_QUALITY_SYSTEM.qualities;
export type GradeType = keyof typeof ITEM_QUALITY_SYSTEM.grades;

export function getQualityInfo(quality: QualityType): QualityInfo {
  return ITEM_QUALITY_SYSTEM.qualities[quality];
}

export function getGradeInfo(grade: GradeType): GradeInfo {
  return ITEM_QUALITY_SYSTEM.grades[grade];
}

export function getFullQualityDescription(quality: QualityType, grade: GradeType): string {
  const qualityInfo = getQualityInfo(quality);
  const gradeInfo = getGradeInfo(grade);
  return `${quality}·${gradeInfo.name} - ${qualityInfo.rarity}`;
}

export function getItemColor(quality: QualityType, grade: GradeType): string {
  if (grade === 0) return '#666666';
  return getQualityInfo(quality).color;
}

export function getGradeRange(grade: number): string {
  if (grade === 0) return '残缺';
  if (grade >= 1 && grade <= 3) return '下品';
  if (grade >= 4 && grade <= 6) return '中品';
  if (grade >= 7 && grade <= 9) return '上品';
  if (grade === 10) return '极品';
  return '未知';
}

export function generateQualitySystemPrompt(): string {
  return `
## 物品品质系统 (重要参考)
此世界的物品分为两个维度：品质等级 与 品级（类型分为：装备/秘法/药剂/材料）

### 品质等级 (从低到高):
- 凡品: ${ITEM_QUALITY_SYSTEM.qualities.凡.rarity}
- 黄品: ${ITEM_QUALITY_SYSTEM.qualities.黄.rarity}
- 玄品: ${ITEM_QUALITY_SYSTEM.qualities.玄.rarity}
- 地品: ${ITEM_QUALITY_SYSTEM.qualities.地.rarity}
- 天品: ${ITEM_QUALITY_SYSTEM.qualities.天.rarity}
- 仙品: ${ITEM_QUALITY_SYSTEM.qualities.仙.rarity}
- 神品: ${ITEM_QUALITY_SYSTEM.qualities.神.rarity}

### 品级 (物品完美程度):
- 残缺 (0): 破损不堪，效果大减或基因成分流失
- 下品 (1-3): 品质一般，淡色光效/基础活性
- 中品 (4-6): 品质中等，中等光效/稳定活性
- 上品 (7-9): 品质上乘，强烈光效/极高纯度
- 极品 (10): 完美无瑕，炫目特效/完美基因契合

### 物品命名规则 (建议):
两种推荐的命名格式：

格式1 - 简洁版（推荐）: [物品名]
示例：
- "初级恢复药剂" (凡品下品的药剂)
- "基因原能药剂" (黄品中品的药剂)
- "合金战刀" (凡品下品的兵器)
- "二阶克罗合金刃" (玄品中品的兵器)

格式2 - 完整版（特殊情况）: [品质][品级][物品名]
示例：
- "凡品下品止血贴"
- "玄品中品导引术"
- "天品上品星辰斩空剑"
- "仙品极品生命跃迁药剂"

命名建议：
- 日常物品使用简洁版命名
- 高品质或特殊物品可使用完整版
- 避免使用 "凡下" 这种连写格式
- 如需标注品级，使用 "凡品下品" 的分离格式

重要提示：初始角色通常只有凡品或黄品的下品物品，高品质物品极其稀少。严禁生成“引气丹”、“飞剑”、“秘法”等修仙词汇，请使用“药剂”、“兵器”、“原能”、“念力兵器”、“秘法”等科幻进化词汇。
`;
}
