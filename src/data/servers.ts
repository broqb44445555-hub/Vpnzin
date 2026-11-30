export type Carrier = 'metfone' | 'cellcard';
export type ServerTab = 'metfone' | 'cellcard' | 'all';

export interface VpnServer {
  id: string;
  name: string;
  countryEn: string;
  flag: string;
  carrier: Carrier;
  carrierLabelKm: string;
  carrierLabelEn: string;
  host: string;
  sni: string;
  port: number;
  protocol: string;
  transport: string;
  security: string;
  vlessUrl: string;
}

export const PRELOADED_SERVERS: VpnServer[] = [
  // Metfone Servers
  {
    id: 'mf-th',
    name: 'ប្រទេសថៃ VPS',
    countryEn: 'Thailand',
    flag: '🇹🇭',
    carrier: 'metfone',
    carrierLabelKm: 'មិត្តហ្វូន',
    carrierLabelEn: 'Metfone',
    host: '104.18.36.89',
    sni: 'indo.khmer.qzz.io',
    port: 443,
    protocol: 'VLESS',
    transport: 'XHTTP',
    security: 'TLS',
    vlessUrl:
      'vless://15eaad7e-88d4-4f77-84ed-9fdab2349230@104.18.36.89:443?encryption=none&type=xhttp&security=tls&path=%2F&host=indo.khmer.qzz.io&mode=auto&sni=indo.khmer.qzz.io&fp=chrome#sopheak_15eaa_MF%20-%20%E1%9E%94%E1%9F%92%E1%9E%9A%E1%9E%91%E1%9F%81%E1%9E%9F%E1%9E%90%E1%9F%83%20VPS%20%F0%9F%87%B9%F0%9F%87%AD',
  },
  {
    id: 'mf-sg',
    name: 'សិង្ហបុរី VPS',
    countryEn: 'Singapore',
    flag: '🇸🇬',
    carrier: 'metfone',
    carrierLabelKm: 'មិត្តហ្វូន',
    carrierLabelEn: 'Metfone',
    host: '104.18.36.89',
    sni: 'sg.khmer.qzz.io',
    port: 443,
    protocol: 'VLESS',
    transport: 'XHTTP',
    security: 'TLS',
    vlessUrl:
      'vless://15eaad7e-88d4-4f77-84ed-9fdab2349230@104.18.36.89:443?encryption=none&type=xhttp&security=tls&path=%2F&host=sg.khmer.qzz.io&mode=auto&sni=sg.khmer.qzz.io&fp=chrome#sopheak_15eaa_MF%20-%20%E1%9E%9F%E1%9E%B7%E1%9E%84%E1%9F%92%E1%9E%A0%E1%9E%94%E1%9E%BB%E1%9E%9A%E1%9E%B8%20VPS%20%F0%9F%87%B8%F0%9F%87%AC',
  },
  {
    id: 'mf-kh',
    name: 'កម្ពុជា VPS',
    countryEn: 'Cambodia',
    flag: '🇰🇭',
    carrier: 'metfone',
    carrierLabelKm: 'មិត្តហ្វូន',
    carrierLabelEn: 'Metfone',
    host: '104.18.36.89',
    sni: 'kh.khmer.qzz.io',
    port: 443,
    protocol: 'VLESS',
    transport: 'XHTTP',
    security: 'TLS',
    vlessUrl:
      'vless://15eaad7e-88d4-4f77-84ed-9fdab2349230@104.18.36.89:443?encryption=none&type=xhttp&security=tls&path=%2F&host=kh.khmer.qzz.io&mode=auto&sni=kh.khmer.qzz.io&fp=chrome#sopheak_15eaa_MF%20-%20%E1%9E%80%E1%9E%98%E1%9F%92%E1%9E%96%E1%9E%BB%E1%9E%87%E1%9E%B6%20VPS%20%F0%9F%87%B0%F0%9F%87%AD',
  },
  {
    id: 'mf-vn',
    name: 'វៀតណាម VPS',
    countryEn: 'Vietnam',
    flag: '🇻🇳',
    carrier: 'metfone',
    carrierLabelKm: 'មិត្តហ្វូន',
    carrierLabelEn: 'Metfone',
    host: '104.18.36.89',
    sni: 'vn.khmer.qzz.io',
    port: 443,
    protocol: 'VLESS',
    transport: 'XHTTP',
    security: 'TLS',
    vlessUrl:
      'vless://15eaad7e-88d4-4f77-84ed-9fdab2349230@104.18.36.89:443?encryption=none&type=xhttp&security=tls&path=%2F&host=vn.khmer.qzz.io&mode=auto&sni=vn.khmer.qzz.io&fp=chrome#sopheak_15eaa_MF%20-%20%E1%9E%9C%E1%9F%80%E1%9E%8F%E1%9E%8E%E1%9E%B6%E1%9E%98%20VPS%20%F0%9F%87%BB%F0%9F%87%B3',
  },

  // Cellcard Servers
  {
    id: 'cc-kh',
    name: 'ប្រទេសកម្ពុជា VPS',
    countryEn: 'Cambodia',
    flag: '🇰🇭',
    carrier: 'cellcard',
    carrierLabelKm: 'សែលកាត',
    carrierLabelEn: 'Cellcard',
    host: 'cdn.yellowmessenger.com',
    sni: 'kh.khmer.qzz.io',
    port: 443,
    protocol: 'VLESS',
    transport: 'XHTTP',
    security: 'TLS',
    vlessUrl:
      'vless://15eaad7e-88d4-4f77-84ed-9fdab2349230@cdn.yellowmessenger.com:443?encryption=none&type=xhttp&security=tls&path=%2F&host=kh.khmer.qzz.io&mode=auto&sni=kh.khmer.qzz.io&fp=chrome#sopheak_15eaa_%E1%9E%9F%E1%9F%82%E1%9E%9B%E1%9E%80%E1%9E%B6%E1%9E%8F%20-%20%E1%9E%94%E1%9F%92%E1%9E%9A%E1%9E%91%E1%9F%81%E1%9E%9F%E1%9E%80%E1%9E%98%E1%9F%92%E1%9E%96%E1%9E%BB%E1%9E%87%E1%9E%B6%20VPS%20%F0%9F%87%B0%F0%9F%87%AD',
  },
  {
    id: 'cc-sg',
    name: 'សិង្ហបុរី VPS',
    countryEn: 'Singapore',
    flag: '🇸🇬',
    carrier: 'cellcard',
    carrierLabelKm: 'សែលកាត',
    carrierLabelEn: 'Cellcard',
    host: 'cdn.yellowmessenger.com',
    sni: 'sg.khmer.qzz.io',
    port: 443,
    protocol: 'VLESS',
    transport: 'XHTTP',
    security: 'TLS',
    vlessUrl:
      'vless://15eaad7e-88d4-4f77-84ed-9fdab2349230@cdn.yellowmessenger.com:443?encryption=none&type=xhttp&security=tls&path=%2F&host=sg.khmer.qzz.io&mode=auto&sni=sg.khmer.qzz.io&fp=chrome#sopheak_15eaa_%E1%9E%9F%E1%9F%82%E1%9E%9B%E1%9E%80%E1%9E%B6%E1%9E%8F%20-%20%E1%9E%9F%E1%9E%B7%E1%9E%84%E1%9F%92%E1%9E%A0%E1%9E%94%E1%9E%BB%E1%9E%9A%E1%9E%B8%20VPS%20%F0%9F%87%B8%F0%9F%87%AC',
  },
  {
    id: 'cc-vn',
    name: 'ប្រទេសវៀតណាម VPS',
    countryEn: 'Vietnam',
    flag: '🇻🇳',
    carrier: 'cellcard',
    carrierLabelKm: 'សែលកាត',
    carrierLabelEn: 'Cellcard',
    host: 'cdn.yellowmessenger.com',
    sni: 'vn.khmer.qzz.io',
    port: 443,
    protocol: 'VLESS',
    transport: 'XHTTP',
    security: 'TLS',
    vlessUrl:
      'vless://15eaad7e-88d4-4f77-84ed-9fdab2349230@cdn.yellowmessenger.com:443?encryption=none&type=xhttp&security=tls&path=%2F&host=vn.khmer.qzz.io&mode=auto&sni=vn.khmer.qzz.io&fp=chrome#sopheak_15eaa_%E1%9E%9F%E1%9F%82%E1%9E%9B%E1%9E%80%E1%9E%B6%E1%9E%8F%20-%20%E1%9E%94%E1%9F%92%E1%9E%9A%E1%9E%91%E1%9F%81%E1%9E%9F%E1%9E%9C%E1%9F%80%E1%9E%8F%E1%9E%8E%E1%9E%B6%E1%9E%98%20VPS%20%F0%9F%87%BB%F0%9F%87%B3',
  },
  {
    id: 'cc-th',
    name: 'ប្រទេសថៃ VPS',
    countryEn: 'Thailand',
    flag: '🇹🇭',
    carrier: 'cellcard',
    carrierLabelKm: 'សែលកាត',
    carrierLabelEn: 'Cellcard',
    host: 'cdn.yellowmessenger.com',
    sni: 'indo.khmer.qzz.io',
    port: 443,
    protocol: 'VLESS',
    transport: 'XHTTP',
    security: 'TLS',
    vlessUrl:
      'vless://15eaad7e-88d4-4f77-84ed-9fdab2349230@cdn.yellowmessenger.com:443?encryption=none&type=xhttp&security=tls&path=%2F&host=indo.khmer.qzz.io&mode=auto&sni=indo.khmer.qzz.io&fp=chrome#sopheak_15eaa_%E1%9E%9F%E1%9F%82%E1%9E%9B%E1%9E%80%E1%9E%B6%E1%9E%8F%20-%20%E1%9E%94%E1%9F%92%E1%9E%9A%E1%9E%91%E1%9F%81%E1%9E%9F%E1%9E%90%E1%9F%83%20VPS%20%F0%9F%87%B9%F0%9F%87%AD',
  },
];

