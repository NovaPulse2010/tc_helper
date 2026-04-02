/**
 * 方案详情数据处理工具函数
 * 用于方案详情页的数据转换和处理逻辑
 */

/**
 * 半全场结果转换
 */
export const transformHalfFullResult = (code: string): string => {
    const halfFullMap: Record<string, string> = {
        '33': '胜胜',
        '31': '胜平',
        '30': '胜负',
        '13': '平胜',
        '11': '平平',
        '10': '平负',
        '03': '负胜',
        '01': '负平',
        '00': '负负'
    };
    return halfFullMap[code] || code;
};

/**
 * 格式化结果值
 */
export const formatResultValue = (value: string, playType: string): string => {
    if (!value) return '';

    // 处理半全场数据
    if (playType === 'bqc') {
        return transformHalfFullResult(value);
    }

    // 处理进球数数据
    if (playType === 'jq') {
        const num = parseInt(value);
        if (!isNaN(num)) {
            return num >= 0 && num <= 6 ? `${num}球` : '7+球';
        }
    }

    // 处理让球数据
    if (playType === 'rq' && value.includes(',')) {
        const [, result] = value.split(',');
        const resultMap: Record<string, string> = {
            '3': '胜',
            '1': '平',
            '0': '负'
        };
        return resultMap[result] || result;
    }

    // 处理胜负平数据
    if (playType === 'spf') {
        const spfMap: Record<string, string> = {
            '3': '胜',
            '1': '平',
            '0': '负'
        };
        return spfMap[value] || value;
    }

    return value;
};

/**
 * 玩法类型映射
 */
export const getPlayTypeName = (playType: string): string => {
    const playTypeMap: Record<string, string> = {
        'spf': '胜平负',
        'bf': '比分',
        'bqc': '半全场',
        'jq': '进球数',
        'rq': '让球',
        '14c': '14场',
        'rj': '任九'
    };
    return playTypeMap[playType] || playType;
};

/**
 * 获取推荐级别文字
 */
// export const getRecommendLevelText = (level: number): string => {
//     const levelMap: Record<number, string> = {
//         1: '主推',
//         2: '次推',
//         3: '末推'
//     };
//     return levelMap[level] || '';
// };

/**
 * 获取推荐级别样式类
 */
// export const getRecommendLevelClass = (level: number): string => {
//     const classMap: Record<number, string> = {
//         1: 'primary-tag',
//         2: 'secondary-tag',
//         3: 'tertiary-tag'
//     };
//     return classMap[level] || '';
// };

/**
 * 判断是否显示全部选项（用于胜平负、让球等）
 */
export const shouldShowAllOptions = (groupName: string, playType: string): boolean => {
    const showAllTypes = new Set(['胜平负', '让球', '14场', '任九']);
    const showAllPlayTypes = new Set(['spf', 'rq']);
    return showAllTypes.has(groupName) || showAllPlayTypes.has(playType);
};
