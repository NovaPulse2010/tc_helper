/**
 * 比赛列表数据更新工具
 * 
 * 提供通用的列表数据更新方法
 */

/**
 * 更新列表中指定比赛的字段
 * @param list 比赛列表（按日期分组）
 * @param matchId 比赛ID
 * @param updates 要更新的字段
 */
export const updateMatchInList = (
    list: any[],
    matchId: string,
    updates: Record<string, any>
): any[] => {
    return list.map((dateGroup: any) => ({
        ...dateGroup,
        data: dateGroup.data?.map((match: any) =>
            match.matchId === matchId
                ? { ...match, ...updates }
                : match
        ) || []
    }));
};

/**
 * 批量更新列表中多个比赛的字段
 * @param list 比赛列表
 * @param updates 更新映射 { matchId: { field: value } }
 */
export const batchUpdateMatchesInList = (
    list: any[],
    updates: Record<string, Record<string, any>>
): any[] => {
    return list.map((dateGroup: any) => ({
        ...dateGroup,
        data: dateGroup.data?.map((match: any) => {
            const matchUpdates = updates[match.matchId];
            return matchUpdates
                ? { ...match, ...matchUpdates }
                : match;
        }) || []
    }));
};

/**
 * 替换列表中的整个比赛对象
 * @param list 比赛列表
 * @param matchId 比赛ID
 * @param newMatch 新的比赛对象
 */
export const replaceMatchInList = (
    list: any[],
    matchId: string,
    newMatch: any
): any[] => {
    return list.map((dateGroup: any) => ({
        ...dateGroup,
        data: dateGroup.data?.map((match: any) =>
            match.matchId === matchId ? newMatch : match
        ) || []
    }));
};

/**
 * 查找列表中的比赛
 * @param list 比赛列表
 * @param matchId 比赛ID
 */
export const findMatchInList = (
    list: any[],
    matchId: string
): any | null => {
    for (const dateGroup of list) {
        if (!dateGroup.data) continue;
        const match = dateGroup.data.find((m: any) => m.matchId === matchId);
        if (match) return match;
    }
    return null;
};
