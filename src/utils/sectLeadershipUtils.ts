/**
 * 势力领导检测工具函数
 * 用于检测玩家是否是势力领导（通过领导层信息或sectMemberInfo）
 */

import type { WorldFaction, SectMemberInfo } from '@/types/game';

export interface PlayerSectLeaderInfo {
  isLeader: boolean;
  isMaster: boolean; // 是否是最高领导（首领/馆主）
  position: string;
  sectName: string;
  sect: WorldFaction | null;
}

export function normalizeSectPosition(position: string): string {
  const raw = String(position || '').trim();
  if (!raw) return '';
  if (raw === '监察使') return '执事';
  if (raw === '巡察使') return '长老';
  return raw;
}

export function formatSectPosition(position: string): string {
  const raw = String(position || '').trim();
  if (!raw) return '';
  if (raw === '执事' || raw === '监察使') return '监察使';
  if (raw === '长老' || raw === '巡察使') return '巡察使';
  return raw;
}

/**
 * 检测玩家在势力中的领导地位
 * @param playerName 玩家名字
 * @param sects 所有势力列表
 * @param sectMemberInfo 玩家势力成员信息
 */
export function detectPlayerSectLeadership(
  playerName: string,
  sects: WorldFaction[],
  sectMemberInfo?: SectMemberInfo | null
): PlayerSectLeaderInfo {
  const result: PlayerSectLeaderInfo = {
    isLeader: false,
    isMaster: false,
    position: sectMemberInfo?.职位 || '',
    sectName: sectMemberInfo?.势力名称 || '',
    sect: null
  };

  if (!playerName) return result;

  // 1. 先检查势力领导层中是否有玩家名字
  for (const sect of sects) {
    const leadership = (sect as any)?.领导层 || (sect as any)?.leadership;
    if (!leadership) continue;

    // 检查首领/馆主
    if (leadership.首领 === playerName || leadership.馆主 === playerName) {
      result.isLeader = true;
      result.isMaster = true;
      result.position = leadership.馆主 === playerName ? '馆主' : '首领';
      result.sectName = sect.名称;
      result.sect = sect;
      return result;
    }

    // 检查副首领/副馆主
    if (leadership.副首领 === playerName || leadership.副馆主 === playerName) {
      result.isLeader = true;
      result.isMaster = false;
      result.position = leadership.副馆主 === playerName ? '副馆主' : '副首领';
      result.sectName = sect.名称;
      result.sect = sect;
      return result;
    }
  }

  // 2. 再检查 sectMemberInfo 的职位
  if (sectMemberInfo?.职位) {
    const posRaw = sectMemberInfo.职位;
    const pos = normalizeSectPosition(posRaw);
    if (['长老', '首领', '馆主', '副首领', '副馆主'].includes(pos)) {
      result.isLeader = true;
      result.isMaster = ['首领', '馆主'].includes(pos);
      result.position = String(posRaw);
      result.sectName = sectMemberInfo.势力名称;
      // 找到对应势力
      result.sect = sects.find(s => s.名称 === sectMemberInfo.势力名称) || null;
    }
  }

  return result;
}

/**
 * 简单判断是否是领导职位
 */
export function isLeaderPosition(position: string): boolean {
  return /长老|巡察使|馆主|首领|副馆主|副首领/.test(position);
}
