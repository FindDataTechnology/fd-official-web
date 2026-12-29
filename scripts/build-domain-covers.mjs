#!/usr/bin/env node
// Build 17 deterministic 16:9 cover images for domain solutions.
// Output: public/domain-covers/<id>.svg (1200×675), used by /zh/domains,
// /solution and /zh/lp/<id>/ as thumbnails and hero art.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/data/solution-catalog.json'), 'utf8'));
const outDir = path.join(root, 'public/domain-covers');
fs.mkdirSync(outDir, { recursive: true });

const FAMILY = {
  'legal-governance': { a: '#a99bff', b: '#6e7cff', label: 'LEGAL & GOVERNANCE' },
  'data-assets': { a: '#5de4d2', b: '#2d9dff', label: 'DATA & ASSETS' },
  'collaboration-social': { a: '#ff9d86', b: '#ff6f91', label: 'COLLABORATION & SOCIAL' },
  'trading-research': { a: '#ffd17a', b: '#ff9966', label: 'TRADING & RESEARCH' },
  'marketing-growth': { a: '#ffb36b', b: '#ff6f61', label: 'MARKETING & GROWTH' },
  'education-content': { a: '#7ed6ff', b: '#7d8cff', label: 'EDUCATION & CONTENT' },
  platform: { a: '#45e8cf', b: '#3a9cff', label: 'PLATFORM' },
  'erp-operations': { a: '#77e6a8', b: '#37c7b5', label: 'ERP & OPERATIONS' },
};

const SHORT = {
  'serious-text': '法律 / 政务文本检索与预设',
  'law-workbench': '按事项审查并核验引证',
  'data-ontology': '实体、关系与引证可机读',
  'serious-social': '与你的智能体分身同场开会',
  'bench': '法律·政务·本体评测批次',
  'investment-research': '一句话问到真实数据行',
  'securities-trading': '模拟盘与量化口径可查',
  'gov-politics': '政务信息流与来源水位',
  'marketing': '信号 → 线索 → 战役',
  'education': '许可素材与智能学习伙伴',
  'facet': '智能体团队与能力目录',
  'commitment-market': '把岗位变成可裁承诺',
  'video-creation': '剧本转分镜并真出片',
  'wanxing': 'Agent 上云与持续交互',
  'yizuo-platform': '构建自己的 Harness',
  'erp': '订单·收款·库存三方可对账',
  'ecommerce': '匿名可读、可下单的店面',
};

