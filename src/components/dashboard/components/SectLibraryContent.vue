<template>
  <div class="sect-library">
    <!-- 玩家信息栏 -->
    <div class="player-info-bar">
      <div class="info-item">
        <span class="info-label">职位</span>
        <span class="info-value position">{{ playerPosition }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">贡献点</span>
        <span class="info-value contribution">{{ playerContribution }}</span>
      </div>
      <div class="info-actions">
        <button class="gen-btn" @click="generateLibraryContent" :disabled="isGenerating || !canGenerate">
          <RefreshCw :size="14" :class="{ spin: isGenerating }" />
          <span>{{ hasTechniques ? '换一批' : '生成秘法库' }}</span>
        </button>
      </div>
    </div>

    <!-- 秘法库分层 -->
    <div class="library-floors">
      <div
        v-for="floor in libraryFloors"
        :key="floor.level"
        class="floor-section"
        :class="{ locked: !floor.accessible, expanded: expandedFloor === floor.level }"
      >
        <div class="floor-header" @click="toggleFloor(floor)">
          <div class="floor-info">
            <span class="floor-icon">{{ floor.icon }}</span>
            <span class="floor-name">{{ floor.name }}</span>
            <span class="floor-requirement">{{ floor.requirement }}</span>
          </div>
          <div class="floor-status">
            <Lock v-if="!floor.accessible" :size="16" />
            <ChevronDown v-else :size="16" :class="{ rotated: expandedFloor === floor.level }" />
          </div>
        </div>

        <transition name="slide">
          <div v-if="expandedFloor === floor.level && floor.accessible" class="floor-content">
            <div v-if="floor.techniques.length === 0" class="empty-floor">
              <BookOpen :size="32" class="empty-icon" />
              <p>此层暂无可学秘法</p>
              <p class="hint">秘法将由AI根据剧情生成（可在上方点击“生成秘法”）</p>
            </div>
            <div v-else class="technique-list">
              <div
                v-for="tech in floor.techniques"
                :key="tech.id"
                class="technique-card"
                :class="{ owned: tech.owned, 'can-afford': tech.canAfford && !tech.owned }"
              >
                <div class="tech-header">
                  <span class="tech-name">{{ tech.name }}</span>
                  <span class="tech-quality" :class="getQualityClass(tech.quality)">
                    {{ tech.quality }}({{ tech.grade }})
                  </span>
                </div>
                <p class="tech-desc">{{ tech.description }}</p>
                <div class="tech-footer">
                  <span class="tech-cost">
                    <Coins :size="14" />
                    {{ tech.cost }} 贡献
                  </span>
                  <button
                    v-if="!tech.owned"
                    class="learn-btn"
                    :disabled="!tech.canAfford"
                    @click="learnTechnique(tech)"
                  >
                    {{ tech.canAfford ? '学习' : '贡献不足' }}
                  </button>
                  <span v-else class="owned-badge">已学习</span>
                </div>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- 提示信息 -->
    <div class="library-tips">
      <Info :size="14" />
      <span>秘法需要通过游戏剧情获取或让AI生成，此处展示已有秘法供兑换学习</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useGameStateStore } from '@/stores/gameStateStore';
import { Lock, ChevronDown, BookOpen, Coins, Info, RefreshCw } from 'lucide-vue-next';
import { toast } from '@/utils/toast';
import { useCharacterStore } from '@/stores/characterStore';
import { generateWithRawPrompt } from '@/utils/tavernCore';
import { parseJsonSmart } from '@/utils/jsonExtract';
import { aiService } from '@/services/aiService';
import { formatSectPosition } from '@/utils/sectLeadershipUtils';

const gameStateStore = useGameStateStore();
const characterStore = useCharacterStore();
const expandedFloor = ref<number | null>(1);
const isGenerating = ref(false);

// 职位等级映射
const positionLevels: Record<string, number> = {
  '预备成员': 0,
  '外围成员': 1,
  '正式成员': 2,
  '精英成员': 3,
  '核心成员': 4,
  '执事': 5,
  '监察使': 5,
  '长老': 6
  ,
  '巡察使': 6,
  // 势力高层：默认拥有最高权限（至少不应低于核心/执事）
  '副首领': 6,
  '副馆主': 6,
  '首领': 7,
  '馆主': 7
};

