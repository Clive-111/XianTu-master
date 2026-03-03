export function normalizeThousandDaoSystem(input: any): any {
  if (!input || typeof input !== 'object') return input;

  if (!input.法则列表 || typeof input.法则列表 !== 'object') {
    input.法则列表 = {};
    return input;
  }

  const list = input.法则列表 as Record<string, any>;
  for (const [daoName, rawDao] of Object.entries(list)) {
    if (!rawDao || typeof rawDao !== 'object') continue;
    const dao = rawDao as any;

    if (typeof dao.是否解锁 !== 'boolean') dao.是否解锁 = true;
    if (typeof dao.道名 !== 'string' || !dao.道名.trim()) dao.道名 = String(daoName);

    if (!Array.isArray(dao.阶段列表)) dao.阶段列表 = [];
    const stages = dao.阶段列表 as any[];

    const currentStageRaw = dao.当前阶段;
    let stageIndex =
      typeof currentStageRaw === 'number' && Number.isFinite(currentStageRaw) ? Math.max(0, Math.floor(currentStageRaw)) : 0;
    if (stages.length > 0 && stageIndex >= stages.length) stageIndex = stages.length - 1;
    if (!(typeof currentStageRaw === 'number' && Number.isFinite(currentStageRaw)) && stages.length > 0) {
      let maxMarked = -1;
      stages.forEach((s: any, idx: number) => {
        if (!s || typeof s !== 'object') return;
        const marked = s.是否解锁 === true || s.已解锁 === true || s.unlocked === true;
        if (marked) maxMarked = Math.max(maxMarked, idx);
      });
      if (maxMarked >= 0) stageIndex = maxMarked;
    }

    let exp =
      typeof dao.当前经验 === 'number' && Number.isFinite(dao.当前经验) ? Math.max(0, dao.当前经验) : Math.max(0, Number(dao.当前经验 ?? 0));
    if (!Number.isFinite(exp)) exp = 0;

    if (typeof dao.总经验 !== 'number' || !Number.isFinite(dao.总经验)) dao.总经验 = 0;

    for (const s of stages) {
      if (!s || typeof s !== 'object') continue;
      if (s.突破经验 === undefined && s.需求经验 !== undefined) {
        const n = typeof s.需求经验 === 'number' ? s.需求经验 : Number(s.需求经验 ?? NaN);
        if (Number.isFinite(n)) s.突破经验 = n;
      }
    }

    dao.当前阶段 = stageIndex;
    dao.当前经验 = exp;

    for (let i = 0; i < stages.length; i++) {
      const s: any = stages[i];
      if (!s || typeof s !== 'object') continue;
      s.是否解锁 = i === stageIndex;
      if ('已解锁' in s) s.已解锁 = undefined;
      if ('unlocked' in s) s.unlocked = undefined;
    }
  }

  return input;
}

export function applyThousandDaoBreakthrough(input: any, daoName: string): {
  success: boolean;
  daoName: string;
  fromStage: number;
  toStage: number;
  advancedStages: number;
  consumedExp: number;
  remainingExp: number;
  fromStageName: string;
  toStageName: string;
} {
  const empty = {
    success: false,
    daoName,
    fromStage: 0,
    toStage: 0,
    advancedStages: 0,
    consumedExp: 0,
    remainingExp: 0,
    fromStageName: '',
    toStageName: '',
  };
  if (!input || typeof input !== 'object') return empty;
  normalizeThousandDaoSystem(input);
  const dao = (input as any)?.法则列表?.[daoName];
  if (!dao || typeof dao !== 'object') return empty;
  const stages = Array.isArray((dao as any).阶段列表) ? ((dao as any).阶段列表 as any[]) : [];
  if (stages.length === 0) return empty;

  const getStageName = (idx: number): string => {
    const s: any = stages[idx];
    const raw = s?.名称 ?? s?.阶段名 ?? s?.name ?? s?.title ?? '';
    return typeof raw === 'string' ? raw : '';
  };
  const getReq = (idx: number): number => {
    const s: any = stages[idx];
    const raw = s?.突破经验 ?? s?.需求经验 ?? s?.requireExp ?? s?.expRequired;
    const req = typeof raw === 'number' ? raw : Number(raw ?? NaN);
    return Number.isFinite(req) && req > 0 ? req : 0;
  };

  let stageIndex =
    typeof (dao as any).当前阶段 === 'number' && Number.isFinite((dao as any).当前阶段)
      ? Math.max(0, Math.floor((dao as any).当前阶段))
      : 0;
  if (stageIndex >= stages.length) stageIndex = stages.length - 1;

  let exp =
    typeof (dao as any).当前经验 === 'number' && Number.isFinite((dao as any).当前经验)
      ? Math.max(0, (dao as any).当前经验)
      : Math.max(0, Number((dao as any).当前经验 ?? 0));
  if (!Number.isFinite(exp)) exp = 0;

  const fromStage = stageIndex;
  const fromStageName = getStageName(fromStage);
  let consumedExp = 0;
  let advancedStages = 0;

  let guard = 0;
  while (stageIndex < stages.length - 1) {
    const req = getReq(stageIndex);
    if (!(req > 0)) break;
    if (exp < req) break;
    exp = Math.max(0, exp - req);
    consumedExp += req;
    stageIndex += 1;
    advancedStages += 1;
    guard += 1;
    if (guard > 64) break;
  }

  (dao as any).当前阶段 = stageIndex;
  (dao as any).当前经验 = exp;
  for (let i = 0; i < stages.length; i++) {
    const s: any = stages[i];
    if (!s || typeof s !== 'object') continue;
    s.是否解锁 = i === stageIndex;
    if ('已解锁' in s) s.已解锁 = undefined;
    if ('unlocked' in s) s.unlocked = undefined;
  }

  return {
    success: advancedStages > 0,
    daoName,
    fromStage,
    toStage: stageIndex,
    advancedStages,
    consumedExp,
    remainingExp: exp,
    fromStageName,
    toStageName: getStageName(stageIndex),
  };
}
