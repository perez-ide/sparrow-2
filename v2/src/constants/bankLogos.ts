import { ImageSourcePropType } from 'react-native'

export interface BankMetadata {
  id: string
  name: string
  short: string
  logo: ImageSourcePropType
  senderEmail: string
  accent: string
  tint: string
  isDigital?: boolean
}

export const BANK_LOGOS: Record<string, ImageSourcePropType> = {
  gtbank: require('../../assets/banks/gtbank.webp'),
  access: require('../../assets/banks/access.webp'),
  zenith: require('../../assets/banks/zenith.webp'),
  firstbank: require('../../assets/banks/firstbank.webp'),
  uba: require('../../assets/banks/uba.webp'),
  kuda: require('../../assets/banks/kuda.webp'),
  opay: require('../../assets/banks/opay.webp'),
  moniepoint: require('../../assets/banks/moniepoint.webp'),
  stanbic: require('../../assets/banks/stanbic.webp'),
  fidelity: require('../../assets/banks/fidelity.webp'),
  fcmb: require('../../assets/banks/fcmb.webp'),
  wema: require('../../assets/banks/wema.webp'),
  alat: require('../../assets/banks/alat.webp'),
  sterling: require('../../assets/banks/sterling.webp'),
  palmpay: require('../../assets/banks/palmpay.webp'),
}

export const SUPPORTED_NIGERIAN_BANKS: BankMetadata[] = [
  {
    id: 'gtbank',
    name: 'GTBank',
    short: 'GTB',
    logo: BANK_LOGOS.gtbank,
    senderEmail: 'gens@gtbank.com',
    accent: '#DD4F05',
    tint: '#FDECE3',
  },
  {
    id: 'access',
    name: 'Access Bank',
    short: 'ACC',
    logo: BANK_LOGOS.access,
    senderEmail: 'alerts@accessbankplc.com',
    accent: '#F37021',
    tint: '#FFF0E5',
  },
  {
    id: 'zenith',
    name: 'Zenith Bank',
    short: 'ZEN',
    logo: BANK_LOGOS.zenith,
    senderEmail: 'ebusiness@zenithbank.com',
    accent: '#E30613',
    tint: '#FDE8E8',
  },
  {
    id: 'firstbank',
    name: 'FirstBank',
    short: 'FBN',
    logo: BANK_LOGOS.firstbank,
    senderEmail: 'firstalert@firstbanknigeria.com',
    accent: '#002F6C',
    tint: '#E6EEF6',
  },
  {
    id: 'uba',
    name: 'UBA',
    short: 'UBA',
    logo: BANK_LOGOS.uba,
    senderEmail: 'cfc@ubagroup.com',
    accent: '#D61F26',
    tint: '#FCE6E6',
  },
  {
    id: 'kuda',
    name: 'Kuda Bank',
    short: 'KUD',
    logo: BANK_LOGOS.kuda,
    senderEmail: 'no-reply@kuda.com',
    accent: '#40196D',
    tint: '#EFE8F8',
    isDigital: true,
  },
  {
    id: 'opay',
    name: 'OPay',
    short: 'OPY',
    logo: BANK_LOGOS.opay,
    senderEmail: 'pos-notification@opay-inc.com',
    accent: '#1DCEA0',
    tint: '#E6FAF5',
    isDigital: true,
  },
  {
    id: 'moniepoint',
    name: 'Moniepoint',
    short: 'MNP',
    logo: BANK_LOGOS.moniepoint,
    senderEmail: 'notify@moniepoint.com',
    accent: '#0368FF',
    tint: '#E8F1FF',
    isDigital: true,
  },
  {
    id: 'stanbic',
    name: 'Stanbic IBTC',
    short: 'STB',
    logo: BANK_LOGOS.stanbic,
    senderEmail: 'customercarenigeria@stanbicibtc.com',
    accent: '#0033AA',
    tint: '#E6EDF8',
  },
  {
    id: 'fidelity',
    name: 'Fidelity Bank',
    short: 'FID',
    logo: BANK_LOGOS.fidelity,
    senderEmail: 'true.serve@fidelitybank.ng',
    accent: '#002D62',
    tint: '#E6ECF4',
  },
  {
    id: 'fcmb',
    name: 'FCMB',
    short: 'FCMB',
    logo: BANK_LOGOS.fcmb,
    senderEmail: 'customerservice@fcmb.com',
    accent: '#5C1D82',
    tint: '#F0E7F5',
  },
  {
    id: 'wema',
    name: 'Wema Bank',
    short: 'WEM',
    logo: BANK_LOGOS.wema,
    senderEmail: 'purpleconnect@wemabank.com',
    accent: '#83084C',
    tint: '#F5E6EE',
  },
  {
    id: 'alat',
    name: 'ALAT by Wema',
    short: 'ALT',
    logo: BANK_LOGOS.alat,
    senderEmail: 'help@alat.ng',
    accent: '#9A1C5C',
    tint: '#F7E7F0',
    isDigital: true,
  },
  {
    id: 'sterling',
    name: 'Sterling Bank',
    short: 'STE',
    logo: BANK_LOGOS.sterling,
    senderEmail: 'customercare@sterling.ng',
    accent: '#E60000',
    tint: '#FCE6E6',
  },
  {
    id: 'palmpay',
    name: 'PalmPay',
    short: 'PLM',
    logo: BANK_LOGOS.palmpay,
    senderEmail: 'support@palmpay.co',
    accent: '#652D90',
    tint: '#F1EBF6',
    isDigital: true,
  },
]

export function getBankLogo(id: string): ImageSourcePropType | undefined {
  return BANK_LOGOS[id.toLowerCase()]
}