// 玩家势力信息
const playerSectInfo = computed(() => gameStateStore.sectMemberInfo);
const playerPosition = computed(() => formatSectPosition(String(playerSectInfo.value?.职位 || '散修')));
const playerContribution = computed(() => playerSectInfo.value?.贡献 || 0);
const playerPositionLevel = computed(() => positionLevels[playerPosition.value] ?? -1);
const canGenerate = computed(() => !!playerSectInfo.value?.势力名称 && !!gameStateStore.sectSystem);
const hasTechniques = computed(() => getAvailableTechniques().length > 0);

// 获取背包中的秘法
const ownedTechniqueIds = computed(() => {
  const items = gameStateStore.inventory?.物品 || {};
  return Object.values(items)
    .filter((item: any) => item.类型 === '秘法')
    .map((item: any) => item.物品ID);
});

// 秘法库分层数据
const libraryFloors = computed(() => {
  const techniques = getAvailableTechniques();

  return [
    {
      level: 1,
      name: '第一层',
      icon: '📖',
      requirement: '外围成员可入',
      minPosition: 1,
      accessible: playerPositionLevel.value >= 1,
      techniques: techniques.filter(t => ['凡', '黄'].includes(t.qualityTier))
    },
    {
      level: 2,
      name: '第二层',
      icon: '📚',
      requirement: '正式成员可入',
      minPosition: 2,
      accessible: playerPositionLevel.value >= 2,
      techniques: techniques.filter(t => t.qualityTier === '玄')
    },
    {
      level: 3,
      name: '第三层',
      icon: '📜',
      requirement: '核心成员(含精英成员)可入',
      minPosition: 3,
      accessible: playerPositionLevel.value >= 3,
      techniques: techniques.filter(t => t.qualityTier === '地')
    },
    {
      level: 4,
      name: '禁区密库',
      icon: '🔮',
      requirement: '监察使可入(以上可入)',
      minPosition: 5,
      accessible: playerPositionLevel.value >= 5,
      techniques: techniques.filter(t => ['天', '仙', '神'].includes(t.qualityTier))
    }
  ];
});

type LibraryTechnique = {
  id: string;
  name: string;
  quality: string;
  qualityTier: string;
  grade: number;
  cost: number;
  description: string;
  owned: boolean;
  canAfford: boolean;
};

type ItemQualityChar = '凡' | '黄' | '玄' | '地' | '天' | '仙' | '神';

const normalizeQualityChar = (quality: unknown): ItemQualityChar => {
  const raw = String(quality || '').trim();
  if (raw.includes('神')) return '神';
  if (raw.includes('仙')) return '仙';
  if (raw.includes('天')) return '天';
  if (raw.includes('地')) return '地';
  if (raw.includes('玄')) return '玄';
  if (raw.includes('黄')) return '黄';
  return '凡';
};

const formatQualityLabel = (quality: unknown): string => normalizeQualityChar(quality);

const clampInt = (v: number, min: number, max: number) => Math.max(min, Math.min(max, Math.floor(v)));

const normalizeGrade = (grade: unknown): number => {
  const n = typeof grade === 'number' && Number.isFinite(grade) ? grade : Number(String(grade ?? '').trim());
  if (!Number.isFinite(n)) return 1;
  return clampInt(n, 0, 10);
};

const extractQualityTier = (quality: string) => {
  const match = quality.match(/[凡黄玄地天仙神]/);
  return match ? match[0] : '凡';
};

// 获取可用秘法列表（来自势力系统）
function getAvailableTechniques(): LibraryTechnique[] {
  const sectName = playerSectInfo.value?.势力名称;
  if (!sectName) return [];

  const rawTechniques = gameStateStore.sectSystem?.势力秘法库?.[sectName];
  if (!Array.isArray(rawTechniques)) return [];

  return rawTechniques.map((raw: any, index: number) => {
    const id = raw?.id || raw?.物品ID || `sect_tech_${index}`;
    const name = raw?.name || raw?.名称 || '未知秘法';
    const quality = formatQualityLabel(raw?.quality || raw?.品质 || '凡');
    const qualityTier = raw?.qualityTier || extractQualityTier(String(quality));
    const grade = normalizeGrade(raw?.grade ?? raw?.品级 ?? raw?.品阶 ?? raw?.品质?.grade);
    const cost = Number(raw?.cost ?? raw?.价格 ?? 0);
    const description = raw?.description || raw?.描述 || '';

    return {
      id,
      name,
      quality,
      qualityTier,
      grade,
      cost,
      description,
      owned: ownedTechniqueIds.value.includes(id),
      canAfford: playerContribution.value >= cost,
    };
  });
}

