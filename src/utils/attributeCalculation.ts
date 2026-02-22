import type { InnateAttributes, Item, Equipment, SaveData } from '@/types/game';
import type { Talent } from '../types/index';
import { LOCAL_TALENTS } from '../data/creationData';

/**
 * 中文键名到英文键名的映射（用于组件传参）
 */
const CHINESE_TO_ENGLISH_MAP: Record<string, string> = {
  '力量': 'root_bone',
  '体质': 'spirituality',
  '敏捷': 'comprehension',
  '精神': 'fortune',
  '感知': 'charm',
  '意志': 'temperament'
};

/**
 * 计算装备提供的后天六维加成
 */
export function calculateEquipmentBonuses(equipment: Equipment, inventory: SaveData['背包']): InnateAttributes {
  const bonuses: InnateAttributes = {
    力量: 0,
    体质: 0,
    敏捷: 0,
    精神: 0,
    感知: 0,
    意志: 0
  };

  console.log('[装备加成计算] 开始计算装备加成');
  console.log('[装备加成计算] 装备栏数据:', equipment);
  console.log('[装备加成计算] 背包物品数据:', inventory?.物品);

  // 遍历装备栏中的每个装备槽位
  Object.entries(equipment).forEach(([slot, itemId]) => {
    console.log(`[装备加成计算] 检查槽位 ${slot}, itemId: ${itemId}`);

    if (itemId && inventory.物品 && inventory.物品[itemId]) {
      const item: Item = inventory.物品[itemId];
      console.log(`[装备加成计算] 找到物品:`, item);

      // 检查装备是否有后天六维加成
      if (item.类型 === '装备' && item.装备增幅?.后天六维) {
        console.log(`[装备加成计算] 物品 ${item.名称} 有装备增幅:`, item.装备增幅);
        const sixSiBonuses = item.装备增幅.后天六维;

        Object.entries(sixSiBonuses).forEach(([attr, value]) => {
          if (attr in bonuses) {
            const numericValue = Number(value);
            if (!isNaN(numericValue)) {
              console.log(`[装备加成计算] 添加属性加成: ${attr} +${numericValue} (原始值: ${value})`);
              (bonuses as InnateAttributes)[attr as keyof InnateAttributes] += numericValue;
            } else {
              console.warn(`[装备加成计算] 属性 ${attr} 的值 "${value}" 不是一个有效的数字，已忽略。物品: ${item.名称}`);
            }
          } else {
            console.warn(`[装备加成计算] 发现未知的后天六维属性 "${attr}"，已忽略。物品: ${item.名称}`);
          }
        });
      } else {
        console.log(`[装备加成计算] 物品 ${item.名称} 没有装备增幅或后天六维属性`);
      }
    } else {
      console.log(`[装备加成计算] 槽位 ${slot} 为空或物品不存在`);
    }
  });

  console.log('[装备加成计算] 最终装备加成:', bonuses);
  return bonuses;
}

/**
 * 从角色存档数据中计算天赋提供的后天六维加成
 */
export function calculateTalentBonusesFromCharacter(saveData: SaveData): InnateAttributes {
  const bonuses: InnateAttributes = {
    力量: 0,
    体质: 0,
    敏捷: 0,
    精神: 0,
    感知: 0,
    意志: 0
  };

  // 获取角色的天赋名称列表（V3：角色.身份）
  const character = (saveData as any).角色?.身份 ?? null;
  const characterTalents = character?.天赋 || [];

  // 提取天赋名称，兼容字符串数组和对象数组两种格式
  const characterTalentNames: string[] = characterTalents.map((talent: any) => {
    if (typeof talent === 'string') {
      return talent; // 简单字符串格式
    } else if (talent && typeof talent === 'object' && talent.名称) {
      return talent.名称; // 对象格式，提取名称字段
    }
    return null;
  }).filter(Boolean);

  // 遍历角色的每个天赋
  characterTalents.forEach((talent: any) => {
    let talentData: Talent | undefined;
    let talentName: string;

    if (typeof talent === 'string') {
      talentName = talent;
      // 在LOCAL_TALENTS中查找对应的天赋数据
      talentData = LOCAL_TALENTS.find(t => t.name === talentName);
    } else if (talent && typeof talent === 'object') {
      talentName = talent.名称 || '';
      // 先尝试在LOCAL_TALENTS中查找
      talentData = LOCAL_TALENTS.find(t => t.name === talentName);

      // 如果找不到预定义天赋，但天赋对象本身有effects，直接使用
      if (!talentData && talent.effects) {
        talentData = {
          id: 0,
          name: talentName,
          description: talent.描述 || '',
          talent_cost: 0,
          rarity: 1,
          effects: talent.effects
        };
      }
    }

    if (talentData && talentData.effects) {
      // 使用现有的calculateTalentBonuses函数处理单个天赋
      const singleTalentBonuses = calculateTalentBonuses([talentData]);

      // 累加到总bonuses中
      Object.keys(bonuses).forEach(attr => {
        bonuses[attr as keyof InnateAttributes] += singleTalentBonuses[attr as keyof InnateAttributes];
      });
    }
  });

  return bonuses;
}

