/**
 * 势力数据验证器
 * 确保AI生成的势力数据逻辑一致性
 */

// 境界等级映射 - 支持带"期"和不带"期"的格式
// 注意：同一境界的不同阶段（初期、中期、后期、圆满、极境）都算同一等级
const REALM_LEVELS: Record<string, number> = {
  // 不带期的格式
  '学徒级': 1, '学徒级初期': 1, '学徒级中期': 1, '学徒级后期': 1, '学徒级圆满': 1, '学徒级极境': 1,
  '行星级': 2, '行星级初期': 2, '行星级中期': 2, '行星级后期': 2, '行星级圆满': 2, '行星级极境': 2,
  '恒星级': 3, '恒星级初期': 3, '恒星级中期': 3, '恒星级后期': 3, '恒星级圆满': 3, '恒星级极境': 3,
  '宇宙级': 4, '宇宙级初期': 4, '宇宙级中期': 4, '宇宙级后期': 4, '宇宙级圆满': 4, '宇宙级极境': 4,
  '域主': 5, '域主初期': 5, '域主中期': 5, '域主后期': 5, '域主圆满': 5, '域主极境': 5,
  '界主': 6, '界主初期': 6, '界主中期': 6, '界主后期': 6, '界主圆满': 6, '界主极境': 6,
  '不朽': 7, '不朽初期': 7, '不朽中期': 7, '不朽后期': 7, '不朽圆满': 7, '不朽极境': 7,
  '宇宙尊者': 8, '宇宙尊者初期': 8, '宇宙尊者中期': 8, '宇宙尊者后期': 8, '宇宙尊者圆满': 8, '宇宙尊者极境': 8,

  // 带期的格式
  '学徒级期': 1, '行星级期': 2, '恒星级期': 3, '宇宙级期': 4, '域主期': 5,
  '界主期': 6, '不朽期': 7, '宇宙尊者期': 8
};

/**
 * 获取境界等级
 */
function getRealmLevel(realm: string): number {
  return REALM_LEVELS[realm] || 0;
}

/**
 * 验证并修复势力境界分布数据
 */