function toggleFloor(floor: { level: number; accessible: boolean }) {
  if (!floor.accessible) {
    toast.warning('职位不足，无法进入此层');
    return;
  }
  expandedFloor.value = expandedFloor.value === floor.level ? null : floor.level;
}

function getQualityClass(quality: string): string {
  if (quality.includes('凡')) return 'quality-common';
  if (quality.includes('黄')) return 'quality-yellow';
  if (quality.includes('玄')) return 'quality-xuan';
  if (quality.includes('地')) return 'quality-earth';
  if (quality.includes('天')) return 'quality-heaven';
  if (quality.includes('仙')) return 'quality-immortal';
  if (quality.includes('神')) return 'quality-divine';
  return 'quality-common';
}

function learnTechnique(tech: { id: string; name: string; cost: number }) {
  if (!playerSectInfo.value?.势力名称 || !gameStateStore.sectSystem) {
    toast.warning('未加入势力或势力数据未加载');
    return;
  }
  if (playerContribution.value < tech.cost) {
    toast.warning('贡献不足');
    return;
  }

  const sectName = String(playerSectInfo.value?.势力名称 || '').trim();
  if (!sectName) {
    toast.warning('未加入势力');
    return;
  }

  try {
    const saveData = gameStateStore.getCurrentSaveData();
    if (!saveData) {
      toast.error('未加载存档，无法学习');
      return;
    }

    const next = typeof structuredClone === 'function'
      ? structuredClone(saveData)
      : JSON.parse(JSON.stringify(saveData));

    // 扣贡献（写入成员信息）
    const socialRoot = ((next as any).社交 ??= {});
    const sectRoot = (socialRoot.势力 ??= {});
    const memberInfo = (sectRoot.成员信息 ??= {});
    const currentContribution = Number(memberInfo.贡献 ?? 0);
    if (!Number.isFinite(currentContribution) || currentContribution < tech.cost) {
      toast.warning('贡献不足（存档数据不同步）');
      return;
    }
    memberInfo.贡献 = Math.max(0, Math.floor(currentContribution - tech.cost));

    // 生成秘法物品（用 tech.id 作为物品ID，确保“已拥有”判断一致）
    const invRoot = (((next as any).角色 ??= {}).背包 ??= {});
    const items = (invRoot.物品 ??= {});
    if (items[tech.id]) {
      toast.info('你已学过此秘法');
      return;
    }

    const base = getAvailableTechniques().find((t) => t.id === tech.id);
    const qualityChar = normalizeQualityChar(base?.quality ?? '凡');
    const grade = normalizeGrade(base?.grade);

    items[tech.id] = {
      物品ID: tech.id,
      名称: tech.name,
      类型: '秘法',
      品质: { quality: qualityChar, grade },
      数量: 1,
      描述: `秘法库所得之法：${tech.name}。`,
      秘法效果: '',
      秘法技能: [{ 技能名称: `${tech.name}·入门`, 技能描述: '基础运转之法。', 熟练度要求: 0, 消耗: '原能5%' }],
      修炼进度: 0,
      已解锁技能: [],
      已装备: false,
    };

    gameStateStore.loadFromSaveData(next as any);
    gameStateStore.addToShortTermMemory(`【秘法库】以${tech.cost}贡献学习秘法「${tech.name}」。`);
    characterStore.saveCurrentGame();
    toast.success('已学习，秘法已放入背包');
  } catch (e) {
    console.error('[SectLibrary] learn failed', e);
    toast.error('学习失败');
  }
}