/**
 * 计算天赋提供的后天六维加成
 */
export function calculateTalentBonuses(talents: Talent[]): InnateAttributes {
  const bonuses: InnateAttributes = {
    力量: 0,
    体质: 0,
    敏捷: 0,
    精神: 0,
    感知: 0,
    意志: 0
  };

  talents.forEach(talent => {
    if (talent.effects && Array.isArray(talent.effects)) {
      talent.effects.forEach(effect => {
        // 如果是字符串，跳过（字符串描述格式不参与属性计算）
        if (typeof effect === 'string') return;

        // 支持中文格式："后天六维"
        if (effect.类型 === '后天六维') {
          const target = effect.目标;
          const value = Number(effect.数值) || 0;

          // 将目标属性名转换为中文键名
          let chineseAttr: string | undefined = target;
          if (target === '念力') chineseAttr = '敏捷'; // 念力映射到敏捷
          if (target === '惟性') chineseAttr = '敏捷'; // 惟性映射到敏捷（修正拼写）
          if (target === '体质') chineseAttr = '力量'; // 体质映射到力量
          if (target === '敏捷') chineseAttr = '体质'; // 敏捷映射到体质

          if (chineseAttr && chineseAttr in bonuses) {
            (bonuses as InnateAttributes)[chineseAttr as keyof InnateAttributes] += value;
          }
        }

        // 支持英文格式：后端API格式（如果effect有这些属性）
        if ('type' in effect && effect.type === 'ATTRIBUTE_MODIFIER') {
          const target = 'target' in effect ? effect.target : undefined;
          const value = 'value' in effect ? Number(effect.value) || 0 : 0;

          if (!target) return;

          // 英文属性名到中文映射
          const englishToChinese: Record<string, string> = {
            'STR': '力量',     // 力量 -> 力量
            'CON': '力量',     // 体质 -> 力量
            'DEX': '体质',     // 敏捷 -> 体质
            'INT': '敏捷',     // 智力 -> 敏捷
            'SPI': '敏捷',     // 神魂 -> 敏捷
            'LUK': '精神',     // 运气 -> 精神
          };

          const chineseAttr = englishToChinese[target as string] as keyof InnateAttributes;
          if (chineseAttr && chineseAttr in bonuses) {
            bonuses[chineseAttr] += value;
          }
        }
      });
    }
  });

  return bonuses;
}

/**
 * 计算已装备秘法提供的属性加成
 */
export function calculateTechniqueBonuses(saveData: SaveData): InnateAttributes {
  const bonuses: InnateAttributes = { 力量: 0, 体质: 0, 敏捷: 0, 精神: 0, 感知: 0, 意志: 0 };

  const itemsMap = (saveData as any)?.角色?.背包?.物品 ?? (saveData as any)?.背包?.物品;
  if (!itemsMap) {
    return bonuses;
  }

  // 查找已装备的秘法
  const items = (itemsMap ?? {}) as Record<string, Item>;
  const equippedTechnique = Object.values(items).find((item) => item.类型 === '秘法' && item.已装备 === true);

  if (equippedTechnique && equippedTechnique.类型 === '秘法' && equippedTechnique.秘法效果?.属性加成) {
    const attributeBonuses = equippedTechnique.秘法效果.属性加成;
    for (const key in attributeBonuses) {
      if (key in bonuses) {
        bonuses[key as keyof InnateAttributes] += attributeBonuses[key as keyof InnateAttributes] || 0;
      }
    }
  }

  return bonuses;
}

/**
 * 计算最终的六维属性（先天+后天）
 */