export function validateAndFixSectRealmData(sectData: any): any {
  if (!sectData) return sectData;

  // 字段名兼容：将英文字段名转换为中文字段名
  if (sectData.leadership && !sectData.领导层) {
    sectData.领导层 = sectData.leadership;
    delete sectData.leadership;
  }

  // 特殊规则：合欢宗若缺失“巡查使”，自动补齐（避免只生成势力不生成关键职位）
  const sectName = String(sectData.名称 || sectData.name || '');
  if (sectName.includes('合欢')) {
    if (!sectData.领导层) {
      sectData.领导层 = {
        首领: '合欢老魔',
        首领修为: sectData.最强修为 || '域主期',
        最强修为: sectData.最强修为 || '域主期',
        巡查使: '灰夫人(合欢巡查使)'
      };
    } else if (!sectData.领导层.巡查使) {
      sectData.领导层.巡查使 = '灰夫人(合欢巡查使)';
    }
  } else if (sectData.领导层) {
    // 彩蛋限定：其他势力不应出现“巡查使/监察使”字段（即便AI生成了也移除）
    if ('巡查使' in sectData.领导层) delete sectData.领导层.巡查使;
    if ('监察使' in sectData.领导层) delete sectData.领导层.监察使;
  }

  // 处理 memberCount 字段
  if (sectData.memberCount && !sectData.成员数量) {
    sectData.成员数量 = {
      总数: sectData.memberCount.total,
      按境界: sectData.memberCount.byRealm,
      按职位: sectData.memberCount.byPosition
    };
    delete sectData.memberCount;
  }

  // 处理已存在的成员数量字段中的英文子字段
  if (sectData.成员数量) {
    const memberCount = sectData.成员数量;

    // 转换 total -> 总数
    if (memberCount.total !== undefined && memberCount.总数 === undefined) {
      memberCount.总数 = memberCount.total;
    }

    // 转换 byRealm -> 按境界
    if (memberCount.byRealm && !memberCount.按境界) {
      memberCount.按境界 = memberCount.byRealm;
    }

    // 转换 byPosition -> 按职位
    if (memberCount.byPosition && !memberCount.按职位) {
      memberCount.按职位 = memberCount.byPosition;
    }
  }

  // 获取最强修为等级
  const maxRealm = sectData.领导层?.最强修为 || sectData.最强修为;
  const maxLevel = getRealmLevel(maxRealm);

  console.log(`[势力验证] ${sectData.名称}: 最强修为="${maxRealm}" → 等级=${maxLevel}`);
  console.log(`[势力验证] ${sectData.名称}: 原始境界分布=`, sectData.成员数量?.按境界);

  // 🔥 智能修复：根据境界分布自动设置最强修为
  if (sectData.成员数量?.按境界) {
    const realmDist = sectData.成员数量.按境界;

    // 找出境界分布中的最高境界
    let highestRealmLevel = 0;
    let highestRealmName = '';

    Object.keys(realmDist).forEach(realm => {
      const count = realmDist[realm];
      if (count > 0) {
        const realmLevel = getRealmLevel(realm);
        if (realmLevel > highestRealmLevel) {
          highestRealmLevel = realmLevel;
          highestRealmName = realm;
        }
      }
    });

    // 如果找到了最高境界，用它来更新最强修为
    if (highestRealmLevel > 0 && highestRealmName) {
      // 将"学徒级期"转换为"学徒级圆满"等更合理的描述
      const realmNameWithoutSuffix = highestRealmName.replace('期', '');
      const correctedMaxRealm = `${realmNameWithoutSuffix}圆满`;

      // 更新leadership中的最强修为
      if (sectData.领导层) {
        const oldMaxRealm = sectData.领导层.最强修为;
        sectData.领导层.最强修为 = correctedMaxRealm;
        console.log(`[势力验证] ${sectData.名称}: 根据境界分布自动修正最强修为: "${oldMaxRealm}" → "${correctedMaxRealm}"`);

        // 如果首领修为低于最强修为，也更新首领修为
        const masterRealmLevel = getRealmLevel(sectData.领导层.首领修为 || '');
        if (masterRealmLevel < highestRealmLevel) {
          sectData.领导层.首领修为 = correctedMaxRealm;
          console.log(`[势力验证] ${sectData.名称}: 同时更新首领修为为: "${correctedMaxRealm}"`);
        }
      }
    }

    console.log(`[势力验证] ${sectData.名称}: 境界分布包含:`, Object.keys(realmDist).filter(r => realmDist[r] > 0));
  }

  console.log(`[势力验证] ${sectData.名称}: 验证后境界分布=`, sectData.成员数量?.按境界);

  // 验证执事数量与高境界修士数量的一致性
  if (sectData.领导层?.执事数量 && sectData.成员数量?.按境界) {
    const elderCount = sectData.领导层.执事数量;
    const realmDist = sectData.成员数量.按境界;

    // 计算宇宙级期及以上的修士总数
    let highRealmCount = 0;
    Object.keys(realmDist).forEach(realm => {
      const realmLevel = getRealmLevel(realm);
      if (realmLevel >= 4) {
        highRealmCount += realmDist[realm] || 0;
      }
    });

    if (highRealmCount > elderCount * 1.5) {
      const ratio = elderCount * 1.2 / highRealmCount;
      Object.keys(realmDist).forEach(realm => {
        const realmLevel = getRealmLevel(realm);
        if (realmLevel >= 4) {
          const originalCount = realmDist[realm];
          realmDist[realm] = Math.max(1, Math.round(originalCount * ratio));
        }
      });
    }
  }

  return sectData;
}

/**
 * 验证势力数据的整体一致性
 */
export function validateSectConsistency(sectData: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!sectData) {
    errors.push('势力数据为空');
    return { isValid: false, errors };
  }

  // 检查最强修为与境界分布的一致性
  const maxRealm = sectData.领导层?.最强修为 || sectData.最强修为;
  const maxLevel = getRealmLevel(maxRealm);

  if (sectData.成员数量?.按境界) {
    Object.keys(sectData.成员数量.按境界).forEach(realm => {
      const realmLevel = getRealmLevel(realm);
      if (realmLevel > maxLevel) {
        errors.push(`境界分布错误: 存在${realm}期修士，但最强修为仅为${maxRealm}`);
      }
    });
  }

  // 检查执事数量与高境界修士的合理性
  const elderCount = sectData.领导层?.执事数量;
  if (elderCount && sectData.成员数量?.按境界) {
    let highRealmCount = 0;
    Object.keys(sectData.成员数量.按境界).forEach(realm => {
      const realmLevel = getRealmLevel(realm);
      if (realmLevel >= 4) {
        highRealmCount += sectData.成员数量.按境界[realm] || 0;
      }
    });

    if (highRealmCount > elderCount * 2) {
      errors.push(`人员配置不合理: 执事${elderCount}位，但宇宙级期以上修士${highRealmCount}人`);
    }
  }

  return { isValid: errors.length === 0, errors };
}

/**
 * 批量验证并修复势力数据列表
 */
export function validateAndFixSectDataList(sects: any[]): any[] {
  if (!Array.isArray(sects)) return sects;

  return sects.map(sect => {
    const fixedSect = validateAndFixSectRealmData(sect);
    const validation = validateSectConsistency(fixedSect);

    if (!validation.isValid) {
      console.warn(`[势力验证] ${sect.名称 || '未知势力'}存在问题:`, validation.errors);
    }

    return fixedSect;
  });
}