async function generateLibraryContent() {
  if (!canGenerate.value) {
    toast.warning('未加入势力或势力数据未加载');
    return;
  }
  if (isGenerating.value) return;
  isGenerating.value = true;
  try {
    const sectName = String(playerSectInfo.value?.势力名称 || '').trim();
    if (!sectName) {
      toast.warning('未加入势力');
      return;
    }

    const saveData = gameStateStore.getCurrentSaveData();
    if (!saveData) {
      toast.error('未加载存档，无法生成');
      return;
    }

    const sectProfile = (gameStateStore.sectSystem as any)?.势力档案?.[sectName] ?? null;
    const worldInfo = gameStateStore.worldInfo;
    const sectSystem = gameStateStore.sectSystem;
    const existing = (sectSystem as any)?.势力秘法库?.[sectName] ?? [];
    const existingNames = Array.isArray(existing)
      ? existing
          .map((v: any) => String(v?.name || v?.名称 || '').trim())
          .filter(Boolean)
          .slice(0, 20)
      : [];

    const nowIso = new Date().toISOString();

    // 构建世界背景信息
    const worldContext = worldInfo ? {
      世界名称: worldInfo.世界名称,
      世界背景: worldInfo.世界背景,
      世界纪元: worldInfo.世界纪元,
    } : null;

    // 构建势力完整信息
    const sectContext = {
      势力档案: sectProfile,
      势力成员: (sectSystem as any)?.势力成员?.[sectName],
    };

    const prompt = `
# 任务：生成【势力秘法库】秘法列表（单次功能请求）
你将为势力「${sectName}」生成可兑换/可学习的秘法条目。

## 输出格式（必须）
只输出 1 个 JSON 对象：
{"text":"...","techniques":[...],"evolve_count":1,"last_updated":"${nowIso}"}

## 顶层字段严格限制
- 顶层只允许：text / techniques / evolve_count / last_updated
- 禁止输出额外字段
- techniques 必须是数组

## 秘法对象字段
{
  "id": "string（唯一）",
  "name": "string（秘法名）",
  "quality": "凡|黄|玄|地|天|仙|神",
  "grade": number（整数0-10，品质内部阶段/完整度；不与quality绑定，由AI决定）,
  "cost": number（贡献点）,
  "description": "string（20-80字）"
}
可选字段："秘法效果" "境界要求" "职位要求" "剩余数量"

## 约束
- 生成 16-30 条秘法，至少覆盖 4 个品阶
- cost 需与品阶匹配（越高级越贵）
- 秘法风格必须与势力特色和世界背景匹配
- text 字段写简短提示即可

## 世界背景
${JSON.stringify(worldContext).slice(0, 600)}

## 势力信息
- 玩家职位：${playerPosition.value}
- 玩家贡献点：${playerContribution.value}
- 势力详情：${JSON.stringify(sectContext).slice(0, 1200)}

## 现有秘法（避免重复）
${existingNames.join('，') || '（无）'}
    `.trim();

    const raw = await generateWithRawPrompt('生成势力秘法库', prompt, false, 'sect_generation');
    const parsed = parseJsonSmart(raw, aiService.isForceJsonEnabled('sect_generation')) as {
      text?: string;
      techniques?: unknown;
      evolve_count?: number;
      last_updated?: string;
    };

    if (!Array.isArray(parsed.techniques)) {
      throw new Error('techniques 字段缺失或不是数组');
    }

    const updated = typeof structuredClone === 'function'
      ? structuredClone(saveData)
      : JSON.parse(JSON.stringify(saveData));

    const socialRoot = ((updated as any).社交 ??= {});
    const sectRoot = (socialRoot.势力 ??= {});
    const libRoot = (sectRoot.势力秘法库 ??= {});
    libRoot[sectName] = parsed.techniques;

    const statusRoot = (sectRoot.内容状态 ??= {});
    const status = (statusRoot[sectName] ??= {});
    const prevCount = typeof status.演变次数 === 'number' ? status.演变次数 : 0;
    const evolveCount = typeof parsed.evolve_count === 'number' && Number.isFinite(parsed.evolve_count)
      ? parsed.evolve_count
      : prevCount + 1;
    const lastUpdated = typeof parsed.last_updated === 'string' && parsed.last_updated.trim()
      ? parsed.last_updated
      : nowIso;

    status.秘法库已初始化 = true;
    status.最后更新时间 = lastUpdated;
    status.演变次数 = evolveCount;

    gameStateStore.loadFromSaveData(updated);
    await characterStore.saveCurrentGame();
    toast.success('势力秘法库已更新');
  } catch (e) {
    console.error('[SectLibrary] generate failed', e);
    toast.error('生成失败，请稍后重试');
  } finally {
    isGenerating.value = false;
  }
}
</script>

<style scoped>
.sect-library {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex: 1;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.player-info-bar {
  display: flex;
  gap: 1.5rem;
  padding: 0.75rem 1rem;
  background: linear-gradient(135deg, rgba(147, 51, 234, 0.1), rgba(168, 85, 247, 0.05));
  border-radius: 8px;
  border: 1px solid rgba(147, 51, 234, 0.2);
  flex-shrink: 0;
}

.info-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
}