export function calculateFinalAttributes(
  innateAttributes: InnateAttributes,
  saveData: SaveData
): {
  先天六维: InnateAttributes,
  后天六维: InnateAttributes,
  最终六维: InnateAttributes
} {
  // 🔥 [BUG修复] 动态计算后天六维，确保装备和天赋加成正确显示
  // 1. 从存档读取基础后天六维（可能包含永久加成）
  const character = (saveData as any).角色?.身份 ?? null;
  const storedAcquiredAttributes = character?.后天六维 || {
    力量: 0, 体质: 0, 敏捷: 0, 精神: 0, 感知: 0, 意志: 0
  };

  // 2. 计算装备加成（实时计算，确保准确）
  const equipmentState = (saveData as any).角色?.装备 ?? null;
  const inventoryState = (saveData as any).角色?.背包 ?? null;
  const equipmentBonuses = calculateEquipmentBonuses(equipmentState, inventoryState);

  // 3. 计算天赋加成
  const talentBonuses = calculateTalentBonusesFromCharacter(saveData);

  // 4. 合并所有后天加成
  const totalAcquiredAttributes: InnateAttributes = {
    力量: storedAcquiredAttributes.力量 + equipmentBonuses.力量 + talentBonuses.力量,
    体质: storedAcquiredAttributes.体质 + equipmentBonuses.体质 + talentBonuses.体质,
    敏捷: storedAcquiredAttributes.敏捷 + equipmentBonuses.敏捷 + talentBonuses.敏捷,
    精神: storedAcquiredAttributes.精神 + equipmentBonuses.精神 + talentBonuses.精神,
    感知: storedAcquiredAttributes.感知 + equipmentBonuses.感知 + talentBonuses.感知,
    意志: storedAcquiredAttributes.意志 + equipmentBonuses.意志 + talentBonuses.意志,
  };

  // 5. 计算最终属性（先天 + 后天）
  const finalAttributes: InnateAttributes = {
    力量: innateAttributes.力量 + totalAcquiredAttributes.力量,
    体质: innateAttributes.体质 + totalAcquiredAttributes.体质,
    敏捷: innateAttributes.敏捷 + totalAcquiredAttributes.敏捷,
    精神: innateAttributes.精神 + totalAcquiredAttributes.精神,
    感知: innateAttributes.感知 + totalAcquiredAttributes.感知,
    意志: innateAttributes.意志 + totalAcquiredAttributes.意志,
  };

  return {
    先天六维: innateAttributes,
    后天六维: totalAcquiredAttributes,
    最终六维: finalAttributes
  };
}

/**
 * 转换中文属性键名为英文（用于组件传参）
 */
export function convertToEnglishAttributes(chineseAttrs: InnateAttributes): Record<string, number> {
  const englishAttrs: Record<string, number> = {};

  Object.entries(chineseAttrs).forEach(([chineseKey, value]) => {
    const englishKey = CHINESE_TO_ENGLISH_MAP[chineseKey];
    if (englishKey) {
      englishAttrs[englishKey] = value;
    }
  });

  return englishAttrs;
}

/**
 * 获取属性值的描述文字
 */
export function getAttributeDescription(attributeName: string, value: number): string {
 const descriptions: Record<string, Record<number, string>> = {
      力量: {
        0: "羸弱不堪", 1: "手无缚鸡", 2: "勉强及格", 3: "普通拳力",
        4: "高级学员", 5: "初级战士", 6: "高级战士", 7: "战将爆发",
        8: "战神巨力", 9: "天生神力", 10: "发力极境"
      },
      体质: {
        0: "基因萎缩", 1: "体弱多病", 2: "亚健康", 3: "健康常人",
        4: "体魄强健", 5: "气血充盈", 6: "铜皮铁骨", 7: "断肢重生",
        8: "生命变异", 9: "完美基因", 10: "生命跃迁"
      },
      敏捷: {
        0: "神经迟缓", 1: "反应迟钝", 2: "动作生疏", 3: "常人反应",
        4: "身手敏捷", 5: "基础入微", 6: "完美级身法", 7: "意境级身法",
        8: "领域雏形", 9: "残影连连", 10: "绝对空间"
      },
      精神: {
        0: "意识混沌", 1: "精神萎靡", 2: "普通脑域", 3: "脑域初开",
        4: "过目不忘", 5: "精神念力", 6: "隔空控物", 7: "一念成阵",
        8: "灵魂大师", 9: "脑域阔度极高", 10: "不朽神识"
      },
      感知: {
        0: "五感迟钝", 1: "木讷呆滞", 2: "凡夫俗子", 3: "直觉尚可",
        4: "眼观六路", 5: "秋风未动", 6: "野兽直觉", 7: "危险预知",
        8: "天地共鸣", 9: "法则亲和", 10: "宇宙宠儿"
      },
      意志: {
        0: "意志薄弱", 1: "心志不坚", 2: "容易动摇", 3: "常人意志",
        4: "坚韧不拔", 5: "百折不挠", 6: "泰山崩于前", 7: "杀戮之心",
        8: "不可磨灭", 9: "刀锋意志", 10: "心境大圆满"
      }
    };

  if (attributeName in descriptions) {
    const attrDescriptions = descriptions[attributeName];
    if (value in attrDescriptions) {
      return attrDescriptions[value];
    }
  }

  return `未知境界(${value})`;
}
