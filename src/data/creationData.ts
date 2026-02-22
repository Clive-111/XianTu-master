// 吞噬星空版 creationData.ts
// 完全保留底层字段结构，仅在前端文案上实现“李代桃僵”

import type { World, TalentTier, Origin, SpiritRoot, Talent } from '@/types';

// =======================================================================
//                           本地世界数据
// =======================================================================
export const LOCAL_WORLDS: Omit<World, 'source'>[] = [
  {
    id: 1,
    name: '吞噬星空·地球篇',
    era: '基地市时代',
    description: '大涅槃时期之后，RR病毒肆虐全球，飞禽走兽蜕变为可怕的怪兽。人类退守几大基地市，武者成为了全人类的坚实护盾。在这个时代，极限武馆与雷电武馆并立，HR联盟掌控全球经济。你将从基地市的最底层崛起，在血与火的荒野区中厮杀，探索古文明遗迹，最终打破人体极限，踏入行星级，冲出地球！'
  },
  {
    id: 2,
    name: '吞噬星空·宇宙篇',
    era: '黑龙山星域',
    description: '广袤浩瀚的原始宇宙，万族林立。在这里，行星级仅仅是解决温饱的仆从，恒星级才勉强算得上护卫。奴隶市场、宇宙佣兵联盟、虚拟宇宙网络构成了这个残酷而璀璨的星际时代。你将参加宇宙人类巅峰天才战，吸引宇宙国主乃至更高层存在的目光，你的目标是星辰大海，是不朽的永恒！'
  }
];

// =======================================================================
//                           基因品级 (原 资质/灵根品级)
// =======================================================================
export const LOCAL_TALENT_TIERS: TalentTier[] = [
  {
    id: 1,
    name: 'D级',
    description: '基因存在缺陷或极为平庸，终其一生也难以打破第一道基因锁，勉强达到高级学员。',
    total_points: 10,
    rarity: 1,
    color: '#718096'
  },
  {
    id: 2,
    name: 'C级',
    description: '普通大众的正常基因水平，中规中矩。按部就班修炼有望成为初级战士，但战将级是一道天堑。',
    total_points: 20,
    rarity: 2,
    color: '#E2E8F0'
  },
  {
    id: 3,
    name: 'B级',
    description: '百里挑一的优秀基因，受到各大武馆的青睐，稍加培养即可成为战神级强者。',
    total_points: 35,
    rarity: 3,
    color: '#63B3ED'
  },
  {
    id: 4,
    name: 'A级',
    description: '千人级别的卓越基因，脑域阔度极佳，极大概率跨入行星级，成为议员级存在。',
    total_points: 50,
    rarity: 4,
    color: '#9F7AEA'
  },
  {
    id: 5,
    name: 'S级',
    description: '万里挑一的精英基因，一个星系才会出一个的绝世天才，天生对本源法则有轻微感应，保底域主级。',
    total_points: 70,
    rarity: 5,
    color: '#F6E05E'
  },
  {
    id: 6,
    name: 'SS级',
    description: '极其罕见的王级基因，千万纪元难得一见的妖孽，通常会被宇宙尊者直接收为亲传成员。',
    total_points: 85,
    rarity: 6,
    color: '#F56565'
  },
  {
    id: 7,
    name: 'SSS级',
    description: '宇宙本源眷顾的完美基因，天生拥有百倍甚至千倍生命基因层次的特殊生命，生来就站在宇宙巅峰。',
    total_points: 100,
    rarity: 7,
    color: '#ED8936'
  }
];

// =======================================================================
//                           出身背景 (保留底层英文key映射)
// =======================================================================
export const LOCAL_ORIGINS: Origin[] = [
  { id: 1, name: '廉租房平民', description: '生于基地市底层的廉租房，生活拮据。对改变命运有着极度的渴望，心性坚韧。', talent_cost: 0, attribute_modifiers: { temperament: 2, fortune: -1 }, rarity: 1 },
  { id: 2, name: '武者世家', description: '父母皆是强大的武者，从小不缺基因药剂的滋养，身体基础远超常人。', talent_cost: 2, attribute_modifiers: { root_bone: 2, spirituality: 1 }, rarity: 2 },
  { id: 3, name: 'HR财阀子弟', description: '出身全球顶级财团，从小接受精英教育，拥有丰富的黑龙币资源和人脉。', talent_cost: 2, attribute_modifiers: { charm: 2, fortune: 1 }, rarity: 3 },
  { id: 4, name: '荒野区孤儿', description: '在大涅槃的废墟或荒野区中长大，对危险有着野兽般的直觉和惊人的身法。', talent_cost: 3, attribute_modifiers: { comprehension: 2, charm: -1 }, rarity: 3 },
  { id: 5, name: '精神念师觉醒', description: '伴随着长期的头痛症，脑域阔度极高，意外觉醒了庞大的精神念力。', talent_cost: 5, attribute_modifiers: { fortune: 3, root_bone: -1 }, rarity: 4 },
  { id: 6, name: '土著星奴隶', description: '生于被宇宙冒险者发现的土著星球，被烙上奴隶印记，在生死斗场中磨练出恐怖的杀戮技巧。', talent_cost: 4, attribute_modifiers: { root_bone: 2, temperament: 2, charm: -2 }, rarity: 4 },
];

