// 银行名称 → logo 映射（本地 public/banklogo/ 目录）
const bankLogoMap: Record<string, string> = {
  '中国工商银行': '/banklogo/icbc.png',
  '中国农业银行': '/banklogo/abc.png',
  '中国银行': '/banklogo/boc.png',
  '中国建设银行': '/banklogo/ccb.png',
  '交通银行': '/banklogo/bocom.png',
  '招商银行': '/banklogo/cmb.png',
  '中国邮政储蓄银行': '/banklogo/psbc.png',
  '中信银行': '/banklogo/citic.png',
  '中国光大银行': '/banklogo/ceb.png',
  '华夏银行': '/banklogo/hxb.png',
  '中国民生银行': '/banklogo/cmbc.png',
  '广发银行': '/banklogo/cgb.png',
  '兴业银行': '/banklogo/cib.png',
  '平安银行': '/banklogo/pab.png',
  '上海浦东发展银行': '/banklogo/spdb.png',
  '浦发银行': '/banklogo/spdb.png',
  '北京银行': '/banklogo/bob.png',
  '上海银行': '/banklogo/bos.png',
  '南京银行': '/banklogo/njcb.png',
  '宁波银行': '/banklogo/nbcb.png',
  '江苏银行': '/banklogo/jsb.png',
};

const DEFAULT_BANK_LOGO = 'https://file.okayscore.com/uicon/icon_bank_default@2x.png';

/**
 * 根据银行名称获取 logo URL
 * 支持模糊匹配
 */
export const getBankLogo = (bankName: string): string => {
  if (!bankName) return DEFAULT_BANK_LOGO;

  // 精确匹配
  if (bankLogoMap[bankName]) return bankLogoMap[bankName];

  // 模糊匹配
  for (const [key, logo] of Object.entries(bankLogoMap)) {
    if (bankName.includes(key) || key.includes(bankName)) {
      return logo;
    }
  }

  return DEFAULT_BANK_LOGO;
};

export default getBankLogo;