export interface AppDownloadInfo {
  id: string;
  name: string;
  subtitleKm: string;
  descriptionKm: string;
  recommendedForKm: string;
  androidUrl: string;
  iosUrl: string;
  accent: 'crimson' | 'gold';
}

export const APP_DOWNLOADS: AppDownloadInfo[] = [
  {
    id: 'happ',
    name: 'Happ Proxy Utility',
    subtitleKm: 'កម្មវិធីណែនាំសម្រាប់ការភ្ជាប់រហ័ស',
    descriptionKm:
      'គាំទ្រការនាំចូលស្វ័យប្រវត្តិពី Clipboard លីង happ:// និងកូដ VLESS / XHTTP បានយ៉ាងរលូនលើទាំង Android និង iOS។',
    recommendedForKm: 'គាំទ្រ VLESS · XHTTP · Encrypted Sub',
    androidUrl: 'https://play.google.com/store/apps/details?id=com.happproxy',
    iosUrl: 'https://apps.apple.com/us/app/happ-proxy-utility/id6504287215',
    accent: 'crimson',
  },
  {
    id: 'v2box',
    name: 'V2box — V2Ray Client',
    subtitleKm: 'កម្មវិធី V2Ray ពេញនិយម និងមានស្ថេរភាពខ្ពស់',
    descriptionKm:
      'ងាយស្រួលគ្រប់គ្រង Subscription ច្រើនម៉ាស៊ីនមេព្រមគ្នា គាំទ្រពិធីការ VLESS, VMess, Trojan និង Base64 Subscription។',
    recommendedForKm: 'គាំទ្រ VLESS · VMess · Trojan · Multi-Node',
    androidUrl: 'https://play.google.com/store/apps/details?id=dev.hexasoftware.v2box',
    iosUrl: 'https://apps.apple.com/us/app/v2box-v2ray-client/id6446814690',
    accent: 'gold',
  },
];
