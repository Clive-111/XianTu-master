import type { RealmDefinition, RealmStageDefinition, RealmStage } from '../types/game';

function getRealmName(level: number): string {
  // 扩展到11个大境界，完美对应吞噬星空体系
  const names = ['凡人', '学徒级', '行星级', '恒星级', '宇宙级', '域主', '界主', '不朽', '宇宙尊者', '宇宙之主', '宇宙最强者'];
  return names[level] || '未知境界';
}

// 导出getRealmName函数供其他模块使用
export { getRealmName };

export const REALM_DEFINITIONS: RealmDefinition[] = [
  {
    level: 0,
    name: '凡人',
    title: '未觉醒者',
    coreFeature: '基因未变异，寿命短暂',
    lifespan: '约百载',
    activityScope: '基地市底层',
    gapDescription: '未打破基因锁，手无缚鸡之力，终日奔波只为生存。'
  },
  {
    level: 1,
    name: '学徒级',
    title: '基因武者',
    coreFeature: '吸收宇宙原能，打破人体极限',
    lifespan: '约150载',
    activityScope: '荒野区与基地市',
    gapDescription: '开始吸收宇宙原能，是地球上的精英阶层。',
    // 底层严格使用'初期/中期/后期/圆满/极境'防报错，但title显示战将/战神
    stages: [
      { stage: '初期' as RealmStage, title: '初级战士', breakthrough_difficulty: '普通', resource_multiplier: 1.2, lifespan_bonus: 0, special_abilities: ['拳力900kg', '神经反应及格'] },
      { stage: '中期' as RealmStage, title: '高级战士', breakthrough_difficulty: '普通', resource_multiplier: 1.5, lifespan_bonus: 10, special_abilities: ['拳力4000kg', '精通冷兵器'] },
      { stage: '后期' as RealmStage, title: '初级战将', breakthrough_difficulty: '困难', resource_multiplier: 2.0, lifespan_bonus: 20, special_abilities: ['拳力8000kg', '原能外放雏形'] },
      { stage: '圆满' as RealmStage, title: '高级战将', breakthrough_difficulty: '困难', resource_multiplier: 2.5, lifespan_bonus: 30, special_abilities: ['拳力32000kg', '身法入微级'] },
      { stage: '极境' as RealmStage, title: '无敌战神', breakthrough_difficulty: '逆天', resource_multiplier: 4.0, lifespan_bonus: 50, special_abilities: ['拳力256000kg起', '意境级身法', '念力初醒'], can_cross_realm_battle: true }
    ]
  },
  {
    level: 2,
    name: '行星级',
    title: '议员级强者',
    coreFeature: '识海/丹田结成微型星球，可御空飞行',
    lifespan: '约1000载',
    activityScope: '地表霸主',
    gapDescription: '脱离大地的束缚，可自由飞行。在未脱离母星的文明中，足以担任最高议员或被奉为神明。',
    stages: [
      { stage: '初期' as RealmStage, title: '基因跃迁', breakthrough_difficulty: '普通', resource_multiplier: 5.0, lifespan_bonus: 200, special_abilities: ['御空飞行', '基因觉醒'] },
      { stage: '中期' as RealmStage, title: '原能化海', breakthrough_difficulty: '普通', resource_multiplier: 7.0, lifespan_bonus: 400, special_abilities: ['特殊能力显现'] },
      { stage: '后期' as RealmStage, title: '微型星球', breakthrough_difficulty: '困难', resource_multiplier: 9.0, lifespan_bonus: 600, special_abilities: ['星球成型', '原能生生不息'] },
      { stage: '圆满' as RealmStage, title: '属性大成', breakthrough_difficulty: '困难', resource_multiplier: 12.0, lifespan_bonus: 800, special_abilities: ['基因稳固极境'] },
      { stage: '极境' as RealmStage, title: '领域雏形', breakthrough_difficulty: '逆天', resource_multiplier: 20.0, lifespan_bonus: 900, special_abilities: ['感悟领域雏形', '行星级无敌'], can_cross_realm_battle: true }
    ]
  },
  {
    level: 3,
    name: '恒星级',
    title: '星空精英',
    coreFeature: '体内结成微型恒星系，能在太空中肉身生存',
    lifespan: '约1万纪元',
    activityScope: '星系穿梭',
    gapDescription: '可在太空中短时间肉身生存。通常是宇宙国正规舰队的精英成员或小队长。',
    stages: [
      { stage: '初期' as RealmStage, title: '太空生存', breakthrough_difficulty: '普通', resource_multiplier: 30.0, lifespan_bonus: 2000, special_abilities: ['肉身横渡虚空'] },
      { stage: '中期' as RealmStage, title: '领域一重', breakthrough_difficulty: '普通', resource_multiplier: 40.0, lifespan_bonus: 4000, special_abilities: ['凝聚一重领域'] },
      { stage: '后期' as RealmStage, title: '领域多重', breakthrough_difficulty: '困难', resource_multiplier: 60.0, lifespan_bonus: 6000, special_abilities: ['宇宙佣兵考核资格'] },
      { stage: '圆满' as RealmStage, title: '领域九重', breakthrough_difficulty: '困难', resource_multiplier: 80.0, lifespan_bonus: 8000, special_abilities: ['领域圆满', '毁灭地表城市'] },
      { stage: '极境' as RealmStage, title: '跨入法则', breakthrough_difficulty: '逆天', resource_multiplier: 150.0, lifespan_bonus: 9000, special_abilities: ['跨入本源法则门槛', '天才战巅峰战力'], can_cross_realm_battle: true }
    ]
  },
  {
    level: 4,
    name: '宇宙级',
    title: '星域领主',
    coreFeature: '体内化为一片星云，原能如渊如海',
    lifespan: '约10万纪元',
    activityScope: '初等宇宙国',
    gapDescription: '举手投足间拥有轻易摧毁行星的伟力。在初等文明宇宙国中属于绝对的高层，可奴役无数生命。',
    stages: [
      { stage: '初期' as RealmStage, title: '星云凝结', breakthrough_difficulty: '普通', resource_multiplier: 200.0, lifespan_bonus: 20000, special_abilities: ['初等宇宙国高层'] },
      { stage: '中期' as RealmStage, title: '法则登堂', breakthrough_difficulty: '普通', resource_multiplier: 300.0, lifespan_bonus: 40000, special_abilities: ['法则感悟加深'] },
      { stage: '后期' as RealmStage, title: '灵魂蜕变', breakthrough_difficulty: '困难', resource_multiplier: 500.0, lifespan_bonus: 60000, special_abilities: ['粉碎行星', '星系级念力覆盖'] },
      { stage: '圆满' as RealmStage, title: '星系霸主', breakthrough_difficulty: '困难', resource_multiplier: 800.0, lifespan_bonus: 80000, special_abilities: ['星云圆满无漏'] },
      { stage: '极境' as RealmStage, title: '法则结合', breakthrough_difficulty: '逆天', resource_multiplier: 1500.0, lifespan_bonus: 90000, special_abilities: ['领域与法则完美结合', '宇宙级无敌'], can_cross_realm_battle: true }
    ]
  },
  {
    level: 5,
    name: '域主',
    title: '一方诸侯',
    coreFeature: '灵魂融入命核，生命根本跃迁',
    lifespan: '约100万纪元',
    activityScope: '中等宇宙国',
    gapDescription: '命核隐藏在体内，只要命核不碎，肉身尽毁也能消耗能量重塑。通常被高等宇宙国授予一方星域为领地。',
    stages: [
      { stage: '初期' as RealmStage, title: '命核初凝', breakthrough_difficulty: '普通', resource_multiplier: 3000.0, lifespan_bonus: 200000, special_abilities: ['命核不灭则不死'] },
      { stage: '中期' as RealmStage, title: '奇点空间', breakthrough_difficulty: '普通', resource_multiplier: 5000.0, lifespan_bonus: 400000, special_abilities: ['体内奇点形成'] },
      { stage: '后期' as RealmStage, title: '封疆大吏', breakthrough_difficulty: '困难', resource_multiplier: 8000.0, lifespan_bonus: 600000, special_abilities: ['掌握一方星域造化'] },
      { stage: '圆满' as RealmStage, title: '跃迁极致', breakthrough_difficulty: '困难', resource_multiplier: 12000.0, lifespan_bonus: 800000, special_abilities: ['灵魂完全实质化'] },
      { stage: '极境' as RealmStage, title: '域主无敌', breakthrough_difficulty: '逆天', resource_multiplier: 25000.0, lifespan_bonus: 900000, special_abilities: ['深不可测的法则感悟', '随时可突破界主'], can_cross_realm_battle: true }
    ]
  },
  {
    level: 6,
    name: '界主',
    title: '世界之主',
    coreFeature: '体内开辟真实世界，掌握世界之力',
    lifespan: '约1000万纪元',
    activityScope: '高等宇宙国',
    gapDescription: '修炼法则的最黄金阶段。体内蕴含一方真实世界，一个念头就能靠“世界投影”镇压域主，开始触摸空间法则。',
    stages: [
      { stage: '初期' as RealmStage, title: '开辟世界', breakthrough_difficulty: '普通', resource_multiplier: 50000.0, lifespan_bonus: 2000000, special_abilities: ['世界之力', '体内世界成型'] },
      { stage: '中期' as RealmStage, title: '世界投影', breakthrough_difficulty: '普通', resource_multiplier: 80000.0, lifespan_bonus: 4000000, special_abilities: ['释放世界投影镇压'] },
      { stage: '后期' as RealmStage, title: '孕育生命', breakthrough_difficulty: '困难', resource_multiplier: 150000.0, lifespan_bonus: 6000000, special_abilities: ['体内世界诞生花草'] },
      { stage: '圆满' as RealmStage, title: '法则圆满', breakthrough_difficulty: '困难', resource_multiplier: 300000.0, lifespan_bonus: 8000000, special_abilities: ['单项本源法则得到本源承认'] },
      { stage: '极境' as RealmStage, title: '匹敌不朽', breakthrough_difficulty: '逆天', resource_multiplier: 800000.0, lifespan_bonus: 9000000, special_abilities: ['法则大成', '斩杀普通不朽神灵'], can_cross_realm_battle: true }
    ]
  },
  {
    level: 7,
    name: '不朽',
    title: '神灵',
    coreFeature: '神国建立，神力洗礼，打破寿命桎梏',
    lifespan: '无限寿命',
    activityScope: '浩瀚宇宙',
    gapDescription: '完全能量化的神体。只要神国不灭，神体哪怕化为齑粉也能滴血重生。在宇宙中属于真正的永恒强者。',
    stages: [
      { stage: '初期' as RealmStage, title: '普通不朽', breakthrough_difficulty: '困难', resource_multiplier: 2000000.0, lifespan_bonus: 999999999, special_abilities: ['神体不灭', '神国传送'] },
      { stage: '中期' as RealmStage, title: '不朽军主', breakthrough_difficulty: '困难', resource_multiplier: 5000000.0, lifespan_bonus: 0, special_abilities: ['不死之身', '庞大神体'] },
      { stage: '后期' as RealmStage, title: '封侯不朽', breakthrough_difficulty: '困难', resource_multiplier: 15000000.0, lifespan_bonus: 0, special_abilities: ['滴血重生', '空间法则深研'] },
      { stage: '圆满' as RealmStage, title: '封王不朽', breakthrough_difficulty: '极难', resource_multiplier: 50000000.0, lifespan_bonus: 0, special_abilities: ['空间绞杀', '封王级威压'] },
      { stage: '极境' as RealmStage, title: '封王无敌', breakthrough_difficulty: '逆天', resource_multiplier: 150000000.0, lifespan_bonus: 0, special_abilities: ['无限接近宇宙尊者', '重宝护身'], can_cross_realm_battle: true }
    ]
  },
  {
    level: 8,
    name: '宇宙尊者',
    title: '时空掌控者',
    coreFeature: '完整掌握空间或时间法则，轻易撕裂宇宙空间',
    lifespan: '无限寿命',
    activityScope: '原始宇宙',
    gapDescription: '能逆转时空将死去的弱小生命复活。是各大超级势力的绝对中坚支柱。',
    stages: [
      { stage: '初期' as RealmStage, title: '普通尊者', breakthrough_difficulty: '困难', resource_multiplier: 500000000.0, lifespan_bonus: 0, special_abilities: ['空间/时间完整掌握', '言出法随雏形'] },
      { stage: '中期' as RealmStage, title: '中等尊者', breakthrough_difficulty: '困难', resource_multiplier: 1500000000.0, lifespan_bonus: 0, special_abilities: ['翻手捏死封王'] },
      { stage: '后期' as RealmStage, title: '高等尊者', breakthrough_difficulty: '困难', resource_multiplier: 5000000000.0, lifespan_bonus: 0, special_abilities: ['宇宙国最高武力', '神国大成'] },
      { stage: '圆满' as RealmStage, title: '宇宙霸主', breakthrough_difficulty: '极难', resource_multiplier: 15000000000.0, lifespan_bonus: 0, special_abilities: ['逆转时空复活生命', '至宝护身'] },
      { stage: '极境' as RealmStage, title: '顶尖霸主', breakthrough_difficulty: '逆天', resource_multiplier: 50000000000.0, lifespan_bonus: 0, special_abilities: ['硬抗宇宙之主', '宇宙奇物傍身'], can_cross_realm_battle: true }
    ]
  },
  {
    level: 9,
    name: '宇宙之主',
    title: '时空之主',
    coreFeature: '同时掌握时间与空间法则，逆转时空如探囊取物',
    lifespan: '无限寿命',
    activityScope: '宇宙海',
    gapDescription: '原始宇宙真正的棋手，拥有千倍甚至万倍的完美基因，能自创究极秘法，威震广袤的宇宙海。',
    stages: [
      { stage: '初期' as RealmStage, title: '一至二阶', breakthrough_difficulty: '极难', resource_multiplier: 200000000000.0, lifespan_bonus: 0, special_abilities: ['时空之主', '完美基因跃迁'] },
      { stage: '中期' as RealmStage, title: '三阶', breakthrough_difficulty: '极难', resource_multiplier: 800000000000.0, lifespan_bonus: 0, special_abilities: ['创造究极秘法'] },
      { stage: '后期' as RealmStage, title: '四阶', breakthrough_difficulty: '极难', resource_multiplier: 3000000000000.0, lifespan_bonus: 0, special_abilities: ['掌握巅峰至宝', '纵横宇宙海'] },
      { stage: '圆满' as RealmStage, title: '五阶顶尖', breakthrough_difficulty: '极难', resource_multiplier: 10000000000000.0, lifespan_bonus: 0, special_abilities: ['融合最强秘法'] },
      { stage: '极境' as RealmStage, title: '六阶无敌', breakthrough_difficulty: '逆天', resource_multiplier: 50000000000000.0, lifespan_bonus: 0, special_abilities: ['原始宇宙内无敌', '神体无限庞大'], can_cross_realm_battle: true }
    ]
  },
  {
    level: 10,
    name: '宇宙最强者',
    title: '真神',
    coreFeature: '言出法随，开辟属于自己的小型宇宙，超脱原始宇宙束缚',
    lifespan: '永恒不灭',
    activityScope: '起源大陆/三千维度',
    gapDescription: '不再受原始宇宙本源法则的压制，其意志本身就是一种法则。最终极的目标是超脱轮回通道。',
    stages: [
      { stage: '初期' as RealmStage, title: '真神初境', breakthrough_difficulty: '极难', resource_multiplier: 200000000000000.0, lifespan_bonus: 0, special_abilities: ['言出法随', '小型宇宙成型'] },
      { stage: '中期' as RealmStage, title: '本源衍变', breakthrough_difficulty: '极难', resource_multiplier: 800000000000000.0, lifespan_bonus: 0, special_abilities: ['挣脱原始宇宙束缚', '真神级至宝'] },
      { stage: '后期' as RealmStage, title: '万法归一', breakthrough_difficulty: '极难', resource_multiplier: 3000000000000000.0, lifespan_bonus: 0, special_abilities: ['十大基础法则完美融合'] },
      { stage: '圆满' as RealmStage, title: '虚空真神界限', breakthrough_difficulty: '逆天', resource_multiplier: 9000000000000000.0, lifespan_bonus: 0, special_abilities: ['一念虚空', '触摸更高维度'] },
      { stage: '极境' as RealmStage, title: '超脱轮回', breakthrough_difficulty: '逆天', resource_multiplier: 50000000000000000.0, lifespan_bonus: 0, special_abilities: ['闯过轮回通道', '成就永恒元祖'], can_cross_realm_battle: true }
    ]
  }
];

/**
 * 获取特定境界的定义
 */
export function getRealmDefinition(level: number): RealmDefinition | undefined {
  return REALM_DEFINITIONS.find(realm => realm.level === level);
}

/**
 * 获取境界子阶段信息
 */
export function getRealmStageInfo(realmLevel: number, stage: RealmStage) {
  const realm = getRealmDefinition(realmLevel);
  const stageInfo = realm?.stages?.find(s => s.stage === stage);

  return {
    realmName: realm?.name || '未知境界',
    stageInfo,
    // 界面显示时，会自动调用这里的 stageInfo.title，玩家看到的就会是"初级战将"、"封王无敌"等酷炫名字
    fullTitle: stageInfo ? `${realm?.name}·${stageInfo.title}` : `${realm?.name || '未知'}${stage}`
  };
}