// =======================================================================
//                           进化流派 (原 灵根)
// =======================================================================
export const LOCAL_SPIRIT_ROOTS: SpiritRoot[] = [
  { id: 1, name: '基因武者', tier: 'C级', description: '最主流的进化方向，吸收宇宙原能强化身体，追求发力振幅与近战厮杀。', cultivation_speed: '1.0x', special_effects: ['全属性均衡成长'], base_multiplier: 1.0, talent_cost: 0, rarity: 1 },
  { id: 2, name: '身法专精武者', tier: 'A级', description: '神经反应极快，极易领悟"入微级"乃至"意境级"身法，在兽群中如履平地。', cultivation_speed: '1.2x', special_effects: ['闪避率大幅提升', '敏捷提升极快'], base_multiplier: 1.2, talent_cost: 5, rarity: 2 },
  { id: 3, name: '发力专精武者', tier: 'S级', description: '对肌肉、骨骼的控制达到极致，能轻易打出远超基础力量的爆发倍数。', cultivation_speed: '1.5x', special_effects: ['近战爆发伤害极高', '力量判定优越'], base_multiplier: 1.5, talent_cost: 10, rarity: 3 },
  { id: 4, name: '精神念师·掌控者', tier: 'SS级', description: '识海生波，隔空控物。操控念力兵器形成剑阵或钻头，杀人于无形，同阶之中几乎无敌。', cultivation_speed: '2.0x', special_effects: ['念力兵器威力大增', '感知范围+100%', '可御空飞行'], base_multiplier: 2.0, talent_cost: 20, rarity: 4 },
  { id: 5, name: '精神念师·幻术师', tier: 'SS级', description: '专攻精神攻击与灵魂幻术。一个眼神即可让同阶武者陷入幻境，甚至直接灵魂崩溃。', cultivation_speed: '2.0x', special_effects: ['灵魂攻击极强', '幻术抗性+100%'], base_multiplier: 2.0, talent_cost: 20, rarity: 4 },
  { id: 6, name: '时空眷顾者', tier: 'SSS级', description: '天生对宇宙中最深奥的时间与空间法则有极强共鸣，注定能成为宇宙之主级别的存在。', cultivation_speed: '3.0x', special_effects: ['法则感悟速度+300%', '掌控领域雏形'], base_multiplier: 3.0, talent_cost: 40, rarity: 5 }
];