function escapeXml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
}
function splitName(full) {
  const i = full.search(/[（(]/);
  if (i > 0) return { main: full.slice(0, i).trim(), sub: full.slice(i).replace(/[（）()]/g, '').replace(/·/g, ' · ').trim() };
  return { main: full, sub: '' };
}
function wrapTwo(s, max = 17) {
  if (s.length <= max) return [s];
  let cut = max;
  for (let i = max; i > max - 6 && i > 4; i--) {
    if (/[，、；,;·\s→]/.test(s[i])) { cut = i + 1; break; }
  }
  const first = s.slice(0, cut);
  let rest = s.slice(cut);
  if (rest.length > max) rest = rest.slice(0, max - 1) + '…';
  return [first, rest];
}

// Each motif returns an SVG fragment positioned around (720..1130, 110..565).
function motif(id, c) {
  const A = c.a, B = c.b;
  const panel = (x, y, w, h, r = 18, fill = 'rgba(18,28,58,0.78)', stroke = 'rgba(255,255,255,0.14)') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const line = (x1, y1, x2, y2, col = 'rgba(255,255,255,0.34)', w = 2, dash = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const dot = (x, y, r, fill = A) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

  switch (id) {
    case 'serious-text':
      return `
        ${panel(760, 120, 250, 330, 20)}
        ${panel(800, 160, 250, 330, 20, 'rgba(24,35,76,0.9)')}
        <rect x="844" y="206" width="130" height="16" rx="8" fill="${A}" opacity="0.9"/>
        ${[0,1,2,3,4,5].map(i => `<rect x="844" y="${250 + i*28}" width="${i===3?110:(i===5?80:160)}" height="8" rx="4" fill="rgba(255,255,255,${i===2?0.55:0.28})"/>`).join('')}
        <rect x="844" y="424" width="96" height="12" rx="6" fill="${B}" opacity="0.75"/>
        <circle cx="1010" cy="188" r="58" fill="none" stroke="${A}" stroke-width="12" opacity="0.75"/>
        ${line(1052, 232, 1104, 286, A, 12)}
        <path d="M972 146 l-24 0 M972 146 l0 24" stroke="${B}" stroke-width="3" fill="none" opacity="0.7"/>`;
    case 'law-workbench':
      return `
        ${panel(760, 128, 350, 326, 20)}
        ${panel(792, 160, 168, 220, 14, 'rgba(26,37,80,0.9)')}
        ${[0,1,2,3,4].map(i => `<rect x="812" y="${184 + i*32}" width="${i===1?100:(i===4?76:126)}" height="9" rx="4.5" fill="rgba(255,255,255,${i===0?0.5:0.26})"/>`).join('')}
        ${line(888, 236, 934, 262, A, 4)}
        <circle cx="944" cy="268" r="30" fill="none" stroke="${A}" stroke-width="8"/>
        ${line(966, 290, 992, 316, A, 8)}
        ${panel(974, 338, 120, 84, 14, 'rgba(24,35,76,0.86)')}
        <rect x="992" y="360" width="58" height="9" rx="4.5" fill="${B}" opacity="0.9"/>
        <rect x="992" y="382" width="82" height="7" rx="3.5" fill="rgba(255,255,255,0.3)"/>
        <rect x="992" y="398" width="54" height="7" rx="3.5" fill="rgba(255,255,255,0.24)"/>
        <circle cx="1046" cy="162" r="34" fill="${A}" opacity="0.16"/>
        <circle cx="1046" cy="162" r="18" fill="${A}" opacity="0.85"/>`;
    case 'data-ontology':
      return `
        <ellipse cx="946" cy="342" rx="160" ry="92" fill="${A}" opacity="0.12"/>
        ${[[786,214],[906,168],[1068,206],[1114,346],[972,438],[836,374]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?20:26}" fill="rgba(14,24,52,0.95)" stroke="${i%2?B:A}" stroke-width="5"/>`).join('')}
        ${[[786,214,906,168],[906,168,1068,206],[1068,206,1114,346],[1114,346,972,438],[972,438,836,374],[836,374,786,214],[906,168,972,438],[786,214,1114,346]].map(([x1,y1,x2,y2])=>line(x1,y1,x2,y2,'rgba(255,255,255,0.3)',2.5,'7 9')).join('')}
        <circle cx="906" cy="168" r="9" fill="${A}"/>
        <circle cx="1114" cy="346" r="9" fill="${B}"/>
        <circle cx="836" cy="374" r="9" fill="${A}"/>`;
    case 'serious-social':
      return `
        ${panel(786, 144, 244, 122, 26)}
        <circle cx="826" cy="205" r="21" fill="${A}"/>
        <rect x="862" y="186" width="130" height="11" rx="5.5" fill="rgba(255,255,255,0.5)"/>
        <rect x="862" y="210" width="92" height="9" rx="4.5" fill="rgba(255,255,255,0.28)"/>
        ${panel(884, 286, 244, 108, 26, 'rgba(28,36,74,0.9)')}
        <circle cx="924" cy="340" r="19" fill="${B}"/>
        <rect x="958" y="322" width="120" height="10" rx="5" fill="rgba(255,255,255,0.46)"/>
        <rect x="958" y="344" width="74" height="8" rx="4" fill="rgba(255,255,255,0.26)"/>
        ${panel(804, 414, 190, 82, 22, 'rgba(20,30,62,0.92)')}
        <circle cx="840" cy="455" r="15" fill="${A}" opacity="0.75"/>
        ${line(870, 446, 960, 446, 'rgba(255,255,255,0.38)', 8)}
        ${line(870, 465, 930, 465, 'rgba(255,255,255,0.22)', 7)}
        <circle cx="1062" cy="206" r="42" fill="none" stroke="${B}" stroke-width="4" opacity="0.6" stroke-dasharray="5 8"/>`;
    case 'bench':
      return `
        ${panel(772, 130, 340, 320, 20)}
        ${[0,1,2,3,4,5,6].map(i => `<rect x="${806 + i*40}" y="${358 - [70,128,92,176,138,205,118][i]}" width="22" height="${[70,128,92,176,138,205,118][i]}" rx="7" fill="${i%2?B:A}" opacity="${i===5?0.95:0.55}"/>`).join('')}
        ${line(806, 386, 1082, 386, 'rgba(255,255,255,0.4)', 2)}
        ${[0,1,2,3,4].map(i => `<circle cx="${822 + i*66}" cy="164" r="8" fill="${i < 3 ? A : 'rgba(255,255,255,0.25)'}"/>`).join('')}
        <path d="M820 248 L900 214 L980 236 L1060 184" fill="none" stroke="${A}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="1060" cy="184" r="9" fill="${A}"/>`;
    case 'investment-research':
      return `
        ${panel(772, 126, 340, 300, 20)}
        ${[0,1,2,3,4,5].map(i => line(802, 168 + i*44, 1082, 168 + i*44, 'rgba(255,255,255,0.12)', 1.5)).join('')}
        ${[0,1,2,3,4,5,6,7].map(i => {
          const x = 814 + i*36; const h = [54,86,66,118,96,146,112,164][i]; const up = i%2===0;
          return `<rect x="${x}" y="${384 - h}" width="16" height="${h}" rx="5" fill="${up?A:B}" opacity="0.62"/>${line(x+8, 384-h-20, x+8, 384, up?A:B, 3)}`;
        }).join('')}
        <path d="M808 318 L872 284 L936 300 L1000 232 L1064 252 L1104 198" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
        <circle cx="1104" cy="198" r="7" fill="${A}"/>
        ${panel(970, 128, 138, 82, 14, 'rgba(22,32,66,0.94)')}
        <rect x="990" y="150" width="58" height="9" rx="4.5" fill="${A}"/>
        <rect x="990" y="172" width="88" height="7" rx="3.5" fill="rgba(255,255,255,0.34)"/>`;
    case 'securities-trading':
      return `
        ${panel(780, 150, 320, 190, 20)}
        <path d="M810 288 L858 244 L902 268 L948 202 L994 226 L1068 176" fill="none" stroke="${A}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        ${dot(1068,176,9,A)}
        ${[0,1,2,3,4].map(i=>line(810 + i*64, 180, 810 + i*64, 314, 'rgba(255,255,255,0.13)', 1.5)).join('')}
        ${panel(816, 372, 138, 84, 14, 'rgba(20,30,62,0.9)')}
        <rect x="838" y="394" width="46" height="10" rx="5" fill="${B}"/>
        <rect x="838" y="416" width="82" height="8" rx="4" fill="rgba(255,255,255,0.3)"/>
        ${panel(984, 350, 116, 108, 14, 'rgba(20,30,62,0.9)')}
        <circle cx="1042" cy="392" r="24" fill="none" stroke="${A}" stroke-width="7" stroke-dasharray="104 48"/>
        <rect x="1000" y="432" width="84" height="8" rx="4" fill="rgba(255,255,255,0.28)"/>`;
    case 'gov-politics':
      return `
        ${panel(780, 134, 144, 106, 16)}
        ${panel(944, 134, 144, 106, 16, 'rgba(26,36,74,0.9)')}
        ${panel(862, 260, 144, 106, 16)}
        ${panel(1024, 260, 108, 106, 16, 'rgba(20,30,62,0.86)')}
        ${panel(790, 386, 144, 74, 16, 'rgba(20,30,62,0.86)')}
        <rect x="804" y="158" width="72" height="9" rx="4.5" fill="${A}"/>
        ${line(804, 184, 890, 184, 'rgba(255,255,255,0.32)', 6)}
        ${line(804, 202, 858, 202, 'rgba(255,255,255,0.2)', 6)}
        <rect x="968" y="158" width="60" height="9" rx="4.5" fill="${B}"/>
        ${line(968, 184, 1058, 184, 'rgba(255,255,255,0.32)', 6)}
        <rect x="886" y="284" width="84" height="9" rx="4.5" fill="${A}"/>
        ${line(886, 310, 976, 310, 'rgba(255,255,255,0.3)', 6)}
        <circle cx="812" cy="422" r="9" fill="${A}"/>
        ${line(836, 422, 906, 422, 'rgba(255,255,255,0.3)', 7)}`;
    case 'marketing':
      return `
        <circle cx="1010" cy="282" r="160" fill="none" stroke="${A}" stroke-width="2" opacity="0.28"/>
        <circle cx="1010" cy="282" r="112" fill="none" stroke="${A}" stroke-width="2" opacity="0.42" stroke-dasharray="6 10"/>
        <circle cx="1010" cy="282" r="62" fill="none" stroke="${B}" stroke-width="2" opacity="0.65"/>
        <path d="M1010 122 L1030 262 L1170 282 L1030 302 L1010 442 L990 302 L850 282 L990 262 Z" fill="${A}" opacity="0.16"/>
        <path d="M800 174 L884 236 L952 282 L1010 300 L1068 312" fill="none" stroke="${A}" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 10" opacity="0.85"/>
        <circle cx="800" cy="174" r="16" fill="${A}"/>
        <circle cx="884" cy="236" r="11" fill="${B}"/>
        <circle cx="1010" cy="300" r="12" fill="#fff" opacity="0.85"/>
        ${panel(928, 398, 176, 86, 16, 'rgba(20,30,62,0.9)')}
        <rect x="950" y="420" width="58" height="9" rx="4.5" fill="${A}"/>
        <rect x="1020" y="414" width="62" height="22" rx="6" fill="${B}" opacity="0.7"/>
        <rect x="950" y="446" width="104" height="7" rx="3.5" fill="rgba(255,255,255,0.26)"/>`;
    case 'education':
      return `
        ${panel(792, 138, 290, 154, 18)}
        <rect x="826" y="168" width="86" height="62" rx="8" fill="${A}" opacity="0.26" stroke="${A}" stroke-width="2"/>
        <path d="M852 184 L878 199 L852 214 Z" fill="${A}"/>
        <rect x="938" y="176" width="104" height="10" rx="5" fill="rgba(255,255,255,0.48)"/>
        <rect x="938" y="200" width="76" height="8" rx="4" fill="rgba(255,255,255,0.26)"/>
        ${panel(838, 330, 228, 126, 18, 'rgba(22,33,68,0.9)')}
        ${[0,1,2].map(i=>`<circle cx="${886 + i*62}" cy="392" r="21" fill="none" stroke="${i<2?A:B}" stroke-width="6" opacity="${i<2?0.9:0.55}"/>`).join('')}
        <rect x="846" y="216" width="76" height="8" rx="4" fill="rgba(255,255,255,0.28)"/>
        ${line(838, 276, 1138, 276, 'rgba(255,255,255,0.18)', 2, '4 8')}
        ${line(838, 276, 978, 276, A, 4)}`;
    case 'facet':
      return `
        ${[[1010,172,1],[1130,262,1],[1010,352,1],[890,262,1],[1010,262,0]].map(([cx,cy,edge]) => edge
          ? `<rect x="${cx-68}" y="${cy-42}" width="136" height="84" rx="18" fill="rgba(20,32,68,0.9)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>`
          : `<rect x="${cx-72}" y="${cy-46}" width="144" height="92" rx="20" fill="${A}" opacity="0.2" stroke="${A}" stroke-width="2"/>`).join('')}
        ${[[1010,172],[1130,262],[1010,352],[890,262]].map(([x,y]) => line(1010,262,x,y,'rgba(255,255,255,0.26)',2)).join('')}
        <path d="M1010 224 L1050 262 L1010 300 L970 262 Z" fill="${A}" opacity="0.9"/>
        ${[[1010,172],[1130,262],[1010,352],[890,262]].map(([x,y]) => dot(x,y,9,B)).join('')}`;
    case 'wanxing':
      return `
        <ellipse cx="980" cy="296" rx="170" ry="95" fill="none" stroke="${A}" stroke-width="2.5" opacity="0.42" transform="rotate(-18 980 296)"/>
        <ellipse cx="980" cy="296" rx="112" ry="170" fill="none" stroke="${B}" stroke-width="2.5" opacity="0.36" transform="rotate(24 980 296)"/>
        <circle cx="980" cy="296" r="58" fill="${A}" opacity="0.2" stroke="${A}" stroke-width="2"/>
        <circle cx="980" cy="296" r="24" fill="${A}"/>
        ${[[816,228],[1088,166],[1112,376],[890,452],[1008,392]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===4?11:15}" fill="rgba(13,24,52,0.95)" stroke="${i%2?B:A}" stroke-width="4"/>${dot(x,y,4,i%2?B:A)}`).join('')}
        ${line(822, 224, 896, 250, 'rgba(255,255,255,0.22)', 2, '4 7')}
        ${line(1078, 180, 1048, 224, 'rgba(255,255,255,0.22)', 2, '4 7')}`;
    case 'yizuo-platform':
      return `
        ${panel(802, 152, 290, 230, 18, 'rgba(13,23,48,0.96)', 'rgba(255,255,255,0.16)')}
        <rect x="802" y="152" width="290" height="38" rx="18" fill="rgba(255,255,255,0.06)"/>
        ${dot(830,171,5,'#ff7d7d')}${dot(848,171,5,'#ffd17a')}${dot(866,171,5,A)}
        ${['$', 'harness', 'tools', 'memory', 'workspace', 'deploy'].map((t, i) => `<text x="836" y="${226 + i*28}" font-family="ui-monospace,Menlo,monospace" font-size="17" fill="${i===1 ? A : i===5 ? B : 'rgba(255,255,255,0.6)'}">${i===0?'▸':i===1?'•':i===2?'•':i===3?'•':i===4?'•':'•'} ${t}</text>`).join('')}
        ${[0,1,2].map(i => `<rect x="${840 + i*78}" y="402" width="56" height="${42 - i*9}" rx="9" fill="${i===0?A:i===1?B:'rgba(255,255,255,0.25)'}" opacity="0.8"/>`).join('')}
        <path d="M874 424 h142" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-dasharray="4 8"/>`;
    case 'erp':
      return `
        ${panel(780, 138, 330, 248, 20)}
        ${line(804, 186, 1086, 186, 'rgba(255,255,255,0.28)', 2)}
        ${[0,1,2,3,4].map(i => line(804, 224 + i*32, 1086, 224 + i*32, 'rgba(255,255,255,0.13)', 1.5)).join('')}
        ${[0,1,2,3,4].map(i => `<rect x="806" y="${204 + i*32}" width="${[70,48,84,56,64][i]}" height="9" rx="4.5" fill="rgba(255,255,255,${i===0?0.44:0.26})"/>`).join('')}
        ${[0,1,2,3,4].map(i => `<rect x="${958 + i*26}" y="164" width="${[30,24,34,26,28][i]}" height="10" rx="5" fill="${i===4?A:'rgba(255,255,255,0.24)'}"/>`).join('')}
        <rect x="930" y="354" width="180" height="10" rx="5" fill="${A}" opacity="0.55"/>
        ${panel(842, 398, 118, 72, 14, 'rgba(20,30,62,0.9)')}
        ${panel(972, 398, 118, 72, 14, 'rgba(20,30,62,0.9)')}
        <circle cx="901" cy="434" r="22" fill="none" stroke="${A}" stroke-width="5"/>
        <circle cx="1031" cy="434" r="22" fill="none" stroke="${B}" stroke-width="5"/>
        <path d="M923 434 h64" stroke="rgba(255,255,255,0.4)" stroke-width="2.5" stroke-dasharray="4 6"/>`;
    case 'ecommerce':
      return `
        ${panel(780, 134, 330, 316, 20)}
        <rect x="780" y="134" width="330" height="66" rx="20" fill="rgba(255,255,255,0.06)"/>
        <rect x="808" y="158" width="132" height="16" rx="8" fill="${A}" opacity="0.88"/>
        ${dot(1066,168,8,B)}${dot(1042,168,8,'rgba(255,255,255,0.3)')}
        ${panel(808, 228, 132, 138, 14, 'rgba(26,38,76,0.9)')}
        ${panel(960, 228, 124, 138, 14, 'rgba(26,38,76,0.9)')}
        <path d="M846 262 l18 8 l18 -8 v28 l-18 8 l-18 -8 z" fill="${A}" opacity="0.55"/>
        <circle cx="1022" cy="274" r="21" fill="${B}" opacity="0.5"/>
        <rect x="808" y="392" width="172" height="10" rx="5" fill="rgba(255,255,255,0.32)"/>
        <rect x="808" y="416" width="96" height="8" rx="4" fill="rgba(255,255,255,0.22)"/>
        <rect x="1016" y="392" width="68" height="26" rx="8" fill="${A}"/>`;
    case 'commitment-market':
      return `
        ${panel(820, 148, 290, 250, 18)}
        <rect x="852" y="178" width="112" height="13" rx="6.5" fill="${A}" opacity="0.9"/>
        ${[0,1,2,3].map(i => line(852, 224 + i*34, i===3?1030:1080, 224 + i*34, 'rgba(255,255,255,0.24)', 7)).join('')}
        <circle cx="1066" cy="316" r="27" fill="none" stroke="${B}" stroke-width="6"/>
        <path d="M1054 316 l9 9 l17 -20" fill="none" stroke="${B}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        ${line(808, 298, 820, 330, A, 4)}${line(1122, 298, 1110, 330, A, 4)}
        ${dot(798, 258, 17, 'rgba(20,32,68,0.95)')}<circle cx="798" cy="258" r="17" fill="none" stroke="${A}" stroke-width="3"/>
        ${dot(1152, 416, 16, 'rgba(20,32,68,0.95)')}<circle cx="1152" cy="416" r="16" fill="none" stroke="${B}" stroke-width="3"/>`;
    case 'video-creation':
      return `
        ${panel(786, 150, 150, 100, 14)}
        ${panel(960, 150, 150, 100, 14, 'rgba(24,35,74,0.9)')}
        ${panel(872, 276, 150, 100, 14, 'rgba(24,35,74,0.9)')}
        ${panel(786, 276, 150, 100, 14, 'rgba(24,35,74,0.9)')}
        <path d="M894 312 l36 24 l-36 24 z" fill="${A}"/>
        <rect x="804" y="172" width="70" height="9" rx="4.5" fill="${A}" opacity="0.7"/>
        <rect x="804" y="196" width="108" height="7" rx="3.5" fill="rgba(255,255,255,0.26)"/>
        <rect x="980" y="172" width="80" height="9" rx="4.5" fill="${B}" opacity="0.7"/>
        <rect x="980" y="196" width="72" height="7" rx="3.5" fill="rgba(255,255,255,0.26)"/>
        <rect x="804" y="302" width="66" height="8" rx="4" fill="rgba(255,255,255,0.28)"/>
        <rect x="804" y="322" width="96" height="7" rx="3.5" fill="rgba(255,255,255,0.2)"/>
        ${line(856, 424, 1052, 424, 'rgba(255,255,255,0.22)', 8)}
        ${line(856, 424, 986, 424, A, 8)}
        <circle cx="986" cy="424" r="11" fill="${A}"/>`;
    default:
      return '';
  }
}

for (const s of catalog.solutions) {
  const c = FAMILY[s.family] ?? { a: '#45e8cf', b: '#3a9cff', label: 'SOLUTION' };
  const { main } = splitName(s.names.zh);
  const nameLen = main.length;
  const titleSize = nameLen > 8 ? 62 : nameLen > 6 ? 70 : 82;
  const sub = (s.names.zh.match(/[（(](.+?)[）)]/) || [])[1] || '';
  const titleY = sub ? 252 : 286;
  const tagline = SHORT[s.id] ?? s.oneLiner.zh;
  const tl = wrapTwo(tagline, 20);
  const counts = s.counts ?? {};
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" role="img" aria-label="${escapeXml(s.names.zh)} 封面">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#080e1e"/><stop offset="0.55" stop-color="#0b1630"/><stop offset="1" stop-color="#0a1328"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.86" cy="0.18" r="0.62">
      <stop offset="0" stop-color="${c.a}" stop-opacity="0.32"/><stop offset="0.45" stop-color="${c.b}" stop-opacity="0.11"/><stop offset="1" stop-color="${c.b}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="0.08" cy="0.96" r="0.46">
      <stop offset="0" stop-color="${c.b}" stop-opacity="0.18"/><stop offset="1" stop-color="${c.b}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0 H0 V48" fill="none" stroke="rgba(255,255,255,0.055)" stroke-width="1"/>
    </pattern>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="26"/></filter>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <rect width="1200" height="675" fill="url(#grid)"/>
  <rect width="1200" height="675" fill="url(#glow)"/>
  <rect width="1200" height="675" fill="url(#glow2)"/>
  <circle cx="960" cy="310" r="240" fill="${c.a}" opacity="0.07" filter="url(#soft)"/>
  <g font-family="'PingFang SC','Hiragino Sans GB','Microsoft YaHei',-apple-system,sans-serif">
    <rect x="72" y="92" width="${18 + c.label.length * 11.5}" height="36" rx="18" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.14)"/>
    <text x="92" y="116" font-family="ui-monospace,'SF Mono',Menlo,monospace" font-size="15.5" letter-spacing="1.6" fill="${c.a}">${escapeXml(c.label)}</text>
    <text x="72" y="${titleY}" font-size="${titleSize}" font-weight="750" letter-spacing="-1.5" fill="#f2f5ff">${escapeXml(main)}</text>
    ${sub ? `<text x="74" y="${titleY + 44}" font-size="23" fill="${c.a}" opacity="0.92">${escapeXml(sub)}</text>` : ''}
    <rect x="74" y="${titleY + (sub ? 76 : 28)}" width="56" height="4" rx="2" fill="${c.a}"/>
    ${tl.map((l, i) => `<text x="74" y="${titleY + (sub ? 128 : 86) + i * 36}" font-size="23" fill="#b8c5e8">${escapeXml(l)}</text>`).join('')}
    <text x="74" y="596" font-family="ui-monospace,'SF Mono',Menlo,monospace" font-size="15" letter-spacing="1" fill="rgba(184,197,232,0.62)">${counts.abilities > 0 ? `${counts.abilities} ABILITY · ${counts.capabilities ?? 0} CAPABILITY DOMAIN` : `${counts.evidence ?? 0} EVIDENCE · ${counts.repos ?? 0} OPEN-SOURCE REPO`}</text>
    <text x="74" y="630" font-size="14" letter-spacing="2.5" fill="rgba(184,197,232,0.42)">FINDATA · 千面 FACET</text>
  </g>
  <g>${motif(s.id, c)}</g>
  <rect x="0.75" y="0.75" width="1198.5" height="673.5" rx="0" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>
</svg>`;
  fs.writeFileSync(path.join(outDir, `${s.id}.svg`), svg);
}
console.log(`[domain-covers] wrote ${catalog.solutions.length} SVG covers to public/domain-covers/`);