.gen-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.7rem;
  border-radius: 8px;
  border: 1px solid rgba(147, 51, 234, 0.25);
  background: rgba(147, 51, 234, 0.08);
  color: #9333ea;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.gen-btn:hover:not(:disabled) {
  border-color: rgba(147, 51, 234, 0.45);
  background: rgba(147, 51, 234, 0.12);
}

.gen-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spin {
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.info-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.info-label {
  font-size: 0.8rem;
  color: var(--color-text-secondary);
}

.info-value {
  font-weight: 600;
  font-size: 0.9rem;
}

.info-value.position {
  color: #9333ea;
}

.info-value.contribution {
  color: #f59e0b;
}

.library-floors {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: 1rem;
}

.floor-section {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.floor-section.locked {
  opacity: 0.6;
}

.floor-section.expanded {
  border-color: rgba(147, 51, 234, 0.3);
}

.floor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: var(--color-background);
  cursor: pointer;
  transition: background 0.2s;
}

.floor-header:hover {
  background: var(--color-surface);
}

.floor-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.floor-icon {
  font-size: 1.25rem;
}

.floor-name {
  font-weight: 600;
  color: var(--color-text);
}

.floor-requirement {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  background: var(--color-surface);
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
}

.floor-status {
  color: var(--color-text-secondary);
}

.floor-status svg.rotated {
  transform: rotate(180deg);
}

.floor-content {
  padding: 1rem;
  padding-bottom: 1.5rem;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  max-height: 400px;
  overflow-y: auto;
}

.empty-floor {
  text-align: center;
  padding: 2rem;
  color: var(--color-text-secondary);
}

.empty-icon {
  opacity: 0.5;
  margin-bottom: 0.5rem;
}

.ask-btn {
  margin-top: 0.75rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.95rem;
  border-radius: 8px;
  border: 1px solid rgba(147, 51, 234, 0.25);
  background: rgba(147, 51, 234, 0.08);
  color: #9333ea;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ask-btn:hover:not(:disabled) {
  border-color: rgba(147, 51, 234, 0.45);
  background: rgba(147, 51, 234, 0.12);
}

.ask-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.hint {
  font-size: 0.8rem;
  opacity: 0.7;
}

.technique-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.technique-card {
  padding: 0.75rem;
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  transition: all 0.2s ease;
}

.technique-card.can-afford {
  border-color: rgba(34, 197, 94, 0.3);
}

.technique-card.owned {
  opacity: 0.7;
  border-color: rgba(147, 51, 234, 0.3);
}

.tech-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.tech-name {
  font-weight: 600;
  color: var(--color-text);
}

.tech-quality {
  font-size: 0.75rem;
  padding: 0.15rem 0.4rem;
  border-radius: 4px;
  font-weight: 500;
}

.quality-common { background: rgba(156, 163, 175, 0.2); color: #6b7280; }
.quality-yellow { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }
.quality-xuan { background: rgba(139, 92, 246, 0.2); color: #8b5cf6; }
.quality-earth { background: rgba(59, 130, 246, 0.2); color: #3b82f6; }
.quality-heaven { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
.quality-immortal { background: linear-gradient(135deg, rgba(236, 72, 153, 0.22), rgba(219, 39, 119, 0.18)); color: #ec4899; }
.quality-divine { background: linear-gradient(135deg, rgba(220, 38, 38, 0.22), rgba(185, 28, 28, 0.18)); color: #dc2626; }

.tech-desc {
  font-size: 0.8rem;
  color: var(--color-text-secondary);
  margin: 0 0 0.5rem 0;
  line-height: 1.4;
}

.tech-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tech-cost {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8rem;
  color: #f59e0b;
  font-weight: 500;
}

.learn-btn {
  padding: 0.35rem 0.75rem;
  background: linear-gradient(135deg, #22c55e, #16a34a);
  border: none;
  border-radius: 4px;
  color: white;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.learn-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(34, 197, 94, 0.3);
}

.learn-btn:disabled {
  background: #6b7280;
  cursor: not-allowed;
}

.owned-badge {
  font-size: 0.75rem;
  color: #9333ea;
  font-weight: 500;
}

.library-tips {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: rgba(59, 130, 246, 0.1);
  border-radius: 6px;
  font-size: 0.75rem;
  color: #3b82f6;
  flex-shrink: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  max-height: 0;
  padding: 0 1rem;
}
</style>