// =======================================================================
//                           基因特质 (原 天赋)
// 注意：前端展示文字已替换为科幻高武，但底层的 effects[].名称 保持原版修仙修辞防报错
// =======================================================================
export const LOCAL_TALENTS: Omit<Talent, 'source'>[] = [
  {
    id: 1,
    name: '宇宙法则眷顾',
    description: '气运逆天，出门捡到草木之灵，绝境必逢生，天生受到原始宇宙本源法则的眷顾。',
    talent_cost: 15,
    rarity: 5,
    effects: [
      { 类型: '后天六司', 目标: '气运', 数值: 8 },
      { 类型: '特殊能力', 名称: '逢凶化吉', 数值: 0.1 }
    ]
  },
  {
    id: 2,
    name: '刀法奇才',
    description: '天生对刀剑类发力秘法有着不可思议的悟性，领悟《九重雷刀》等秘法看一遍就会，且威力倍增。',
    talent_cost: 12,
    rarity: 5,
    effects: [
      { 类型: '技能加成', 技能: '剑法', 数值: 0.2 },
      { 类型: '后天六司', 目标: '根骨', 数值: 3 }
    ]
  },
  {
    id: 3,
    name: '药剂调配大师',
    description: '对各类怪兽材料和草木之灵的药性了如指掌，极易调配出高阶基因药剂与营养液。',
    talent_cost: 12,
    rarity: 5,
    effects: [
      { 类型: '技能加成', 技能: '炼丹', 数值: 0.15 },
      { 类型: '后天六司', 目标: '悟性', 数值: 2 }
    ]
  },
  {
    id: 4,
    name: '原力兵器宗师',
    description: '对原力兵器与合金盾牌的结构有非凡天赋，能轻易打造出契合自身的SS级神兵。',
    talent_cost: 8,
    rarity: 4,
    effects: [
      { 类型: '技能加成', 技能: '炼器', 数值: 0.1 },
      { 类型: '特殊能力', 名称: '材料感知', 数值: 1 }
    ]
  },
  {
    id: 5,
    name: '寻宝直觉',
    description: '在大涅槃的废墟或荒野区历练时，对珍贵材料和古文明遗迹有着野兽般的嗅觉。',
    talent_cost: 7,
    rarity: 4,
    effects: [
      { 类型: '后天六司', 目标: '气运', 数值: 3 },
      { 类型: '特殊能力', 名称: '寻宝天赋', 数值: 0.15 }
    ]
  },
  {
    id: 6,
    name: '生命变异',
    description: '天生体魄庞大，肌肉纤维密度远超常人，基础爆发力极高，极其适合基因武者流派。',
    talent_cost: 5,
    rarity: 3,
    effects: [
      { 类型: '后天六司', 目标: '根骨', 数值: 3 },
      { 类型: '特殊能力', 名称: '体修天赋', 数值: 0.1 }
    ]
  },
  {
    id: 7,
    name: '刀锋意志',
    description: '意志如刀锋般锐利，幻术和精神威压极难影响到你，突破生命基因瓶颈时更不容易崩溃。',
    talent_cost: 5,
    rarity: 3,
    effects: [
      { 类型: '后天六司', 目标: '悟性', 数值: 3 },
      { 类型: '特殊能力', 名称: '心魔抗性', 数值: 0.1 }
    ]
  },
  {
    id: 8,
    name: '时空亲和',
    description: '极其罕见的天赋，神经反应速度极快，施展身法时如同鬼魅，难以被击中。',
    talent_cost: 4,
    rarity: 3,
    effects: [
      { 类型: '后天六司', 目标: '灵性', 数值: 2 },
      { 类型: '特殊能力', 名称: '闪避天赋', 数值: 0.08 }
    ]
  },
  {
    id: 9,
    name: '脑域阔度极高',
    description: '记忆力与算力超群，学习复杂的精神念师秘法速度极快。',
    talent_cost: 2,
    rarity: 2,
    effects: [
      { 类型: '后天六司', 目标: '悟性', 数值: 2 }
    ]
  },
  {
    id: 10,
    name: '怪兽亲和',
    description: '天生自带特殊的生命磁场，更容易驯服星空巨兽或变异怪兽作为宠兽参战。',
    talent_cost: 6,
    rarity: 4,
    effects: [
      { 类型: '后天六司', 目标: '魅力', 数值: 2 },
      { 类型: '特殊能力', 名称: '灵兽契约', 数值: 0.3 },
      { 类型: '特殊能力', 名称: '灵兽战力', 数值: 0.2 }
    ]
  },
  {
    id: 11,
    name: '杀戮之心',
    description: '意志偏向于纯粹的杀戮，修炼杀戮类秘法极快，但容易因杀意过重导致灵魂反噬崩溃。',
    talent_cost: 5,
    rarity: 4,
    effects: [
      { 类型: '后天六司', 目标: '心性', 数值: -2 },
      { 类型: '特殊能力', 名称: '魔功加速', 数值: 0.4 },
      { 类型: '特殊能力', 名称: '走火入魔', 数值: 0.15 }
    ]
  },
  {
    id: 12,
    name: '领袖气质',
    description: '天生具有上位者的威严，你的话语极具分量，极容易获得武馆高层和其他武者的信任。',
    talent_cost: 8,
    rarity: 4,
    effects: [
      { 类型: '后天六司', 目标: '魅力', 数值: 5 },
      { 类型: '特殊能力', 名称: '魅力光环', 数值: 0.2 },
      { 类型: '特殊能力', 名称: '社交天赋', 数值: 0.15 }
    ]
  },
  {
    id: 13,
    name: '天生神力',
    description: '发力振幅天生惊人。擅长近战搏杀，基础拳力远超同阶武者。',
    talent_cost: 5,
    rarity: 3,
    effects: [
      { 类型: '后天六司', 目标: '根骨', 数值: 4 },
      { 类型: '特殊能力', 名称: '近战增幅', 数值: 0.2 }
    ]
  },
  {
    id: 14,
    name: '劣质基因隐疾',
    description: '早年强行吸收劣质基因药剂导致基因链受损，气运极低，注定一生坎坷，但能在绝境中爆发出求生潜力。',
    talent_cost: -3,
    rarity: 3,
    effects: [
      { 类型: '后天六司', 目标: '气运', 数值: -5 },
      { 类型: '特殊能力', 名称: '绝境突破', 数值: 0.3 }
    ]
  },
  {
    id: 15,
    name: '永恒生命图谱',
    description: '天生细胞活性极强，寿元悠长，衰老极其缓慢，有更多的时间追求成为不朽神灵。',
    talent_cost: 12,
    rarity: 5,
    effects: [
      { 类型: '后天六司', 目标: '根骨', 数值: 3 },
      { 类型: '特殊能力', 名称: '寿命延长', 数值: 0.3 }
    ]
  }
];
