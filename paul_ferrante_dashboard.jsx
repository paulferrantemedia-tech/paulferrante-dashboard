import { useState, useEffect, useRef, useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import html2canvas from "html2canvas";
import { AVANT_GARDE_B64, POPPINS_B64, RGG_LOGO_B64, PLATFORM_SVGS, LUCIDE_SVGS } from "./proposal-assets.js";

// ── Client-facing proposal export (RGG brand template) ───────────
// Sand background, ITC Avant Garde Bold headings, Poppins body,
// official platform SVGs in ink, RGG logo, embedded fonts for PDF/PNG.
const PROP_COLORS = { sand:'#E1D9AE', ink:'#0A0A0A', ocean:'#2A4A5E', slate:'#6E6E6E' };

// Map dashboard deliverable IDs to client-facing names (per brand spec)
function clientDeliverableName(d) {
  const id = d.id;
  if (id === 'tt_personal' || id === 'tt_sponsored') return 'tiktok video (30 to 60s)';
  if (id === 'tt_story') return 'tiktok story';
  if (id === 'ig_reel_p' || id === 'ig_reel_s') return 'instagram reel';
  if (id === 'ig_story') return 'instagram story';
  if (id === 'ig_photo') return 'instagram photo';
  if (id === 'ig_carousel') return 'instagram carousel';
  if (id === 'yt_personal' || id === 'yt_sponsored') return 'youtube short';
  if (id === 'ugc_photo') return 'ugc photo set';
  if (id === 'ugc_vid1') return 'ugc video';
  if (id === 'ugc_vid3') return 'ugc video pack';
  return d.name.toLowerCase();
}

function clientDeliverableDesc(d, qty) {
  const platform = d.platform.toLowerCase();
  const qtyStr = qty > 1 ? ` ×${qty}` : '';
  if (d.platform === 'UGC') return `raw footage, no posting required${qtyStr}`;
  return `one ${platform} post${qtyStr}, posted to ${platform}`;
}

function clientPlatformIcon(d) {
  const p = d.platform.toLowerCase();
  if (p === 'tiktok') return PLATFORM_SVGS.tiktok;
  if (p === 'instagram') return PLATFORM_SVGS.instagram;
  if (p === 'youtube') return PLATFORM_SVGS.youtube;
  return LUCIDE_SVGS.camera; // UGC
}

function cleanSvgForExport(svg, color) {
  let s = svg.replace(/fill="[^"]*"/g, `fill="${color}"`);
  s = s.replace(/stroke="[^"]*"/g, `stroke="${color}"`);
  s = s.replace(/\s+width="[^"]*"/g, '');
  s = s.replace(/\s+height="[^"]*"/g, '');
  s = s.replace(/\s+class="[^"]*"/g, '');
  s = s.replace(/<!--[\s\S]*?-->/g, '');
  return s;
}

function generateClientProposalHTML({ brand, date, number, deliverables, addons, paymentTerms, contactEmail, handles, personalityLine }) {
  if (!brand || !brand.trim()) {
    throw new Error('brand required');
  }
  const C = PROP_COLORS;
  const fmt = n => '$' + n.toLocaleString('en-US');
  const subtotal = deliverables.reduce((s, d) => s + d.price, 0);
  const addonsTotal = addons.reduce((s, a) => s + a.price, 0);
  const total = subtotal + addonsTotal;

  const delivHtml = deliverables.map(d => `
    <div class="deliverable">
      <div class="plat-icon">${cleanSvgForExport(d.iconSvg, C.ink)}</div>
      <div class="deliv-main">
        <div class="deliv-name">${d.name}</div>
        <div class="deliv-desc">${d.desc}</div>
      </div>
      <div class="deliv-price">${fmt(d.price)}</div>
    </div>`).join('\n');

  const addonsHtml = addons.map(a => `
    <div class="deliverable">
      <div class="plat-icon">${cleanSvgForExport(a.iconSvg, C.ink)}</div>
      <div class="deliv-main">
        <div class="deliv-name">${a.name}</div>
        <div class="deliv-desc">${a.desc}</div>
      </div>
      <div class="deliv-price">${fmt(a.price)}</div>
    </div>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>creator partnership proposal</title>
<style>
@font-face{font-family:'ITC Avant Garde Gothic Pro';src:url(data:font/otf;base64,${AVANT_GARDE_B64}) format('opentype');font-weight:700;}
@font-face{font-family:'Poppins';src:url(data:font/ttf;base64,${POPPINS_B64}) format('truetype');font-weight:400;}
*{margin:0;padding:0;box-sizing:border-box;}
@page{size:letter;margin:0;}
body{font-family:'Poppins',sans-serif;background:${C.sand};color:${C.ink};-webkit-font-smoothing:antialiased;}
.page{width:8.5in;min-height:11in;margin:0 auto;padding:.75in;background:${C.sand};}
.header{margin-bottom:36px;}
.logo{width:120px;height:auto;margin-bottom:24px;display:block;}
h1{font-family:'ITC Avant Garde Gothic Pro',sans-serif;font-weight:700;font-size:28px;line-height:1.2;color:${C.ink};margin-bottom:8px;}
.prepared{font-size:12px;color:${C.slate};}
.section{margin-bottom:28px;}
.section-label{font-size:10px;text-transform:uppercase;letter-spacing:.18em;color:${C.ocean};margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid ${C.ocean};}
.deliverable{display:flex;align-items:flex-start;padding:14px 0;border-bottom:1px solid rgba(42,74,94,.18);gap:14px;}
.deliverable:last-child{border-bottom:none;}
.plat-icon{width:20px;height:20px;flex-shrink:0;margin-top:2px;}
.plat-icon svg{width:20px;height:20px;display:block;}
.deliv-main{flex:1;min-width:0;}
.deliv-name{font-size:14px;color:${C.ink};margin-bottom:4px;}
.deliv-desc{font-size:11px;color:${C.slate};line-height:1.5;}
.deliv-price{font-size:14px;color:${C.ink};white-space:nowrap;padding-left:16px;font-variant-numeric:tabular-nums;}
.totals{margin-top:8px;padding-top:16px;border-top:1px solid ${C.ocean};}
.total-row{display:flex;justify-content:space-between;font-size:13px;color:${C.slate};padding:5px 0;font-variant-numeric:tabular-nums;}
.total-row.grand{margin-top:10px;padding-top:14px;border-top:1px solid rgba(42,74,94,.3);align-items:baseline;}
.total-label{font-size:12px;color:${C.slate};}
.total-amount{font-family:'ITC Avant Garde Gothic Pro',sans-serif;font-weight:700;font-size:32px;color:${C.ink};font-variant-numeric:tabular-nums;}
.footer{margin-top:40px;padding-top:16px;border-top:1px solid rgba(42,74,94,.25);font-size:10px;color:${C.slate};line-height:1.7;}
.footer .cheeky{margin-top:8px;font-style:italic;}
@media print{body{background:${C.sand};}}
</style></head>
<body><div class="page">
<div class="header">
<img class="logo" src="data:image/png;base64,${RGG_LOGO_B64}" alt="rgg media">
<h1>creator partnership proposal</h1>
<div class="prepared">prepared for ${brand.toLowerCase()} &middot; ${date.toLowerCase()} &middot; proposal #${number}</div>
</div>
<div class="section"><div class="section-label">deliverables</div>${delivHtml}</div>
${addons.length ? `<div class="section"><div class="section-label">add-ons</div>${addonsHtml}</div>` : ''}
<div class="totals">
<div class="total-row"><span>subtotal</span><span>${fmt(subtotal)}</span></div>
${addonsTotal ? `<div class="total-row"><span>add-ons</span><span>${fmt(addonsTotal)}</span></div>` : ''}
<div class="total-row grand"><span class="total-label">total</span><span class="total-amount">${fmt(total)}</span></div>
</div>
<div class="footer">
<div>valid 14 days from ${date.toLowerCase()} &middot; ${(paymentTerms||'net 30').toLowerCase()}</div>
<div>${(contactEmail||'').toLowerCase()}${handles ? ' &middot; '+handles.toLowerCase() : ''}</div>
${personalityLine ? `<div class="cheeky">${personalityLine.toLowerCase()}</div>` : ''}
</div>
</div></body></html>`;
}

// ─────────────────────────────────────────────────────────────
// 🔧 API CONFIG
// ─────────────────────────────────────────────────────────────
const CONFIG = {
  YT_API_KEY:       'AIzaSyBw6nbEtl_ZN_aaijpp4njYgXT6enGj-pU',
  YT_CHANNEL_ID:    'UCpi1tHHbTLZmGvOoREHZDsw',
  IG_ACCESS_TOKEN:  'YOUR_IG_ACCESS_TOKEN',
  IG_USER_ID:       'YOUR_IG_USER_ID',
  TIKTOK_PROXY_URL: '/api/tiktok',
};

const BG    = '#FAF7EC';   // Sand wash — page background (deep end)
const CARD  = '#FFFFFF';   // White cards (deep end)
const BDR   = '#E3DCC3';   // Sand-tinted border (deep end)
const BLUE  = '#88EAF6';   // Bright Sky — accent, CTAs
const YELL  = '#E1D9AE';   // Sand — warm highlights
const OCEAN = '#F1ECDA';   // Light sand wash — subtle fills and tints (deep end)
const SLATE = '#6E6E6E';   // Slate — secondary copy, metadata (deep end)
const TEXT  = '#0A0A0A';   // Ink — headings & body (deep end)

function fmtFull(n) {
  if (!n && n !== 0) return '—';
  return Number(n).toLocaleString('en-US');
}
function usd(n) {
  if (!n && n !== 0) return '—';
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
// ── Analytics helpers ─────────────────────────────────────────
function detectHookType(title) {
  if (!title || typeof title !== 'string') return null;
  const t = title.toLowerCase().trim();
  if (/^(why|what|how|which|when|who|does|is|can|should|will|do|are)\b/.test(t) || t.endsWith('?')) return 'Question';
  if (/\b\$[\d,]+|\b\d+\s*(days?|hours?|weeks?|months?|years?|things?|ways?|tips?|secrets?|reasons?|mistakes?|cities?|countries?|flights?|stops?|places?|spots?|nights?)\b/.test(t)) return 'Number';
  if (/\b(i tried|i spent|i did|i tested|i went|i quit|i left|i made|i found|i got|i visited|i lived|i traveled|i flew|i stayed|i booked|i moved|i ate|i drove)\b/.test(t)) return 'Story';
  if (/\b(vs\.?|versus|challenge|compare[d]?|review[ed]?|honest|worth it|is it worth|better or worse)\b/.test(t)) return 'Review';
  if (/\b(how to|guide|tutorial|tips?|tricks?|hacks?|secret|mistakes?|must.know|beginner|step by step|everything you need)\b/.test(t)) return 'Educational';
  if (/\b(exploring|visited|a day in|\d+\s*hours? in|hours? in|week in|days? in|weekend in|morning in|night in|solo in|travel(ing|ling)? to)\b/.test(t)) return 'Destination';
  if (/\b(best|top|greatest|most underrated|most overrated|underrated|hidden gem|must.see|must.visit|must.try|you need to)\b/.test(t)) return 'Listicle';
  if (/\b(never|always|stop|don'?t|the truth|nobody talks|no one talks|real reason|biggest mistake|this is why|here'?s why|actually|honest(ly)?)\b/.test(t)) return 'Bold Claim';
  if (/\b(you won'?t believe|this changed|changed my life|insane|unbelievable|mindblowing|blew my mind|i can'?t believe|wait until|watch this|shocked)\b/.test(t)) return 'Clickbait';
  return 'Standard';
}
// ── In-video hook lookup ────────────────────────────────────────
// hookTextMap is keyed "<platform>:<videoId>" → { hookText, source }.
// The transcribed spoken hook (first ~8s of the video) is preferred over
// caption/title text everywhere hook types are computed.
function hookTextFor(map, platform, id) {
  if (!map || !platform || !id) return null;
  const e = map[`${platform}:${id}`];
  return (e && typeof e.hookText === 'string' && e.hookText.trim()) ? e.hookText.trim() : null;
}
const HOOK_COLORS = {
  'Question':   '#88EAF6',
  'Number':     '#E1D9AE',
  'Story':      '#C4A8D8',
  'Review':     '#A8D8B4',
  'Educational':'#D8C4A8',
  'Destination':'#F4B87A',
  'Listicle':   '#FFD580',
  'Bold Claim': '#F47A7A',
  'Clickbait':  '#F4A0C8',
  'Standard':   '#6E6E6E',
};
const HOOK_DEFS = {
  'Question':    'Opens with a question word (What, Why, How, etc.) or ends with "?". Creates a curiosity gap — viewers click to get the answer. Ex: "Why I Left Australia to Travel Full Time"',
  'Number':      'Uses a specific number to signal clear, bite-sized value. Viewers know exactly what they\'re getting. Ex: "5 Things Nobody Tells You About Bali" or "I Spent $500 in Tokyo"',
  'Story':       'First-person narrative hook ("I tried", "I went", "I spent"). Builds personal connection and makes viewers feel like they\'re on the journey with you.',
  'Review':      'Comparison or honest-opinion format ("vs.", "Review", "Worth It?"). Positions you as the trusted expert. Ex: "Business Class vs Economy — Honest Review"',
  'Educational': '"How To" or tutorial format. Drives saves and shares because people bookmark it to reference later. Ex: "How to Book Cheap Flights to Japan"',
  'Destination': 'Opens with a place name or experience ("Exploring Tokyo", "24 Hours in Rome"). Attracts search traffic from people actively planning trips to that location.',
  'Listicle':    'Uses "Best", "Top", or "Most Underrated" without a specific number. Implies a curated, expert selection. Ex: "Best Beaches in Southeast Asia You\'ve Never Heard Of"',
  'Bold Claim':  'Makes a strong or contrarian statement ("Never do this", "The Truth About..."). Stops the scroll with conviction — works best when you can actually back it up.',
  'Clickbait':   'Uses emotionally charged language to maximise curiosity ("Unbelievable", "This Changed Everything"). High click-through but needs strong delivery to keep watch time up.',
  'Standard':    'No clear hook pattern detected. These titles typically underperform the named hook types — consider testing a Question, Number, or Bold Claim reframe.',
};
const HOOK_PILLARS = {
  'Question':    'Educational Travel — questions drive curiosity clicks across platforms',
  'Number':      'Relatable/Actionable Life — numbered formats signal clear, digestible value',
  'Story':       'Personal Storytimes — first-person stories build strongest audience connection',
  'Review':      'Educational Travel — honest reviews position you as the trusted authority',
  'Educational': 'Relatable/Actionable Life — how-to content earns saves and shares',
  'Destination': 'Educational Travel — destination content captures high-intent search traffic',
  'Listicle':    'Relatable/Actionable Life — curated lists earn shares and saves',
  'Bold Claim':  'Bold-Claim Hooks — conviction-led hooks build authority and debate',
  'Clickbait':   'Pet Experiments — emotional hooks drive high click-through on trending topics',
  'Standard':    'Consider testing a stronger hook format for this type of content',
};

function ytBenchmark(subs) {
  // Returns typical engagement benchmarks based on subscriber tier
  if (subs < 5000)   return { likeRate: 3.5, commentRate: 0.4, viewRatio: 45 };
  if (subs < 25000)  return { likeRate: 2.8, commentRate: 0.3, viewRatio: 35 };
  if (subs < 100000) return { likeRate: 2.0, commentRate: 0.25, viewRatio: 25 };
  return                     { likeRate: 1.2, commentRate: 0.15, viewRatio: 15 };
}

function igBenchmark(followers) {
  // Typical IG benchmarks by follower tier — like/comment/save rate (÷ reach, same pattern as YT)
  if (followers < 5000)   return { likeRate: 4.0, commentRate: 0.7, saveRate: 2.5 };
  if (followers < 25000)  return { likeRate: 3.0, commentRate: 0.5, saveRate: 1.5 };
  if (followers < 100000) return { likeRate: 2.0, commentRate: 0.3, saveRate: 1.0 };
  return                          { likeRate: 1.2, commentRate: 0.2, saveRate: 0.6 };
}

function ttBenchmark(followers) {
  // Typical TikTok benchmarks by follower tier — engagement is calculated against views
  // (TikTok industry benchmarks; like/comment/share rate ÷ views)
  if (followers < 10000)   return { engRate: 9.0, likeRate: 12,  commentRate: 0.7, shareRate: 1.5 };
  if (followers < 100000)  return { engRate: 6.5, likeRate: 8,   commentRate: 0.4, shareRate: 0.8 };
  if (followers < 1000000) return { engRate: 5.0, likeRate: 6,   commentRate: 0.3, shareRate: 0.6 };
  return                           { engRate: 4.0, likeRate: 5,   commentRate: 0.2, shareRate: 0.5 };
}

function fmtViews(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000)    return (n / 1000).toFixed(1)    + 'K';
  return String(n);
}

function scoreLabel(val, benchmark) {
  if (val >= benchmark * 1.5) return { label: 'Excellent', color: '#96C9AA' };
  if (val >= benchmark * 1.0) return { label: 'Above avg', color: '#A8D8E0' };
  if (val >= benchmark * 0.7) return { label: 'Average',   color: '#D9D0A0' };
  return                              { label: 'Below avg', color: '#C9A0A0' };
}

function statusColor(s) {
  return ({
    'In Production':'#A8D8E0','Review':'#D9D0A0','Under Review':'#D9D0A0',
    'Negotiating':'#D9D0A0','Outreach':'#999999','Pitched':'#9BBFCF',
    'Pitching':'#9BBFCF','Awaiting Approval':'#D9D0A0','Delivered':'#A8D8E0',
    'Paid':'#96C9AA','Not Paid':'#C9A0A0','Declined':'#999999',
    'Gifted':'#999999','Active':'#A8D8E0','Cold':'#555','Scripting':'#D9D0A0',
    'Active Partner':'#96C9AA','Warm Lead':'#D9D0A0',
  })[s] || '#999999';
}
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
}
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(_) {} };

// ── useWindowWidth hook ───────────────────────────────────────
function useWindowWidth() {
  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
  useEffect(() => {
    const handle = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handle);
    return () => window.removeEventListener('resize', handle);
  }, []);
  return width;
}

// ── Initial data ──────────────────────────────────────────────
const INIT_DEALS = [
  { id:1,  b:'Magic Mind',        s:'Awaiting Approval', v:1000,   d:'TBC',    del:'2x UGC video',        p:'UGC',          col:'#A8D8E0' },
  { id:2,  b:'Red Note',          s:'Pitching',          v:750,    d:'TBC',    del:'1x multi-platform',   p:'TikTok/IG/YT', col:'#9BBFCF' },
  { id:3,  b:'Kingshot',          s:'Pitching',          v:744,    d:'TBC',    del:'1x UGC',              p:'UGC',          col:'#D9D0A0' },
  { id:4,  b:'AloSim',            s:'Pitching',          v:850,    d:'TBC',    del:'1x TikTok',           p:'TikTok',       col:'#A8D8E0' },
  { id:5,  b:'Pelsbarn',          s:'Pitching',          v:375,    d:'TBC',    del:'1x UGC',              p:'UGC',          col:'#C8D8DC' },
  { id:6,  b:'Xteink',            s:'Pitching',          v:1925,   d:'TBC',    del:'1x TikTok',           p:'TikTok',       col:'#9BBFCF' },
  { id:7,  b:'Darry Ring',        s:'Pitching',          v:1250,   d:'TBC',    del:'1x TikTok or IG',     p:'TikTok/IG',    col:'#D9D0A0' },
  { id:8,  b:'Perfit',            s:'Pitching',          v:1250,   d:'Apr',    del:'1x TikTok',           p:'TikTok',       col:'#A8D8E0' },
  { id:9,  b:'Airalo',            s:'Pitching',          v:1250,   d:'Apr',    del:'1x TikTok',           p:'TikTok',       col:'#9BBFCF' },
  { id:10, b:'American Airlines', s:'Paid',              v:2000,   d:'Nov 25', del:'3x UGC',              p:'UGC',          col:'#96C9AA' },
  { id:11, b:'ZBiotics',          s:'Paid',              v:600,    d:'Nov 25', del:'1x UGC',              p:'UGC',          col:'#96C9AA' },
  { id:12, b:'George Townley',    s:'Paid',              v:402.50, d:'Jan',    del:'1x Instagram',        p:'Instagram',    col:'#96C9AA' },
  { id:13, b:'SaladPower',        s:'Paid',              v:525,    d:'Feb',    del:'1x UGC',              p:'UGC',          col:'#96C9AA' },
  { id:14, b:'Facebook Bonus',    s:'Paid',              v:190,    d:'Feb',    del:'Phase 1 (20 posts)',   p:'Facebook',     col:'#96C9AA' },
  { id:15, b:'Flux Footwear',     s:'Paid',              v:400,    d:'TBC',    del:'1x UGC',              p:'UGC',          col:'#96C9AA' },
  { id:16, b:'Facebook Bonus',    s:'Paid',              v:190,    d:'Mar',    del:'Phase 1 (20 posts)',   p:'Facebook',     col:'#96C9AA' },
  { id:17, b:'Thread Beast',      s:'Not Paid',          v:0,      d:'TBC',    del:'1x TikTok + IG',      p:'TikTok/IG',    col:'#C9A0A0' },
  { id:18, b:'Lord of The Rings', s:'Declined',          v:1200,   d:'TBC',    del:'1x UGC',              p:'UGC',          col:'#AAAAAA' },
];

// ── CRM outreach scoring (all 4 signals) ──────────────────────
const INIT_REVENUE = [
  { m:'Nov', r:2600   },
  { m:'Dec', r:0      },
  { m:'Jan', r:402.50 },
  { m:'Feb', r:715    },
  { m:'Mar', r:590    },
  { m:'Apr', r:0      },
];

const INIT_MILESTONES = [
  { id:3, e:'💸', t:'Revenue: $45K',           done:false, pct:9,  cur:'$4,055',  goal:'$45K',  cat:'Revenue'  },
  { id:4, e:'🤝', t:'Deals: 24',               done:false, pct:21, cur:'5',       goal:'24',    cat:'Deals'    },
  { id:5, e:'👥', t:'Total Audience: 90K',     done:false, pct:73, cur:'65,320',  goal:'90K',   cat:'Audience' },
  { id:6, e:'🎬', t:'Content: 260 posts',      done:false, pct:17, cur:'45',      goal:'260',   cat:'Content'  },
  { id:7, e:'📱', t:'TikTok: 100K followers',  done:false, pct:51, cur:'50,900',  goal:'100K',  cat:'Audience' },
  { id:8, e:'📸', t:'Instagram: 20K followers',done:false, pct:65, cur:'12,900',  goal:'20K',   cat:'Audience' },
];

// Milestone ids Paul asked to remove 2026-09-29 (never requested as milestones:
// 'First brand deal: American Airlines!' and 'ZBiotics deal closed'). Stripped
// from cached localStorage AND cloud state on load, so they stay gone. Do not
// reuse ids 1-2 for new milestones.
const RETIRED_MILESTONE_IDS = [1, 2];

// ── CRM outreach scoring (all 4 signals) ──────────────────────
function crmScore(c, now = Date.now()) {
  if (c.s === 'Declined') return -1;
  let score = 0;
  if (c.lastDate) {
    const days = Math.floor((now - new Date(c.lastDate)) / 86400000);
    if (days > 365) score += 30; else if (days > 180) score += 20; else if (days > 90) score += 10; else score -= 5;
  } else { score += 15; }
  if (c.paidDeal) score += 40;
  if (c.dealValue >= 5000) score += 20; else if (c.dealValue >= 1000) score += 15; else if (c.dealValue >= 500) score += 10; else if (c.dealValue > 0) score += 5;
  if (c.s === 'Active Partner') score += 15; else if (c.s === 'Warm Lead') score += 8;
  return score;
}
function crmWhy(c) {
  const r = [];
  if (c.paidDeal) r.push('Past paid partner');
  if (c.dealValue >= 1000) r.push(`$${c.dealValue.toLocaleString()} potential`);
  if (c.lastDate) { const d = Math.floor((Date.now()-new Date(c.lastDate))/86400000); if (d > 90) r.push(`${Math.round(d/30)}mo since contact`); }
  if (c.s === 'Warm Lead') r.push('Warm lead');
  return r.slice(0,3).join(' · ') || 'Due for follow-up';
}

const INIT_CRM = [
  // ── AUSTRALIA ─────────────────────────────────────────────────
  { id:1,  b:'Vamp',                           n:'Erika',               e:'erika@vamp.me',                       s:'Cold',           type:'Creator Portal',   country:'Australia',     brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'Creator portal — signed up.' },
  { id:2,  b:'Influencer.com',                 n:'—',                   e:'',                                    s:'Cold',           type:'Creator Portal',   country:'Australia',     brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'Creator portal — confirm country.' },
  { id:3,  b:'Captiv8',                        n:'—',                   e:'',                                    s:'Cold',           type:'Creator Portal',   country:'Australia',     brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'Creator portal — confirm country.' },
  { id:4,  b:'Insense',                        n:'—',                   e:'',                                    s:'Cold',           type:'Creator Portal',   country:'Australia',     brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'Creator portal.' },
  { id:5,  b:'House of Marketers',             n:'Ajey',                e:'ajey@houseofmarketers.com',           s:'Cold',           type:'Creator Agency',   country:'Australia',     brands:'Hello Fresh',                                      niche:['Food'],                    paidDeal:false, dealValue:0,     lastDate:'2024-01-08', last:'Jan 8, 2024',   note:'Initial outreach. No response.' },
  { id:6,  b:'Vaynermedia',                    n:'Avinder Dhillon',     e:'avinder.dhillon@vaynermedia.com',     s:'Active Partner', type:'Creator Agency',   country:'Australia',     brands:'Twisties',                                         niche:['Food','Lifestyle'],        paidDeal:true,  dealValue:800,   lastDate:'2024-01-08', last:'Jan 8, 2024',   note:'Worked on Twisties campaign. Contacted Daisy (influencer manager).' },
  { id:7,  b:'The Wired Agency',               n:'David',               e:'david@thewiredagency.com.au',         s:'Active Partner', type:'Creator Agency',   country:'Australia',     brands:'Pizza Hut',                                        niche:['Food'],                    paidDeal:true,  dealValue:800,   lastDate:'2024-01-11', last:'Jan 11, 2024',  note:'Worked on Pizza Hut campaign. Follow-up sent Jan 11. Steph cc\'d for future briefs.' },
  { id:8,  b:'Sticki',                         n:'—',                   e:'hello@stickicreators.com.au',         s:'Cold',           type:'Creator Agency',   country:'Australia',     brands:'Vegemite',                                         niche:['Food'],                    paidDeal:false, dealValue:0,     lastDate:'2024-03-05', last:'Mar 5, 2024',   note:'Followed up Jan 8 email — no response. Brands: Vegemite.' },
  { id:9,  b:'wemoney',                        n:'Marj',                e:'marj@we.money',                       s:'Active Partner', type:'Brand Direct',     country:'Australia',     brands:'WeMoney app',                                      niche:['Finance','Tech'],          paidDeal:true,  dealValue:500,   lastDate:'2024-03-13', last:'Mar 13, 2024',  note:'Marj will reach out if any campaigns come up.' },
  { id:10, b:'Sprout Social',                  n:'Niah Hart',           e:'',                                    s:'Warm Lead',      type:'Marketing Agency', country:'Australia',     brands:'Australian Gold',                                  niche:['Beauty'],                  paidDeal:false, dealValue:800,   lastDate:'2025-01-28', last:'Jan 28, 2025',  note:'Agency reached out for potential brand deal with Australian Gold.' },
  { id:11, b:'The Exposure Co.',               n:'Daisy Ronald',        e:'',                                    s:'Warm Lead',      type:'Marketing Agency', country:'Australia',     brands:'Lucas Papaw Remedies',                             niche:['Beauty'],                  paidDeal:false, dealValue:500,   lastDate:'2025-06-06', last:'Jun 6, 2025',   note:'Reached out via LinkedIn + shared stats. Beauty product IG/TikTok campaign.' },
  { id:74, b:'Bref',                           n:'—',                   e:'',                                    s:'Warm Lead',      type:'Brand Direct',     country:'Australia',     brands:'Bref',                                             niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2025-06-06', last:'Jun 6, 2025',   note:'Filled out their site application directly.' },
  { id:12, b:'HooZu',                          n:'—',                   e:'',                                    s:'Warm Lead',      type:'Marketing Agency', country:'Australia',     brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2025-06-06', last:'Jun 6, 2025',   note:'Filled out site application.' },
  { id:13, b:'Hello Social',                   n:'—',                   e:'hello@hellosocial.com.au',            s:'Warm Lead',      type:'Marketing Agency', country:'Australia',     brands:'Amazon, Uber, FIFA',                               niche:['Tech','Lifestyle'],        paidDeal:false, dealValue:1000,  lastDate:'2025-06-06', last:'Jun 6, 2025',   note:'Sent email intro. Large brands: Amazon, Uber, FIFA.' },
  { id:14, b:'We Are Social',                  n:'—',                   e:'',                                    s:'Warm Lead',      type:'Marketing Agency', country:'Australia',     brands:'Samsung, Audi, Sephora',                           niche:['Tech','Beauty','Fashion'], paidDeal:false, dealValue:1500,  lastDate:'2025-06-06', last:'Jun 6, 2025',   note:'Filled out application. Premium brands: Samsung, Audi, Sephora.' },
  { id:15, b:'Wear Cape',                      n:'—',                   e:'',                                    s:'Warm Lead',      type:'Marketing Agency', country:'Australia',     brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2025-06-06', last:'Jun 6, 2025',   note:'Filled out application on their site.' },
  { id:16, b:'Two Palms',                      n:'—',                   e:'',                                    s:'Warm Lead',      type:'Marketing Agency', country:'Australia',     brands:'Amazon Prime Video, Tourism Australia',            niche:['Travel','Entertainment'],  paidDeal:false, dealValue:1000,  lastDate:'2025-06-06', last:'Jun 6, 2025',   note:'Reached out via contact section. Brands: Amazon Prime Video, Tourism Australia.' },
  { id:17, b:'Lumentate',                      n:'—',                   e:'',                                    s:'Active Partner', type:'Creator Portal',   country:'Australia',     brands:'Lumentate Meditation App',                         niche:['Fitness','Tech'],          paidDeal:true,  dealValue:400,   lastDate:'2025-05-15', last:'May 15, 2025',  note:'Created brand video on TikTok boosted via spark. Via Collabstr.' },
  { id:18, b:'GegoPro Luggage Tracker',        n:'Carolina Ferrante',   e:'',                                    s:'Active Partner', type:'Creator Portal',   country:'Australia',     brands:'GegoPro Luggage Tracker',                          niche:['Travel','Tech'],           paidDeal:true,  dealValue:300,   lastDate:'2025-04-15', last:'Apr 15, 2025',  note:'Created Amazon UGC video & YouTube Shorts.' },
  // ── UNITED STATES ─────────────────────────────────────────────
  { id:19, b:'True Classic',                   n:'Heddy Tiu',           e:'heddy.tiu@trueclassic.com',           s:'Active Partner', type:'Brand Direct',     country:'United States', brands:'True Classic',                                     niche:['Fashion'],                 paidDeal:true,  dealValue:1000,  lastDate:'2024-01-03', last:'Jan 3, 2024',   note:'2x product campaigns + 1x paid campaign.' },
  { id:20, b:'Daily Harvest',                  n:'Brooke',              e:'tastemakers@daily-harvest.com',       s:'Active Partner', type:'Brand Direct',     country:'United States', brands:'Daily Harvest',                                    niche:['Food','Fitness'],          paidDeal:true,  dealValue:500,   lastDate:'2023-12-20', last:'Dec 20, 2023',  note:'Product campaigns + commission. Contact: Brooke.' },
  { id:21, b:'Bambassadors',                   n:'—',                   e:'creative@bambassadors.com',           s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-01-08', last:'Jan 8, 2024',   note:'Initial outreach.' },
  { id:22, b:'InBeat',                         n:'Patricia',            e:'outreach@inbeatmarketing.com',        s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Hopper (travel app)',                               niche:['Travel','Tech'],           paidDeal:false, dealValue:800,   lastDate:'2024-01-08', last:'Jan 8, 2024',   note:'Contact: Patricia. Brands include Hopper (travel app).' },
  { id:23, b:'Spotlight Media',                n:'Sam Habibi',          e:'affiliate@tryspotlight.org',          s:'Cold',           type:'Affiliate Agency', country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-01-08', last:'Jan 8, 2024',   note:'TikTok Shop partner agency. Contact: Sam Habibi (Co-founder).' },
  { id:24, b:'August United',                  n:'Lauren',              e:'Lauren@augustunited.com',             s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'⚠ Wrong email on file — needs updating.' },
  { id:25, b:'Laundry Service',                n:'Katie Gifford',       e:'Katie.Gifford@247laundryservice.com', s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-01-08', last:'Jan 8, 2024',   note:'⚠ Email may not be correct (source: Hunter.io).' },
  { id:26, b:'McKinney',                       n:'Victoria Lin',        e:'Victoria.Lin@mckinney.com',           s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-01-08', last:'Jan 8, 2024',   note:'⚠ Email may not be correct (source: Hunter.io).' },
  { id:27, b:'Station Entertainment',         n:'—',                   e:'n/a',                                 s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Entertainment'],           paidDeal:false, dealValue:0,     lastDate:'2024-03-06', last:'Mar 6, 2024',   note:'Sent message via contact form.' },
  { id:28, b:'Whalar',                         n:'—',                   e:'hello@whalar.com',                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-03-06', last:'Mar 6, 2024',   note:'Sent message via contact form.' },
  { id:29, b:'NeoReach',                       n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'No outreach yet.' },
  { id:30, b:'HelloSociety',                   n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'No outreach yet.' },
  { id:31, b:'Fameless',                       n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'No outreach yet.' },
  { id:32, b:'The Influencer Marketing Factory',n:'—',                  e:'',                                    s:'Warm Lead',      type:'Marketing Agency', country:'United States', brands:'Dunkin\', Nordstrom x Wildfang',                   niche:['Food','Fashion'],          paidDeal:false, dealValue:1000,  lastDate:'2025-06-06', last:'Jun 6, 2025',   note:'Filled out application form. Brands: Dunkin\' (TikTok), Nordstrom x Wildfang.' },
  { id:33, b:'Traackr',                        n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'No outreach yet.' },
  { id:34, b:'AspireIQ',                       n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'No outreach yet.' },
  { id:35, b:'The Influencer Network',         n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'No outreach yet.' },
  { id:36, b:'OLLM America',                   n:'Eric',                e:'eric@denvernaturelab.com',            s:'Cold',           type:'Brand Direct',     country:'United States', brands:'Teeth Whitening Products',                         niche:['Beauty'],                  paidDeal:false, dealValue:300,   lastDate:'2024-02-20', last:'Feb 20, 2024',  note:'Amazon Top Seller in partnership with TikTok Shop. Contact: Eric.' },
  { id:37, b:'Shapinfluencer',                 n:'Munsey Wong',         e:'munsey.wong@shapinfluencer.com',      s:'Declined',       type:'Marketing Agency', country:'United States', brands:'Temu',                                             niche:['Fashion','Lifestyle'],     paidDeal:false, dealValue:0,     lastDate:'2024-02-21', last:'Feb 21, 2024',  note:'Declined — offered $50 flat + $50-100 gift for 3 TikToks. Too low.' },
  { id:38, b:'The Inkey List',                 n:'Ella Rinder',         e:'ella.rinder@beforbeauty.co.uk',       s:'Cold',           type:'Brand Direct',     country:'United States', brands:'The Inkey List',                                   niche:['Beauty'],                  paidDeal:false, dealValue:500,   lastDate:'2024-02-23', last:'Feb 23, 2024',  note:'Marketing Manager. Obtained via TikTok DM. Emailed about collab.' },
  { id:39, b:'Vaseline',                       n:'—',                   e:'vaselinepr@edelman.com',              s:'Cold',           type:'Brand Direct',     country:'United States', brands:'Vaseline',                                         niche:['Beauty'],                  paidDeal:false, dealValue:800,   lastDate:'2024-02-26', last:'Feb 26, 2024',  note:'Obtained via TikTok DM. Emailed about collab opps.' },
  { id:40, b:'1 Hotels',                       n:'—',                   e:'TikTok DM',                           s:'Cold',           type:'Brand Direct',     country:'United States', brands:'1 Hotels',                                         niche:['Travel'],                  paidDeal:false, dealValue:1000,  lastDate:'2024-02-25', last:'Feb 25, 2024',  note:'Sent TikTok DM. Info passed to marketing team.' },
  { id:41, b:'Gilette',                        n:'Issa Reaumond',       e:'issa.reaumond@ketchum.com',           s:'Cold',           type:'Brand Direct',     country:'United States', brands:'Gilette',                                          niche:['Fitness','Lifestyle'],     paidDeal:false, dealValue:500,   lastDate:'2024-02-26', last:'Feb 26, 2024',  note:'Obtained via TikTok DM. Ketchum agency contact.' },
  { id:42, b:'Small Screen',                   n:'Will',                e:'will@smallscreenmarketing.com',       s:'Cold',           type:'Marketing Agency', country:'United States', brands:'Plannin',                                          niche:['Tech','Travel'],           paidDeal:false, dealValue:500,   lastDate:'2024-03-06', last:'Mar 6, 2024',   note:'Campaign manager. Discussed affiliate (5%) + potential paid partnership.' },
  { id:43, b:'Zoneify by Zone.TV',             n:'Lilly',               e:'lilly@creatoropportunity.com',        s:'Cold',           type:'Brand Direct',     country:'United States', brands:'Zone.tv',                                          niche:['Entertainment','Tech'],    paidDeal:false, dealValue:300,   lastDate:'2024-03-20', last:'Mar 20, 2024',  note:'Initial outreach.' },
  { id:44, b:'aloSIM',                         n:'Andreea',             e:'andreea@affinityclick.com',           s:'Active Partner', type:'Brand Direct',     country:'United States', brands:'aloSIM',                                           niche:['Travel','Tech'],           paidDeal:true,  dealValue:850,   lastDate:'2024-04-11', last:'Apr 11, 2024',  note:'1x YT video. Pitched with additional deliverables + 30% discount.' },
  { id:45, b:'Creator Deck',                   n:'Mina Stojic',         e:'',                                    s:'Cold',           type:'Marketing Agency', country:'United States', brands:'YSL',                                              niche:['Beauty','Fashion'],        paidDeal:false, dealValue:1000,  lastDate:'2024-04-29', last:'Apr 29, 2024',  note:'Offered PR pack for pride perfume line. Shared media kit for paid interest.' },
  { id:46, b:'Mighty Joy',                     n:'Caroline Polak',      e:'',                                    s:'Warm Lead',      type:'Creator Agency',   country:'United States', brands:'Airalo eSim + more',                               niche:['Travel','Tech'],           paidDeal:false, dealValue:800,   lastDate:'2024-06-21', last:'Jun 21, 2024',  note:'Caroline reached out regarding Airalo eSim campaign.' },
  { id:47, b:'Thing or Two',                   n:'Fabiana Falconi',     e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-12-10', last:'Dec 10, 2024',  note:'Initial contact.' },
  { id:48, b:'Socially Powerful',              n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-12-24', last:'Dec 24, 2024',  note:'Sent application form.' },
  { id:49, b:'Aspire',                         n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-12-24', last:'Dec 24, 2024',  note:'Sent application form.' },
  { id:50, b:'The Shelf Influencer Agency',    n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-12-24', last:'Dec 24, 2024',  note:'Filled out profile. Check back if they post brand briefs.' },
  { id:51, b:'Moburst',                        n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Tech','Lifestyle'],        paidDeal:false, dealValue:0,     lastDate:'2024-12-24', last:'Dec 24, 2024',  note:'Invited to join creator network.' },
  { id:52, b:'Obviously',                      n:'—',                   e:'contact@obvious.ly',                  s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-12-24', last:'Dec 24, 2024',  note:'Filled out profile. Check back if they post brand briefs.' },
  { id:53, b:'Ubiquitous Influencer Marketing',n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-12-24', last:'Dec 24, 2024',  note:'Sent application form.' },
  { id:54, b:'Viral Nation',                   n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-12-24', last:'Dec 24, 2024',  note:'Sent application form.' },
  { id:55, b:'HypeFactory',                    n:'—',                   e:'',                                    s:'Cold',           type:'Creator Agency',   country:'United States', brands:'Various',                                          niche:['Lifestyle'],               paidDeal:false, dealValue:0,     lastDate:'2024-12-24', last:'Dec 24, 2024',  note:'Sent application form.' },
  { id:56, b:'inbeat agency',                  n:'Marko Popovski',      e:'',                                    s:'Warm Lead',      type:'Creator Agency',   country:'United States', brands:'Dockers + others',                                 niche:['Fashion'],                 paidDeal:false, dealValue:1800,  lastDate:'2025-01-26', last:'Jan 26, 2025',  note:'Contacted about Dockers: 2x IG videos + 2x IG stories $1,400 + $400 exclusivity.' },
  { id:57, b:'Trafalgar',                      n:'Jonathan Monney',     e:'',                                    s:'Warm Lead',      type:'Marketing Agency', country:'United States', brands:'Contiki, Trafalgar, Insight Vacations',            niche:['Travel'],                  paidDeal:false, dealValue:2000,  lastDate:'2025-02-05', last:'Feb 5, 2025',   note:'Jonathan reached out to sign Paul up to their agency. Portfolio: Contiki, Trafalgar, Insight Vacations.' },
  { id:58, b:'Obviously (Premium)',            n:'Kaycee Morales',      e:'contact@obvious.ly',                  s:'Warm Lead',      type:'Marketing Agency', country:'United States', brands:'Google, Ulta Beauty, Lyft, Amazon',                niche:['Tech','Beauty','Lifestyle'],paidDeal:false, dealValue:10000, lastDate:'2025-03-14', last:'Mar 14, 2025',  note:'Visit California — 1 week all expenses + $10k for 2 videos + 25 IG stories.' },
  { id:59, b:'Inopro',                         n:'Aleksandra',          e:'',                                    s:'Warm Lead',      type:'Brand Direct',     country:'United States', brands:'Smile & Shine White Strips',                       niche:['Beauty'],                  paidDeal:false, dealValue:300,   lastDate:'2025-04-02', last:'Apr 2, 2025',   note:'Offered $300 for TikTok + Instagram repost as introductory rate.' },
  { id:60, b:'The Outloud Group',              n:'—',                   e:'',                                    s:'Warm Lead',      type:'Marketing Agency', country:'United States', brands:'23andMe, Dollar Shave Club, Grubhub, Warby Parker', niche:['Tech','Lifestyle','Beauty'],paidDeal:false, dealValue:1000,  lastDate:'2025-06-06', last:'Jun 6, 2025',   note:'Filled out contact form. Strong brand portfolio.' },
  { id:61, b:'Carusele',                       n:'—',                   e:'',                                    s:'Warm Lead',      type:'Marketing Agency', country:'United States', brands:'Starbucks, Walgreens, Pepsi, Häagen-Dazs',         niche:['Food','Lifestyle'],        paidDeal:false, dealValue:1000,  lastDate:'2025-06-06', last:'Jun 6, 2025',   note:'Submitted media kit and joined creator network.' },
  { id:62, b:'Sway Group',                     n:'—',                   e:'',                                    s:'Active Partner', type:'Marketing Agency', country:'United States', brands:'Pinterest, HGTV Magazine, Ariat Boots',            niche:['Fashion','Lifestyle'],     paidDeal:true,  dealValue:1500,  lastDate:'2025-06-06', last:'Jun 6, 2025',   note:'Joined creator network. Worked on Ariat Boots. Great rates for video.' },
  { id:63, b:'Famex Associates',               n:'Shajjadur Rahman',    e:'',                                    s:'Active Partner', type:'Brand Direct',     country:'United States', brands:'Famex',                                            niche:['Lifestyle'],               paidDeal:true,  dealValue:400,   lastDate:'2025-07-14', last:'Jul 14, 2025',  note:'Created UGC post for their social accounts.' },
  { id:64, b:'Muus',                           n:'Elijah Fischer',      e:'',                                    s:'Active Partner', type:'Marketing Agency', country:'United States', brands:'ZBiotics, Adidas, Puma, Guess, JD Sports, Venmo',  niche:['Fitness','Fashion','Tech'], paidDeal:true,  dealValue:600,   lastDate:'2025-11-20', last:'Nov 20, 2025',  note:'ZBiotics campaign. Brand & influencer account manager.' },
  { id:65, b:'The Goat',                       n:'Shreeya Chandra',     e:'',                                    s:'Active Partner', type:'Marketing Agency', country:'United States', brands:'American Airlines, Dell, Nivea, Audi',             niche:['Travel','Lifestyle','Beauty'],paidDeal:true, dealValue:2000,  lastDate:'2025-11-20', last:'Nov 20, 2025',  note:'Worked on American Airlines Girl Math campaign. Large portfolio.' },
  { id:66, b:'Omnilux LED Mask',               n:'Kelly Hartlage',      e:'',                                    s:'Warm Lead',      type:'Brand Direct',     country:'United States', brands:'Omnilux',                                          niche:['Beauty','Fitness'],        paidDeal:false, dealValue:800,   lastDate:'2025-11-26', last:'Nov 26, 2025',  note:'Proactive reach out for Black Friday/holiday campaigns.' },
  { id:67, b:'Dog and A Duck',                 n:'Brian Rosman',        e:'',                                    s:'Warm Lead',      type:'Marketing Agency', country:'United States', brands:'Tryst Hotel, hotels, restaurants, fashion',        niche:['Travel','Food','Fashion'], paidDeal:false, dealValue:2000,  lastDate:'2025-12-08', last:'Dec 8, 2025',   note:'Offered The Tryst Puerto Vallarta: 3-night stay + $250 F&B credit. Recap reel deliverable.' },
  { id:68, b:'Delta Airlines',                 n:'—',                   e:'media@delta.com',                     s:'Warm Lead',      type:'Brand Direct',     country:'United States', brands:'Delta Airlines',                                   niche:['Travel'],                  paidDeal:false, dealValue:5000,  lastDate:'2025-12-16', last:'Dec 16, 2025',  note:'Proactive outreach to general media contact sharing past travel examples.' },
  { id:69, b:'Vibeology',                      n:'—',                   e:'hello@vibeology.co',                  s:'Warm Lead',      type:'Marketing Agency', country:'United States', brands:'Skylar, SPANX, Vibeology Co., EDJY Nails',        niche:['Fashion','Beauty'],        paidDeal:false, dealValue:1000,  lastDate:'2025-12-17', last:'Dec 17, 2025',  note:'Agency replied + asked to be added to their roster for future campaigns.' },
  { id:70, b:'ITA Airways',                    n:'Massimo Allegri',     e:'',                                    s:'Warm Lead',      type:'Brand Direct',     country:'United States', brands:'Italia Airways',                                   niche:['Travel'],                  paidDeal:false, dealValue:3000,  lastDate:'2026-01-02', last:'Jan 2, 2026',   note:'Proactive outreach after seeing their marketing campaign go live.' },
  { id:71, b:'Smile & Shine White Strips',     n:'—',                   e:'',                                    s:'Active Partner', type:'Brand Direct',     country:'United States', brands:'Smile & Shine',                                    niche:['Beauty'],                  paidDeal:true,  dealValue:300,   lastDate:null,         last:'—',            note:'Created 1x TikTok shop video.' },
  // ── CANADA ────────────────────────────────────────────────────
  { id:72, b:'The Influence Agency',           n:'—',                   e:'',                                    s:'Cold',           type:'Marketing Agency', country:'Canada',        brands:'Lowe\'s, Jamieson Vitamins, Napoleon',             niche:['Lifestyle','Fitness'],     paidDeal:false, dealValue:0,     lastDate:null,         last:'—',            note:'Filled submission form (requires min 10K following).' },
  // ── CHINA ─────────────────────────────────────────────────────
  { id:73, b:'GIMC',                           n:'Camille',             e:'notification@tobrands.cc',            s:'Cold',           type:'Marketing Agency', country:'China',         brands:'Cookware, drone, pet products',                    niche:['Lifestyle','Tech'],        paidDeal:false, dealValue:0,     lastDate:'2024-02-19', last:'Feb 19, 2024',  note:'Contact: Camille. Products: cookware set, drone, pet clothes.' },
];

const INIT_DELIVS = [
  { id:1, b:'Magic Mind',    sc:'Video submitted 03.29', d:'TBC', s:'Awaiting Approval', pl:'UGC (2x)',     pay:'$1,000' },
  { id:2, b:'Flux Footwear', sc:'Content delivered',     d:'TBC', s:'Paid',              pl:'UGC',          pay:'$400'   },
  { id:3, b:'Red Note',      sc:'Rate card shared',      d:'TBC', s:'Pitching',          pl:'TikTok/IG/YT', pay:'$750'   },
  { id:4, b:'Xteink',        sc:'Quote sent 02.26',      d:'TBC', s:'Pitching',          pl:'TikTok',       pay:'$1,925' },
  { id:5, b:'AloSim',        sc:'Pitched $850',          d:'TBC', s:'Pitching',          pl:'TikTok',       pay:'$850'   },
  { id:6, b:'Darry Ring',    sc:'Quote sent',            d:'TBC', s:'Pitching',          pl:'TikTok/IG',    pay:'$1,250' },
  { id:7, b:'Perfit',        sc:'Rate requested',        d:'Apr', s:'Pitching',          pl:'TikTok',       pay:'$1,250' },
  { id:8, b:'Airalo',        sc:'Rate requested',        d:'Apr', s:'Pitching',          pl:'TikTok',       pay:'$1,250' },
  { id:9, b:'Liquid Death',  sc:'Emailed info@ + IG DM 10/5', d:'Oct 5', s:'Pitching',    pl:'TikTok/IG',    pay:'TBC'   },
  { id:10, b:'Catalina Snacks', sc:'Emailed hi@ + IG DM 10/5', d:'Oct 5', s:'Pitching',   pl:'TikTok/IG',    pay:'TBC'   },
  { id:11, b:'Something & Nothing', sc:'Emailed george@ + IG DM 10/5', d:'Oct 5', s:'Pitching', pl:'TikTok/IG', pay:'TBC' },
  { id:12, b:'Dunkin\'',     sc:'IG DM + creator form 10/5', d:'Oct 5', s:'Pitching',     pl:'TikTok/IG',    pay:'TBC'   },
];

const COMMENTS = [
  { id:1, u:'@travelwithsarah', t:'This is literally the only creator I trust for honest reviews. No BS ever.', p:'instagram', pos:true  },
  { id:2, u:'@marcojones92',    t:'Your editing has gotten SO good. Love the energy in every video',             p:'tiktok',    pos:true  },
  { id:3, u:'@adventures_eli',  t:'Been following for 2 years and you never miss. Keep going!!!',                p:'youtube',   pos:true  },
  { id:4, u:'@emilyklein',      t:'You literally inspired me to quit my job and travel. Thank you 🙏',           p:'tiktok',    pos:true  },
  { id:5, u:'@nico_g',          t:'This is actually really helpful content, sharing with everyone',              p:'youtube',   pos:true  },
  { id:6, u:'@curious_traveler',t:"When's the next travel video dropping?",                                      p:'instagram', pos:false },
];

const STAGE_COLS   = ['Pitching','Awaiting Approval','Delivered','Paid','Not Paid','Declined'];
// Date sort helper — most recent first, TBC pushed to bottom
function dealDateVal(d) {
  if (!d.d || d.d === 'TBC') return -1;
  const M = {Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12};
  const p = d.d.trim().split(/\s+/);
  const mo = M[p[0]] || 0;
  const yr = p[1] ? (parseInt(p[1]) < 100 ? 2000 + parseInt(p[1]) : parseInt(p[1])) : 2026;
  return yr * 100 + mo;
}
const STAGE_COLORS = { Pitching:'#9BBFCF','Awaiting Approval':'#D9D0A0',Delivered:'#A8D8E0',Paid:'#96C9AA','Not Paid':'#C9A0A0',Declined:'#999999' };
const CRM_STATUSES   = ['Active Partner','Warm Lead','Cold','Declined'];
const CRM_TYPES      = ['Marketing Agency','Creator Agency','Brand Direct','Creator Portal','Affiliate Agency'];
const CRM_COUNTRIES  = ['Australia','United States','Canada','China'];
const CRM_NICHES     = ['Travel','Beauty','Fashion','Food','Tech','Fitness','Lifestyle','Finance','Entertainment'];
const DELIV_STATUSES = ['Pitching','Scripting','In Production','Awaiting Approval','Delivered','Paid','Not Paid','Declined'];
const EMPTY_DEAL = { b:'', v:'', p:'TikTok', s:'Pitching', d:'TBC', del:'', col:'#A8D8E0', nextStep:'', remindDate:'', remindScheduledFor:'', remindEmailId:'', videoLink:'', invoiceUrl:'' };

// ── Shared components ─────────────────────────────────────────
function Card({ children, style, onClick }) {
  return <div onClick={onClick} style={{ background:CARD, border:`1px solid ${BDR}`, borderRadius:8, padding:20, boxShadow:'0 1px 3px rgba(26,39,68,0.06)', cursor: onClick ? 'pointer' : 'default', ...style }}>{children}</div>;
}
function Label({ children }) {
  return <div style={{ fontSize:10, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'2.5px', marginBottom:14, fontWeight:700 }}>{children}</div>;
}
function Tag({ children, color = BLUE }) {
  return <span style={{ fontSize:9, fontWeight:700, color, border:`1px solid ${color}44`, padding:'2px 8px', borderRadius:20, background:`${color}18`, whiteSpace:'nowrap' }}>{children}</span>;
}
function Inp({ value, onChange, type='text', placeholder='', style={} }) {
  return (
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ width:'100%', background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:8, padding:'9px 12px', color:TEXT, fontSize:13, fontFamily:'inherit', outline:'none', ...style }} />
  );
}
function Sel({ value, onChange, options, style={} }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ width:'100%', background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:8, padding:'9px 12px', color:TEXT, fontSize:13, fontFamily:'inherit', outline:'none', ...style }}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

// ── Platform Logos ────────────────────────────────────────────
function YTLogo({ size = 22 }) {
  return <svg width={size} height={size * 0.72} viewBox="0 0 24 17" fill="none"><rect width="24" height="17" rx="4" fill="#FF0000"/><path d="M9.5 4.5l7.5 4-7.5 4V4.5z" fill="white"/></svg>;
}
function IGLogo({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <defs><linearGradient id="ig-g" x1="0" y1="24" x2="24" y2="0"><stop offset="0%" stopColor="#FFDC80"/><stop offset="30%" stopColor="#F77737"/><stop offset="65%" stopColor="#C13584"/><stop offset="100%" stopColor="#833AB4"/></linearGradient></defs>
      <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#ig-g)"/>
      <circle cx="12" cy="12" r="4.6" stroke="white" strokeWidth="1.8" fill="none"/>
      <circle cx="17.3" cy="6.7" r="1.3" fill="white"/>
    </svg>
  );
}
function TTLogo({ size = 22 }) {
  const p = "M17.5 2h-3v11a2.5 2.5 0 01-2.5 2.5 2.5 2.5 0 01-2.5-2.5A2.5 2.5 0 0112 10.5c.2 0 .38.03.5.06V7.56A5.5 5.5 0 0012 7.5 5.5 5.5 0 006.5 13 5.5 5.5 0 0012 18.5 5.5 5.5 0 0017.5 13V7.28A7.48 7.48 0 0021 8.25V5.3A4.5 4.5 0 0117.5 2z";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <rect width="24" height="24" rx="5" fill="#010101"/>
      <path d={p} fill="#69C9D0" transform="translate(-0.6,0)"/>
      <path d={p} fill="#EE1D52" transform="translate(0.6,0)"/>
      <path d={p} fill="white"/>
    </svg>
  );
}

// ── Deal Modal ────────────────────────────────────────────────
function DealModal({ initial, onSave, onDelete, onClose, isMobile }) {
  const [form, setForm] = useState({ ...initial });
  // ── Bug 1 proof logs ──────────────────────────────────────────
  // If typing works, MOUNT fires once per open and you'll see one
  // "keystroke" line per character — with NO remount between them.
  useEffect(() => {
    console.log('[deals-fix] DealModal MOUNTED (expect once per open, not per keystroke)');
    return () => console.log('[deals-fix] DealModal UNMOUNTED');
  }, []);
  console.log('[deals-fix] DealModal render');
  // Escape closes the modal (with cleanup on unmount).
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const upd = (k, v) => {
    console.log('[deals-fix] keystroke → field=%s value=%o', k, v);
    setForm(p => ({ ...p, [k]: v }));
  };
  const isNew = !initial.id;
  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.6)',zIndex:9999,display:'flex',alignItems:isMobile?'flex-end':'center',justifyContent:'center' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ background:'#FFFFFF',border:`1px solid ${OCEAN}88`,borderRadius:isMobile?'20px 20px 0 0':16,padding:isMobile?'24px 20px 32px':28,width:isMobile?'100%':480,maxWidth:'100vw',maxHeight:'90vh',overflowY:'auto',boxSizing:'border-box' }}
        onClick={e => e.stopPropagation()}>
        <div style={{ fontSize:16,fontWeight:800,marginBottom:20 }}>{isNew ? 'New Brand Deal' : `Edit: ${initial.b}`}</div>
        {[['Brand Name','b','text'],['Value ($)','v','number'],['Platform','p','text'],['Deliverables','del','text']].map(([lbl,key,type]) => (
          <div key={key} style={{ marginBottom:14 }}>
            <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:6 }}>{lbl}</div>
            <Inp type={type} value={form[key] ?? ''} onChange={v => upd(key, v)} placeholder={lbl} />
          </div>
        ))}
        <div style={{ marginBottom:14 }}>
          <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:6 }}>Due Date</div>
          <input type="date" value={form.d && form.d !== 'TBC' ? form.d : ''} onChange={e => upd('d', e.target.value || 'TBC')}
            style={{ width:'100%',background:'#FAF7EC',border:`1px solid ${BDR}`,borderRadius:8,padding:'9px 12px',color: form.d && form.d !== 'TBC' ? '#fff' : '#555',fontSize:13,fontFamily:'inherit',outline:'none',colorScheme:'light',cursor:'pointer' }} />
        </div>
        <div style={{ marginBottom:14 }}>
          <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:6 }}>Stage</div>
          <Sel value={form.s} onChange={v => upd('s', v)} options={STAGE_COLS} />
        </div>
        <div style={{ marginBottom:14 }}>
          <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:6 }}>📹 Video Link (Google Drive)</div>
          <Inp value={form.videoLink ?? ''} onChange={v => upd('videoLink', v)} placeholder="https://drive.google.com/..." />
          {form.videoLink && (
            <a href={form.videoLink} target="_blank" rel="noreferrer" style={{ fontSize:11,color:'#88EAF6',marginTop:5,display:'inline-block' }}>↗ Open video</a>
          )}
        </div>
        <div style={{ marginBottom:14 }}>
          <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:6 }}>🧾 Invoice (link or file URL)</div>
          <Inp value={form.invoiceUrl ?? ''} onChange={v => upd('invoiceUrl', v)} placeholder="https://drive.google.com/... or invoice URL" />
          {form.invoiceUrl && (
            <a href={form.invoiceUrl} target="_blank" rel="noreferrer" style={{ fontSize:11,color:'#88EAF6',marginTop:5,display:'inline-block' }}>↗ Open invoice</a>
          )}
        </div>
        <div style={{ background:`${OCEAN}55`, border:`1px solid ${OCEAN}99`, borderRadius:10, padding:'14px', marginBottom:20 }}>
          <div style={{ fontSize:10,color:BLUE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:10,fontWeight:700 }}>🔔 Follow-Up Reminder</div>
          <div style={{ marginBottom:10 }}>
            <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:6 }}>Next Step</div>
            <Inp value={form.nextStep ?? ''} onChange={v => upd('nextStep', v)} placeholder="e.g. Chase payment, send invoice, follow up on approval..." />
          </div>
          <div>
            <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:6 }}>Remind Me On</div>
            <Inp type="date" value={form.remindDate ?? ''} onChange={v => upd('remindDate', v)} placeholder="Reminder date" style={{ colorScheme:'light' }} />
          </div>
          {form.remindDate && (
            <div style={{ fontSize:11,color:YELL,marginTop:10 }}>
              📧 A reminder will be sent to paulferrantemedia@gmail.com on {new Date(form.remindDate + 'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}
            </div>
          )}
        </div>
        <div style={{ display:'flex',gap:10 }}>
          <button onClick={() => onSave({ ...form, v: parseFloat(form.v) || 0 })}
            style={{ flex:1,background:BLUE,color:TEXT,border:'none',borderRadius:10,padding:'13px',fontWeight:800,fontSize:13,cursor:'pointer',fontFamily:'inherit' }}>
            {isNew ? 'Add Deal' : 'Save Changes'}
          </button>
          {!isNew && (
            <button onClick={() => { if (window.confirm(`Delete ${form.b}?`)) onDelete(form.id); }}
              style={{ background:'#1a0808',color:'#f87171',border:`1px solid #f8717144`,borderRadius:10,padding:'13px 16px',fontWeight:600,fontSize:13,cursor:'pointer',fontFamily:'inherit' }}>
              Delete
            </button>
          )}
          <button onClick={onClose}
            style={{ flex:1,background:'#FFFFFF',color:TEXT,border:`1px solid ${BDR}`,borderRadius:10,padding:'13px',fontWeight:600,fontSize:13,cursor:'pointer',fontFamily:'inherit' }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Follower Modal ────────────────────────────────────────────
function FollowerModal({ label, current, onSave, onClose, isMobile }) {
  const [val, setVal] = useState(String(current));
  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.6)',zIndex:9999,display:'flex',alignItems:isMobile?'flex-end':'center',justifyContent:'center' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ background:'#FFFFFF',border:`1px solid ${OCEAN}88`,borderRadius:isMobile?'20px 20px 0 0':16,padding:isMobile?'28px 20px 32px':28,width:isMobile?'100%':320,maxWidth:'100vw',boxSizing:'border-box' }}
        onClick={e => e.stopPropagation()}>
        <div style={{ fontSize:15,fontWeight:700,marginBottom:6 }}>Update {label}</div>
        <div style={{ fontSize:12,color:SLATE,marginBottom:16 }}>Current: {Number(current).toLocaleString()}</div>
        <Inp value={val} onChange={setVal} type="number" placeholder="New follower count" style={{ fontSize:16 }} />
        <div style={{ display:'flex',gap:10,marginTop:16 }}>
          <button onClick={() => onSave(parseInt(val.replace(/[^0-9]/g,'')) || current)}
            style={{ flex:1,background:BLUE,color:TEXT,border:'none',borderRadius:10,padding:'14px',fontWeight:800,fontSize:14,cursor:'pointer',fontFamily:'inherit' }}>Save</button>
          <button onClick={onClose}
            style={{ flex:1,background:'#FFFFFF',color:TEXT,border:`1px solid ${BDR}`,borderRadius:10,padding:'14px',fontWeight:600,fontSize:14,cursor:'pointer',fontFamily:'inherit' }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ── Hook tag with hover tooltip ───────────────────────────────
function HookTag({ hook }) {
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState(null);
  const wrapRef = useRef(null);
  const color = HOOK_COLORS[hook] || '#6E6E6E';
  const def   = HOOK_DEFS[hook];
  const onEnter = () => {
    if (!def) return;
    // Position fixed + clamped to the viewport so the tooltip can never be
    // clipped by the sidebar or any overflow:hidden ancestor.
    const r = wrapRef.current ? wrapRef.current.getBoundingClientRect() : null;
    if (r) {
      const w = 240;
      const left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 8));
      if (r.top > 230) setPos({ left, bottom: window.innerHeight - r.top + 8 });
      else setPos({ left, top: r.bottom + 8 });
    }
    setShow(true);
  };
  return (
    <span ref={wrapRef} style={{ position:'relative', display:'inline-block' }}
      onMouseEnter={onEnter}
      onMouseLeave={() => setShow(false)}>
      <Tag color={color}>{hook}</Tag>
      {show && def && pos && (
        <div style={{
          position:'fixed', left:pos.left, top:pos.top, bottom:pos.bottom,
          background:'#0e1c28', border:`1px solid ${color}55`, borderRadius:10,
          padding:'10px 13px', fontSize:11, color:'#6E6E6E', lineHeight:1.6,
          width:240, zIndex:99999, pointerEvents:'none', whiteSpace:'normal', textAlign:'left',
          boxShadow:'0 4px 12px rgba(0,0,0,0.25)',
        }}>
          <div style={{ fontWeight:800, color, marginBottom:4 }}>{hook} hook</div>
          {def}
        </div>
      )}
    </span>
  );
}

// ── Video Detail Modal ────────────────────────────────────────
function VideoModal({ video, avgViews, avgEngRate, onClose, isMobile }) {
  const hook        = detectHookType(video.title);
  const hookColor   = HOOK_COLORS[hook] || SLATE;
  const viewsDelta  = avgViews > 0 ? Math.round((video.viewCount / avgViews - 1) * 100) : 0;
  const engDelta    = avgEngRate > 0 ? Math.round((video.engagementRate / avgEngRate - 1) * 100) : 0;
  const likeRate    = video.viewCount > 0 ? ((video.likeCount / video.viewCount) * 100).toFixed(2) : '0';
  const commentRate = video.viewCount > 0 ? ((video.commentCount / video.viewCount) * 100).toFixed(2) : '0';

  const hookInsights = {
    'Question':    'Question hooks create a curiosity gap — viewers feel compelled to watch to get the answer. This is one of the highest-converting hook formats on YouTube.',
    'Number':      'Number hooks set a clear expectation upfront. Viewers know exactly what they\'re getting, which reduces drop-off in the first 30 seconds.',
    'Story':       'First-person story hooks build immediate personal connection. "I tried / I went / I spent" signals authenticity and lived experience.',
    'Review':      'Honest review hooks attract high-intent viewers who are actively researching. These audiences tend to engage more and share more.',
    'Educational': 'How-to and educational hooks attract viewers with a specific goal. These videos earn the most saves and return viewers.',
    'Standard':    'This video uses a more standard title format. Consider A/B testing a question or number hook to see if performance improves.',
  };

  return (
    <div
      style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.92)',zIndex:9999,display:'flex',alignItems:isMobile?'flex-start':'center',justifyContent:'center',overflowY:'auto',padding:isMobile?0:20 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        style={{ background:'#FFFFFF',border:`1px solid ${OCEAN}88`,borderRadius:isMobile?0:18,width:'100%',maxWidth:1060,maxHeight:isMobile?'100vh':'90vh',overflowY:'auto',boxSizing:'border-box',padding:isMobile?'20px 16px 32px':28,position:'relative' }}
        onClick={e => e.stopPropagation()}>

        {/* Close */}
        <button onClick={onClose} style={{ position:'absolute',top:16,right:16,background:'none',border:`1px solid ${BDR}`,borderRadius:8,color:'#6E6E6E',padding:'6px 12px',fontSize:12,cursor:'pointer',fontFamily:'inherit',zIndex:1 }}>✕ Close</button>

        {/* Title row */}
        <div style={{ paddingRight:60, marginBottom:16 }}>
          <div style={{ fontSize:isMobile?14:17, fontWeight:800, lineHeight:1.4, marginBottom:8 }}>{video.title}</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8, alignItems:'center' }}>
            <Tag color={hookColor}>{hook} hook</Tag>
            <span style={{ fontSize:11, color:SLATE }}>{new Date(video.publishedAt).toLocaleDateString('en-US',{day:'numeric',month:'long',year:'numeric'})}</span>
            <span style={{ fontSize:11, color:SLATE }}>· {video.duration}</span>
            {viewsDelta > 50 && <Tag color={BLUE}>★ Top performer</Tag>}
          </div>
        </div>

        {/* Main content: player + stats */}
        <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1.1fr 0.9fr', gap:isMobile?20:24, alignItems:'start' }}>

          {/* ── Left: YouTube embed ── */}
          <div>
            <div style={{ position:'relative', paddingBottom:'56.25%', height:0, borderRadius:12, overflow:'hidden', background:'#000' }}>
              <iframe
                src={`https://www.youtube.com/embed/${video.id}?rel=0&modestbranding=1`}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ position:'absolute', top:0, left:0, width:'100%', height:'100%', border:'none' }}
              />
            </div>
            {/* Hook insight */}
            <div style={{ marginTop:14, background:`${OCEAN}33`, borderRadius:10, padding:'14px 16px', borderLeft:`3px solid ${hookColor}` }}>
              <div style={{ fontSize:10, color:hookColor, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:6 }}>Why this hook works</div>
              <div style={{ fontSize:12, color:'#6E6E6E', lineHeight:1.6 }}>{hookInsights[hook]}</div>
            </div>
          </div>

          {/* ── Right: Stats ── */}
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>

            {/* Core metrics */}
            <div style={{ background:`${OCEAN}22`, borderRadius:12, padding:'16px', border:`1px solid ${OCEAN}55` }}>
              <div style={{ fontSize:10, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:14 }}>Video Metrics</div>
              {[
                { label:'Views',          value:fmtFull(video.viewCount),   sub: viewsDelta >= 0 ? `+${viewsDelta}% vs your avg` : `${viewsDelta}% vs your avg`, subColor: viewsDelta >= 0 ? '#96C9AA' : '#C9A0A0' },
                { label:'Likes',          value:fmtFull(video.likeCount),   sub:`${likeRate}% like rate`, subColor: parseFloat(likeRate) > 3 ? '#96C9AA' : SLATE },
                { label:'Comments',       value:fmtFull(video.commentCount),sub:`${commentRate}% comment rate`, subColor: parseFloat(commentRate) > 0.4 ? '#96C9AA' : SLATE },
                { label:'Engagement Rate',value:`${video.engagementRate}%`, sub: engDelta >= 0 ? `+${engDelta}% vs your avg` : `${engDelta}% vs your avg`, subColor: engDelta >= 0 ? '#96C9AA' : '#C9A0A0' },
              ].map(({ label, value, sub, subColor }) => (
                <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', padding:'9px 0', borderBottom:`1px solid ${OCEAN}33` }}>
                  <div style={{ fontSize:12, color:SLATE }}>{label}</div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:15, fontWeight:800 }}>{value}</div>
                    <div style={{ fontSize:10, color:subColor, marginTop:1 }}>{sub}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* vs Channel Average */}
            <div style={{ background:`${OCEAN}22`, borderRadius:12, padding:'16px', border:`1px solid ${OCEAN}55` }}>
              <div style={{ fontSize:10, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:14 }}>vs Channel Average</div>
              <div style={{ display:'flex', gap:12 }}>
                <div style={{ flex:1, textAlign:'center', background:`${OCEAN}33`, borderRadius:10, padding:'14px 8px' }}>
                  <div style={{ fontSize:22, fontWeight:900, color: viewsDelta >= 0 ? '#96C9AA' : '#C9A0A0' }}>{viewsDelta >= 0 ? '+' : ''}{viewsDelta}%</div>
                  <div style={{ fontSize:10, color:SLATE, marginTop:4 }}>Views</div>
                </div>
                <div style={{ flex:1, textAlign:'center', background:`${OCEAN}33`, borderRadius:10, padding:'14px 8px' }}>
                  <div style={{ fontSize:22, fontWeight:900, color: engDelta >= 0 ? '#96C9AA' : '#C9A0A0' }}>{engDelta >= 0 ? '+' : ''}{engDelta}%</div>
                  <div style={{ fontSize:10, color:SLATE, marginTop:4 }}>Engagement</div>
                </div>
              </div>
            </div>

            {/* Tags */}
            {video.tags?.length > 0 && (
              <div style={{ background:`${OCEAN}22`, borderRadius:12, padding:'14px 16px', border:`1px solid ${OCEAN}55` }}>
                <div style={{ fontSize:10, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:10 }}>Tags</div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {video.tags.slice(0, 8).map(t => <Tag key={t} color={SLATE}>{t}</Tag>)}
                </div>
              </div>
            )}

            {/* Open in YouTube */}
            <a
              href={`https://www.youtube.com/watch?v=${video.id}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display:'block', textAlign:'center', background:'none', border:`1px solid ${OCEAN}`, borderRadius:10, color:BLUE, padding:'12px', fontSize:12, fontWeight:700, textDecoration:'none', transition:'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background=`${OCEAN}44`}
              onMouseLeave={e => e.currentTarget.style.background='none'}>
              ↗ Open in YouTube
            </a>

          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ── Main App
// ─────────────────────────────────────────────────────────────
function LoginScreen({ onAuth }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res  = await fetch('/api/auth', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (data.ok) { localStorage.setItem('pf_session', data.token); onAuth(); }
      else setError(data.error || 'Incorrect email or password.');
    } catch { setError('Network error — try again.'); }
    setLoading(false);
  };

  return (
    <div style={{ minHeight:'100vh', background:'#0a0f14', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Poppins', system-ui, -apple-system, sans-serif" }}>
      <div style={{ width:'100%', maxWidth:400, padding:'0 24px' }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ fontSize:22, fontWeight:900, letterSpacing:'-0.5px', color:TEXT }}>paul_ferrante</div>
          <div style={{ fontSize:11, color:'#4a7a8a', letterSpacing:'3px', textTransform:'uppercase', marginTop:4 }}>command center</div>
        </div>
        <form onSubmit={submit} style={{ background:'#FFFFFF', border:'1px solid #1e3040', borderRadius:16, padding:'28px 24px' }}>
          <div style={{ fontSize:14, fontWeight:700, color:TEXT, marginBottom:20 }}>Sign in</div>
          <div style={{ marginBottom:12 }}>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" required
              style={{ width:'100%', background:'#0a0f14', border:'1px solid #1e3040', borderRadius:8, padding:'10px 12px', color:TEXT, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
          </div>
          <div style={{ marginBottom:20 }}>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" required
              style={{ width:'100%', background:'#0a0f14', border:'1px solid #1e3040', borderRadius:8, padding:'10px 12px', color:TEXT, fontSize:13, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
          </div>
          {error && <div style={{ fontSize:12, color:'#f87171', marginBottom:14 }}>{error}</div>}
          <button type="submit" disabled={loading}
            style={{ width:'100%', background:'#2a9fd6', border:'none', borderRadius:8, padding:'11px', color:TEXT, fontSize:13, fontWeight:700, cursor: loading?'not-allowed':'pointer', fontFamily:'inherit', opacity: loading?0.7:1 }}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}


// ════════════════════════════════════════════════════════════════════
// PROPOSALS TAB — Rate Card Calculator & Proposal Generator
// ════════════════════════════════════════════════════════════════════

const DELIVERABLES_DEF = [
  { id:'tt_personal',  platform:'TikTok',    name:'TikTok Personal Video',              defaultRate:1600 },
  { id:'tt_sponsored', platform:'TikTok',    name:'TikTok Sponsored Video',             defaultRate:1150 },
  { id:'tt_story',     platform:'TikTok',    name:'TikTok Story',                       defaultRate:345  },
  { id:'ig_reel_p',    platform:'Instagram', name:'IG Reel Personal',                   defaultRate:850  },
  { id:'ig_reel_s',    platform:'Instagram', name:'IG Reel Sponsored',                  defaultRate:650  },
  { id:'ig_photo',     platform:'Instagram', name:'IG Photo',                           defaultRate:400  },
  { id:'ig_carousel',  platform:'Instagram', name:'IG Carousel (3 images)',             defaultRate:600  },
  { id:'ig_story',     platform:'Instagram', name:'IG Story',                           defaultRate:250  },
  { id:'ig_lib_24h',   platform:'Add-ons',   name:'Link in Bio – 24hr',                 defaultRate:200  },
  { id:'ig_lib_3d',    platform:'Add-ons',   name:'Link in Bio – 3 days',               defaultRate:250  },
  { id:'ig_lib_1w',    platform:'Add-ons',   name:'Link in Bio – 1 week',               defaultRate:300  },
  { id:'ig_lib_1m',    platform:'Add-ons',   name:'Link in Bio – 1 month',              defaultRate:400  },
  { id:'yt_personal',  platform:'YouTube',   name:'YouTube Personal Video',             defaultRate:650  },
  { id:'yt_sponsored', platform:'YouTube',   name:'YouTube Sponsored Video',            defaultRate:450  },
  { id:'ugc_photo',    platform:'UGC',       name:'UGC Photo (3 images)',               defaultRate:705  },
  { id:'ugc_vid1',     platform:'UGC',       name:'UGC Video x1 (30-sec)',              defaultRate:975  },
  { id:'ugc_vid3',     platform:'UGC',       name:'UGC Video x3 (30-sec, multi-hook)',  defaultRate:2525 },
];

const DEFAULT_PROPOSAL_RATES = Object.fromEntries(DELIVERABLES_DEF.map(d => [d.id, d.defaultRate]));

const PROPOSAL_BUNDLES = [
  { id:'mini_ugc',      emoji:'🎬', name:'Mini UGC Starter',        standardValue:1475, clientCost:1200, savings:275,
    description:'1 UGC Video, 1 UGC Photo Set (3 images), Usage Rights 30 days',
    deliverables:{ ugc_vid1:{checked:true,qty:1}, ugc_photo:{checked:true,qty:1} },
    addOns:{ usageEnabled:true, usageMode:'30' } },
  { id:'tt_ig_combo',   emoji:'📱', name:'TikTok + IG Story Combo',  standardValue:1700, clientCost:1450, savings:250,
    description:'1 TikTok Sponsored Video, 1 IG Story, Link in Bio 24hr',
    deliverables:{ tt_sponsored:{checked:true,qty:1}, ig_story:{checked:true,qty:1}, tt_lib_24h:{checked:true,qty:1} },
    addOns:{} },
  { id:'full_takeover', emoji:'🚀', name:'Full Social Takeover',     standardValue:3175, clientCost:2750, savings:425,
    description:'1 IG Reel, 1 TikTok Personal Video, 1 IG Story, Link in Bio, Usage 30 days',
    deliverables:{ ig_reel_p:{checked:true,qty:1}, tt_personal:{checked:true,qty:1}, ig_story:{checked:true,qty:1}, ig_lib_24h:{checked:true,qty:1} },
    addOns:{ usageEnabled:true, usageMode:'30' } },
];

const RATE_BENCHMARKS = {
  tt_personal:  [[0,300,700],[10000,700,1500],[50000,1500,3000],[100000,3000,6000]],
  tt_sponsored: [[0,200,500],[10000,500,1000],[50000,1000,2000],[100000,2000,4000]],
  tt_story:     [[0,80,180],[10000,150,300],[50000,300,600],[100000,600,1200]],
  ig_reel_p:    [[0,250,600],[10000,600,1200],[50000,1200,2500],[100000,2500,5000]],
  ig_reel_s:    [[0,200,450],[10000,450,900],[50000,900,1800],[100000,1800,3500]],
  ig_photo:     [[0,150,350],[10000,300,600],[50000,600,1200],[100000,1200,2500]],
  ig_carousel:  [[0,200,450],[10000,400,800],[50000,800,1600],[100000,1600,3000]],
  ig_story:     [[0,80,180],[10000,150,300],[50000,300,600],[100000,600,1200]],
  yt_personal:  [[0,200,500],[5000,400,900],[20000,900,2000],[100000,2000,5000]],
  yt_sponsored: [[0,150,350],[5000,300,700],[20000,700,1500],[100000,1500,3500]],
  ugc_photo:    [[0,200,400],[10000,350,700],[50000,700,1200],[100000,1200,2000]],
  ugc_vid1:     [[0,300,600],[10000,500,1000],[50000,1000,1800],[100000,1800,3000]],
  ugc_vid3:     [[0,800,1500],[10000,1500,2500],[50000,2500,4500],[100000,4500,8000]],
};

function getBenchmark(delId, followers) {
  const tiers = RATE_BENCHMARKS[delId]; if (!tiers) return null;
  let tier = tiers[0];
  for (const t of tiers) { if (followers >= t[0]) tier = t; else break; }
  return { min: tier[1], max: tier[2] };
}

function calcUsagePct(days) {
  if (days <= 0) return 0;
  const t = [[0,0],[30,50],[90,75],[180,100],[365,150]];
  if (days >= 365) return 150;
  for (let i = 1; i < t.length; i++) {
    if (days <= t[i][0]) { const [d1,r1]=t[i-1],[d2,r2]=t[i]; return r1+((days-d1)/(d2-d1))*(r2-r1); }
  }
  return 150;
}

function calcExclPct(days) {
  if (days <= 0) return 0;
  const t = [[0,0],[30,60],[60,80],[90,100]];
  if (days >= 90) return 100;
  for (let i = 1; i < t.length; i++) {
    if (days <= t[i][0]) { const [d1,r1]=t[i-1],[d2,r2]=t[i]; return r1+((days-d1)/(d2-d1))*(r2-r1); }
  }
  return 100;
}


// ════════════════════════════════════════════════════════════════════
// RATE HEALTH MONITOR — 6-Signal Logic
// ════════════════════════════════════════════════════════════════════

function computeRateAlerts({ rates, deals, igFollowers, ttFollowers, ytSubs, ytAnalytics, igAnalytics, ttAnalytics, dismissedAlerts }) {
  const NICHE_MULT = 1.30;
  const GOAL_LOW = 45000;
  const DR = DEFAULT_PROPOSAL_RATES;

  // Platform follower/view data
  const followers = { TikTok:ttFollowers||0, Instagram:igFollowers||0, YouTube:ytSubs||0, UGC:Math.max(igFollowers||0,ttFollowers||0) };
  const avgViews = {
    TikTok: ttAnalytics?.aggregates?.avgViews || Math.round((ttFollowers||0)*0.08),
    Instagram: igAnalytics?.aggregates?.avgViews || Math.round((igFollowers||0)*0.12),
    YouTube: ytAnalytics?.aggregates?.avgViews || Math.round((ytSubs||0)*0.25),
    UGC: Math.round(Math.max(igFollowers||0,ttFollowers||0)*0.10),
  };
  const cpmBench = { TikTok:{min:15,max:30}, Instagram:{min:20,max:35}, YouTube:{min:10,max:30}, UGC:{min:15,max:25} };

  // Signal 1 — Deal history by platform from paid deals
  const paidDeals = (deals||[]).filter(d=>d.s==='Paid'&&d.v>0);
  const totalPaid = paidDeals.reduce((s,d)=>s+d.v,0);
  const avgDealVal = paidDeals.length>0 ? totalPaid/paidDeals.length : 800;
  const monthlyGoal = GOAL_LOW/12;
  const dealsNeededNow = Math.ceil(monthlyGoal/Math.max(avgDealVal,1));

  const histByPlatform = {};
  paidDeals.forEach(d => {
    const p = (d.p||'').toLowerCase(), del = (d.del||'').toLowerCase();
    const key = p.includes('ugc')||del.includes('ugc') ? 'UGC'
      : p.includes('tiktok')||p.includes('tt')||del.includes('tiktok') ? 'TikTok'
      : p.includes('instagram')||p.includes('ig')||del.includes('instagram') ? 'Instagram'
      : p.includes('youtube')||del.includes('youtube') ? 'YouTube' : null;
    if (key) histByPlatform[key] = [...(histByPlatform[key]||[]), d.v];
  });
  const histAvg = plat => histByPlatform[plat]?.length>0
    ? Math.round(histByPlatform[plat].reduce((s,v)=>s+v,0)/histByPlatform[plat].length) : null;

  // Signal 4 — Internal cohesion issues
  const coherence = {};
  const r = rates;
  const v = id => r[id]||DR[id]||0;
  if (v('ugc_vid3') < v('ugc_vid1')*2.5)
    coherence['ugc_vid3'] = { msg:`UGC Video x3 should be ≥ 2.5× UGC Video x1 ($${v('ugc_vid1').toLocaleString()})`, suggest:Math.round(v('ugc_vid1')*2.75) };
  if (v('tt_personal') <= v('tt_sponsored'))
    coherence['tt_personal'] = { msg:'TikTok Personal should be higher than TikTok Sponsored', suggest:Math.round(v('tt_sponsored')*1.65) };
  if (v('ig_reel_p') <= v('ig_reel_s'))
    coherence['ig_reel_p'] = { msg:'IG Reel Personal should be higher than IG Reel Sponsored', suggest:Math.round(v('ig_reel_s')*1.35) };

  const alerts = [];
  for (const d of DELIVERABLES_DEF) {
    if ((dismissedAlerts||[]).includes(d.id)) continue;
    const plat = d.platform;
    const follow = followers[plat]||0;
    const curRate = v(d.id);
    const bm = getBenchmark(d.id, follow);

    const nicheFloor = bm ? Math.round(bm.min*NICHE_MULT) : null;
    const nicheCeil  = bm ? Math.round(bm.max*NICHE_MULT) : null;
    const belowBench = nicheFloor ? (nicheFloor - curRate)/nicheFloor >= 0.15 : false;
    const coh = coherence[d.id];
    const hist = histAvg(plat);
    const belowHist = hist && curRate < hist*0.85;

    if (!belowBench && !coh && !belowHist) continue;

    const transRate = nicheFloor ? Math.round((curRate + nicheFloor)/2) : (coh?.suggest||curRate);
    const pctInc = curRate>0 ? (transRate-curRate)/curRate : 0;
    const pushback = pctInc>0.5?'High':pctInc>0.25?'Medium':'Low';

    const views = avgViews[plat]||1;
    const impliedCPM = Math.round((curRate/views)*1000);
    const transitionCPM = Math.round((transRate/views)*1000);
    const bmCPM = cpmBench[plat];

    const dealsAtCur  = Math.ceil(monthlyGoal/Math.max(curRate,1));
    const dealsAtTrans = Math.ceil(monthlyGoal/Math.max(transRate,1));

    alerts.push({ ...d, curRate, nicheFloor, nicheCeil, transRate,
      hist, belowHist, belowBench, coh, impliedCPM, transitionCPM, bmCPM,
      dealsAtCur, dealsAtTrans, dealsDiff:dealsAtCur-dealsAtTrans,
      pushback, pctInc, avgDealVal, dealsNeededNow });
  }
  return alerts;
}

function RateAlertPanel({ alert: a, onUpdate, onDismiss, isMobile }) {
  const [open, setOpen] = useState(false);
  const [riskTip, setRiskTip] = useState(false);
  const riskClr = { Low:'#1A7A40', Medium:'#8A6A10', High:'#A32D2D' };
  const riskBg  = { Low:'#E6F8EF',  Medium:'#FFF3D0', High:'#FDEAEA'  };
  const pctFmt = n => n>=0?`+${Math.round(n*100)}%`:`${Math.round(n*100)}%`;
  const riskDesc = {
    Low: 'Less than 25% increase from your current rate. Brands in your niche commonly pay this — minimal pushback expected. Safe to pitch immediately.',
    Medium: 'A 25–50% increase from your current rate. Some brands may negotiate down or pass. Worth testing on your next 2–3 pitches before making it your standard ask.',
    High: 'More than 50% increase from your current rate. A significant jump — most brands at your follower tier may decline outright. Start with the Transition rate instead and work up.',
  };

  return (
    <div style={{ border:`1px solid ${BDR}`,borderRadius:10,overflow:'hidden',marginBottom:8 }}>
      {/* Header row */}
      <div onClick={()=>setOpen(p=>!p)} style={{ display:'flex',alignItems:'center',gap:10,padding:'12px 16px',cursor:'pointer',background:`${OCEAN}22`,transition:'background 0.15s' }}
        onMouseEnter={e=>e.currentTarget.style.background=`${OCEAN}44`}
        onMouseLeave={e=>e.currentTarget.style.background=`${OCEAN}22`}>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:13,fontWeight:700,color:TEXT }}>{a.name}</div>
          <div style={{ display:'flex',alignItems:'baseline',gap:10,marginTop:4,flexWrap:'wrap' }}>
            <span style={{ fontSize:20,fontWeight:800,color:'#0F4C5C',lineHeight:1 }}>${a.curRate.toLocaleString()}</span>
            <span style={{ fontSize:12,color:SLATE }}>
              {a.transRate>a.curRate && <>transition <span style={{ fontWeight:600 }}>${a.transRate.toLocaleString()}</span> → market <span style={{ fontWeight:600 }}>${(a.nicheCeil||a.transRate).toLocaleString()}</span></>}
              {a.coh && !a.nicheFloor && <>suggested <span style={{ fontWeight:600 }}>${a.coh.suggest.toLocaleString()}</span></>}
            </span>
          </div>
        </div>
        <div style={{ display:'flex',alignItems:'center',gap:8,flexShrink:0 }}>
          <div style={{ position:'relative',flexShrink:0 }}
            onMouseEnter={()=>setRiskTip(true)} onMouseLeave={()=>setRiskTip(false)}>
            <span style={{ fontSize:10,fontWeight:700,color:riskClr[a.pushback],background:riskBg[a.pushback],border:`1px solid ${riskClr[a.pushback]}44`,borderRadius:20,padding:'3px 8px',cursor:'help' }}>
              {a.pushback} Risk ⓘ
            </span>
            {riskTip && (
              <div style={{ position:'absolute',right:0,top:'calc(100% + 6px)',width:220,background:'#FFFFFF',border:`1px solid ${riskClr[a.pushback]}66`,borderRadius:8,padding:'10px 12px',fontSize:11,color:'#6E6E6E',lineHeight:1.5,zIndex:999,boxShadow:'0 4px 12px rgba(42,74,94,0.14)',pointerEvents:'none' }}>
                <div style={{ fontWeight:700,color:riskClr[a.pushback],marginBottom:4 }}>{a.pushback} Risk</div>
                {riskDesc[a.pushback]}
              </div>
            )}
          </div>
          <span style={{ fontSize:12,color:SLATE }}>{open?'▲':'▼'}</span>
        </div>
      </div>

      {/* Expanded body */}
      {open && (
        <div style={{ padding:'14px 16px',display:'flex',flexDirection:'column',gap:12 }}>

          {/* Signal 1 — Deal History */}
          {(a.hist||a.belowHist) && (
            <div style={{ background:`${OCEAN}33`,borderRadius:8,padding:10 }}>
              <div style={{ fontSize:10,color:BLUE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:5,fontWeight:700 }}>📊 Signal 1 — Your Deal History</div>
              {a.belowHist
                ? <div style={{ fontSize:12,color:'#6E6E6E',lineHeight:1.5 }}>
                    You've closed <strong>{a.platform}</strong> deals at an average of <strong style={{color:'#96C9AA'}}>${a.hist.toLocaleString()}</strong>. Your current rate of <strong style={{color:YELL}}>${a.curRate.toLocaleString()}</strong> is set <strong style={{color:'#f87171'}}>${(a.hist-a.curRate).toLocaleString()} below</strong> what brands have already paid you.
                  </div>
                : <div style={{ fontSize:12,color:'#6E6E6E' }}>Historical close avg for {a.platform}: <strong style={{color:'#96C9AA'}}>${a.hist.toLocaleString()}</strong> — rate is consistent ✓</div>}
            </div>
          )}

          {/* Signal 2 — CPM/CPE */}
          {a.bmCPM && (
            <div style={{ background:`${OCEAN}33`,borderRadius:8,padding:10 }}>
              <div style={{ fontSize:10,color:BLUE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:5,fontWeight:700 }}>📡 Signal 2 — CPM Value Translation</div>
              <div style={{ fontSize:12,color:'#6E6E6E',lineHeight:1.6 }}>
                At <strong style={{color:YELL}}>${a.curRate.toLocaleString()}</strong>, you're delivering an estimated CPM of <strong style={{color:a.impliedCPM<a.bmCPM.min?'#f87171':a.impliedCPM>a.bmCPM.max?'#96C9AA':YELL}}>${a.impliedCPM}</strong> — {a.impliedCPM<a.bmCPM.min?'below':'within'} paid media average (${a.bmCPM.min}–${a.bmCPM.max} for {a.platform}).
                {a.impliedCPM < a.bmCPM.min && <strong style={{color:'#96C9AA'}}> You have room to raise your rate.</strong>}
                <br/><span style={{color:SLATE,fontSize:11}}>At transition rate ${a.transRate.toLocaleString()}: implied CPM = ${a.transitionCPM}</span>
              </div>
            </div>
          )}

          {/* Signal 3 — Niche Multiplier */}
          {a.nicheFloor && (
            <div style={{ background:`${OCEAN}33`,borderRadius:8,padding:10 }}>
              <div style={{ fontSize:10,color:BLUE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:5,fontWeight:700 }}>🌍 Signal 3 — Niche Adjustment</div>
              <div style={{ fontSize:12,color:'#6E6E6E',lineHeight:1.5 }}>
                Travel/lifestyle creators index <strong style={{color:'#96C9AA'}}>+30%</strong> above generic benchmarks. Niche-adjusted range for your audience size: <strong style={{color:BLUE}}>${a.nicheFloor.toLocaleString()}–${a.nicheCeil.toLocaleString()}</strong>
                <span style={{color:SLATE}}> (base benchmark adjusted for niche premium)</span>
              </div>
            </div>
          )}

          {/* Signal 4 — Internal Cohesion */}
          {a.coh && (
            <div style={{ background:`#f87171`, opacity:1, borderRadius:8, padding:10, background:`rgba(248,113,113,0.1)`, border:`1px solid rgba(248,113,113,0.3)` }}>
              <div style={{ fontSize:10,color:'#f87171',textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:5,fontWeight:700 }}>⚠️ Signal 4 — Rate Card Coherence</div>
              <div style={{ fontSize:12,color:'#6E6E6E',lineHeight:1.5 }}>
                {a.coh.msg}. Suggested: <strong style={{color:BLUE}}>${a.coh.suggest.toLocaleString()}</strong>
              </div>
            </div>
          )}

          {/* Signal 5 — Goal Pacing */}
          <div style={{ background:`${OCEAN}33`,borderRadius:8,padding:10 }}>
            <div style={{ fontSize:10,color:BLUE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:5,fontWeight:700 }}>🎯 Signal 5 — $45K Goal Pacing</div>
            <div style={{ fontSize:12,color:'#6E6E6E',lineHeight:1.6 }}>
              At your current rate of <strong style={{color:YELL}}>${a.curRate.toLocaleString()}</strong>, you need <strong style={{color:'#f87171'}}>{a.dealsAtCur} deals/month</strong> to hit $45K/year.
              {a.dealsDiff > 0 && <> Raising to <strong style={{color:BLUE}}>${a.transRate.toLocaleString()}</strong> reduces that to <strong style={{color:'#96C9AA'}}>{a.dealsAtTrans} deal{a.dealsAtTrans!==1?'s':''}/month</strong> — saving you {a.dealsDiff} deal{a.dealsDiff!==1?'s':''}/month in required volume.</>}
            </div>
          </div>

          {/* Signal 6 — Rate tiers + pushback */}
          <div style={{ background:`${OCEAN}33`,borderRadius:8,padding:10 }}>
            <div style={{ fontSize:10,color:BLUE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:8,fontWeight:700 }}>🎚 Signal 6 — Recommended Rate Tiers</div>
            <div style={{ display:'grid',gridTemplateColumns:'repeat(3, 1fr)',gap:8,marginBottom:10 }}>
              {[
                ['Current',YELL,a.curRate,'Where you are now'],
                ['Transition',BLUE,a.transRate,'Test on next 2–3 pitches'],
                ['Market',  '#96C9AA',a.nicheCeil||a.transRate,'Niche ceiling for your size'],
              ].map(([lbl,clr,val,sub]) => (
                <div key={lbl} style={{ textAlign:'center',background:'#FAF7EC',borderRadius:8,padding:'10px 8px',border:`1px solid ${clr}33` }}>
                  <div style={{ fontSize:9,color:clr,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:4,fontWeight:700 }}>{lbl}</div>
                  <div style={{ fontSize:18,fontWeight:900,color:clr }}>${(val||0).toLocaleString()}</div>
                  <div style={{ fontSize:9,color:SLATE,marginTop:3,lineHeight:1.3 }}>{sub}</div>
                </div>
              ))}
            </div>
            {a.pctInc > 0.5 && (
              <div style={{ fontSize:11,color:YELL,padding:'8px 10px',background:`${YELL}18`,borderRadius:6,lineHeight:1.5 }}>
                ⚠️ This is a significant jump ({Math.round(a.pctInc*100)}% increase). Consider testing the transition rate on your next 2–3 pitches before moving to market rate. For context, typical {a.platform} brand budgets for creators your size range ${(a.nicheFloor||a.curRate).toLocaleString()}–${(a.nicheCeil||a.transRate).toLocaleString()}.
              </div>
            )}
          </div>

          {/* Actions */}
          <div style={{ display:'flex',gap:8,paddingTop:4 }}>
            <button onClick={()=>onUpdate(a.id, a.transRate)} style={{ flex:1,background:BLUE,color:TEXT,border:'none',borderRadius:8,padding:'10px',fontWeight:800,fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>
              Update to ${a.transRate.toLocaleString()} (transition)
            </button>
            <button onClick={()=>onDismiss(a.id)} style={{ background:'#FFFFFF',color:'#6E6E6E',border:`1px solid ${BDR}`,borderRadius:8,padding:'10px 14px',fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


function ProposalsTab({ crm, setDeals, setCrm, deals, igFollowers, ttFollowers, ytSubs, ytAnalytics, igAnalytics, ttAnalytics, showToast, isMobile }) {
  const today = new Date().toISOString().split('T')[0];
  const [hdr, setHdr] = useState({ campaign:'', brand:'', contact:'', email:'', date:today });
  const updH = (k,v) => setHdr(p=>({...p,[k]:v}));

  const [rates, setRates] = useState(() => load('pf_prop_rates', DEFAULT_PROPOSAL_RATES));
  const [rateTs, setRateTs] = useState(() => load('pf_prop_rate_ts', {}));
  const [editingRC, setEditingRC] = useState(false);

  const [sel, setSel] = useState({});
  const toggleSel = id => setSel(p=>({...p,[id]:{checked:!p[id]?.checked, qty:p[id]?.qty||1}}));
  const setQty = (id,q) => setSel(p=>({...p,[id]:{...p[id],checked:true,qty:Math.max(1,parseInt(q)||1)}}));

  const [usageOn, setUsageOn] = useState(false);
  const [usageMode, setUsageMode] = useState('30');
  const [usageCustom, setUsageCustom] = useState('');
  const [exclOn, setExclOn] = useState(false);
  const [exclMode, setExclMode] = useState('30');
  const [exclCustom, setExclCustom] = useState('');
  const [libFlat, setLibFlat] = useState(false);
  const [addOnsOpen, setAddOnsOpen] = useState(true);

  const [discVal, setDiscVal] = useState('');
  const [discType, setDiscType] = useState('percent');

  const [showProposal, setShowProposal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [snapping, setSnapping] = useState(false);
  const proposalRef = useRef(null);

  const downloadSnapshot = async () => {
    if (!proposalRef.current) return;
    setSnapping(true);
    try {
      const el = proposalRef.current;
      const canvas = await html2canvas(el, {
        backgroundColor: '#0e1e28',
        scale: 2,
        useCORS: true,
        logging: false,
        onclone: doc => {
          // Give the cloned element a clean padding so nothing clips
          const clone = doc.querySelector('[data-proposal-snapshot]');
          if (clone) clone.style.padding = '32px';
        },
      });
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `RGG-Proposal-${(hdr.brand||'Draft').replace(/\s+/g,'-')}-${hdr.date||'today'}.png`;
      a.click();
      showToast('Proposal image downloaded!');
    } catch (e) {
      showToast('Snapshot failed — try again');
    } finally {
      setSnapping(false);
    }
  };

  // ── Client-facing proposal export (new RGG brand template) ──
  const buildClientProposalData = () => {
    if (!hdr.brand || !hdr.brand.trim()) {
      showToast('Add a brand name first — select a deal or type one in.');
      return null;
    }
    const deliverables = DELIVERABLES_DEF
      .filter(d => sel[d.id]?.checked && d.platform !== 'Add-ons')
      .map(d => {
        const qty = sel[d.id]?.qty || 1;
        const rate = rates[d.id] || d.defaultRate;
        return {
          name: clientDeliverableName(d),
          desc: clientDeliverableDesc(d, qty),
          price: rate * qty,
          iconSvg: clientPlatformIcon(d),
        };
      });
    if (!deliverables.length) {
      showToast('Select at least one deliverable first.');
      return null;
    }
    const addons = [];
    if (usageOn && usageFee > 0) {
      const term = usageMode === 'perpetuity' ? 'in perpetuity' : usageMode === 'custom' ? `${usageCustom} days` : `${usageMode} days`;
      addons.push({ name:'usage rights', desc:`${term}`, price:usageFee, iconSvg:LUCIDE_SVGS.camera });
    }
    if (exclOn && exclFee > 0) {
      const term = exclMode === 'custom' ? `${exclCustom} days` : `${exclMode} days`;
      addons.push({ name:'exclusivity', desc:`${term}`, price:exclFee, iconSvg:LUCIDE_SVGS.plus_circle });
    }
    if (libFlat) {
      addons.push({ name:'link in bio', desc:'24hr', price:150, iconSvg:LUCIDE_SVGS.plus_circle });
    }
    const dateStr = new Date(hdr.date + 'T00:00:00').toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' });
    const propNum = String(Date.now()).slice(-4);
    return {
      brand: hdr.brand, date: dateStr, number: propNum,
      deliverables, addons,
      paymentTerms: 'net 30',
      contactEmail: 'partnerships@paulferrantepartners.com',
      handles: '@_paul_ferrante_ · @paul_ferrante',
      personalityLine: "let's make something people actually watch.",
    };
  };

  const downloadProposalPDF = () => {
    const data = buildClientProposalData();
    if (!data) return;
    try {
      const html = generateClientProposalHTML(data);
      const w = window.open('', '_blank');
      if (!w) { showToast('Allow popups to download the PDF.'); return; }
      w.document.write(html);
      w.document.close();
      w.document.title = `RGG-Proposal-${data.brand.replace(/\s+/g,'-')}-${hdr.date}`;
      // Let fonts load, then trigger print dialog for Save as PDF
      setTimeout(() => { w.focus(); w.print(); }, 800);
      showToast('Proposal opened — choose "Save as PDF" in the print dialog.');
    } catch (e) {
      showToast('PDF export failed — try again');
    }
  };

  const downloadProposalPNG = async () => {
    const data = buildClientProposalData();
    if (!data) return;
    setSnapping(true);
    try {
      const html = generateClientProposalHTML(data);
      // Render in hidden iframe, then capture at 3x
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:816px;height:1056px;border:0;';
      document.body.appendChild(iframe);
      iframe.contentDocument.write(html);
      iframe.contentDocument.close();
      await new Promise(r => setTimeout(r, 1200)); // let fonts render
      const pageEl = iframe.contentDocument.querySelector('.page');
      const canvas = await html2canvas(pageEl, {
        backgroundColor: '#E1D9AE',
        scale: 3,
        useCORS: true,
        logging: false,
        width: 816, height: 1056,
      });
      document.body.removeChild(iframe);
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `RGG-Proposal-${data.brand.replace(/\s+/g,'-')}-${hdr.date}-3x.png`;
      a.click();
      showToast('Proposal PNG (3x) downloaded!');
    } catch (e) {
      showToast('PNG export failed — try again');
    } finally {
      setSnapping(false);
    }
  };

  const [dealForm, setDealForm] = useState(null);
  const [dealSaved, setDealSaved] = useState(false);

  const [crmStatus, setCrmStatus] = useState(null);
  const [crmFound, setCrmFound] = useState(null);
  const [showCrmAdd, setShowCrmAdd] = useState(false);
  const [crmBuf2, setCrmBuf2] = useState({});

  const [savedPkgs, setSavedPkgs] = useState(() => load('pf_saved_pkgs', []));
  const [showSavePkg, setShowSavePkg] = useState(false);
  const [pkgName, setPkgName] = useState('');

  const [bundleHint, setBundleHint] = useState(null);
  const [dismissedHint, setDismissedHint] = useState(null);
  const [dismissedAlerts, setDismissedAlerts] = useState(() => load('pf_dismissed_rate_alerts', []));

  // ── Proposal drafts & templates (whole-form snapshots) ───────────
  const [drafts, setDrafts] = useState(() => load('pf_prop_drafts', []));
  const [templates, setTemplates] = useState(() => load('pf_prop_templates', []));
  const [draftName, setDraftName] = useState('');
  const [showDraftBox, setShowDraftBox] = useState(false);
  // ── Client-facing preview modal ─────────────────────────────────
  const [showPreview, setShowPreview] = useState(false);

  // ── Calculations ─────────────────────────────────────────────
  const delivSub = DELIVERABLES_DEF.reduce((s,d) => {
    const v = sel[d.id]; return v?.checked ? s + (rates[d.id]||d.defaultRate)*(v.qty||1) : s;
  }, 0);

  const usageDays = usageMode === 'perpetuity' ? 99999 : usageMode === 'custom' ? (parseInt(usageCustom)||0) : parseInt(usageMode);
  const usagePct  = usageOn ? (usageMode === 'perpetuity' ? 300 : calcUsagePct(usageDays)) : 0;
  const usageFee  = Math.round(delivSub * usagePct / 100);

  const exclDays = exclMode === 'custom' ? (parseInt(exclCustom)||0) : parseInt(exclMode);
  const exclPct  = exclOn ? calcExclPct(exclDays) : 0;
  const exclFee  = Math.round(delivSub * exclPct / 100);

  const libFee = libFlat ? 150 : 0;
  const totalWithAddons = delivSub + usageFee + exclFee + libFee;

  const discAmt = discVal
    ? discType === 'percent' ? Math.round(totalWithAddons * (parseFloat(discVal)||0) / 100)
    : parseFloat(discVal)||0
    : 0;

  const clientCost = Math.max(0, totalWithAddons - discAmt);

  // Bundle suggestion
  useEffect(() => {
    const checkedIds = Object.entries(sel).filter(([,v])=>v?.checked).map(([k])=>k).sort().join(',');
    if (!checkedIds) { setBundleHint(null); return; }
    for (const b of PROPOSAL_BUNDLES) {
      const bIds = Object.keys(b.deliverables).sort().join(',');
      if (bIds === checkedIds && clientCost > b.clientCost) {
        if (dismissedHint !== b.id) setBundleHint({ bundle:b, save: Math.round(clientCost - b.clientCost) });
        return;
      }
    }
    setBundleHint(null);
  }, [sel, clientCost, dismissedHint]);

  // Rate alerts — 6-signal logic
  const [showEmailCopied, setShowEmailCopied] = useState(false);

  const rateAlerts = computeRateAlerts({ rates, deals, igFollowers, ttFollowers, ytSubs, ytAnalytics, igAnalytics, ttAnalytics, dismissedAlerts });

  const dismissAlert = id => {
    const u = [...dismissedAlerts, id];
    setDismissedAlerts(u);
    localStorage.setItem('pf_dismissed_rate_alerts', JSON.stringify(u));
  };

  const updateRateFromAlert = (id, val) => {
    updateRate(id, val);
    showToast('Rate updated to $' + val.toLocaleString() + '!');
  };

  const copyRateHealthEmail = () => {
    if (!rateAlerts.length) return;
    const lines = [
      'Subject: RGG Media Rate Card Health Review', '',
      'Hi Paul,', '',
      "Here's your monthly rate card health summary. The following deliverables are flagged for review:", '',
    ];
    rateAlerts.forEach((a, i) => {
      lines.push((i+1) + '. ' + a.name);
      lines.push('   Current: $' + a.curRate.toLocaleString() + ' → Transition: $' + a.transRate.toLocaleString() + ' → Market: $' + ((a.nicheCeil||a.transRate)).toLocaleString());
      if (a.belowHist) lines.push('   ⚠ Below your historical close rate of $' + a.hist.toLocaleString());
      if (a.bmCPM) lines.push('   Implied CPM at current rate: $' + a.impliedCPM + ' (benchmark $' + a.bmCPM.min + '–$' + a.bmCPM.max + ')');
      lines.push('   Goal impact: ' + a.dealsAtCur + ' deals/month now → ' + a.dealsAtTrans + ' at transition rate');
      lines.push('   Pushback risk: ' + a.pushback);
      lines.push('');
    });
    lines.push('Review at: https://paulferrante-dashboard-deploy.vercel.app');
    lines.push('', '— RGG Media Rate Health Monitor');
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setShowEmailCopied(true);
      setTimeout(() => setShowEmailCopied(false), 3000);
      showToast('Email summary copied!');
    });
  };

  // Apply bundle
  const applyBundle = b => {
    setSel(b.deliverables);
    if (b.addOns?.usageEnabled) { setUsageOn(true); setUsageMode(b.addOns.usageMode||'30'); }
    const sub = Object.entries(b.deliverables).reduce((s,[id,v]) => {
      const def = DELIVERABLES_DEF.find(d=>d.id===id);
      return s + (rates[id]||def?.defaultRate||0) * (v.qty||1);
    }, 0);
    const uFee = b.addOns?.usageEnabled ? Math.round(sub * 0.5) : 0;
    const diff = (sub + uFee) - b.clientCost;
    if (diff > 0) { setDiscVal(String(diff)); setDiscType('flat'); }
    else { setDiscVal(''); }
  };

  const savePackage = () => {
    if (!pkgName.trim()) return;
    const pkg = { id:Date.now(), emoji:'📦', name:pkgName.trim(), standardValue:totalWithAddons,
      clientCost, savings:discAmt, deliverables:{...sel},
      addOns:{usageOn,usageMode,exclOn,exclMode,libFlat}, discount:{discVal,discType} };
    const u = [...savedPkgs, pkg];
    setSavedPkgs(u); localStorage.setItem('pf_saved_pkgs', JSON.stringify(u));
    setShowSavePkg(false); setPkgName(''); showToast('Package saved!');
  };

  const updateRate = (id, val) => {
    const nr = {...rates, [id]: parseFloat(val)||0};
    const nt = {...rateTs, [id]: new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})};
    setRates(nr); setRateTs(nt);
    localStorage.setItem('pf_prop_rates', JSON.stringify(nr));
    localStorage.setItem('pf_prop_rate_ts', JSON.stringify(nt));
  };

  const openDealSave = () => {
    if (!showProposal) return;
    const platforms = [...new Set(DELIVERABLES_DEF.filter(d=>sel[d.id]?.checked).map(d=>d.platform))].join('/');
    const delSummary = DELIVERABLES_DEF.filter(d=>sel[d.id]?.checked)
      .map(d=>{ const s=sel[d.id]; return s.qty>1?`${s.qty}x ${d.name}`:d.name; }).join(', ');
    if (hdr.brand) {
      const found = crm.find(c=>c.b?.toLowerCase()===hdr.brand.toLowerCase());
      if (found) { setCrmStatus('found'); setCrmFound(found); }
      else setCrmStatus('not_found');
    }
    setDealForm({ b:hdr.brand||'', v:clientCost, p:platforms, del:delSummary, d:'TBC', s:'Pitching', col:'#9BBFCF', nextStep:'', remindDate:'' });
    setDealSaved(false);
  };

  const confirmDeal = () => {
    if (!dealForm) return;
    setDeals(prev=>[...prev, { ...dealForm, id:Date.now(), v:parseFloat(dealForm.v)||0 }]);
    setDealForm(null); setDealSaved(true); showToast('Deal added to pipeline!');
  };

  // ── Convert an accepted proposal straight into a deal ───────────
  const convertToDeal = () => {
    if (!showProposal) return;
    const platforms = [...new Set(DELIVERABLES_DEF.filter(d=>sel[d.id]?.checked).map(d=>d.platform))].join('/');
    const delSummary = DELIVERABLES_DEF.filter(d=>sel[d.id]?.checked)
      .map(d=>{ const s=sel[d.id]; return s.qty>1?`${s.qty}x ${d.name}`:d.name; }).join(', ');
    const deal = { ...EMPTY_DEAL, id:Date.now(), b:hdr.brand||hdr.campaign||'untitled proposal', v:clientCost,
      p:platforms||'TikTok', del:delSummary, s:'Awaiting Approval',
      nextStep:'proposal accepted, confirm deliverables and send contract', remindDate:'' };
    setDeals(prev=>[...prev, deal]);
    setDealSaved(true); showToast('Proposal converted to deal, awaiting approval');
  };

  // ── Drafts & templates: snapshot / restore the whole form ────────
  const formSnapshot = () => ({ hdr:{...hdr}, sel:JSON.parse(JSON.stringify(sel)),
    usageOn, usageMode, usageCustom, exclOn, exclMode, exclCustom, libFlat, discVal, discType });
  const applySnapshot = s => {
    if (!s) return;
    if (s.hdr) setHdr({ campaign:'', brand:'', contact:'', email:'', date:today, ...s.hdr });
    if (s.sel) setSel(s.sel);
    setUsageOn(!!s.usageOn); setUsageMode(s.usageMode||'30'); setUsageCustom(s.usageCustom||'');
    setExclOn(!!s.exclOn);   setExclMode(s.exclMode||'30');   setExclCustom(s.exclCustom||'');
    setLibFlat(!!s.libFlat); setDiscVal(s.discVal||'');      setDiscType(s.discType||'percent');
    setShowProposal(false); setDealSaved(false);
  };
  const persistDrafts = u => { setDrafts(u); save('pf_prop_drafts', u); };
  const persistTemplates = u => { setTemplates(u); save('pf_prop_templates', u); };
  const saveDraft = () => {
    const d = { id:Date.now(), name:draftName.trim()||'untitled draft',
      savedAt:new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'}), state:formSnapshot() };
    persistDrafts([d, ...drafts]); setDraftName(''); setShowDraftBox(false); showToast('Draft saved');
  };
  const saveTemplate = () => {
    const t = { id:Date.now(), name:draftName.trim()||'untitled template', state:formSnapshot() };
    persistTemplates([t, ...templates]); setDraftName(''); setShowDraftBox(false); showToast('Template saved');
  };
  const deleteDraft = id => persistDrafts(drafts.filter(d => d.id !== id));
  const deleteTemplate = id => persistTemplates(templates.filter(t => t.id !== id));

  const confirmCrmAdd = () => {
    const id = Date.now();
    const entry = { id, b:hdr.brand||crmBuf2.b||'', n:hdr.contact||'—', e:hdr.email||crmBuf2.e||'',
      s:crmBuf2.s||'Warm Lead', type:crmBuf2.type||'Brand Direct', country:crmBuf2.country||'United States',
      niche:[], paidDeal:false, dealValue:clientCost||0,
      lastDate:new Date().toISOString().slice(0,10),
      last:new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),
      note:`Added from proposal: ${hdr.campaign||'—'}`,brands:hdr.brand||'' };
    setCrm(p=>[...p, entry]);
    localStorage.setItem('pf_crm', JSON.stringify([...crm, entry]));
    setShowCrmAdd(false); setCrmStatus(null); showToast('Added to CRM!');
  };

  const copyEmail = () => {
    const fmtMoney = n => '$' + Math.round(n).toLocaleString();
    const lines = [
      `PROPOSAL: ${hdr.campaign||'Creator Partnership'}`,
      `Brand: ${hdr.brand||'—'}`,
      `Contact: ${hdr.contact||'—'}${hdr.email ? ' <'+hdr.email+'>' : ''}`,
      `Date: ${new Date(hdr.date+'T00:00:00').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}`,
      '', '─── DELIVERABLES ────────────────────────────────────',
    ];
    for (const platform of ['TikTok','Instagram','YouTube','UGC']) {
      const items = DELIVERABLES_DEF.filter(d=>sel[d.id]?.checked && d.platform===platform);
      if (!items.length) continue;
      lines.push('', platform.toUpperCase());
      items.forEach(d => {
        const s=sel[d.id], rate=rates[d.id]||d.defaultRate;
        lines.push(`  ${d.name}${s.qty>1?` ×${s.qty}`:''}  ·  ${fmtMoney(rate)} each  =  ${fmtMoney(rate*s.qty)}`);
      });
    }
    lines.push('', '─── ADD-ONS ─────────────────────────────────────────');
    if (usageOn) { const lbl = usageMode==='perpetuity'?'In Perpetuity':usageMode==='custom'?`${usageCustom} days`:usageMode+' days'; lines.push(`  Usage Rights (${lbl})  ·  ${fmtMoney(usageFee)}`); }
    if (exclOn) { const lbl = exclMode==='custom'?`${exclCustom} days`:exclMode+' days'; lines.push(`  Exclusivity (${lbl})  ·  ${fmtMoney(exclFee)}`); }
    if (libFlat) lines.push('  Link in Bio 24hr (flat)  ·  $150');
    if (!usageOn && !exclOn && !libFlat) lines.push('  None');
    lines.push('', '─── PRICING ─────────────────────────────────────────',
      `  Deliverables Subtotal:     ${fmtMoney(delivSub)}`);
    if (usageFee) lines.push(`  Usage Rights:             ${fmtMoney(usageFee)}`);
    if (exclFee) lines.push(`  Exclusivity:              ${fmtMoney(exclFee)}`);
    if (libFee) lines.push('  Link in Bio (flat):       $150');
    if (discAmt) lines.push(`  Discount${discType==='percent'?` (${discVal}%)`:' (flat)'}:        -${fmtMoney(discAmt)}`);
    lines.push('', `  Standard Value:   ${fmtMoney(totalWithAddons)}`, `  YOUR INVESTMENT: ${fmtMoney(clientCost)}`);
    if (discAmt > 0) lines.push(`  You Save:        ${fmtMoney(discAmt)}`);
    lines.push('', 'Rates based on current RGG Media rate card. Valid for 14 days.', '', '— Paul Ferrante | RGG Media');
    navigator.clipboard.writeText(lines.join('\n')).then(() => { setCopied(true); setTimeout(()=>setCopied(false),2500); showToast('Copied!'); });
  };

  // ── Styles ────────────────────────────────────────────────────
  const INP = { width:'100%',background:'#FAF7EC',border:`1px solid ${BDR}`,borderRadius:8,padding:'9px 12px',color:TEXT,fontSize:13,fontFamily:'inherit',outline:'none' };
  const BTN_BLUE = { background:BLUE,color:TEXT,border:'none',borderRadius:10,padding:'12px 20px',fontWeight:800,fontSize:13,cursor:'pointer',fontFamily:'inherit' };
  const BTN_GHOST = { background:'#FFFFFF',color:'#6E6E6E',border:`1px solid ${BDR}`,borderRadius:10,padding:'10px 16px',fontWeight:600,fontSize:12,cursor:'pointer',fontFamily:'inherit' };
  const SECTION_HDR = { fontSize:13,color:'#0F4C5C',textTransform:'uppercase',letterSpacing:'2px',marginBottom:14,fontWeight:700 };
  const PLAT_COLORS = { TikTok:'#69C9D0', Instagram:'#C13584', YouTube:'#FF0000', UGC:YELL };

  const allBundles = [...PROPOSAL_BUNDLES, ...savedPkgs];
  const checkedItems = DELIVERABLES_DEF.filter(d=>sel[d.id]?.checked);

  return (
    <div style={{ display:'flex', flexDirection:isMobile?'column':'row', gap:isMobile?16:20, alignItems:'flex-start' }}>

      {/* ── Main column ─────────────────────────────────────────── */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', gap:16, minWidth:0 }}>

        {/* Rate Alerts Banner */}
        {rateAlerts.length > 0 && (
          <div style={{ background:'#FFFFFF',border:`1px solid ${BDR}`,borderRadius:16,padding:24,boxShadow:'0 2px 12px rgba(15,76,92,0.08)' }}>
            <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12 }}>
              <div>
                <div style={{ fontSize:14,fontWeight:800,color:'#0F4C5C' }}>📈 Rate Card Alert — {rateAlerts.length} deliverable{rateAlerts.length>1?'s':''} flagged</div>
                <div style={{ fontSize:10,color:SLATE,marginTop:2 }}>Click any row to see the full 6-signal breakdown · Travel/lifestyle niche premium applied</div>
              </div>
              <button onClick={copyRateHealthEmail} style={{ ...BTN_GHOST,fontSize:10,padding:'6px 12px',flexShrink:0 }}>
                {showEmailCopied?'✓ Copied!':'📋 Copy Email Summary'}
              </button>
            </div>
            {rateAlerts.map(a => (
              <RateAlertPanel key={a.id} alert={a}
                onUpdate={updateRateFromAlert}
                onDismiss={dismissAlert}
                isMobile={isMobile} />
            ))}
          </div>
        )}

        {/* Section 1 — Header */}
        <Card>
          <div style={SECTION_HDR}>Proposal Details</div>
          <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':'1fr 1fr',gap:10 }}>
            {[['campaign','Campaign / Proposal Name'],['brand','Brand / Agency Name'],['contact','Contact Name'],['email','Contact Email']].map(([k,lbl]) => (
              <div key={k}>
                <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:5 }}>{lbl}</div>
                <input value={hdr[k]} onChange={e=>updH(k,e.target.value)} placeholder={lbl} style={INP} />
              </div>
            ))}
            <div>
              <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:5 }}>Proposal Date</div>
              <input type="date" value={hdr.date} onChange={e=>updH('date',e.target.value)} style={{ ...INP,colorScheme:'light',cursor:'pointer' }} />
            </div>
          </div>
        </Card>

        {/* Drafts & Templates — snapshot the whole form */}
        <Card>
          <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14 }}>
            <div style={SECTION_HDR}>Drafts & Templates</div>
            <button onClick={()=>setShowDraftBox(p=>!p)} style={{ ...BTN_GHOST,fontSize:10,padding:'5px 12px' }}>💾 Save current</button>
          </div>
          {showDraftBox && (
            <div style={{ display:'flex',gap:8,marginBottom:14,flexWrap:'wrap' }}>
              <input value={draftName} onChange={e=>setDraftName(e.target.value)} placeholder="name it…" style={{ ...INP,flex:'1 1 140px' }}
                onKeyDown={e=>{ if(e.key==='Enter') saveDraft(); }} />
              <button onClick={saveDraft} style={{ ...BTN_BLUE,padding:'9px 14px' }}>save draft</button>
              <button onClick={saveTemplate} style={{ ...BTN_GHOST,padding:'9px 14px' }}>save as template</button>
            </div>
          )}
          {drafts.length > 0 && (
            <div style={{ marginBottom:templates.length ? 12 : 0 }}>
              <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:6,fontWeight:700 }}>drafts</div>
              {drafts.map(d => (
                <div key={d.id} style={{ display:'flex',alignItems:'center',gap:8,padding:'6px 0',borderBottom:`1px solid ${BDR}22` }}>
                  <div style={{ flex:1,fontSize:12,fontWeight:600 }}>{d.name}
                    <span style={{ color:SLATE,fontWeight:400,fontSize:10 }}> · saved {d.savedAt}</span></div>
                  <button onClick={()=>{ applySnapshot(d.state); showToast(`Draft "${d.name}" loaded`); }} style={{ ...BTN_GHOST,fontSize:10,padding:'4px 10px' }}>load</button>
                  <button onClick={()=>deleteDraft(d.id)} style={{ ...BTN_GHOST,fontSize:10,padding:'4px 8px' }}>✕</button>
                </div>
              ))}
            </div>
          )}
          {templates.length > 0 && (
            <div>
              <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:6,fontWeight:700 }}>templates</div>
              {templates.map(t => (
                <div key={t.id} style={{ display:'flex',alignItems:'center',gap:8,padding:'6px 0',borderBottom:`1px solid ${BDR}22` }}>
                  <div style={{ flex:1,fontSize:12,fontWeight:600 }}>{t.name}</div>
                  <button onClick={()=>{ applySnapshot(t.state); showToast(`Template "${t.name}" loaded`); }} style={{ ...BTN_GHOST,fontSize:10,padding:'4px 10px' }}>load</button>
                  <button onClick={()=>deleteTemplate(t.id)} style={{ ...BTN_GHOST,fontSize:10,padding:'4px 8px' }}>✕</button>
                </div>
              ))}
            </div>
          )}
          {drafts.length === 0 && templates.length === 0 && !showDraftBox && (
            <div style={{ fontSize:11,color:SLATE,lineHeight:1.6 }}>
              save the current form as a draft to pick it up later, or as a template to reuse the same setup on new proposals.
            </div>
          )}
        </Card>

        {/* Section 3 — Bundles (above deliverables for UX) */}
        <Card>
          <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14 }}>
            <div style={SECTION_HDR}>Quick-Select Packages</div>
            {checkedItems.length > 0 && <button onClick={()=>setShowSavePkg(true)} style={{ ...BTN_GHOST,fontSize:10,padding:'5px 10px' }}>💾 Save as Package</button>}
          </div>
          {showSavePkg && (
            <div style={{ display:'flex',gap:8,marginBottom:14,padding:10,background:'#FAF7EC',borderRadius:8,border:`1px solid ${OCEAN}55` }}>
              <input value={pkgName} onChange={e=>setPkgName(e.target.value)} placeholder="Package name…" style={{ ...INP,flex:1 }} onKeyDown={e=>{ if(e.key==='Enter')savePackage(); }} />
              <button onClick={savePackage} style={{ ...BTN_BLUE,padding:'9px 14px' }}>Save</button>
              <button onClick={()=>{setShowSavePkg(false);setPkgName('');}} style={{ ...BTN_GHOST,padding:'9px 10px' }}>✕</button>
            </div>
          )}
          <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':'repeat(3,1fr)',gap:16 }}>
            {allBundles.map(b => (
              <button key={b.id} onClick={()=>applyBundle(b)} style={{
                background:'#FFFFFF',border:`1px solid ${BDR}`,borderRadius:16,padding:'18px',boxShadow:'0 2px 12px rgba(15,76,92,0.08)',
                cursor:'pointer',fontFamily:'inherit',textAlign:'left',transition:'all 0.15s',
              }}
                onMouseEnter={e=>{e.currentTarget.style.background=`${OCEAN}88`;e.currentTarget.style.borderColor=BLUE;}}
                onMouseLeave={e=>{e.currentTarget.style.background=`${OCEAN}44`;e.currentTarget.style.borderColor=OCEAN;}}>
                <div style={{ fontSize:13,fontWeight:800,color:TEXT,marginBottom:3 }}>{b.emoji} {b.name}</div>
                <div style={{ fontSize:10,color:SLATE,marginBottom:6,lineHeight:1.4 }}>{b.description}</div>
                <div style={{ display:'flex',gap:12,fontSize:11 }}>
                  <span style={{ color:SLATE }}>Value: <span style={{color:TEXT}}>${(b.standardValue||0).toLocaleString()}</span></span>
                  <span style={{ color:BLUE }}>Cost: <strong>${(b.clientCost||0).toLocaleString()}</strong></span>
                  <span style={{ color:'#96C9AA' }}>Save ${(b.savings||0).toLocaleString()}</span>
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Bundle suggestion banner */}
        {bundleHint && (
          <div style={{ background:`#96C9AA22`,border:`1px solid #96C9AA55`,borderRadius:10,padding:'10px 14px',display:'flex',alignItems:'center',gap:10 }}>
            <div style={{ fontSize:12,flex:1,color:'#6E6E6E' }}>
              💡 This looks like <strong style={{color:BLUE}}>{bundleHint.bundle.name}</strong> — switch to that package and save <strong style={{color:'#96C9AA'}}>${bundleHint.save.toLocaleString()}</strong>
            </div>
            <button onClick={()=>applyBundle(bundleHint.bundle)} style={{ ...BTN_BLUE,padding:'6px 12px',fontSize:11 }}>Switch</button>
            <button onClick={()=>setDismissedHint(bundleHint.bundle.id)} style={{ ...BTN_GHOST,padding:'6px 8px',fontSize:11 }}>✕</button>
          </div>
        )}

        {/* Section 2 — Deliverable Selector */}
        <Card>
          <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14 }}>
            <div style={SECTION_HDR}>Deliverables</div>
            <button onClick={()=>setEditingRC(p=>!p)} style={{ ...BTN_GHOST,fontSize:10,padding:'5px 12px',borderColor:editingRC?BLUE:BDR,color:editingRC?BLUE:'#888' }}>
              {editingRC ? '🔒 Lock Rate Card' : '✏️ Edit Rate Card'}
            </button>
          </div>
          <div style={{ fontSize:11,color:SLATE,lineHeight:1.6,background:`${OCEAN}22`,borderRadius:8,padding:'10px 12px',marginBottom:16 }}>
            <strong style={{ color:BLUE }}>how transition pricing works:</strong> when a rate sits 15%+ below the market
            floor for your audience size, the rate alert suggests a transition rate, the midpoint between your current rate
            and the niche-adjusted floor (benchmark × 1.3 travel/lifestyle premium). test the transition rate on your next
            2–3 pitches, then move to the full market rate once brands accept it.
          </div>
          {['TikTok','Instagram','YouTube','UGC'].map(platform => {
            const items = DELIVERABLES_DEF.filter(d=>d.platform===platform);
            return (
              <div key={platform} style={{ marginBottom:16 }}>
                <div style={{ fontSize:10,fontWeight:800,color:PLAT_COLORS[platform]||BLUE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:8,paddingBottom:4,borderBottom:`1px solid ${OCEAN}33` }}>{platform}</div>
                {items.map(d => {
                  const checked = !!sel[d.id]?.checked;
                  const qty = sel[d.id]?.qty || 1;
                  const rate = rates[d.id] || d.defaultRate;
                  return (
                    <div key={d.id} style={{ display:'grid',gridTemplateColumns:'18px 1fr 120px 80px',alignItems:'center',gap:10,padding:'10px 4px',borderBottom:`1px solid ${BDR}22` }}>
                      <input type="checkbox" checked={checked} onChange={()=>toggleSel(d.id)} style={{ width:14,height:14,cursor:'pointer',accentColor:BLUE }} />
                      <div style={{ fontSize:12,color:checked?'#fff':'#888',fontWeight:checked?600:400 }}>{d.name}</div>
                      <div style={{ textAlign:'right' }}>
                        {editingRC ? (
                          <div>
                            <input type="number" value={rate} onChange={e=>updateRate(d.id,e.target.value)}
                              style={{ ...INP,padding:'4px 8px',fontSize:11,width:'100%',textAlign:'right' }} />
                            {rateTs[d.id] && <div style={{ fontSize:8,color:SLATE,marginTop:2 }}>Updated {rateTs[d.id]}</div>}
                          </div>
                        ) : (
                          <span style={{ fontSize:15,fontWeight:700,color:checked?'#0F4C5C':SLATE }}>${rate.toLocaleString()}</span>
                        )}
                      </div>
                      <div style={{ display:'flex',alignItems:'center',gap:4 }}>
                        {checked ? (
                          <>
                            <button onClick={()=>setQty(d.id,qty-1)} style={{ width:22,height:22,background:'#FFFFFF',border:`1px solid ${BDR}`,borderRadius:4,color:TEXT,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,lineHeight:1 }}>−</button>
                            <span style={{ fontSize:12,width:16,textAlign:'center' }}>{qty}</span>
                            <button onClick={()=>setQty(d.id,qty+1)} style={{ width:22,height:22,background:'#FFFFFF',border:`1px solid ${BDR}`,borderRadius:4,color:TEXT,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,lineHeight:1 }}>+</button>
                          </>
                        ) : <span style={{ fontSize:10,color:'#6E6E6E',marginLeft:4 }}>qty</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </Card>

        {/* Section 4 — Add-Ons */}
        <Card>
          <button onClick={()=>setAddOnsOpen(p=>!p)} style={{ background:'none',border:'none',cursor:'pointer',width:'100%',textAlign:'left',padding:0,fontFamily:'inherit' }}>
            <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between' }}>
              <div style={SECTION_HDR}>Add-Ons</div>
              <div style={{ fontSize:12,color:SLATE,marginBottom:14 }}>{addOnsOpen?'▲':'▼'}</div>
            </div>
          </button>
          {addOnsOpen && (
            <div style={{ display:'flex',flexDirection:'column',gap:14 }}>

              {/* Usage Rights */}
              <div style={{ background:`${OCEAN}22`,borderRadius:10,padding:14 }}>
                <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:usageOn?12:0 }}>
                  <input type="checkbox" checked={usageOn} onChange={e=>setUsageOn(e.target.checked)} style={{ accentColor:BLUE,cursor:'pointer' }} />
                  <div style={{ fontSize:13,fontWeight:700,flex:1 }}>Usage Rights</div>
                  {usageOn && delivSub > 0 && <div style={{ fontSize:13,color:YELL,fontWeight:700 }}>${usageFee.toLocaleString()} <span style={{ fontSize:10,color:SLATE }}>({Math.round(usagePct)}% of deliverables)</span></div>}
                </div>
                {usageOn && (
                  <div style={{ display:'flex',flexWrap:'wrap',gap:8 }}>
                    {[['30','30 days · 50%'],['90','90 days · 75%'],['180','6 months · 100%'],['365','12 months · 150%'],['perpetuity','In Perpetuity · 300%'],['custom','Custom']].map(([val,lbl]) => (
                      <button key={val} onClick={()=>setUsageMode(val)} style={{ background:usageMode===val?`${BLUE}22`:'#0d0d0d',border:`1px solid ${usageMode===val?BLUE:BDR}`,borderRadius:8,padding:'6px 12px',color:usageMode===val?BLUE:'#aaa',fontSize:11,cursor:'pointer',fontFamily:'inherit',fontWeight:usageMode===val?700:400 }}>{lbl}</button>
                    ))}
                    {usageMode === 'custom' && (
                      <div style={{ display:'flex',alignItems:'center',gap:8,width:'100%',marginTop:4 }}>
                        <input type="number" value={usageCustom} onChange={e=>setUsageCustom(e.target.value)} placeholder="Enter days" style={{ ...INP,width:120,fontSize:12 }} />
                        <span style={{ fontSize:11,color:SLATE }}>days → {Math.round(calcUsagePct(parseInt(usageCustom)||0))}% = ${Math.round(delivSub*(calcUsagePct(parseInt(usageCustom)||0)/100)).toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Exclusivity */}
              <div style={{ background:`${OCEAN}22`,borderRadius:10,padding:14 }}>
                <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:exclOn?12:0 }}>
                  <input type="checkbox" checked={exclOn} onChange={e=>setExclOn(e.target.checked)} style={{ accentColor:BLUE,cursor:'pointer' }} />
                  <div style={{ fontSize:13,fontWeight:700,flex:1 }}>Exclusivity</div>
                  {exclOn && delivSub > 0 && <div style={{ fontSize:13,color:YELL,fontWeight:700 }}>${exclFee.toLocaleString()} <span style={{ fontSize:10,color:SLATE }}>({Math.round(exclPct)}% of deliverables)</span></div>}
                </div>
                {exclOn && (
                  <div style={{ display:'flex',flexWrap:'wrap',gap:8 }}>
                    {[['30','30 days · 60%'],['60','60 days · 80%'],['90','90 days · 100%'],['custom','Custom']].map(([val,lbl]) => (
                      <button key={val} onClick={()=>setExclMode(val)} style={{ background:exclMode===val?`${BLUE}22`:'#0d0d0d',border:`1px solid ${exclMode===val?BLUE:BDR}`,borderRadius:8,padding:'6px 12px',color:exclMode===val?BLUE:'#aaa',fontSize:11,cursor:'pointer',fontFamily:'inherit',fontWeight:exclMode===val?700:400 }}>{lbl}</button>
                    ))}
                    {exclMode === 'custom' && (
                      <div style={{ display:'flex',alignItems:'center',gap:8,width:'100%',marginTop:4 }}>
                        <input type="number" value={exclCustom} onChange={e=>setExclCustom(e.target.value)} placeholder="Enter days" style={{ ...INP,width:120,fontSize:12 }} />
                        <span style={{ fontSize:11,color:SLATE }}>days → {Math.round(calcExclPct(parseInt(exclCustom)||0))}% = ${Math.round(delivSub*(calcExclPct(parseInt(exclCustom)||0)/100)).toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Link in Bio flat */}
              <div style={{ display:'flex',alignItems:'center',gap:10,padding:'10px 14px',background:`${OCEAN}22`,borderRadius:10 }}>
                <input type="checkbox" checked={libFlat} onChange={e=>setLibFlat(e.target.checked)} style={{ accentColor:BLUE,cursor:'pointer' }} />
                <div style={{ fontSize:13,fontWeight:700,flex:1 }}>Link in Bio – 24hr (flat fee)</div>
                <div style={{ fontSize:13,color:libFlat?YELL:SLATE,fontWeight:libFlat?700:400 }}>$150</div>
              </div>
            </div>
          )}
        </Card>

        {/* Section 5 — Discount */}
        <Card>
          <div style={SECTION_HDR}>Discount</div>
          <div style={{ display:'flex',gap:10,alignItems:'center' }}>
            <div style={{ display:'flex',background:'#FAF7EC',border:`1px solid ${BDR}`,borderRadius:8,overflow:'hidden' }}>
              {[['percent','%'],['flat','$']].map(([t,lbl]) => (
                <button key={t} onClick={()=>setDiscType(t)} style={{ padding:'9px 14px',border:'none',cursor:'pointer',fontFamily:'inherit',fontWeight:700,fontSize:12,background:discType===t?BLUE:'transparent',color:discType===t?'#FFFFFF':'#888',transition:'all 0.15s' }}>{lbl}</button>
              ))}
            </div>
            <input type="number" value={discVal} onChange={e=>setDiscVal(e.target.value)} placeholder={discType==='percent'?'e.g. 10':'e.g. 200'} style={{ ...INP,flex:1 }} />
            {discAmt > 0 && <div style={{ fontSize:13,color:'#96C9AA',fontWeight:700,whiteSpace:'nowrap' }}>−${discAmt.toLocaleString()}</div>}
          </div>
        </Card>

        {/* Section 7 — Generate */}
        <div style={{ display:'flex',gap:10 }}>
          <button onClick={()=>{ if(delivSub===0){showToast('Select at least one deliverable first');return;} setShowProposal(true); }} style={{ background:'#0F4C5C',color:'#FFFFFF',border:'none',borderRadius:12,padding:'16px',fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:'inherit',flex:1 }}>
            ✦ Generate Proposal
          </button>
          {showProposal && (
            <button onClick={()=>setShowProposal(false)} style={{ ...BTN_GHOST,padding:'14px 16px' }}>Reset</button>
          )}
        </div>

        {/* Proposal Output */}
        {showProposal && (
          <div style={{ background:`#0e1e28`,border:`1px solid ${BLUE}44`,borderRadius:16,overflow:'hidden' }}>
          <div ref={proposalRef} data-proposal-snapshot style={{ padding:isMobile?16:28 }}>
            {/* Header */}
            <div style={{ borderBottom:`1px solid ${OCEAN}66`,paddingBottom:16,marginBottom:16 }}>
              <div style={{ fontSize:10,color:BLUE,textTransform:'uppercase',letterSpacing:'3px',marginBottom:6 }}>paulferrante · creator proposal</div>
              <div style={{ fontSize:20,fontWeight:900,marginBottom:4 }}>{hdr.campaign || 'Creator Partnership Proposal'}</div>
              <div style={{ fontSize:13,color:SLATE }}>
                {hdr.brand && <span style={{ color:YELL,fontWeight:700 }}>{hdr.brand}</span>}
                {hdr.contact && <span> · {hdr.contact}</span>}
                {hdr.email && <span> · {hdr.email}</span>}
                <span> · {new Date(hdr.date+'T00:00:00').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</span>
              </div>
            </div>

            {/* Deliverables breakdown */}
            {['TikTok','Instagram','YouTube','UGC'].map(platform => {
              const items = DELIVERABLES_DEF.filter(d=>sel[d.id]?.checked && d.platform===platform);
              if (!items.length) return null;
              return (
                <div key={platform} style={{ marginBottom:16 }}>
                  <div style={{ fontSize:10,fontWeight:800,color:PLAT_COLORS[platform],textTransform:'uppercase',letterSpacing:'2px',marginBottom:8 }}>{platform}</div>
                  {items.map(d => {
                    const s=sel[d.id], rate=rates[d.id]||d.defaultRate;
                    return (
                      <div key={d.id} style={{ display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:`1px solid ${BDR}22`,fontSize:12 }}>
                        <span style={{ color:'#6E6E6E' }}>{d.name}{s.qty>1?<span style={{color:SLATE}}> ×{s.qty}</span>:''}</span>
                        <div style={{ display:'flex',gap:16,textAlign:'right' }}>
                          <span style={{ color:SLATE }}>${rate.toLocaleString()}{s.qty>1?` ×${s.qty}`:''}</span>
                          <span style={{ color:YELL,fontWeight:700,minWidth:60 }}>${(rate*s.qty).toLocaleString()}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {/* Add-ons */}
            {(usageOn || exclOn || libFlat) && (
              <div style={{ marginBottom:16 }}>
                <div style={{ fontSize:10,fontWeight:800,color:BLUE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:8 }}>Add-Ons</div>
                {usageOn && <div style={{ display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:`1px solid ${BDR}22`,fontSize:12 }}>
                  <span style={{ color:'#6E6E6E' }}>Usage Rights ({usageMode==='perpetuity'?'In Perpetuity':usageMode==='custom'?`${usageCustom} days`:usageMode+' days'}) · {Math.round(usagePct)}%</span>
                  <span style={{ color:YELL,fontWeight:700 }}>${usageFee.toLocaleString()}</span>
                </div>}
                {exclOn && <div style={{ display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:`1px solid ${BDR}22`,fontSize:12 }}>
                  <span style={{ color:'#6E6E6E' }}>Exclusivity ({exclMode==='custom'?`${exclCustom} days`:exclMode+' days'}) · {Math.round(exclPct)}%</span>
                  <span style={{ color:YELL,fontWeight:700 }}>${exclFee.toLocaleString()}</span>
                </div>}
                {libFlat && <div style={{ display:'flex',justifyContent:'space-between',padding:'6px 0',fontSize:12 }}>
                  <span style={{ color:'#6E6E6E' }}>Link in Bio – 24hr (flat)</span>
                  <span style={{ color:YELL,fontWeight:700 }}>$150</span>
                </div>}
              </div>
            )}

            {/* Totals */}
            <div style={{ borderTop:`1px solid ${OCEAN}88`,paddingTop:16 }}>
              {[
                ['Deliverables Subtotal', delivSub, false],
                usageFee ? ['Usage Rights', usageFee, false] : null,
                exclFee  ? ['Exclusivity', exclFee, false] : null,
                libFee   ? ['Link in Bio (flat)', libFee, false] : null,
                discAmt  ? [`Discount${discType==='percent'?` (${discVal}%)`:' (flat)'}`, -discAmt, 'red'] : null,
              ].filter(Boolean).map(([label, val, color]) => (
                <div key={label} style={{ display:'flex',justifyContent:'space-between',padding:'4px 0',fontSize:12,color:color==='red'?'#96C9AA':SLATE }}>
                  <span>{label}</span><span>${Math.abs(val).toLocaleString()}{color==='red'?' saved':''}</span>
                </div>
              ))}
              <div style={{ display:'flex',justifyContent:'space-between',padding:'12px 0',borderTop:`1px solid ${OCEAN}55`,marginTop:8 }}>
                <div>
                  <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:2 }}>Standard Value</div>
                  <div style={{ fontSize:16,color:'#6E6E6E',textDecoration:discAmt>0?'line-through':'none' }}>${totalWithAddons.toLocaleString()}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:10,color:BLUE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:2 }}>Your Investment</div>
                  <div style={{ fontSize:26,fontWeight:900,color:TEXT }}>${clientCost.toLocaleString()}</div>
                  {discAmt > 0 && <div style={{ fontSize:11,color:'#96C9AA',fontWeight:700 }}>You save ${discAmt.toLocaleString()}</div>}
                </div>
              </div>
            </div>

            <div style={{ fontSize:10,color:SLATE,textAlign:'center',marginTop:8,marginBottom:20,fontStyle:'italic' }}>
              Rates based on current RGG Media rate card. Valid for 14 days.
            </div>

          </div>{/* end snapshot div */}

            {/* Actions — outside snapshot */}
            <div style={{ display:'flex',gap:10,flexWrap:'wrap',padding:'14px 16px',borderTop:`1px solid ${OCEAN}44` }}>
              <button onClick={downloadProposalPDF} disabled={snapping} style={{ ...BTN_BLUE,flex:1,opacity:snapping?0.7:1 }}>📄 Export PDF</button>
              <button onClick={downloadProposalPNG} disabled={snapping} style={{ ...BTN_BLUE,flex:1,opacity:snapping?0.7:1 }}>{snapping ? '⏳ Generating…' : '🖼️ Export PNG (3x)'}</button>
              <button onClick={downloadSnapshot} disabled={snapping} style={{ ...BTN_GHOST,flex:1,opacity:snapping?0.7:1 }}>📸 Save as Image</button>
              <button onClick={()=>setShowPreview(true)} style={{ ...BTN_GHOST,flex:1 }}>👁 Preview</button>
              {!dealSaved
                ? <>
                    <button onClick={openDealSave} style={{ ...BTN_GHOST,flex:1 }}>+ Add to Deals</button>
                    <button onClick={convertToDeal} style={{ ...BTN_GHOST,flex:1 }}>✓ Convert to Deal</button>
                  </>
                : <div style={{ flex:1,display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,color:'#96C9AA',fontWeight:700 }}>✓ Added to Deals</div>}
            </div>
          </div>
        )}

        {/* Client-facing preview modal — clean render + copy text for email */}
        {showPreview && (
          <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.6)',zIndex:9999,display:'flex',alignItems:isMobile?'flex-end':'center',justifyContent:'center',padding:isMobile?0:16 }}
            onClick={e=>{ if (e.target === e.currentTarget) setShowPreview(false); }}>
            <div style={{ background:'#FFFFFF',borderRadius:isMobile?'20px 20px 0 0':16,width:isMobile?'100%':560,maxWidth:'100vw',maxHeight:'90vh',overflowY:'auto',padding:isMobile?'24px 20px 32px':28 }}
              onClick={e=>e.stopPropagation()}>
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16 }}>
                <div style={{ fontSize:15,fontWeight:800 }}>client preview</div>
                <button onClick={()=>setShowPreview(false)} style={{ ...BTN_GHOST,padding:'6px 10px' }}>✕</button>
              </div>
              <div style={{ fontSize:10,color:BLUE,textTransform:'uppercase',letterSpacing:'3px',marginBottom:6 }}>paulferrante · creator proposal</div>
              <div style={{ fontSize:18,fontWeight:900,marginBottom:4 }}>{hdr.campaign || 'Creator Partnership Proposal'}</div>
              <div style={{ fontSize:12,color:SLATE,marginBottom:16 }}>
                prepared for <strong style={{ color:'#0A0A0A' }}>{hdr.brand || '—'}</strong>
                {hdr.contact && <span> · {hdr.contact}</span>}
                <span> · {new Date(hdr.date + 'T00:00:00').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</span>
              </div>
              {['TikTok','Instagram','YouTube','UGC'].map(platform => {
                const items = DELIVERABLES_DEF.filter(d=>sel[d.id]?.checked && d.platform===platform);
                if (!items.length) return null;
                return (
                  <div key={platform} style={{ marginBottom:12 }}>
                    <div style={{ fontSize:10,fontWeight:800,color:PLAT_COLORS[platform],textTransform:'uppercase',letterSpacing:'2px',marginBottom:6 }}>{platform}</div>
                    {items.map(d => {
                      const s = sel[d.id], rate = rates[d.id] || d.defaultRate;
                      return (
                        <div key={d.id} style={{ display:'flex',justifyContent:'space-between',fontSize:12,padding:'4px 0',borderBottom:`1px solid ${BDR}22` }}>
                          <span style={{ color:'#0A0A0A' }}>{d.name}{s.qty > 1 ? <span style={{ color:SLATE }}> ×{s.qty}</span> : ''}</span>
                          <span style={{ fontWeight:700 }}>${(rate * s.qty).toLocaleString()}</span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
              {(usageOn || exclOn || libFlat) && (
                <div style={{ marginBottom:12 }}>
                  <div style={{ fontSize:10,fontWeight:800,color:BLUE,textTransform:'uppercase',letterSpacing:'2px',marginBottom:6 }}>add-ons</div>
                  {usageOn && <div style={{ display:'flex',justifyContent:'space-between',fontSize:12,padding:'4px 0' }}><span>usage rights ({usageMode === 'perpetuity' ? 'in perpetuity' : usageMode === 'custom' ? `${usageCustom} days` : usageMode + ' days'})</span><span style={{ fontWeight:700 }}>${usageFee.toLocaleString()}</span></div>}
                  {exclOn && <div style={{ display:'flex',justifyContent:'space-between',fontSize:12,padding:'4px 0' }}><span>exclusivity ({exclMode === 'custom' ? `${exclCustom} days` : exclMode + ' days'})</span><span style={{ fontWeight:700 }}>${exclFee.toLocaleString()}</span></div>}
                  {libFlat && <div style={{ display:'flex',justifyContent:'space-between',fontSize:12,padding:'4px 0' }}><span>link in bio, 24hr</span><span style={{ fontWeight:700 }}>$150</span></div>}
                </div>
              )}
              <div style={{ borderTop:`1px solid ${BDR}`,paddingTop:12,marginTop:4 }}>
                <div style={{ display:'flex',justifyContent:'space-between',fontSize:12,color:SLATE,padding:'3px 0' }}>
                  <span>standard value</span><span style={{ textDecoration:discAmt ? 'line-through' : 'none' }}>${totalWithAddons.toLocaleString()}</span>
                </div>
                <div style={{ display:'flex',justifyContent:'space-between',alignItems:'baseline',padding:'6px 0' }}>
                  <span style={{ fontSize:11,color:BLUE,textTransform:'uppercase',letterSpacing:'1.5px',fontWeight:700 }}>your investment</span>
                  <span style={{ fontSize:24,fontWeight:900 }}>${clientCost.toLocaleString()}</span>
                </div>
                {discAmt > 0 && <div style={{ fontSize:11,color:'#1A7A40',fontWeight:700,textAlign:'right' }}>you save ${discAmt.toLocaleString()}</div>}
              </div>
              <div style={{ fontSize:10,color:SLATE,fontStyle:'italic',marginTop:12 }}>
                Rates based on current RGG Media rate card. Valid for 14 days.
              </div>
              <div style={{ display:'flex',gap:10,marginTop:20 }}>
                <button onClick={copyEmail} style={{ ...BTN_BLUE,flex:1 }}>{copied ? '✓ Copied!' : '📋 Copy Text'}</button>
                <button onClick={()=>setShowPreview(false)} style={{ ...BTN_GHOST }}>close</button>
              </div>
              <div style={{ fontSize:10,color:SLATE,marginTop:10 }}>
                copies the plain-text version, ready to paste into an email. nothing is sent.
              </div>
            </div>
          </div>
        )}

        {/* Section 8 — Deal save inline form */}
        {dealForm && (
          <div style={{ background:'#FFFFFF',border:`1px solid ${OCEAN}88`,borderRadius:14,padding:20 }}>
            <div style={{ fontSize:15,fontWeight:800,marginBottom:16 }}>Add to Deal Pipeline</div>
            <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr':'1fr 1fr',gap:10,marginBottom:14 }}>
              {[['Brand Name','b','text'],['Value ($)','v','number'],['Platform','p','text'],['Deliverables','del','text']].map(([lbl,k,t]) => (
                <div key={k}>
                  <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:5 }}>{lbl}</div>
                  <input type={t} value={dealForm[k]||''} onChange={e=>setDealForm(p=>({...p,[k]:e.target.value}))} placeholder={lbl} style={INP} />
                </div>
              ))}
            </div>
            <div style={{ marginBottom:14 }}>
              <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:5 }}>Stage</div>
              <select value={dealForm.s} onChange={e=>setDealForm(p=>({...p,s:e.target.value}))} style={{ ...INP }}>
                {['Pitching','Awaiting Approval','Negotiating','In Production','Delivered','Paid'].map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ display:'flex',gap:10 }}>
              <button onClick={confirmDeal} style={{ ...BTN_BLUE,flex:1 }}>✓ Add Deal</button>
              <button onClick={()=>setDealForm(null)} style={{ ...BTN_GHOST }}>Cancel</button>
            </div>

            {/* CRM check result */}
            {crmStatus === 'found' && crmFound && (
              <div style={{ marginTop:12,padding:'10px 14px',background:`#96C9AA18`,border:`1px solid #96C9AA44`,borderRadius:8,fontSize:12 }}>
                ✓ <strong>{hdr.brand}</strong> is already in your CRM as <span style={{ color:'#96C9AA',fontWeight:700 }}>{crmFound.s}</span>
              </div>
            )}
            {crmStatus === 'not_found' && !showCrmAdd && (
              <div style={{ marginTop:12,padding:'10px 14px',background:`${YELL}18`,border:`1px solid ${YELL}44`,borderRadius:8 }}>
                <div style={{ fontSize:12,marginBottom:8,color:'#6E6E6E' }}>
                  <strong>{hdr.brand}</strong> isn't in your CRM yet — add them?
                </div>
                <div style={{ display:'flex',gap:8 }}>
                  <button onClick={()=>{ setCrmBuf2({ s:'Warm Lead',type:'Brand Direct',country:'United States' }); setShowCrmAdd(true); }} style={{ ...BTN_GHOST,fontSize:11,padding:'6px 12px' }}>+ Add to CRM</button>
                  <button onClick={()=>setCrmStatus(null)} style={{ ...BTN_GHOST,fontSize:11,padding:'6px 10px' }}>Skip</button>
                </div>
              </div>
            )}
            {showCrmAdd && (
              <div style={{ marginTop:12,padding:14,background:'#FAF7EC',border:`1px solid ${BDR}`,borderRadius:10 }}>
                <div style={{ fontSize:13,fontWeight:700,marginBottom:10,color:BLUE }}>Add to CRM</div>
                <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:10 }}>
                  {[['Status','s'],['Type','type'],['Country','country']].map(([lbl,k]) => (
                    <div key={k}>
                      <div style={{ fontSize:10,color:SLATE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:4 }}>{lbl}</div>
                      <input value={crmBuf2[k]||''} onChange={e=>setCrmBuf2(p=>({...p,[k]:e.target.value}))} placeholder={lbl} style={INP} />
                    </div>
                  ))}
                </div>
                <div style={{ display:'flex',gap:8 }}>
                  <button onClick={confirmCrmAdd} style={{ ...BTN_BLUE,flex:1 }}>Save to CRM</button>
                  <button onClick={()=>setShowCrmAdd(false)} style={{ ...BTN_GHOST }}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* ── Live Summary Sidebar ─────────────────────────────── */}
      <div style={{ width:isMobile?'100%':280, flexShrink:0, position:isMobile?'static':'sticky', top:80 }}>
        <Card style={{ border:`1px solid ${BLUE}33`, background:`${OCEAN}33` }}>
          <div style={SECTION_HDR}>Live Cost Summary</div>
          {delivSub === 0 ? (
            <div style={{ fontSize:12,color:SLATE,textAlign:'center',padding:'20px 0' }}>Select deliverables to see pricing</div>
          ) : (
            <>
              <div style={{ display:'flex',flexDirection:'column',gap:6,marginBottom:16 }}>
                {[
                  ['Deliverables', delivSub, YELL],
                  usageFee ? ['Usage Rights', usageFee, '#ccc'] : null,
                  exclFee  ? ['Exclusivity', exclFee, '#ccc'] : null,
                  libFee   ? ['Link in Bio (flat)', 150, '#ccc'] : null,
                  discAmt  ? [`Discount`, -discAmt, '#96C9AA'] : null,
                ].filter(Boolean).map(([label, val, color]) => (
                  <div key={label} style={{ display:'flex',justifyContent:'space-between',fontSize:12 }}>
                    <span style={{ color:SLATE }}>{label}</span>
                    <span style={{ color, fontWeight:600 }}>{val < 0 ? '−$' : '$'}{Math.abs(val).toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <div style={{ borderTop:`1px solid ${OCEAN}88`,paddingTop:14 }}>
                <div style={{ display:'flex',justifyContent:'space-between',marginBottom:6,fontSize:12 }}>
                  <span style={{ color:SLATE }}>Standard value</span>
                  <span style={{ color:'#6E6E6E',textDecoration:discAmt?'line-through':'' }}>${totalWithAddons.toLocaleString()}</span>
                </div>
                <div style={{ display:'flex',justifyContent:'space-between',alignItems:'baseline' }}>
                  <span style={{ fontSize:11,color:BLUE,textTransform:'uppercase',letterSpacing:'1.5px',fontWeight:700 }}>Client cost</span>
                  <span style={{ fontSize:26,fontWeight:900,color:TEXT }}>${clientCost.toLocaleString()}</span>
                </div>
                {discAmt > 0 && (
                  <div style={{ textAlign:'right',fontSize:11,color:'#96C9AA',fontWeight:700,marginTop:2 }}>
                    Their savings: ${discAmt.toLocaleString()}
                  </div>
                )}
              </div>
              <div style={{ marginTop:16,padding:'10px 12px',background:`${OCEAN}44`,borderRadius:8 }}>
                <div style={{ fontSize:10,color:BLUE,textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:6,fontWeight:700 }}>Selected ({checkedItems.length})</div>
                {checkedItems.map(d => {
                  const s=sel[d.id]; return (
                    <div key={d.id} style={{ fontSize:11,color:'#6E6E6E',display:'flex',justifyContent:'space-between',padding:'2px 0' }}>
                      <span>{d.name}{s.qty>1?` ×${s.qty}`:''}</span>
                      <span style={{ color:YELL }}>${((rates[d.id]||d.defaultRate)*s.qty).toLocaleString()}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </Card>
      </div>

    </div>
  );
}



// ─────────────────────────────────────────────────────────────
// 🎬 REALITY TV CASTING — Phase 1 (feed + fit score + filters)
// ─────────────────────────────────────────────────────────────
const CASTING_FORMAT_BUCKETS = {
  'social-strategy':       'yes',
  'big-cast-hybrid':       'yes',
  'race-travel':           'yes',
  'couples-only':          'yes',
  'creator-targeted':      'yes',
  'hybrid-physical-social':'yes',
  'one-off-game':          'maybe',
  'stunt-physical':        'maybe',
  'pure-athletic':         'no',
  'cooking':               'no',
  'creative-maker':        'no',
  'talent':                'no',
  'dating':                'no',
  'renovation':            'no',
  'business-pitch':        'no',
  'therapy':               'no',
  'fear-horror':           'no',
};
const CASTING_FORMAT_LABELS = {
  'social-strategy':'Social Strategy','big-cast-hybrid':'Big-Cast Hybrid','race-travel':'Race / Travel',
  'couples-only':'Couples','creator-targeted':'Creator-Targeted','hybrid-physical-social':'Hybrid Physical+Social',
  'one-off-game':'One-off Game Show','stunt-physical':'Stunt Physical',
};

function castingFitScore(i) {
  const bucket = CASTING_FORMAT_BUCKETS[i.formatType] || 'no';
  if (bucket === 'no') {
    return { score:1, bucket:'no', reasoning:`${CASTING_FORMAT_LABELS[i.formatType]||i.formatType} — auto-archived (format mismatch).` };
  }
  const t = Math.max(1, Math.min(10, 11 - Math.floor((i.timeCommitmentDays||14)/7)));
  const n = Math.max(4, Math.min(10, 11 - Math.floor((i.ndaMonths||12)/3)));
  const p = ({low:4,mid:6,high:8,top:10})[i.payTier] || 5;
  const e = i.eligibility==='duo-only' ? 8 : 10;
  let raw = (i.careerUpside??5)*0.25 + (i.exposureValue??5)*0.22 + (i.audienceOverlap??5)*0.12
          + p*0.12 + (i.networkEcosystem??5)*0.10 + t*0.08 + (i.brandFit??5)*0.05 + n*0.03 + e*0.03;
  if (bucket==='maybe') raw = Math.min(raw, 6);
  const score = Math.round(raw*10)/10;
  return { score, bucket, reasoning: castingReasoning(score, i, bucket) };
}
function castingReasoning(score, i, bucket) {
  const hits = [];
  if (bucket==='maybe') hits.push('format = maybe (DQ risk)');
  if ((i.careerUpside??0)>=9) hits.push('career-launching');
  else if ((i.careerUpside??0)>=7) hits.push('strong post-show upside');
  if ((i.exposureValue??0)>=9) hits.push('massive reach');
  else if ((i.exposureValue??0)>=7) hits.push(`high reach (${i.network||'top network'})`);
  if ((i.networkEcosystem??0)>=8) hits.push('opens doors at this network');
  if ((i.audienceOverlap??0)>=9) hits.push('exact audience match');
  else if ((i.audienceOverlap??0)>=7) hits.push('audience overlap');
  if (i.payTier==='top') hits.push('top payout');
  else if (i.payTier==='high') hits.push('strong payout');
  if (i.timeCommitmentDays && i.timeCommitmentDays<=14) hits.push('short shoot');
  if (i.eligibility==='duo-only' || i.eligibility==='either') hits.push('Dan-eligible');
  return `${score}: ${hits.slice(0,4).join(', ') || 'partial fit'}.`;
}

const CASTING_TODAY_REF = new Date('2026-12-07');
const castingDaysFromNow = (d) => { const x = new Date(CASTING_TODAY_REF); x.setDate(x.getDate()+d); return x.toISOString().slice(0,10); };
function makeCasting(c) {
  const r = castingFitScore({ ...c.scoreInputs, formatType:c.formatType, network:c.network });
  return { ...c, fitScore:r.score, fitReasoning:r.reasoning, bucket:r.bucket };
}
// Casting status model (2026-10-12): every tracked show ALWAYS renders a tile.
// castingStatus 'open' = applications being taken right now (verified portal or network hub).
// castingStatus 'not-casting' = between cycles; typicalWindow says when to check back.
// No show is ever hidden from the board. Statuses re-verified 2026-12-07 against
// official portals and network announcements. Changes since 2026-11-02: c9 (Race
// Across the World) MOVED TO OPEN — Studio Lambert is now accepting applications
// for the next series (S8), closing Sun Mar 7, 2027 (verified live Dec 7, 2026);
// c1 note corrected to the New Blood S2 renewal announced Nov 19, 2026, with
// casting reopened at the same portal. c15 (Amazing Race Canada) still open with
// its Dec 7, 2026 deadline (closes 11:59 p.m. PT tonight); c6 (Traitors AU S4)
// still open, closes Fri Dec 11, 2026. All other open portals re-verified live
// Dec 7, 2026. Earlier history: c14 (Big Brother Canada) MOVED TO CLOSED Nov 2,
// 2026 — its own portal now states casting is closed (verified twice Nov 2,
// 2026: live browser + direct fetch); c5 (Amazing Race Australia) moved from a
// 2027 return to a 2028 slate (absent from Network 10's 2027 upfronts); c7 note
// corrected to the S29+S30 renewal announced Oct 1, 2026.
const SEED_CASTINGS = [
  makeCasting({ id:'c1', showName:'The Traitors US', network:'Peacock / NBC', formatType:'social-strategy', market:'US', castingStatus:'open', typicalWindow:'', pipelineStatus:'researching', oneLineWhy:'New Blood S1 aired Sep 2026; NBC renewed the all-civilian spin-off for S2 (2027, Alan Cumming returning) on Nov 19, 2026 and reopened casting at thetraitorsus.com. Rolling applications, no announced deadline.', flags:['solo'], dqRisk:false, scoreInputs:{ brandFit:9, audienceOverlap:8, exposureValue:9, careerUpside:8, networkEcosystem:6, timeCommitmentDays:21, ndaMonths:12, payTier:'high', eligibility:'solo-only' } }),
  makeCasting({ id:'c2', showName:'The Amazing Race (US)', network:'CBS', formatType:'race-travel', market:'US', castingStatus:'open', typicalWindow:'', pipelineStatus:'researching', oneLineWhy:'S39 premieres Sep 30, 2026; S40 not yet announced. Official portal takes rolling applications year-round — apply early. Highest-fit show on the board. Duo with Dan.', flags:['duo-eligible','apply-with-dan'], dqRisk:false, scoreInputs:{ brandFit:10, audienceOverlap:9, exposureValue:10, careerUpside:9, networkEcosystem:10, timeCommitmentDays:28, ndaMonths:12, payTier:'top', eligibility:'duo-only' } }),
  makeCasting({ id:'c3', showName:'Beast Games — Season 3', network:'Prime Video / MrBeast', formatType:'creator-targeted', market:'US', castingStatus:'not-casting', typicalWindow:'S3 cycle complete — next TBA', pipelineStatus:'researching', oneLineWhy:'S3 applications opened Jan 2026 for "world-class competitors"; the Apr–Jul 2026 filming window has passed. Confirm the portal reopens before taping.', flags:['solo'], dqRisk:false, scoreInputs:{ brandFit:8, audienceOverlap:9, exposureValue:9, careerUpside:7, networkEcosystem:5, timeCommitmentDays:14, ndaMonths:18, payTier:'top', eligibility:'solo-only' } }),
  makeCasting({ id:'c4', showName:'Squid Game: The Challenge', network:'Netflix', formatType:'big-cast-hybrid', market:'INTL', castingStatus:'not-casting', typicalWindow:'S3 cycle complete — watch for S4 around the S3 premiere (~Nov 2026)', pipelineStatus:'researching', oneLineWhy:'S3 (retitled The VIP Challenge) casting is CLOSED: applications closed Nov 29, 2025, filming ran Feb–Mar 2026 in the UK, 8 celebrity VIPs announced Mar 3, 2026. The squidgamecasting.com homepage still claims "casting is now open for Season 3" but that copy is stale (it also says S2 "returns November 4th" — S2 premiered Nov 4, 2025); its own UK application page, verified Oct 19, 2026, says Season 3 applications are closed. Watch for a Season 4 call.', flags:['solo','annual','returnee-angle'], dqRisk:true, dqRiskNotes:'Confirm returnee policy with casting before tape — some Netflix series block S1 finalists.', scoreInputs:{ brandFit:9, audienceOverlap:9, exposureValue:10, careerUpside:9, networkEcosystem:10, timeCommitmentDays:28, ndaMonths:18, payTier:'top', eligibility:'solo-only' } }),
  makeCasting({ id:'c5', showName:'The Amazing Race Australia', network:'Channel 10', formatType:'race-travel', market:'AU', castingStatus:'not-casting', typicalWindow:'Rested — now slated for 2028 (absent from Network 10 2027 upfronts), filming timing TBA', pipelineStatus:'researching', oneLineWhy:'The planned 2026 celebrity season was dropped Jan 2026 (logistics); host Beau Ryan said the show returns in 2027, but it was absent from Network 10 2027 upfronts and is now slated for a 2028 return, filming timing TBA. Casting for the 2026 season was already underway before the halt.', flags:['duo-eligible','apply-with-dan'], dqRisk:false, scoreInputs:{ brandFit:10, audienceOverlap:10, exposureValue:8, careerUpside:8, networkEcosystem:7, timeCommitmentDays:30, ndaMonths:12, payTier:'high', eligibility:'duo-only' } }),
  makeCasting({ id:'c6', showName:'The Traitors Australia — Season 4', network:'Channel 10', formatType:'social-strategy', market:'AU', castingStatus:'open', typicalWindow:'', pipelineStatus:'applied', deadline:'2026-12-11', oneLineWhy:'S4 renewed ~Oct 8, 2026 for 2027 — all-civilian cast, first since 2022. Casting NOW OPEN via 10.com.au/casting (apply path confirmed by Paramount ANZ release; page itself geo-blocked from US verification). Applications close Fri Dec 11, 2026; prize up to $250k; 20+, Australian citizen/resident.', flags:['solo'], dqRisk:false, scoreInputs:{ brandFit:9, audienceOverlap:10, exposureValue:7, careerUpside:8, networkEcosystem:7, timeCommitmentDays:21, ndaMonths:12, payTier:'mid', eligibility:'solo-only' } }),
  makeCasting({ id:'c7', showName:'Big Brother US', network:'CBS', formatType:'social-strategy', market:'US', castingStatus:'open', typicalWindow:'', pipelineStatus:'researching', oneLineWhy:'CBS renewed for S29 and S30 (announced Oct 1, 2026) — casting NOW OPEN for S29. No announced deadline; reviews start immediately. The 100-day shoot is the gate, not fit.', flags:['solo','long-shoot'], dqRisk:false, scoreInputs:{ brandFit:8, audienceOverlap:7, exposureValue:9, careerUpside:8, networkEcosystem:10, timeCommitmentDays:100, ndaMonths:24, payTier:'high', eligibility:'solo-only' } }),
  makeCasting({ id:'c8', showName:'The Mole (Netflix)', network:'Netflix', formatType:'social-strategy', market:'US', castingStatus:'not-casting', typicalWindow:'No new season announced', pipelineStatus:'researching', oneLineWhy:'Only two Netflix seasons (2022, 2024); no new season announced and not currently casting.', flags:['solo'], dqRisk:false, scoreInputs:{ brandFit:9, audienceOverlap:8, exposureValue:9, careerUpside:7, networkEcosystem:9, timeCommitmentDays:21, ndaMonths:18, payTier:'high', eligibility:'solo-only' } }),
  makeCasting({ id:'c9', showName:'Race Across the World — Series 8', network:'BBC', formatType:'race-travel', market:'INTL', castingStatus:'open', typicalWindow:'', pipelineStatus:'researching', deadline:'2027-03-07', oneLineWhy:'NOW OPEN for the next series (S8): Studio Lambert is accepting applications for teams of two, closing Sun Mar 7, 2027. UK residents, 18+. Duo with Dan.', flags:['duo-eligible','apply-with-dan'], dqRisk:false, scoreInputs:{ brandFit:10, audienceOverlap:8, exposureValue:7, careerUpside:6, networkEcosystem:5, timeCommitmentDays:49, ndaMonths:12, payTier:'mid', eligibility:'duo-only' } }),
  makeCasting({ id:'c11', showName:'Pressure Cooker', network:'Netflix', formatType:'hybrid-physical-social', market:'US', castingStatus:'not-casting', typicalWindow:'No S2 ordered', pipelineStatus:'researching', oneLineWhy:'One season (2023); a second season was never ordered. Not currently casting.', flags:['solo','review-format'], dqRisk:false, scoreInputs:{ brandFit:6, audienceOverlap:6, exposureValue:7, careerUpside:5, networkEcosystem:5, timeCommitmentDays:14, ndaMonths:12, payTier:'mid', eligibility:'solo-only' } }),
  makeCasting({ id:'c12', showName:'The Quiz With Balls', network:'Fox', formatType:'one-off-game', market:'US', castingStatus:'not-casting', typicalWindow:'No S4 announced', pipelineStatus:'researching', oneLineWhy:'S3 aired Apr 2026; no S4 announced. Low-time one-off — confirm DQ implications before taping.', flags:['solo','review-dq-risk'], dqRisk:true, dqRiskNotes:'One-off appearances can disqualify you from full-season reality casts for 12-24 months at some networks. Confirm with show casting.', scoreInputs:{ brandFit:5, audienceOverlap:5, exposureValue:6, careerUpside:3, networkEcosystem:4, timeCommitmentDays:3, ndaMonths:6, payTier:'low', eligibility:'solo-only' } }),
  makeCasting({ id:'c14', showName:'Big Brother Canada — Season 13', network:'CTV / Crave (Bell Media)', formatType:'social-strategy', market:'CA', castingStatus:'not-casting', typicalWindow:'Casting closed — production Spring 2027, watch for next cycle', pipelineStatus:'researching', oneLineWhy:'Casting opened Sep 22, 2026 and has now CLOSED — the portal itself states casting is closed (verified Nov 2, 2026). CTV/Crave revival, production Spring 2027 Montréal. HARD GATE: Canadian citizen or permanent resident, 19+.', flags:['solo','long-shoot'], dqRisk:false, scoreInputs:{ brandFit:8, audienceOverlap:7, exposureValue:9, careerUpside:8, networkEcosystem:6, timeCommitmentDays:70, ndaMonths:24, payTier:'high', eligibility:'solo-only' } }),
  makeCasting({ id:'c15', showName:'The Amazing Race Canada — Season 13', network:'CTV', formatType:'race-travel', market:'CA', castingStatus:'open', typicalWindow:'', pipelineStatus:'researching', deadline:'2026-12-07', oneLineWhy:'S13 casting NOW OPEN (announced ~Oct 6, 2026) — AmazingRaceCanadaCasting.ca verified live. Applications close Mon Dec 7, 2026 at 11:59 p.m. PT (official FAQ; may change). Filming spring 2027; advancing teams contacted by Mar 2027. Duo with Dan. Canadian citizen/permanent resident, 19+ by Apr 1, 2027.', flags:['duo-eligible','apply-with-dan'], dqRisk:false, scoreInputs:{ brandFit:10, audienceOverlap:9, exposureValue:9, careerUpside:8, networkEcosystem:6, timeCommitmentDays:28, ndaMonths:12, payTier:'high', eligibility:'duo-only' } }),
]; // c10 (Deal or No Deal Island) removed 2026-09-28: NBC canceled the show Dec 2025, no S3. c13 (The Challenge: Global Championship) removed 2026-09-28: not a real series.
// ── Apply Now link resolution ───────────────────────────────────────────────
// The seed applyLink values were AI-generated deep links and many 404 (verified:
// e.g. netflix.com/casting redirects to a 404 "NSES-404", nbc.com/casting etc.).
// We do NOT trust raw seed deep links. Apply Now resolves down a hierarchy so it
// can NEVER be a dead end:
//   1. a curated, verified per-show application portal
//   2. the network's official casting hub (verified, stable)
// Shows that are not currently casting get NO link at all — never a hub,
// never a search. Real casting pages or nothing.
const CASTING_LINKS_CHECKED = '2026-12-07';
// Human-readable "last updated" label for the casting board header.
const CASTING_CHECKED_LABEL = new Date(CASTING_LINKS_CHECKED + 'T00:00:00')
  .toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
// Verified official network casting hubs (checked 2026-09-28). Matched by substring
// of the show's network string, so "CBS / Paramount+" still maps to the CBS hub.
const NETWORK_CASTING_HUBS = {
  'CBS':        'https://www.cbs.com/casting/',
  'NBC':        'https://www.nbc.com/global/pages/casting',
  'Channel 10': 'https://10.com.au/casting',
};
// Verified per-show application portals. Each was loaded and confirmed to be a
// live application form or an explicit "casting is now open" page on 2026-10-05
// (re-confirmed open on 2026-12-07; c15 added 2026-10-12, its Dec 7, 2026 deadline
// verified on its official FAQ on 2026-10-19 and re-confirmed 2026-12-07).
// c4 (Squid Game) removed 2026-10-19: S3 applications closed Nov 29, 2025 (its
// homepage still claims open, but its own UK application page says closed,
// verified first-hand 2026-10-19) — closed shows get no Apply link.
// c14 (Big Brother Canada) removed 2026-11-02: its own portal now states casting
// is closed (verified twice Nov 2, 2026) — closed shows get no Apply link.
// The Amazing Race US portal 500'd on re-verification 2026-09-29 → verified live
// again on 2026-10-05 ("Online applications are accepted year-round via this site").
// c6 (Traitors AU S4) intentionally has NO per-show entry: it resolves via the
// verified Channel 10 network hub (10.com.au/casting), which is the apply path in
// Paramount ANZ's own release. The page itself is geo-blocked outside Australia,
// so its live contents were not US-verified — the hub is the honest link.
// c9 (Race Across the World S8) added 2026-12-07: Studio Lambert take-part page
// verified live Dec 7, 2026 — "We are now accepting applications for the next
// series", closing Sun Mar 7, 2027.
const SHOW_APPLY_PORTALS = {
  c1: 'https://thetraitorsus.com',                 // The Traitors US — live application form, verified 2026-10-05, re-confirmed live 2026-12-07
  c2: 'https://www.theamazingracecasting.com',     // The Amazing Race US — live application portal, verified 2026-10-05, re-confirmed live 2026-12-07 ("accepted year-round")
  c7: 'https://www.bigbrothercasting.tv/',          // Big Brother US — "accepting applications for season 29", re-confirmed live 2026-12-07
  c9: 'https://studiolambert.com/project/take-part-race-across-the-world/', // Race Across the World S8 — "now accepting applications", deadline Mar 7, 2027, verified live 2026-12-07
  c15: 'https://amazingracecanadacasting.ca',       // Amazing Race Canada S13 — "CASTING IS NOW OPEN", re-confirmed live 2026-12-07, deadline Dec 7, 2026 re-confirmed on official FAQ
};
// Returns { url, label, source, status, checked } or null. Verified portals render
// as "Apply Now"; network hubs render as the hub link. Never returns a Google
// search link — real casting pages or nothing.
function resolveApply(show) {
  if (!show) return null;
  if (show.castingStatus !== 'open') return null; // closed shows: no Apply link, no fake hub
  const portal = SHOW_APPLY_PORTALS[show.id];
  if (portal) return { url: portal, label: 'Apply Now', source: 'verified-portal', status: 'valid', checked: CASTING_LINKS_CHECKED };
  const netKey = Object.keys(NETWORK_CASTING_HUBS).find(n => (show.network || '').includes(n));
  if (netKey) return { url: NETWORK_CASTING_HUBS[netKey], label: 'Apply Now', source: 'network-hub', status: 'valid', checked: CASTING_LINKS_CHECKED };
  return null; // no Google-search links: real casting pages or nothing
}
function castingTodayLocal() { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
// Real-today arithmetic for filtering, badging, and auto-archive. Seed
// deadlines stay frozen absolute strings (never relative countdowns); only
// the "how far away" math moves off the hardcoded CASTING_TODAY_REF onto the
// actual current date. Dates compare as local calendar days.
function castingDaysUntil(d) {
  if (!d) return null;
  const [y, m, dd] = d.split('-').map(Number);
  return Math.round((new Date(y, m - 1, dd) - castingTodayLocal()) / 86400000);
}
// Deadline for a newly added casting: N days from the real today.
function castingDateFromToday(d) { const x = castingTodayLocal(); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; }
// A casting is closed (auto-archived to the Closed tab) when its deadline is before today.
function castingIsClosed(d) { return !!d && castingDaysUntil(d) < 0; }
// Absolute deadline dates only — the seed deadlines are frozen reference data,
// so relative countdowns ("Closes in 2 days") go stale. Never invent new dates.
function castingDeadlineLabel(d) {
  if (!d) return 'Annual cycle — TBA';
  const days = castingDaysUntil(d);
  if (days < 0) return `Closed ${d}`;
  return `Deadline ${d}`;
}
function castingScoreColor(s) {
  if (s >= 8) return { bg:`${BLUE}33`, color:'#2A4A5E', border:BLUE };
  if (s >= 7) return { bg:`${YELL}55`, color:'#8A6A10', border:YELL };
  if (s >= 6) return { bg:`${YELL}33`, color:'#8A6A10', border:`${YELL}AA` };
  if (s >= 5) return { bg:'#FAF7EC',   color:SLATE,    border:BDR };
  return        { bg:'#FAF7EC',         color:'#6E6E6E', border:BDR };
}

// ══ DISCOVERY ════════════════════════════════════════════════════════════════
// Searchable, filterable index of Paul's OWN posts across TikTok / IG / YouTube.
// Pull example posts instantly when a brand reaches out or he's pitching.
// Reads from /api/sync catalog actions. Brand reconciliation + the CRM-miss
// cross-check happen here on the client, where the CRM data already lives.
const DISCO_SECRET = 'pf_secret_2026';
const DISCO_PLATFORMS = [
  ['tiktok', 'TikTok', '🎵'],
  ['instagram', 'Instagram', '📸'],
  ['youtube', 'YouTube', '▶️'],
];
const DISCO_PLAT_ICON = { tiktok: '🎵', instagram: '📸', youtube: '▶️' };
const DISCO_VISUALS = [
  ['outdoor-travel', 'Outdoor / travel'],
  ['indoor-accommodation', 'Indoor / hotel / home'],
  ['active-movement', 'Active / movement'],
  ['stylish-lifestyle', 'Stylish / lifestyle'],
  ['food-dining', 'Food / dining'],
  ['product-demo', 'Product / demo'],
  ['talking-to-camera', 'Talking to camera'],
  ['people-social', 'People / social'],
  ['pets', 'Pets'],
];
const DISCO_VISUAL_LABEL = Object.fromEntries(DISCO_VISUALS);
function discoNorm(s) { return (s || '').toString().toLowerCase().replace(/[^a-z0-9]/g, ''); }

function DiscoveryTab({ crm, deals, showToast, isMobile }) {
  const [posts, setPosts] = useState(null);          // null = not loaded yet
  const [overrides, setOverrides] = useState({});
  const [meta, setMeta] = useState({});
  const [building, setBuilding] = useState(null);     // progress string or null
  const [authIssues, setAuthIssues] = useState([]);
  const [editKey, setEditKey] = useState(null);
  const [editBuf, setEditBuf] = useState({});

  // pagination + similarity + bulk actions (perf: the full list is 10k+ DOM nodes)
  const [page, setPage] = useState(1);
  const [similarTo, setSimilarTo] = useState(null);     // post key anchoring "find like this"
  const [selected, setSelected] = useState(new Set());  // post keys, bulk actions
  const [tags, setTags] = useState(() => load('disco-tags', {})); // post key -> [user tags], localStorage
  const [tagInput, setTagInput] = useState('');
  const [pitchView, setPitchView] = useState(null);     // null | [post keys] from #pitch= hash

  const [search, setSearch] = useState('');
  const [fPlatform, setFPlatform] = useState(new Set());
  const [fBranded, setFBranded] = useState('all');    // all | branded | organic | review
  const [fBrand, setFBrand] = useState(new Set());
  const [fCategory, setFCategory] = useState(new Set());
  const [fVisual, setFVisual] = useState(new Set());

  async function loadCatalog() {
    try {
      const r = await fetch(`/api/sync?action=catalog-data&t=${Date.now()}`, { cache: 'no-store' });
      const j = await r.json();
      if (j.ok) { setPosts(j.catalog.posts || []); setOverrides(j.overrides || {}); setMeta(j.catalog.meta || {}); }
      else setPosts([]);
    } catch { setPosts([]); }
  }
  useEffect(() => { loadCatalog(); }, []);

  // Shareable pitch selection: #pitch=id1,id2 → read-only pitch view (hash only, no backend)
  useEffect(() => {
    const m = (window.location.hash || '').match(/^#pitch=(.+)$/);
    if (m) {
      const ids = m[1].split(',').map(decodeURIComponent).filter(Boolean);
      if (ids.length) setPitchView(ids);
    }
  }, []);

  // CRM brand index for client-side reconciliation
  const crmBrands = useMemo(() => (crm || []).map(c => ({
    name: c.b, niche: Array.isArray(c.niche) ? c.niche : (c.niche ? [c.niche] : []),
    paid: !!c.paidDeal, date: c.lastDate || null,
    keys: [c.b, ...String(c.brands || '').split(/[,/]/)]
      .map(discoNorm).filter(k => k.length >= 3 && k !== 'various'),
  })), [crm]);

  function reconcile(post) {
    const hay = discoNorm(post.text) + ' ' + (post.mentions || []).map(discoNorm).join(' ');
    for (const b of crmBrands) { if (b.keys.some(k => hay.includes(k))) return b; }
    return null;
  }

  // Enrich every post: apply override, reconcile brand/category, compute review flag
  const enriched = useMemo(() => {
    if (!posts) return [];
    return posts.map(p => {
      const ov = overrides[p.key] || {};
      const match = reconcile(p);
      const effBranded = ov.branded != null ? ov.branded : !!p.brandedAuto;
      const brand = ov.brand != null ? ov.brand : (match ? match.name : (effBranded ? '(unknown brand)' : null));
      const categories = ov.brandCategory != null ? ov.brandCategory : (match ? match.niche : []);
      const visualTags = ov.visualTags != null ? ov.visualTags : (p.visualTags || []);
      // CRM cross-check: not branded, but matches a PAID deal brand near the deal date
      let review = false;
      if (!effBranded && match && match.paid) {
        if (!match.date) review = true;
        else {
          const dd = Math.abs(new Date(p.date) - new Date(match.date)) / 86400000;
          if (dd <= 45) review = true;
        }
      }
      return { ...p, effBranded, brand, categories: categories || [], visualTags, review, overridden: !!overrides[p.key] };
    });
  }, [posts, overrides, crmBrands]);

  // Filter option lists, derived from what's actually in the catalog
  const brandOptions = useMemo(() => {
    const s = new Set(); enriched.forEach(p => { if (p.brand && p.brand !== '(unknown brand)') s.add(p.brand); });
    return [...s].sort();
  }, [enriched]);
  const categoryOptions = useMemo(() => {
    const s = new Set(); enriched.forEach(p => (p.categories || []).forEach(c => s.add(c)));
    return [...s].sort();
  }, [enriched]);

  // ── THE COMBINING LOGIC: AND across filter types, OR within a filter type ──
  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter(p => {
      if (fPlatform.size && !fPlatform.has(p.platform)) return false;          // OR within platform
      if (fBranded === 'branded' && !p.effBranded) return false;
      if (fBranded === 'organic' && p.effBranded) return false;
      if (fBranded === 'review' && !p.review) return false;
      if (fBrand.size && !(p.brand && fBrand.has(p.brand))) return false;       // OR within brand
      if (fCategory.size && !(p.categories || []).some(c => fCategory.has(c))) return false; // OR within category
      if (fVisual.size && !(p.visualTags || []).some(v => fVisual.has(v))) return false;      // OR within visual
      if (q) {                                                                  // free text ANDs with all
        const inText = (p.text || '').toLowerCase().includes(q);
        const inTags = (p.hashtags || []).some(h => h.includes(q));
        const inBrand = (p.brand || '').toLowerCase().includes(q);
        if (!inText && !inTags && !inBrand) return false;
      }
      return true;
    }).sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [enriched, search, fPlatform, fBranded, fBrand, fCategory, fVisual]);

  // ── "find posts like this one": rank the filtered pool by metadata similarity ──
  // Uses only fields that exist on catalog posts: brand, brand categories (niche),
  // visual tags, hashtags, platform, caption keywords. No invented signals.
  function simScore(a, b) {
    let s = 0;
    if (a.brand && a.brand !== '(unknown brand)' && a.brand === b.brand) s += 3;
    const cb = new Set(b.categories || []);
    (a.categories || []).forEach(c => { if (cb.has(c)) s += 2; });
    const vb = new Set(b.visualTags || []);
    (a.visualTags || []).forEach(v => { if (vb.has(v)) s += 1; });
    const hb = new Set((b.hashtags || []).map(h => String(h).toLowerCase()));
    (a.hashtags || []).forEach(h => { if (hb.has(String(h).toLowerCase())) s += 1; });
    if (a.platform && a.platform === b.platform) s += 0.5;
    const words = t => new Set((t || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 4));
    const wb = words(b.text), wa = words(a.text);
    let shared = 0;
    wa.forEach(w => { if (wb.has(w)) shared++; });
    s += Math.min(shared, 6) * 0.25;
    return s;
  }

  const ranked = useMemo(() => {
    if (!similarTo) return results;
    const anchor = enriched.find(p => p.key === similarTo);
    if (!anchor) return results;
    return results
      .filter(p => p.key !== anchor.key)
      .map(p => ({ p, s: simScore(p, anchor) }))
      .filter(x => x.s >= 1)
      .sort((x, y) => (y.s - x.s) || (x.p.date < y.p.date ? 1 : -1))
      .map(x => x.p);
  }, [results, enriched, similarTo]);
  const similarAnchor = similarTo ? enriched.find(p => p.key === similarTo) : null;

  // ── pagination: 50/page keeps the grid near ~350 nodes instead of 10k+ ──
  const PAGE_SIZE = 50;
  const pageCount = Math.max(1, Math.ceil(ranked.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const paged = ranked.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // reset to first page whenever the result set definition changes
  useEffect(() => { setPage(1); }, [search, fPlatform, fBranded, fBrand, fCategory, fVisual, similarTo]);

  // ── bulk selection + local tagging (persisted in localStorage) ──
  function toggleSelect(key) {
    setSelected(prev => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); return n; });
  }
  function applyTag() {
    const t = tagInput.trim().toLowerCase();
    if (!t || !selected.size) return;
    setTags(prev => {
      const n = { ...prev };
      [...selected].forEach(k => { const cur = n[k] || []; if (!cur.includes(t)) n[k] = [...cur, t]; });
      save('disco-tags', n);
      return n;
    });
    setTagInput('');
    showToast && showToast(`Tagged ${selected.size} post${selected.size === 1 ? '' : 's'}: ${t}`);
  }
  function removeTag(key, t) {
    setTags(prev => {
      const n = { ...prev };
      n[key] = (n[key] || []).filter(x => x !== t);
      if (!n[key].length) delete n[key];
      save('disco-tags', n);
      return n;
    });
  }

  // ── shareable pitch selection: encode selected ids in the URL hash ──
  function copyPitchLink() {
    if (!selected.size) { showToast && showToast('Select posts first'); return; }
    const url = `${window.location.origin}${window.location.pathname}#pitch=${[...selected].map(encodeURIComponent).join(',')}`;
    copyLink(url);
  }
  function exitPitchView() {
    setPitchView(null);
    try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
  }

  function toggleSet(setter, set, val) {
    const n = new Set(set); n.has(val) ? n.delete(val) : n.add(val); setter(n);
  }

  async function buildCatalog() {
    setBuilding('Starting…'); const issues = [];
    for (const [plat] of DISCO_PLATFORMS) {
      let cursor = null, guard = 0;
      do {
        let u = `/api/sync?action=catalog-sync&platform=${plat}&secret=${DISCO_SECRET}&t=${Date.now()}`;
        if (cursor) u += `&cursor=${encodeURIComponent(cursor)}`;
        let j;
        try { j = await (await fetch(u, { cache: 'no-store' })).json(); }
        catch { issues.push(plat); break; }
        if (j.authDown) { issues.push(plat); break; }
        setBuilding(`Pulling ${plat}… ${j.totalForPlatform || 0} posts`);
        cursor = j.nextCursor; guard++;
      } while (cursor && guard < 90);
    }
    // Visual tagging pass (branded + most-recent ~150), chunked + cached
    let remaining = 1, guard = 0;
    do {
      let j;
      try { j = await (await fetch(`/api/sync?action=catalog-classify&limit=3&scope=branded-recent&recent=150&secret=${DISCO_SECRET}&t=${Date.now()}`, { cache: 'no-store' })).json(); }
      catch { break; }
      remaining = j.remaining != null ? j.remaining : 0;
      setBuilding(`Tagging visuals… ${remaining} left`);
      guard++;
    } while (remaining > 0 && guard < 250);
    setAuthIssues(issues);
    await loadCatalog();
    setBuilding(null);
    showToast && showToast(issues.length ? `Catalog updated (${issues.join(', ')} unavailable)` : 'Catalog updated');
  }

  async function saveOverride(key, override) {
    try {
      await fetch(`/api/sync?action=catalog-override&secret=${DISCO_SECRET}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postKey: key, override }),
      });
      setOverrides(prev => {
        const n = { ...prev };
        if (override === null) delete n[key]; else n[key] = { ...(n[key] || {}), ...override };
        return n;
      });
      showToast && showToast('Saved');
    } catch { showToast && showToast('Save failed'); }
  }

  function copyLink(url) {
    if (!url) return;
    try { navigator.clipboard.writeText(url); showToast && showToast('Link copied'); } catch { showToast && showToast('Copy failed'); }
  }

  const CHIP = { display: 'inline-block', padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 600, marginRight: 5, marginBottom: 4 };
  const pillBtn = (active) => ({
    padding: '6px 12px', border: `1px solid ${active ? BLUE : BDR}`, borderRadius: 20,
    background: active ? `${BLUE}33` : '#fff', color: TEXT, fontSize: 12, fontWeight: active ? 700 : 500,
    cursor: 'pointer', fontFamily: 'inherit', marginRight: 6, marginBottom: 6,
  });

  // ── Loading / empty states ──
  if (posts === null) {
    return <div style={{ padding: 40, color: '#6E6E6E', fontSize: 14 }}>Loading catalog…</div>;
  }

  // Read-only pitch view from a #pitch= hash (no backend, hash only)
  if (pitchView) {
    const pitchPosts = pitchView.map(k => enriched.find(p => p.key === k)).filter(Boolean);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: TEXT }}>pitch selection</div>
            <div style={{ fontSize: 12, color: '#6E6E6E', marginTop: 2 }}>
              {pitchPosts.length} of {pitchView.length} posts{pitchPosts.length < pitchView.length ? ' found. build the catalog on the discovery tab to see the rest' : ''}
            </div>
          </div>
          <button onClick={exitPitchView}
            style={{ background: BLUE, color: TEXT, border: 'none', borderRadius: 10, padding: '10px 16px', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>back to discovery</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {pitchPosts.map(p => <DiscoCard key={p.key} p={p} CHIP={CHIP} readonly userTags={tags[p.key]} />)}
        </div>
        {pitchPosts.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: '#6E6E6E', fontSize: 13 }}>no matching posts. the catalog may not be built on this device.</div>
        )}
      </div>
    );
  }

  const hasCatalog = posts.length > 0;
  const visionCount = posts.filter(p => p.visionAt).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800, color: TEXT }}>Discovery</div>
          <div style={{ fontSize: 12, color: '#6E6E6E', marginTop: 2 }}>
            Search your own posts to pull examples for a brand. {hasCatalog ? `${posts.length} posts indexed · ${visionCount} visually tagged` : 'Catalog not built yet.'}
          </div>
        </div>
        <button onClick={() => !building && buildCatalog()} disabled={!!building}
          style={{ background: building ? '#E2E8F0' : BLUE, color: TEXT, border: 'none', borderRadius: 10, padding: '11px 18px', fontWeight: 800, fontSize: 13, cursor: building ? 'wait' : 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
          {building ? building : (hasCatalog ? '↻ Refresh catalog' : '⤓ Build catalog')}
        </button>
      </div>

      {/* Auth-down banner */}
      {authIssues.length > 0 && (
        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10, padding: '10px 14px', fontSize: 12, color: '#B91C1C' }}>
          ⚠ Couldn't reach {authIssues.map(p => DISCO_PLATFORMS.find(x => x[0] === p)?.[1] || p).join(', ')} — those posts may be missing or out of date. The connection token may need refreshing on the Analytics tab.
        </div>
      )}

      {!hasCatalog && !building && (
        <Card>
          <div style={{ textAlign: 'center', padding: '24px 12px', color: '#6E6E6E' }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: TEXT, marginBottom: 6 }}>Build your post catalog</div>
            <div style={{ fontSize: 12, maxWidth: 460, margin: '0 auto 14px' }}>
              Pulls your TikTok, Instagram and YouTube posts into one searchable index, tags sponsored vs organic from your disclosure hashtags, and visually tags the look of each post.
            </div>
            <button onClick={buildCatalog} style={{ background: BLUE, color: TEXT, border: 'none', borderRadius: 10, padding: '12px 22px', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>⤓ Build catalog</button>
          </div>
        </Card>
      )}

      {hasCatalog && (
        <>
          {/* Search + filters */}
          <Card>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search caption, title, hashtag, brand…"
              style={{ width: '100%', background: '#FAF7EC', border: `1px solid ${BDR}`, borderRadius: 8, padding: '10px 12px', color: TEXT, fontSize: 13, fontFamily: 'inherit', outline: 'none', marginBottom: 12 }} />

            <FilterRow label="Platform">
              {DISCO_PLATFORMS.map(([id, lbl, ic]) => (
                <button key={id} onClick={() => toggleSet(setFPlatform, fPlatform, id)} style={pillBtn(fPlatform.has(id))}>{ic} {lbl}</button>
              ))}
            </FilterRow>

            <FilterRow label="Type">
              {[['all', 'All'], ['branded', 'Branded'], ['organic', 'Organic'], ['review', '⚠ Needs review']].map(([id, lbl]) => (
                <button key={id} onClick={() => setFBranded(id)} style={pillBtn(fBranded === id)}>{lbl}</button>
              ))}
            </FilterRow>

            {brandOptions.length > 0 && (
              <FilterRow label="Brand">
                {brandOptions.map(b => (
                  <button key={b} onClick={() => toggleSet(setFBrand, fBrand, b)} style={pillBtn(fBrand.has(b))}>{b}</button>
                ))}
              </FilterRow>
            )}

            {categoryOptions.length > 0 && (
              <FilterRow label="Brand category">
                {categoryOptions.map(c => (
                  <button key={c} onClick={() => toggleSet(setFCategory, fCategory, c)} style={pillBtn(fCategory.has(c))}>{c}</button>
                ))}
              </FilterRow>
            )}

            <FilterRow label="Visual">
              {DISCO_VISUALS.map(([id, lbl]) => (
                <button key={id} onClick={() => toggleSet(setFVisual, fVisual, id)} style={pillBtn(fVisual.has(id))}>{lbl}</button>
              ))}
            </FilterRow>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
              <div style={{ fontSize: 12, color: '#6E6E6E', fontWeight: 600 }}>{results.length} of {posts.length} posts</div>
              {(fPlatform.size || fBrand.size || fCategory.size || fVisual.size || fBranded !== 'all' || search || similarTo) ? (
                <button onClick={() => { setSearch(''); setFPlatform(new Set()); setFBranded('all'); setFBrand(new Set()); setFCategory(new Set()); setFVisual(new Set()); setSimilarTo(null); }}
                  style={{ background: 'none', border: 'none', color: '#2A4A5E', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Clear all</button>
              ) : null}
            </div>
          </Card>

          {/* Similarity banner */}
          {similarAnchor && (
            <div style={{ background: `${BLUE}22`, border: `1px solid ${BLUE}55`, borderRadius: 10, padding: '10px 14px', fontSize: 12, color: TEXT, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span>
                showing posts like {similarAnchor.date ? new Date(similarAnchor.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'the selected post'}
                {similarAnchor.brand && similarAnchor.brand !== '(unknown brand)' ? ` · ${similarAnchor.brand}` : ''}
                {' '}· ranked by shared brand, categories, visual tags, hashtags
              </span>
              <button onClick={() => setSimilarTo(null)}
                style={{ background: '#fff', border: `1px solid ${BDR}`, borderRadius: 7, padding: '6px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', color: TEXT, whiteSpace: 'nowrap' }}>clear</button>
            </div>
          )}

          {/* Bulk actions bar */}
          {selected.size > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', background: '#fff', border: `1px solid ${BDR}`, borderRadius: 10, padding: '10px 14px', marginBottom: 14 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: TEXT }}>{selected.size} selected</span>
              <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && applyTag()} placeholder="tag name…"
                style={{ background: '#FAF7EC', border: `1px solid ${BDR}`, borderRadius: 7, padding: '7px 10px', fontSize: 12, fontFamily: 'inherit', outline: 'none', width: 140 }} />
              <button onClick={applyTag} style={{ background: BLUE, color: TEXT, border: 'none', borderRadius: 7, padding: '7px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>apply tag</button>
              <button onClick={copyPitchLink} style={{ background: '#FFFFFF', color: TEXT, border: `1px solid ${BDR}`, borderRadius: 7, padding: '7px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>copy pitch link</button>
              <button onClick={() => setSelected(new Set())} style={{ background: 'none', border: 'none', color: '#6E6E6E', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>clear</button>
            </div>
          )}

          {/* Results grid */}
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
            {paged.map(p => (
              <DiscoCard key={p.key} p={p} CHIP={CHIP}
                editing={editKey === p.key}
                onEdit={() => { setEditKey(p.key); setEditBuf({ branded: p.effBranded, brand: p.brand === '(unknown brand)' ? '' : (p.brand || ''), visualTags: [...(p.visualTags || [])] }); }}
                onCancel={() => setEditKey(null)}
                editBuf={editBuf} setEditBuf={setEditBuf}
                onSave={() => { saveOverride(p.key, { branded: editBuf.branded, brand: editBuf.brand || null, visualTags: editBuf.visualTags }); setEditKey(null); }}
                onClearOverride={() => { saveOverride(p.key, null); setEditKey(null); }}
                onCopy={() => copyLink(p.url)}
                crmBrandNames={crmBrands.map(b => b.name)}
                checked={selected.has(p.key)} onToggleSelect={() => toggleSelect(p.key)}
                userTags={tags[p.key]} onRemoveTag={(t) => removeTag(p.key, t)}
                onFindSimilar={() => setSimilarTo(similarTo === p.key ? null : p.key)} similarActive={similarTo === p.key} />
            ))}
          </div>
          {/* Pagination */}
          {pageCount > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 14 }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={safePage <= 1}
                style={{ background: safePage <= 1 ? '#FAF7EC' : '#fff', color: safePage <= 1 ? '#6E6E6E' : TEXT, border: `1px solid ${BDR}`, borderRadius: 8, padding: '8px 14px', fontSize: 12, fontWeight: 700, cursor: safePage <= 1 ? 'default' : 'pointer', fontFamily: 'inherit' }}>← prev</button>
              <span style={{ fontSize: 12, color: '#6E6E6E', fontWeight: 600 }}>page {safePage} of {pageCount} · {ranked.length} posts</span>
              <button onClick={() => setPage(p => Math.min(pageCount, p + 1))} disabled={safePage >= pageCount}
                style={{ background: safePage >= pageCount ? '#FAF7EC' : '#fff', color: safePage >= pageCount ? '#6E6E6E' : TEXT, border: `1px solid ${BDR}`, borderRadius: 8, padding: '8px 14px', fontSize: 12, fontWeight: 700, cursor: safePage >= pageCount ? 'default' : 'pointer', fontFamily: 'inherit' }}>next →</button>
            </div>
          )}
          {results.length === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: '#6E6E6E', fontSize: 13 }}>No posts match these filters.</div>
          )}
        </>
      )}
    </div>
  );
}

function FilterRow({ label, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
      <div style={{ fontSize: 10, color: '#2A4A5E', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, minWidth: 92, paddingTop: 7 }}>{label}</div>
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  );
}

function DiscoCard({ p, CHIP, editing, onEdit, onCancel, editBuf, setEditBuf, onSave, onClearOverride, onCopy, crmBrandNames, readonly, checked, onToggleSelect, userTags, onRemoveTag, onFindSimilar, similarActive }) {
  const date = p.date ? new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
  const snippet = (p.text || '').replace(/\s+/g, ' ').slice(0, 110);
  return (
    <div style={{ background: '#fff', border: `1px solid ${BDR}`, borderRadius: 12, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', width: '100%', paddingTop: '100%', background: '#EEF2F7' }}>
        {p.thumbnail ? <img src={p.thumbnail} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
        <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(255,255,255,0.92)', borderRadius: 6, padding: '2px 7px', fontSize: 13 }}>{DISCO_PLAT_ICON[p.platform]}</div>
        {p.effBranded ? <div style={{ position: 'absolute', top: 8, right: 8, background: '#2A4A5E', color: '#fff', borderRadius: 6, padding: '2px 7px', fontSize: 10, fontWeight: 700 }}>BRANDED</div> : null}
        {!p.effBranded && p.review ? <div style={{ position: 'absolute', top: 8, right: 8, background: '#D97706', color: '#fff', borderRadius: 6, padding: '2px 7px', fontSize: 10, fontWeight: 700 }}>⚠ REVIEW</div> : null}
      </div>
      <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
        <div style={{ fontSize: 11, color: '#6E6E6E' }}>{date} · {(p.metrics?.views || 0).toLocaleString()} views</div>
        <div style={{ fontSize: 12, color: TEXT, lineHeight: 1.35, minHeight: 32 }}>{snippet}{(p.text || '').length > 110 ? '…' : ''}</div>
        <div>
          {p.brand && p.brand !== '(unknown brand)' ? <span style={{ ...CHIP, background: '#0E6A8018', color: '#2A4A5E' }}>{p.brand}</span> : null}
          {(p.categories || []).map(c => <span key={c} style={{ ...CHIP, background: '#E1D9AE55', color: '#6B5E1A' }}>{c}</span>)}
          {(p.visualTags || []).map(v => <span key={v} style={{ ...CHIP, background: '#88EAF633', color: '#2A4A5E' }}>{DISCO_VISUAL_LABEL[v] || v}</span>)}
          {(userTags || []).map(t => (
            <span key={t} style={{ ...CHIP, background: '#EDE9FE', color: '#6D28D9' }}>{t}{readonly ? null : (
              <button onClick={() => onRemoveTag(t)} title="remove tag"
                style={{ background: 'none', border: 'none', color: '#6D28D9', fontSize: 10, fontWeight: 800, cursor: 'pointer', padding: '0 0 0 4px', fontFamily: 'inherit' }}>×</button>
            )}</span>
          ))}
          {p.overridden ? <span style={{ ...CHIP, background: '#FAF7EC', color: '#6E6E6E' }}>✎ edited</span> : null}
        </div>

        {editing ? (
          <div style={{ borderTop: `1px solid ${BDR}`, paddingTop: 8, marginTop: 2, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 11, color: TEXT, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={!!editBuf.branded} onChange={e => setEditBuf({ ...editBuf, branded: e.target.checked })} /> Branded (sponsored)
            </label>
            <input list="disco-brands" value={editBuf.brand} onChange={e => setEditBuf({ ...editBuf, brand: e.target.value })} placeholder="Brand name"
              style={{ width: '100%', background: '#FAF7EC', border: `1px solid ${BDR}`, borderRadius: 6, padding: '6px 8px', fontSize: 12, fontFamily: 'inherit', outline: 'none' }} />
            <datalist id="disco-brands">{(crmBrandNames || []).map(b => <option key={b} value={b} />)}</datalist>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {DISCO_VISUALS.map(([id, lbl]) => {
                const on = (editBuf.visualTags || []).includes(id);
                return <button key={id} onClick={() => {
                  const n = new Set(editBuf.visualTags || []); on ? n.delete(id) : n.add(id); setEditBuf({ ...editBuf, visualTags: [...n] });
                }} style={{ padding: '3px 7px', border: `1px solid ${on ? BLUE : BDR}`, borderRadius: 14, background: on ? `${BLUE}33` : '#fff', color: TEXT, fontSize: 10, cursor: 'pointer', fontFamily: 'inherit' }}>{lbl}</button>;
              })}
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
              <button onClick={onSave} style={{ flex: 1, background: BLUE, color: TEXT, border: 'none', borderRadius: 7, padding: '7px', fontWeight: 800, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>Save</button>
              <button onClick={onClearOverride} style={{ background: '#fff', color: '#6E6E6E', border: `1px solid ${BDR}`, borderRadius: 7, padding: '7px 10px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>Reset</button>
              <button onClick={onCancel} style={{ background: '#fff', color: '#6E6E6E', border: `1px solid ${BDR}`, borderRadius: 7, padding: '7px 10px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>✕</button>
            </div>
          </div>
        ) : readonly ? (
          <div style={{ display: 'flex', gap: 6, marginTop: 'auto', paddingTop: 4 }}>
            <a href={p.url || '#'} target="_blank" rel="noreferrer" style={{ flex: 1, textAlign: 'center', background: '#FFFFFF', color: '#2A4A5E', border: `1px solid ${BDR}`, borderRadius: 7, padding: '7px', fontSize: 12, fontWeight: 700, textDecoration: 'none', fontFamily: 'inherit' }}>Open ↗</a>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 6, marginTop: 'auto', paddingTop: 4 }}>
            <button onClick={onToggleSelect} title="select for bulk actions"
              style={{ background: checked ? `${BLUE}33` : '#FFFFFF', color: checked ? TEXT : '#6E6E6E', border: `1px solid ${checked ? BLUE : BDR}`, borderRadius: 7, padding: '7px 9px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>{checked ? '☑' : '☐'}</button>
            <a href={p.url || '#'} target="_blank" rel="noreferrer" style={{ flex: 1, textAlign: 'center', background: '#FFFFFF', color: '#2A4A5E', border: `1px solid ${BDR}`, borderRadius: 7, padding: '7px', fontSize: 12, fontWeight: 700, textDecoration: 'none', fontFamily: 'inherit' }}>Open ↗</a>
            <button onClick={onCopy} style={{ flex: 1, background: '#FFFFFF', color: TEXT, border: `1px solid ${BDR}`, borderRadius: 7, padding: '7px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Copy link</button>
            <button onClick={onFindSimilar} title="find posts like this one"
              style={{ background: similarActive ? `${BLUE}33` : '#FFFFFF', color: similarActive ? TEXT : '#6E6E6E', border: `1px solid ${similarActive ? BLUE : BDR}`, borderRadius: 7, padding: '7px 9px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>∼</button>
            <button onClick={onEdit} title="Edit tags" style={{ background: '#FFFFFF', color: '#6E6E6E', border: `1px solid ${BDR}`, borderRadius: 7, padding: '7px 9px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>✎</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Application tracker — status engine ─────────────────────────────────────
// Reality: no API reports application status. This is self-logged data + date math.
// Thresholds are editable rules of thumb (casting timelines vary wildly), NOT facts.
const APP_STATUS_RULES = {
  likelyColdWeeks:  10,  // > this many weeks since applied, no contact, no premiere → Likely Cold
  premiereSoonDays: 30,  // premiere/close within this many days (or passed), no contact → Probably Passed
  remindWeeksBeforePremiere: 3, // schedule a "you likely won't hear back" reminder this far before premiere
};
const APP_STATUS_META = {
  'in-process':      { label:'In Process',      tone:'#16A34A', order:0, blurb:'They’ve reached out. Keep this warm.' },
  'waiting':         { label:'Waiting',         tone:'#2A4A5E', order:1, blurb:'Still in play. Casting may still be reviewing.' },
  'likely-cold':     { label:'Likely Cold',     tone:'#B45309', order:2, blurb:'No word in a while. Probably not moving forward, but not confirmed.' },
  'probably-passed': { label:'Probably Passed', tone:'#DC2626', order:3, blurb:'Premiere is close/over and you haven’t heard — this season’s casting is likely locked.' },
};
const _appParse = s => (s ? new Date(s + 'T12:00:00') : null);
const _appFmt   = s => (s ? new Date(s + 'T12:00:00').toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : '—');
// Returns { key, why, needPremiere } — status is ESTIMATE, never a guarantee.
function computeAppStatus(app, ref = new Date()) {
  const today    = new Date(ref.toISOString().slice(0,10) + 'T12:00:00');
  const applied  = _appParse(app.appliedDate);
  const premiere = _appParse(app.premiereDate);
  const close    = _appParse(app.castingCloseDate);
  const contact  = _appParse(app.lastContactDate);
  const dDays    = d => Math.round((d - today) / 86400000);
  // 1. IN PROCESS — they reached out (manual signal wins over everything)
  if (contact) return { key:'in-process', why:`They reached out ${_appFmt(app.lastContactDate)}.` };
  // 2. PROBABLY PASSED — premiere/close within 30d or already passed, no contact
  if (premiere) {
    const n = dDays(premiere);
    if (n <= APP_STATUS_RULES.premiereSoonDays)
      return { key:'probably-passed', why: n < 0 ? `Premiered ${-n} day${-n===1?'':'s'} ago and no word.` : `Premieres in ${n} day${n===1?'':'s'} and no word.` };
  }
  if (close) {
    const n = dDays(close);
    if (n <= APP_STATUS_RULES.premiereSoonDays)
      return { key:'probably-passed', why: n < 0 ? `Casting closed ${-n} day${-n===1?'':'s'} ago with no word.` : `Casting closes in ${n} day${n===1?'':'s'} and no word.` };
  }
  // 3. LIKELY COLD — > 10 weeks since applied, no contact, no premiere known
  if (applied && !premiere) {
    const wks = Math.floor(-dDays(applied) / 7);
    if (wks > APP_STATUS_RULES.likelyColdWeeks)
      return { key:'likely-cold', why:`${wks} weeks since you applied, no word, no premiere date set.`, needPremiere:true };
  }
  // 4. WAITING / OPEN (default)
  if (premiere) return { key:'waiting', why:`Premiere ~${dDays(premiere)} days out — casting may still be reviewing.` };
  return { key:'waiting', why: applied ? `Applied ${-dDays(applied)} days ago — casting may still be reviewing.` : 'Casting may still be reviewing.', needPremiere:true };
}

// Compact tracker UI. applications persist to localStorage (the casting tab is
// device-local; this matches that). Status is recomputed on every render/load, so
// a Waiting app flips to Probably Passed automatically as its premiere approaches.
function ApplicationTracker({ applications, setApplications }) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 700;
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ show:'', network:'', appliedDate:new Date().toISOString().slice(0,10), premiereDate:'', castingCloseDate:'', lastContactDate:'', notes:'', applyUrlUsed:'' });
  const blank = { show:'', network:'', appliedDate:new Date().toISOString().slice(0,10), premiereDate:'', castingCloseDate:'', lastContactDate:'', notes:'', applyUrlUsed:'' };

  const addApp = () => {
    if (!form.show.trim()) return;
    setApplications(prev => [...prev, { ...form, id:`app${Date.now()}`, remindedFor:'' }]);
    setForm(blank); setAdding(false);
  };
  const patch = (id, fields) => setApplications(prev => prev.map(a => a.id === id ? { ...a, ...fields } : a));
  const remove = id => setApplications(prev => prev.filter(a => a.id !== id));

  // Phase 5 — schedule a status reminder via the FIXED /api/remind (fires on the
  // right date via scheduled_at, not on creation). Dedupes per app+premiere date.
  const scheduleReminder = (app) => {
    if (!app.premiereDate) return;
    const remind = new Date(app.premiereDate + 'T12:00:00');
    remind.setDate(remind.getDate() - APP_STATUS_RULES.remindWeeksBeforePremiere * 7);
    const remindDate = remind.toISOString().slice(0,10);
    fetch('/api/remind', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({
      brand: app.show,
      nextStep: `${app.show} premieres in ~${APP_STATUS_RULES.remindWeeksBeforePremiere} weeks. If casting hasn't reached out, you likely won't hear back this season.`,
      remindDate,
      idempotencyKey: `appremind-${app.id}-${app.premiereDate}`,
    }) })
      .then(async r => { const d = await r.json().catch(()=>({})); console.log('[app-remind]', r.status, d); patch(app.id, { remindedFor: app.premiereDate }); })
      .catch(e => console.log('[app-remind] error', e));
  };

  const groups = Object.keys(APP_STATUS_META).sort((a,b)=>APP_STATUS_META[a].order-APP_STATUS_META[b].order);
  const withStatus = applications.map(a => ({ ...a, _status: computeAppStatus(a) }));
  const dateField = (app, key, label) => (
    <label style={{ fontSize:10, color:SLATE, display:'flex', flexDirection:'column', gap:2 }}>{label}
      <input type="date" value={app[key] || ''} onChange={e => patch(app.id, { [key]: e.target.value })}
        style={{ background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:6, padding:'5px 7px', fontSize:11, fontFamily:'inherit', color:TEXT, outline:'none', colorScheme:'light' }} />
    </label>
  );

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
        <div style={{ fontSize:12, color:SLATE }}>{applications.length} application{applications.length===1?'':'s'} tracked · statuses are date-based estimates, not guarantees</div>
        {!adding && <button onClick={()=>setAdding(true)} style={{ background:BLUE, color:TEXT, border:'none', borderRadius:10, padding:'8px 16px', fontWeight:800, fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>+ Log application</button>}
      </div>

      {adding && (
        <Card style={{ marginBottom:14 }}>
          <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:10 }}>
            <input placeholder="Show name" value={form.show} onChange={e=>setForm({...form, show:e.target.value})} style={{ background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:6, padding:'7px 9px', fontSize:12, fontFamily:'inherit', color:TEXT, outline:'none' }} />
            <input placeholder="Network" value={form.network} onChange={e=>setForm({...form, network:e.target.value})} style={{ background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:6, padding:'7px 9px', fontSize:12, fontFamily:'inherit', color:TEXT, outline:'none' }} />
            <label style={{ fontSize:10, color:SLATE, display:'flex', flexDirection:'column', gap:2 }}>Applied date<input type="date" value={form.appliedDate} onChange={e=>setForm({...form, appliedDate:e.target.value})} style={{ background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:6, padding:'5px 7px', fontSize:11, fontFamily:'inherit', colorScheme:'light' }} /></label>
            <label style={{ fontSize:10, color:SLATE, display:'flex', flexDirection:'column', gap:2 }}>Premiere date (optional)<input type="date" value={form.premiereDate} onChange={e=>setForm({...form, premiereDate:e.target.value})} style={{ background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:6, padding:'5px 7px', fontSize:11, fontFamily:'inherit', colorScheme:'light' }} /></label>
            <label style={{ fontSize:10, color:SLATE, display:'flex', flexDirection:'column', gap:2 }}>Casting close (optional)<input type="date" value={form.castingCloseDate} onChange={e=>setForm({...form, castingCloseDate:e.target.value})} style={{ background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:6, padding:'5px 7px', fontSize:11, fontFamily:'inherit', colorScheme:'light' }} /></label>
            <input placeholder="Apply URL used (optional)" value={form.applyUrlUsed} onChange={e=>setForm({...form, applyUrlUsed:e.target.value})} style={{ background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:6, padding:'7px 9px', fontSize:12, fontFamily:'inherit', color:TEXT, outline:'none' }} />
          </div>
          <textarea rows="2" placeholder="Notes (tape sent, contact name, etc.)" value={form.notes} onChange={e=>setForm({...form, notes:e.target.value})} style={{ width:'100%', marginTop:10, background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:6, padding:'7px 9px', fontSize:12, fontFamily:'inherit', color:TEXT, outline:'none', resize:'vertical' }} />
          <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:10 }}>
            <button onClick={()=>{setAdding(false); setForm(blank);}} style={{ background:'#FFFFFF', color:TEXT, border:`1px solid ${BDR}`, borderRadius:8, padding:'8px 14px', fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>Cancel</button>
            <button onClick={addApp} style={{ background:TEXT, color:'#fff', border:'none', borderRadius:8, padding:'8px 14px', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>Add</button>
          </div>
        </Card>
      )}

      {applications.length === 0 && !adding && (
        <Card><div style={{ fontSize:13, color:SLATE }}>No applications logged yet. Hit <strong>+ Log application</strong> (or "Track this application" on a casting) to start. Statuses update automatically from the dates you enter.</div></Card>
      )}

      {groups.map(g => {
        const items = withStatus.filter(a => a._status.key === g);
        if (!items.length) return null;
        const meta = APP_STATUS_META[g];
        return (
          <div key={g} style={{ marginBottom:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <span style={{ width:9, height:9, borderRadius:9, background:meta.tone }} />
              <div style={{ fontSize:11, color:TEXT, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:800 }}>{meta.label}</div>
              <div style={{ fontSize:11, color:SLATE }}>· {items.length} · {meta.blurb}</div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {items.map(app => (
                <Card key={app.id}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:10 }}>
                    <div style={{ minWidth:0 }}>
                      <div style={{ fontSize:15, fontWeight:700, color:TEXT }}>{app.show || '(untitled)'}</div>
                      <div style={{ fontSize:11, color:SLATE, marginTop:2 }}>{app.network || 'Network TBD'} · applied {_appFmt(app.appliedDate)}</div>
                    </div>
                    <span style={{ fontSize:10, fontWeight:800, color:'#fff', background:meta.tone, borderRadius:20, padding:'4px 10px', whiteSpace:'nowrap' }}>{meta.label}</span>
                  </div>
                  <div style={{ fontSize:12, color:TEXT, marginTop:8, background:`${meta.tone}14`, borderLeft:`3px solid ${meta.tone}`, borderRadius:4, padding:'7px 10px' }}>
                    Why: {app._status.why} <span style={{ color:SLATE }}>(estimate)</span>
                  </div>
                  {app._status.needPremiere && (
                    <div style={{ fontSize:11, color:'#B45309', marginTop:6 }}>↳ Add a premiere date to sharpen this status.</div>
                  )}
                  <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)', gap:8, marginTop:10 }}>
                    {dateField(app, 'appliedDate', 'Applied')}
                    {dateField(app, 'premiereDate', 'Premiere')}
                    {dateField(app, 'castingCloseDate', 'Casting close')}
                    {dateField(app, 'lastContactDate', 'Last contact')}
                  </div>
                  <textarea rows="2" placeholder="Notes" value={app.notes || ''} onChange={e=>patch(app.id, { notes:e.target.value })} style={{ width:'100%', marginTop:8, background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:6, padding:'6px 9px', fontSize:12, fontFamily:'inherit', color:TEXT, outline:'none', resize:'vertical' }} />
                  <div style={{ display:'flex', gap:8, marginTop:8, flexWrap:'wrap', alignItems:'center' }}>
                    {app.applyUrlUsed && <a href={app.applyUrlUsed} target="_blank" rel="noopener noreferrer" style={{ fontSize:11, color:'#2A4A5E', fontWeight:700 }}>Apply link used ↗</a>}
                    {app.premiereDate && (app.remindedFor === app.premiereDate
                      ? <span style={{ fontSize:11, color:'#16A34A' }}>🔔 Reminder set for ~3wk before premiere</span>
                      : <button onClick={()=>scheduleReminder(app)} style={{ background:'none', border:`1px solid ${BLUE}`, color:'#2A4A5E', borderRadius:7, padding:'5px 10px', fontSize:11, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>🔔 Remind me before premiere</button>)}
                    <button onClick={()=>remove(app.id)} style={{ marginLeft:'auto', background:'none', border:`1px solid ${BDR}`, color:'#6E6E6E', borderRadius:7, padding:'5px 10px', fontSize:11, cursor:'pointer', fontFamily:'inherit' }}>Remove</button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function RealityCastingTab() {
  const [cards, setCards] = useState(SEED_CASTINGS);
  const [applications, setApplications] = useState(() => load('pf_applications', []));
  useEffect(() => { save('pf_applications', applications); }, [applications]);
  const trackApplication = (card) => {
    const ap = resolveApply(card);
    setApplications(prev => prev.some(a => a.fromCardId === card.id)
      ? prev
      : [...prev, { id:`app${Date.now()}`, fromCardId:card.id, show:card.showName, network:card.network, appliedDate:new Date().toISOString().slice(0,10), premiereDate:'', castingCloseDate:card.deadline||'', lastContactDate:'', notes:'', applyUrlUsed:ap?.url||'', remindedFor:'' }]);
    setActiveTab('tracker');
  };
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState({ market:'all', format:'all', eligibility:'all', scoreFloor:3 });
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [favIds, setFavIds] = useState(() => load('pf_casting_favorites', []));
  useEffect(() => { localStorage.setItem('pf_casting_favorites', JSON.stringify(favIds)); }, [favIds]);
  const toggleFav = (id) => setFavIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  // Always-visible tile model (2026-09-29): every tracked show renders a tile.
  // "Casting Now" = applications being taken right now; everything else shows
  // "Not casting now" with its typical window. No show is ever hidden from the board.
  const openList    = cards.filter(c => c.bucket !== 'no' && c.castingStatus === 'open');
  const closedList  = cards.filter(c => c.bucket !== 'no' && c.castingStatus !== 'open');
  // Deadline alerts: open castings with a known deadline closing within 14 days.
  const closingSoon = openList.filter(c => c.deadline && !castingIsClosed(c.deadline) && castingDaysUntil(c.deadline) <= 14)
    .sort((a,b) => castingDaysUntil(a.deadline) - castingDaysUntil(b.deadline));

  // All sub-tabs share one array and one switch handler (Annual Cycles
  // included). No per-tab branching anywhere in this strip.
  const castingTabs = [
    ['all','All Shows'],
    ['now',`Casting Now${openList.length?` (${openList.length})`:''}`],
    ['closed',`Not Casting Now${closedList.length?` (${closedList.length})`:''}`],
    ['watchlist',`Watchlist${favIds.length?` (${favIds.length})`:''}`],
    ['tracker',`My Applications${applications.length?` (${applications.length})`:''}`],
  ];

  // Every tracked show renders a tile. 'now' shows only shows taking applications;
  // 'all' shows everything with casting-now first.
  const visible = cards.filter(c => {
    if (c.bucket === 'no') return false;
    if (activeTab === 'now' && c.castingStatus !== 'open') return false;
    if (activeTab === 'closed' && c.castingStatus === 'open') return false;
    if (activeTab === 'watchlist' && !favIds.includes(c.id)) return false;
    if (filters.market !== 'all' && c.market !== filters.market) return false;
    if (filters.format !== 'all' && c.formatType !== filters.format) return false;
    if (filters.eligibility === 'duo' && !c.flags.includes('duo-eligible') && !c.flags.includes('apply-with-dan')) return false;
    if (filters.eligibility === 'solo' && (c.flags.includes('duo-eligible') || c.flags.includes('apply-with-dan'))) return false;
    if (c.fitScore < filters.scoreFloor) return false;
    return true;
  }).sort((a,b) => ((b.castingStatus === 'open') ? 1 : 0) - ((a.castingStatus === 'open') ? 1 : 0) || b.fitScore - a.fitScore);

  const formatOptions = [...new Set(cards.filter(c => c.bucket !== 'no').map(c => c.formatType))];
  const open       = openList;
  const inFlight   = cards.filter(c => ['applied','first-tape','callback','producer-interview'].includes(c.pipelineStatus));
  const topScore   = open.length ? Math.max(...open.map(c => c.fitScore)) : 0;
  const topCard    = open.filter(c => c.fitScore === topScore)[0];
  const avg        = open.length ? Math.round(open.reduce((s,c) => s + c.fitScore, 0) / open.length * 10) / 10 : 0;

  const updatePipeline = (id, stage) => {
    setCards(cards.map(c => c.id === id ? { ...c, pipelineStatus:stage } : c));
    if (selected && selected.id === id) setSelected({ ...selected, pipelineStatus:stage });
  };
  const addQuickCasting = (text) => {
    if (!text.trim()) return;
    const newCard = makeCasting({
      id: `c${Date.now()}`,
      showName: text.split('\n')[0].slice(0,60) || 'Untitled casting',
      network: 'TBD', formatType:'social-strategy', market:'US',
      castingStatus:'open', typicalWindow: '',
      deadline: castingDateFromToday(14), pipelineStatus:'researching',
      applyLink: '', oneLineWhy:'Just added — review fields and adjust scoring inputs.',
      flags:['solo'], dqRisk:false,
      scoreInputs:{ brandFit:6, audienceOverlap:6, exposureValue:6, careerUpside:6, networkEcosystem:6, timeCommitmentDays:14, ndaMonths:12, payTier:'mid', eligibility:'solo-only' }
    });
    setCards([newCard, ...cards]);
  };

  const Pill = ({ active, children, onClick }) => (
    <button onClick={onClick} style={{
      padding:'6px 12px', borderRadius:20, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit',
      background: active ? TEXT : '#FFFFFF', color: active ? '#FFFFFF' : SLATE,
      border: `1px solid ${active ? TEXT : BDR}`, whiteSpace:'nowrap',
    }}>{children}</button>
  );

  return (
    <div>
      <div style={{ marginBottom:18 }}>
        <Label>reality tv casting</Label>
        <div style={{ fontSize:24, fontWeight:700, color:TEXT, lineHeight:1.1, letterSpacing:'-0.5px' }}>What's open. What scores. What you should tape next.</div>
      </div>

      {/* Stat tiles */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px,1fr))', gap:12, marginBottom:18 }}>
        <div style={{ background:'#E4F8FC', borderRadius:8, padding:18, border:`1px solid ${BLUE}66` }}>
          <div style={{ fontSize:10, color:TEXT, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>Top fit score</div>
          <div style={{ fontSize:30, fontWeight:800, color:TEXT, marginTop:4, lineHeight:1 }}>{topScore.toFixed(1)}</div>
          <div style={{ fontSize:11, color:TEXT, marginTop:4 }}>casting now</div>
        </div>
        <Card>
          <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>Live applications</div>
          <div style={{ fontSize:30, fontWeight:800, color:TEXT, marginTop:4, lineHeight:1 }}>{inFlight.length}</div>
          <div style={{ fontSize:11, color:SLATE, marginTop:4 }}>in flight</div>
        </Card>
        <Card>
          <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>Casting now</div>
          <div style={{ fontSize:30, fontWeight:800, color:TEXT, marginTop:4, lineHeight:1 }}>{open.length}</div>
          <div style={{ fontSize:11, color:SLATE, marginTop:4 }}>apply today</div>
        </Card>
        <Card>
          <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>Avg fit score</div>
          <div style={{ fontSize:30, fontWeight:800, color:TEXT, marginTop:4, lineHeight:1 }}>{avg.toFixed(1)}</div>
          <div style={{ fontSize:11, color:SLATE, marginTop:4 }}>across open queue</div>
        </Card>
      </div>

      {/* Persona summary */}
      <Card style={{ marginBottom:14 }}>
        <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:6 }}>What's casting right now that fits you</div>
        {topCard ? (
          <>
            <div style={{ fontSize:16, fontWeight:600, color:TEXT, lineHeight:1.4 }}>
              Top of your queue: <span style={{ fontWeight:800 }}>{topCard.showName}</span> ({topCard.network}). Scored <span style={{ fontWeight:800 }}>{topCard.fitScore}/10</span> — {topCard.oneLineWhy.toLowerCase()}
            </div>
            <div style={{ fontSize:12, color:SLATE, marginTop:8 }}>{open.length} shows casting now · casting data last updated {CASTING_CHECKED_LABEL}.</div>
          </>
        ) : (
          <div style={{ fontSize:14, color:TEXT }}>Nothing casting right now — every tracked show is below with its usual window.</div>
        )}
      </Card>

      {/* Paste & score */}
      <Card style={{ marginBottom:14 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:14 }}>
          <div>
            <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>Paste &amp; score</div>
            <div style={{ fontSize:12, color:SLATE, marginTop:4 }}>Drop a casting URL or brief — gets scored against your profile and added to the feed.</div>
          </div>
          {!pasteOpen && <button onClick={() => setPasteOpen(true)} style={{ background:BLUE, color:TEXT, border:'none', borderRadius:10, padding:'9px 18px', fontWeight:800, fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>+ Add casting</button>}
        </div>
        {pasteOpen && (
          <div style={{ marginTop:12 }}>
            <textarea rows="3" placeholder="Paste a casting URL, producer email, or copied brief here..." value={pasteText} onChange={e => setPasteText(e.target.value)}
              style={{ width:'100%', background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:8, padding:'10px 12px', fontSize:13, fontFamily:'inherit', color:TEXT, outline:'none', resize:'vertical' }} />
            <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:8 }}>
              <button onClick={() => { setPasteOpen(false); setPasteText(''); }} style={{ background:'#FFFFFF', color:TEXT, border:`1px solid ${BDR}`, borderRadius:8, padding:'8px 14px', fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>Cancel</button>
              <button onClick={() => { addQuickCasting(pasteText); setPasteText(''); setPasteOpen(false); }} style={{ background:TEXT, color:'#FFFFFF', border:'none', borderRadius:8, padding:'8px 14px', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>Score &amp; add</button>
            </div>
            <div style={{ fontSize:10, color:'#6E6E6E', marginTop:6 }}>Phase 1: opens a quick-add stub. Phase 2 wires AI extraction so a URL auto-fills everything.</div>
          </div>
        )}
      </Card>

      {/* Sub-tabs */}
      <div style={{ display:'flex', gap:0, borderBottom:`1px solid ${BDR}`, marginBottom:14, flexWrap:'wrap' }}>
        {castingTabs.map(([k,l]) => (
          <div key={k} onClick={() => setActiveTab(k)} style={{
            padding:'10px 18px', fontSize:12, fontWeight:600, cursor:'pointer',
            color: activeTab===k ? TEXT : SLATE, borderBottom: activeTab===k ? `2px solid ${TEXT}` : '2px solid transparent', marginBottom:'-1px',
          }}>{l}</div>
        ))}
      </div>

      {activeTab === 'tracker' && <ApplicationTracker applications={applications} setApplications={setApplications} />}

      {/* Deadline alerts: banner surfaces open castings closing within 14 days */}
      {activeTab !== 'tracker' && closingSoon.length > 0 && (
        <div style={{ background:'#FFF7E0', border:`1px solid ${YELL}`, borderRadius:8, padding:'10px 14px', marginBottom:14 }}>
          <div style={{ fontSize:10, color:'#8A6A10', textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:800, marginBottom:4 }}>closing within 14 days</div>
          <div style={{ fontSize:12, color:TEXT, lineHeight:1.7 }}>
            {closingSoon.map(c => (<span key={c.id} style={{ marginRight:16 }}><strong>{c.showName}</strong> · {castingDeadlineLabel(c.deadline)}</span>))}
          </div>
        </div>
      )}

      {activeTab !== 'tracker' && (<>

      {/* Filters */}
      <Card style={{ marginBottom:14 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
          <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>Filters</div>
          <div style={{ fontSize:10, color:'#6E6E6E' }}>Showing {visible.length} of {cards.filter(c => c.bucket!=='no').length} (format-archived hidden)</div>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div>
            <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:600, marginBottom:6 }}>Market</div>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {['all','US','AU','CA','INTL'].map(m => <Pill key={m} active={filters.market===m} onClick={() => setFilters({...filters, market:m})}>{m==='all'?'All':m}</Pill>)}
            </div>
          </div>
          <div>
            <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:600, marginBottom:6 }}>Format</div>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              <Pill active={filters.format==='all'} onClick={() => setFilters({...filters, format:'all'})}>All</Pill>
              {formatOptions.map(f => <Pill key={f} active={filters.format===f} onClick={() => setFilters({...filters, format:f})}>{CASTING_FORMAT_LABELS[f]}</Pill>)}
            </div>
          </div>
          <div style={{ display:'flex', gap:24, flexWrap:'wrap' }}>
            <div>
              <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:600, marginBottom:6 }}>Eligibility</div>
              <div style={{ display:'flex', gap:6 }}>
                {[['all','Any'],['solo','Solo'],['duo','+ Dan']].map(([k,l]) => <Pill key={k} active={filters.eligibility===k} onClick={() => setFilters({...filters, eligibility:k})}>{l}</Pill>)}
              </div>
            </div>
            <div>
              <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:600, marginBottom:6 }}>Fit score floor</div>
              <div style={{ display:'flex', gap:6 }}>
                {[3,5,7,8].map(n => <Pill key={n} active={filters.scoreFloor===n} onClick={() => setFilters({...filters, scoreFloor:n})}>{n}+</Pill>)}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Feed */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(340px,1fr))', gap:14 }}>
        {visible.length === 0 ? (
          <Card style={{ gridColumn:'1/-1', textAlign:'center', padding:40 }}>
            <div style={{ color:SLATE, fontSize:13 }}>{activeTab === 'watchlist' ? 'Your watchlist is empty. Tap the ☆ on any listing to add it here, and this tab becomes your apply shortlist.' : 'Nothing matches these filters. Try lowering the fit score floor or switching tabs.'}</div>
          </Card>
        ) : visible.map(c => {
          const sc = castingScoreColor(c.fitScore);
          const isOpen = c.castingStatus === 'open';
          return (
            <Card key={c.id} style={{ cursor:'pointer', padding:16 }}>
              <div onClick={() => setSelected(c)} style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                <div style={{ width:42, height:42, borderRadius:'50%', background:sc.bg, color:sc.color, border:`2px solid ${sc.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:800, flexShrink:0 }}>{c.fitScore}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8 }}>
                    <div>
                      <div style={{ fontSize:14, fontWeight:700, color:TEXT, lineHeight:1.3 }}>{c.showName}</div>
                      <div style={{ fontSize:11, color:SLATE, marginTop:2 }}>{c.network} · {c.market}</div>
                    </div>
                    <div style={{ display:'flex', gap:6, alignItems:'center', flexShrink:0 }}>
                      <button onClick={(e) => { e.stopPropagation(); toggleFav(c.id); }} title={favIds.includes(c.id) ? 'Remove from watchlist' : 'Add to watchlist'} aria-label="Toggle watchlist" style={{ background:'none', border:'none', cursor:'pointer', fontSize:19, lineHeight:1, padding:2, fontFamily:'inherit', color: favIds.includes(c.id) ? '#E8A33D' : '#C3CEDA' }}>{favIds.includes(c.id) ? '★' : '☆'}</button>
                      {c.dqRisk && <Tag color="#A32D2D">DQ risk</Tag>}
                    </div>
                  </div>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginTop:10 }}>
                    <Tag color={SLATE}>{CASTING_FORMAT_LABELS[c.formatType]}</Tag>
                    <Tag color={isOpen ? '#2A4A5E' : SLATE}>{isOpen ? 'CASTING NOW' : 'NOT CASTING NOW'}</Tag>
                    {c.flags.includes('apply-with-dan') && <Tag color={SLATE}>+ Dan</Tag>}
                    {c.flags.includes('annual') && <Tag color={SLATE}>Annual</Tag>}
                  </div>
                  <div style={{ fontSize:12, color:SLATE, marginTop:10, lineHeight:1.4 }}>{c.oneLineWhy}</div>
                  {isOpen ? (
                    (() => { const ap = resolveApply(c); return ap ? (
                      <a href={ap.url} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} style={{ display:'inline-block', marginTop:8, fontSize:12, fontWeight:800, color: ap.source === 'verified-portal' ? '#2A4A5E' : BLUE, textDecoration:'none' }}>{ap.label} →</a>
                    ) : null; })()
                  ) : (c.typicalWindow ? (
                    <div style={{ fontSize:11, color:'#6E6E6E', marginTop:8 }}>Usual window: {c.typicalWindow}</div>
                  ) : null)}
                  <div style={{ fontSize:10, color:'#6E6E6E', marginTop:8, fontStyle:'italic' }}>{c.fitReasoning}</div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div style={{ fontSize:10, color:'#6E6E6E', marginTop:18, paddingBottom:8 }}>
        Phase 1 — feed, fit score, filters. Auto-archived shows (cooking / dating / athletic / etc.) hidden by default.
      </div>
      </>)}

      {/* Detail modal */}
      {selected && (
        <div onClick={() => setSelected(null)} style={{ position:'fixed', inset:0, background:'rgba(26,39,68,0.5)', zIndex:200, display:'flex', alignItems:'flex-start', justifyContent:'center', padding:'5vh 16px', overflowY:'auto' }}>
          <div onClick={e => e.stopPropagation()} style={{ background:'#FFFFFF', borderRadius:12, maxWidth:620, width:'100%', boxShadow:'0 8px 20px -8px rgba(42,74,94,0.18)' }}>
            <div style={{ padding:24, borderBottom:`1px solid ${BDR}`, display:'flex', alignItems:'flex-start', gap:14 }}>
              <div style={{ width:42, height:42, borderRadius:'50%', background:castingScoreColor(selected.fitScore).bg, color:castingScoreColor(selected.fitScore).color, border:`2px solid ${castingScoreColor(selected.fitScore).border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:800, flexShrink:0 }}>{selected.fitScore}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:18, fontWeight:700, color:TEXT, lineHeight:1.3 }}>{selected.showName}</div>
                <div style={{ fontSize:12, color:SLATE, marginTop:4 }}>{selected.network} · {selected.market}</div>
              </div>
              <button onClick={() => toggleFav(selected.id)} title={favIds.includes(selected.id) ? 'Remove from watchlist' : 'Add to watchlist'} aria-label="Toggle watchlist" style={{ background:'none', border:'none', cursor:'pointer', fontSize:22, lineHeight:1, padding:4, fontFamily:'inherit', color: favIds.includes(selected.id) ? '#E8A33D' : '#C3CEDA' }}>{favIds.includes(selected.id) ? '★' : '☆'}</button>
              <button onClick={() => setSelected(null)} style={{ background:'#FFFFFF', color:TEXT, border:`1px solid ${BDR}`, borderRadius:8, padding:'6px 12px', fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>Close</button>
            </div>
            <div style={{ padding:24 }}>
              <div style={{ marginBottom:18 }}>
                <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700, marginBottom:6 }}>Why this scored</div>
                <div style={{ fontSize:13, color:TEXT }}>{selected.fitReasoning}</div>
                <div style={{ fontSize:13, color:SLATE, marginTop:8 }}>{selected.oneLineWhy}</div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:18 }}>
                {[
                  ['Format', CASTING_FORMAT_LABELS[selected.formatType]],
                  ['Status', selected.castingStatus === 'open' ? 'Casting now' : 'Not casting now'],
                  ['Usual window', selected.typicalWindow || '—'],
                  ['Career upside', `${selected.scoreInputs.careerUpside ?? '—'}/10`],
                  ['Exposure value', `${selected.scoreInputs.exposureValue}/10`],
                  ['Network ecosystem', `${selected.scoreInputs.networkEcosystem ?? '—'}/10`],
                  ['Audience overlap', `${selected.scoreInputs.audienceOverlap}/10`],
                  ['Brand fit', `${selected.scoreInputs.brandFit}/10`],
                  ['Pay tier', selected.scoreInputs.payTier],
                  ['Eligibility', selected.scoreInputs.eligibility],
                  ['Time commitment', `${selected.scoreInputs.timeCommitmentDays} days`],
                  ['NDA length', `${selected.scoreInputs.ndaMonths} months`],
                ].map(([k,v]) => (
                  <div key={k}>
                    <div style={{ fontSize:9, color:SLATE, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:600 }}>{k}</div>
                    <div style={{ fontSize:13, color:TEXT, marginTop:3 }}>{v}</div>
                  </div>
                ))}
              </div>
              {selected.dqRisk && (
                <div style={{ background:'#FBF1DC', border:'1px solid #ECD9AC', borderRadius:8, padding:12, marginBottom:18 }}>
                  <div style={{ fontSize:10, color:'#8A6A10', textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700 }}>DQ risk</div>
                  <div style={{ fontSize:12, color:TEXT, marginTop:4 }}>{selected.dqRiskNotes}</div>
                </div>
              )}
              <div style={{ marginBottom:14 }}>
                <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700, marginBottom:6 }}>Pipeline stage</div>
                <select value={selected.pipelineStatus} onChange={e => updatePipeline(selected.id, e.target.value)}
                  style={{ width:'100%', background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:8, padding:'9px 12px', color:TEXT, fontSize:13, fontFamily:'inherit', outline:'none' }}>
                  {['researching','applied','first-tape','callback','producer-interview','booked','rejected','ghosted'].map(s => <option key={s} value={s}>{s.split('-').map(w => w[0].toUpperCase()+w.slice(1)).join(' ')}</option>)}
                </select>
              </div>
              {(() => {
                const ap = resolveApply(selected);
                const alreadyTracked = applications.some(a => a.fromCardId === selected.id);
                const note = ap ? (ap.source === 'verified-portal' ? 'Verified application page'
                  : `${selected.network} official casting hub — this show's application is listed here`) : null;
                return (
                  <div>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                      {ap && <a href={ap.url} target="_blank" rel="noopener noreferrer" style={{ display:'inline-block', background:TEXT, color:'#FFFFFF', textDecoration:'none', borderRadius:8, padding:'9px 16px', fontSize:13, fontWeight:700 }}>{ap.label} →</a>}
                      <button onClick={() => { trackApplication(selected); setSelected(null); }} disabled={alreadyTracked}
                        style={{ background: alreadyTracked ? '#FAF7EC' : '#fff', color: alreadyTracked ? '#6E6E6E' : '#2A4A5E', border:`1px solid ${alreadyTracked ? BDR : BLUE}`, borderRadius:8, padding:'9px 16px', fontSize:13, fontWeight:700, cursor: alreadyTracked ? 'default' : 'pointer', fontFamily:'inherit' }}>
                        {alreadyTracked ? '✓ Tracked' : '+ Track this application'}</button>
                    </div>
                    {note && <div style={{ fontSize:10, color:SLATE, marginTop:6, lineHeight:1.5 }}>{note} · link checked {ap.checked}</div>}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// ── CRM client-details edit form (hoisted out of App's render) ───────────────
// Was previously `const EditForm = (...)` defined INSIDE the CRM tab's render
// IIFE, so every keystroke (setCrmBuf -> re-render) built a brand-new EditForm
// function; React then unmounted the old inputs and mounted fresh ones, dropping
// focus after each character. A stable top-level component keeps inputs mounted.
function CrmEditForm({ c, crmBuf, setCrmBuf, saveCrm, onCancel, deleteCrm, isMobile }) {
  useEffect(() => {
    console.log('[crm-fix] CrmEditForm MOUNTED (expect once per edit, not per keystroke)');
    return () => console.log('[crm-fix] CrmEditForm UNMOUNTED');
  }, []);
  console.log('[crm-fix] CrmEditForm render');
  const upd = (k, v) => {
    console.log('[crm-fix] keystroke \u2192 field=%s value=%o', k, v);
    setCrmBuf(p => ({ ...p, [k]: v }));
  };
  return (
    <div style={{ padding:'14px 16px', borderBottom:`1px solid ${BDR}`, background:`${OCEAN}44` }}>
      <div style={{ display:'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 1fr', gap:8, marginBottom:8 }}>
        <Inp value={crmBuf.b||''} onChange={v=>upd('b', v)} placeholder="Brand / Agency" />
        <Inp value={crmBuf.n||''} onChange={v=>upd('n', v)} placeholder="Contact person" />
        <Inp value={crmBuf.e||''} onChange={v=>upd('e', v)} placeholder="Email" />
      </div>
      <div style={{ display:'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4,1fr)', gap:8, marginBottom:8 }}>
        <Sel value={crmBuf.s||'Warm Lead'} onChange={v=>setCrmBuf(p=>({...p,s:v}))} options={CRM_STATUSES} />
        <Sel value={crmBuf.type||'Brand Direct'} onChange={v=>setCrmBuf(p=>({...p,type:v}))} options={CRM_TYPES} />
        <Sel value={crmBuf.country||'United States'} onChange={v=>setCrmBuf(p=>({...p,country:v}))} options={CRM_COUNTRIES} />
        <Inp value={(crmBuf.niche||[]).join(', ')} onChange={v=>upd('niche', v.split(',').map(x=>x.trim()).filter(Boolean))} placeholder="Niches (comma separated)" />
      </div>
      <div style={{ display:'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : '1fr 1fr 1fr 2fr', gap:8, marginBottom:10 }}>
        <Inp value={crmBuf.brands||''} onChange={v=>upd('brands', v)} placeholder="Brands they represent" />
        <Inp value={crmBuf.dealValue||0} onChange={v=>upd('dealValue', parseFloat(v)||0)} placeholder="Deal value $" />
        <Inp value={crmBuf.last||''} onChange={v=>upd('last', v)} placeholder="Last contact" />
        <Inp value={crmBuf.note||''} onChange={v=>upd('note', v)} placeholder="Notes" />
      </div>
      <div style={{ display:'flex', gap:8, alignItems:'center' }}>
        <button onClick={saveCrm} style={{ background:BLUE,color:TEXT,border:'none',borderRadius:8,padding:'8px 18px',fontWeight:700,fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>Save</button>
        <button onClick={onCancel} style={{ background:'#FFFFFF',color:TEXT,border:`1px solid ${BDR}`,borderRadius:8,padding:'8px 14px',fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>Cancel</button>
        <button onClick={() => { if(window.confirm(`Remove ${c.b}?`)) deleteCrm(c.id); }} style={{ background:'none',color:'#f87171',border:`1px solid #f8717144`,borderRadius:8,padding:'8px 14px',fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>Delete</button>
        <label style={{ display:'flex',alignItems:'center',gap:6,fontSize:12,color:SLATE,marginLeft:8,cursor:'pointer' }}>
          <input type="checkbox" checked={!!crmBuf.paidDeal} onChange={e=>setCrmBuf(p=>({...p,paidDeal:e.target.checked}))} />
          Paid deal history
        </label>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Overview delta layer — audience / engagement / avg-views trends over a window.
// Compares the live current value to a stored daily snapshot from N days ago.
// Never fabricates a delta: if there isn't N days of history yet, it shows a
// cold-start message instead of 0% or a placeholder number.
// ─────────────────────────────────────────────────────────────────────────────
const PLAT_META = [
  { k:'ig', label:'Instagram', Logo:IGLogo },
  { k:'tt', label:'TikTok',    Logo:TTLogo },
  { k:'yt', label:'YouTube',   Logo:YTLogo },
];
const WIN_DAYS = { '24h':1, '7d':7, '30d':30 };
const pacDate = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone:'America/Los_Angeles' }).format(d);
const PLAT_NAME = { ig:'Instagram', tt:'TikTok', yt:'YouTube' };

function Sparkline({ values, up }) {
  const pts = (values || []).filter(v => typeof v === 'number' && !isNaN(v));
  if (pts.length < 2) return <span style={{ fontSize:9, color:'#6E6E6E' }}>—</span>;
  const min = Math.min(...pts), max = Math.max(...pts), span = (max - min) || 1;
  const W = 56, H = 18;
  const d = pts.map((v, i) => `${(i / (pts.length - 1)) * W},${H - ((v - min) / span) * H}`).join(' ');
  return <svg width={W} height={H} style={{ display:'block' }}><polyline points={d} fill="none" stroke={up ? '#16A34A' : '#DC2626'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function Arrow({ pct }) {
  if (pct == null) return null;
  const up = pct >= 0;
  return <span style={{ color: up ? '#16A34A' : '#DC2626', fontWeight:800 }}>{up ? '▲' : '▼'} {Math.abs(pct).toFixed(1)}%</span>;
}

// ── overview section chrome ──────────────────────────────────────────────
// SecCtl: per-section collapse + up/down reorder controls (state persisted via
// the load()/save() helpers by the App). DeepCard: a Card that deep-links to a
// tab with pointer cursor + subtle hover affordance. RevenuePulseChart: compact
// 2026 monthly-revenue chart with labeled axes + prior-period dashed overlay.
function SecCtl({ collapsed, onToggle, onMove, isFirst, isLast }) {
  const btn = dis => ({
    background:'none', border:`1px solid ${BDR}`, borderRadius:6, width:22, height:22,
    fontSize:11, color:SLATE, fontFamily:'inherit', padding:0,
    display:'inline-flex', alignItems:'center', justifyContent:'center',
    opacity: dis ? 0.35 : 1, cursor: dis ? 'default' : 'pointer',
  });
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:4, flexShrink:0 }}>
      <button onClick={onToggle} title={collapsed ? 'expand section' : 'collapse section'} style={btn(false)}>{collapsed ? '▸' : '▾'}</button>
      <button onClick={() => onMove(-1)} disabled={isFirst} title="move section up" style={btn(isFirst)}>↑</button>
      <button onClick={() => onMove(1)} disabled={isLast} title="move section down" style={btn(isLast)}>↓</button>
    </span>
  );
}
function DeepCard({ tab, setTab, title, style, children, onOpen }) {
  const [hov, setHov] = useState(false);
  const hoverStyle = hov ? { boxShadow:'0 4px 12px rgba(42,74,94,0.10)', transform:'translateY(-1px)', borderColor: BLUE } : {};
  const activate = () => { if (onOpen) onOpen(); else if (setTab && tab) setTab(tab); };
  return (
    <Card style={{ cursor:'pointer', transition:'box-shadow .18s ease, transform .18s ease, border-color .18s ease', ...hoverStyle, ...style }}>
      <div role="link" tabIndex={0} title={title || (tab ? `open ${tab}` : 'open')}
        onClick={activate}
        onKeyDown={e => { if (e.key === 'Enter') activate(); }}
        onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
        style={{ outline:'none' }}>
        {children}
      </div>
    </Card>
  );
}
// Indices of revenueByMonth entries that belong to 2026 (REVENUE_MONTHS order).
function rev2026Idx(revenueMonths) {
  return (revenueMonths || []).map((x, i) => (x && x.y === 2026 ? i : -1)).filter(i => i >= 0);
}
function RevenuePulseChart({ revenueByMonth, revenueMonths, isMobile, setTab }) {
  const idx = rev2026Idx(revenueMonths);
  const rows = idx.map((ri, k) => ({
    m: (revenueByMonth[ri] || {}).m || '',
    r: (revenueByMonth[ri] || {}).r || 0,
    // prior-period overlay: the 4 months preceding jan 2026 (nov 2025 – feb 2026), aligned by index
    prev: (revenueByMonth[k] || {}).r || 0,
  }));
  const total26 = rows.reduce((s, x) => s + x.r, 0);
  if (!rows.length) return null;
  return (
    <DeepCard tab="revenue" setTab={setTab} title="open revenue">
      <div style={{ display:'flex', alignItems:'baseline', justifyContent:'space-between', flexWrap:'wrap', gap:8, marginBottom:6 }}>
        <div style={{ fontSize:10, color:'#2A4A5E', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>revenue pulse · 2026</div>
        <div style={{ fontSize:13, fontWeight:800, color:TEXT }}>{usd(total26)} <span style={{ fontSize:10, fontWeight:600, color:SLATE }}>ytd</span></div>
      </div>
      <ResponsiveContainer width="100%" height={isMobile ? 120 : 150}>
        <AreaChart data={rows} margin={{ top:4, right:8, bottom:20, left:4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={BDR} />
          <XAxis dataKey="m" stroke="#333" tick={{ fill:'#555', fontSize:10 }}
            label={{ value:'month', position:'insideBottom', offset:-4, fontSize:10, fill:'#6E6E6E' }} />
          <YAxis stroke="#333" tick={{ fill:'#555', fontSize:10 }} tickFormatter={v => `$${v}`} width={44} />
          <Tooltip contentStyle={{ background:CARD, border:`1px solid ${BDR}`, borderRadius:8, fontSize:12 }}
            formatter={(v, name) => [usd(v), name === 'prev' ? 'prior period' : '2026']} />
          <Area type="monotone" dataKey="prev" name="prev" stroke={SLATE} strokeWidth={1.5} strokeDasharray="5 4" fill="none" />
          <Area type="monotone" dataKey="r" name="r" stroke={BLUE} strokeWidth={2} fill={BLUE} fillOpacity={0.12} />
        </AreaChart>
      </ResponsiveContainer>
      <div style={{ display:'flex', gap:14, marginTop:4, fontSize:10, color:SLATE, flexWrap:'wrap' }}>
        <span><span style={{ display:'inline-block', width:14, height:3, background:BLUE, borderRadius:2, marginRight:5, verticalAlign:'middle' }} />2026</span>
        <span><span style={{ display:'inline-block', width:14, borderTop:`2px dashed ${SLATE}`, marginRight:5, verticalAlign:'middle' }} />prior period (nov 2025 – feb 2026)</span>
      </div>
    </DeepCard>
  );
}

function OverviewDeltaLayer({ snapshots, igFollowers, ttFollowers, ytSubs, igAnalytics, ttAnalytics, ytAnalytics, igConnected, ttConnected, ytConnected, flash, setFollowerEdit, analyticsWindow, setAnalyticsWindow, followerEvents, isMobile, setTab, secCtl, collapsed, revenueByMonth, revenueMonths }) {
  const connected = { ig: igConnected, tt: ttConnected, yt: ytConnected };
  const N = WIN_DAYS[analyticsWindow] || 7;
  const today = pacDate();
  const dates = Object.keys(snapshots || {}).sort();
  const targetDate = pacDate(new Date(Date.now() - N * 86400000));
  const compKey = [...dates].reverse().find(d => d <= targetDate);
  const compSnap = compKey ? snapshots[compKey] : null;
  const histDays = dates.length ? Math.floor((Date.now() - new Date(dates[0] + 'T12:00:00').getTime()) / 86400000) : 0;
  const coldDaysLeft = Math.max(1, N - histDays);

  const curVals = {
    // IG aggregates expose avgReach, not avgViews — fall back to avgReach so IG's
    // "Avg Views" cell populates (IG's closest analog to views is reach).
    ig: { f: igFollowers || 0, e: igAnalytics?.aggregates?.avgEngRate ?? null, v: igAnalytics?.aggregates?.avgViews ?? igAnalytics?.aggregates?.avgReach ?? null },
    tt: { f: ttFollowers || 0, e: ttAnalytics?.aggregates?.avgEngRate ?? null, v: ttAnalytics?.aggregates?.avgViews ?? null },
    yt: { f: ytSubs || 0,      e: ytAnalytics?.aggregates?.avgEngRate ?? null, v: ytAnalytics?.aggregates?.avgViews ?? null },
  };
  // [overview-delta] Phase 0: is each platform's analytics object even loaded here?
  console.log('[overview-delta] objects loaded —',
    'ig:', !!igAnalytics, '(v src:', igAnalytics?.aggregates?.avgViews != null ? 'avgViews' : (igAnalytics?.aggregates?.avgReach != null ? 'avgReach' : 'none') + ')',
    '| tt:', !!ttAnalytics, '| yt:', !!ytAnalytics,
    '| curVals:', JSON.stringify(curVals));
  const delta = (k, metric) => {
    const cur = curVals[k][metric];
    const comp = compSnap?.[k]?.[metric];
    if (cur == null) return { state:'no-current' };
    if (comp == null) return { state:'cold' };
    const abs = cur - comp;
    return { state:'ok', cur, comp, abs, pct: comp !== 0 ? (abs / comp) * 100 : null };
  };
  const seriesFor = (k, metric) => dates.filter(d => d >= targetDate && d <= today)
    .map(d => snapshots[d]?.[k]?.[metric]).filter(v => typeof v === 'number' && !isNaN(v));

  const liveTotal = (igFollowers || 0) + (ttFollowers || 0) + (ytSubs || 0);

  // ── REQUIRED console proofs ──
  console.log(`[overview-delta] window=${analyticsWindow} (N=${N}d) mergedTopTotal=${liveTotal} | arithmetic 13109+51569+1760=${13109 + 51569 + 1760} (===66438? ${13109 + 51569 + 1760 === 66438})`);
  console.log(`[overview-delta] merged top section — live-from-API dots present=${JSON.stringify(connected)} ; "updates every 5 min" cadence note=present`);
  console.log('[overview-delta] dedupe: follower count+delta+events render in TOP section ONLY; Per-Platform Health = engagement + avg views only (Followers Δ column removed)');
  PLAT_META.forEach(({ k, label }) => {
    const f = delta(k, 'f'), e = delta(k, 'e'), v = delta(k, 'v');
    console.log(`[overview-delta] ${label}: followers cur=${curVals[k].f} comp(${compKey || 'none'})=${compSnap?.[k]?.f ?? 'none'} Δ=${f.state === 'ok' ? f.abs : 'COLD(' + f.state + ')'} | eng cur=${curVals[k].e ?? 'n/a'} comp=${compSnap?.[k]?.e ?? 'none'} Δ=${e.state === 'ok' ? e.abs.toFixed(2) : 'COLD(' + e.state + ')'} | views cur=${curVals[k].v ?? 'n/a'} comp=${compSnap?.[k]?.v ?? 'none'} Δ=${v.state === 'ok' ? v.abs : 'COLD(' + v.state + ')'}`);
  });
  if (!compSnap) console.log(`[overview-delta] COLD START: ${histDays} day(s) of history — ${analyticsWindow} deltas available in ~${coldDaysLeft} day(s)`);

  const totalDelta = (() => {
    const cf = compSnap && compSnap.ig?.f != null && compSnap.tt?.f != null && compSnap.yt?.f != null
      ? compSnap.ig.f + compSnap.tt.f + compSnap.yt.f : null;
    if (cf == null) return { state:'cold' };
    const abs = liveTotal - cf;
    return { state:'ok', abs, pct: cf ? abs / cf * 100 : null };
  })();

  const metrics = [];
  PLAT_META.forEach(({ k, label }) => {
    [['f', 'followers'], ['e', 'engagement'], ['v', 'avg views']].forEach(([m, name]) => {
      const d = delta(k, m);
      if (d.state === 'ok' && d.pct != null) metrics.push({ label, name, pct: d.pct });
    });
  });
  metrics.sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct));
  const top = metrics[0];
  const THRESH = 10;

  const fmtPct = p => (p == null ? '—' : `${p >= 0 ? '+' : ''}${p.toFixed(1)}%`);
  const coldMsg = m => `Collecting data — ${m} delta available in ~${coldDaysLeft} day${coldDaysLeft === 1 ? '' : 's'}`;
  const winBtn = w => (
    <button key={w} onClick={() => setAnalyticsWindow(w)} style={{
      background: analyticsWindow === w ? BLUE : 'none', color: analyticsWindow === w ? TEXT : SLATE,
      border: `1px solid ${analyticsWindow === w ? BLUE : BDR}`, borderRadius:8, padding:'5px 14px',
      fontSize:11, fontWeight:700, cursor:'pointer', fontFamily:'inherit',
    }}>{w}</button>
  );
  const cell = (title, d, cur, fmtCur, metricKey, k) => (
    <div style={{ flex:1, minWidth:0 }}>
      <div style={{ fontSize:9, color:'#6E6E6E', textTransform:'uppercase', letterSpacing:'1px', marginBottom:3 }}>{title}</div>
      {d.state === 'ok' ? (
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <div><div style={{ fontSize:13, fontWeight:700, color:TEXT }}>{fmtCur(cur)}</div><div style={{ fontSize:10 }}><Arrow pct={d.pct} /></div></div>
          <Sparkline values={seriesFor(k, metricKey)} up={(d.pct || 0) >= 0} />
        </div>
      ) : (
        <div style={{ fontSize:9.5, color:'#6E6E6E' }}>{d.state === 'no-current' ? 'open Analytics to track' : coldMsg(title.toLowerCase())}</div>
      )}
    </div>
  );

  const headerEl = (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:8 }}>
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        <div style={{ fontSize:10, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'2.5px', fontWeight:700 }}>trends</div>
        {secCtl}
      </div>
      <div style={{ display:'flex', gap:6 }}>{['24h', '7d', '30d'].map(winBtn)}</div>
    </div>
  );
  if (collapsed) return headerEl;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
      {headerEl}

      {/* revenue pulse — 2026 monthly revenue w/ prior-period overlay (deep-links to revenue) */}
      <RevenuePulseChart revenueByMonth={revenueByMonth} revenueMonths={revenueMonths} isMobile={isMobile} setTab={setTab} />

      {/* Zone 1 — audience pulse */}
      <Card style={{ borderLeft:`3px solid ${BLUE}` }}>
        <div style={{ fontSize:10, color:'#2A4A5E', textTransform:'uppercase', letterSpacing:'2px', marginBottom:8, fontWeight:700 }}>audience pulse · {analyticsWindow}</div>
        <div style={{ display:'flex', alignItems:'baseline', gap:14, flexWrap:'wrap' }}>
          <div style={{ fontSize: isMobile ? 30 : 40, fontWeight:900, color:TEXT, letterSpacing:'-1px' }}>{fmtFull(liveTotal)}</div>
          {totalDelta.state === 'ok'
            ? <div style={{ fontSize:15, fontWeight:800, color: totalDelta.abs >= 0 ? '#16A34A' : '#DC2626' }}>{totalDelta.abs >= 0 ? '▲ +' : '▼ '}{fmtFull(Math.abs(totalDelta.abs))} ({fmtPct(totalDelta.pct)})</div>
            : <div style={{ fontSize:12, color:'#6E6E6E' }}>{coldMsg('follower')}</div>}
        </div>
        <div style={{ fontSize:11, color:SLATE, marginTop:6 }}>across all platforms · updates every 5 min</div>
        <div style={{ display:'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 1fr', gap:10, marginTop:14 }}>
          {PLAT_META.map(({ k, label, Logo }) => { const d = delta(k, 'f'); const conn = connected[k]; return (
            <div key={k} style={{ display:'flex', alignItems:'flex-start', gap:8, padding:'8px 10px', borderRadius:8, border:`1px solid ${flash === k ? BLUE : 'transparent'}`, boxShadow: flash === k ? `0 0 12px ${BLUE}44` : 'none', transition:'border-color 0.35s, box-shadow 0.35s' }}>
              <Logo size={16} />
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <span style={{ fontSize:9, color:'#6E6E6E', textTransform:'uppercase', letterSpacing:'1px', fontWeight:600 }}>{label}</span>
                  <span title={conn ? 'live from API' : 'manual'} style={{ width:6, height:6, borderRadius:'50%', background: conn ? '#22c55e' : '#CBD5E1' }} />
                </div>
                <div style={{ fontSize:16, fontWeight:800, color: flash === k ? BLUE : TEXT, transition:'color 0.35s' }}>{fmtFull(curVals[k].f)}</div>
                {d.state === 'ok'
                  ? <div style={{ fontSize:11 }}><Arrow pct={d.pct} /> <span style={{ color:'#6E6E6E' }}>({d.abs >= 0 ? '+' : ''}{fmtFull(d.abs)})</span></div>
                  : <div style={{ fontSize:9.5, color:'#6E6E6E' }}>{coldMsg('follower')}</div>}
                <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:4 }}>
                  <span style={{ fontSize:10, color: conn ? '#4ade80' : '#888' }}>{conn ? '● live from API' : '○ manual'}</span>
                  {!conn && <button onClick={() => setFollowerEdit({ key:k, label, val: curVals[k].f })} style={{ fontSize:9, color:BLUE, background:'none', border:`1px solid ${BLUE}44`, borderRadius:6, padding:'2px 8px', cursor:'pointer', fontFamily:'inherit' }}>update ✏</button>}
                </div>
              </div>
            </div>
          ); })}
        </div>
        {followerEvents && followerEvents.length > 0 && (
          <div style={{ marginTop:12, borderTop:`1px solid ${BDR}`, paddingTop:8, display:'flex', flexWrap:'wrap', gap:12 }}>
            {followerEvents.slice(0, 4).map((e, i) => (
              <span key={i} style={{ fontSize:10, color: e.delta >= 0 ? '#16A34A' : '#DC2626' }}>
                {new Date(e.t).toLocaleTimeString('en-US', { hour:'numeric', minute:'2-digit' })} — {PLAT_NAME[e.plat]} {e.delta >= 0 ? '+' : ''}{e.delta}
              </span>
            ))}
          </div>
        )}
      </Card>

      {/* Zone 2 — per-platform health */}
      <div>
        <Label>per-platform health · {analyticsWindow}</Label>
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {PLAT_META.map(({ k, label, Logo }) => (
            <DeepCard key={k} tab="analytics" setTab={setTab} title="open analytics">
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}><Logo size={16} /><span style={{ fontSize:12, fontWeight:800, color:TEXT }}>{label}</span></div>
              <div style={{ display:'flex', gap: isMobile ? 12 : 20, flexWrap:'wrap' }}>
                {/* Followers delta intentionally NOT shown here — it lives only in the merged top section (dedupe rule) */}
                {cell('Engagement', delta(k, 'e'), curVals[k].e, x => `${x}%`, 'e', k)}
                {cell('Avg Views', delta(k, 'v'), curVals[k].v, fmtViews, 'v', k)}
              </div>
            </DeepCard>
          ))}
        </div>
      </div>

      {/* Zone 3 — needs attention / biggest winner (one at a time) */}
      {top ? (
        Math.abs(top.pct) >= THRESH ? (
          top.pct < 0 ? (
            <Card style={{ borderLeft:'3px solid #DC2626', background:'#FEF2F2' }}>
              <div style={{ fontSize:10, color:'#DC2626', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:6 }}>⚠ needs attention</div>
              <div style={{ fontSize:14, fontWeight:700, color:'#991B1B' }}>{top.label} {top.name} down {Math.abs(top.pct).toFixed(1)}% over {analyticsWindow}</div>
              <button onClick={() => setTab('analytics')} style={{ marginTop:10, background:'#DC2626', color:'#fff', border:'none', borderRadius:8, padding:'7px 14px', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>Open Analytics →</button>
            </Card>
          ) : (
            <Card style={{ borderLeft:'3px solid #16A34A', background:'#F0FDF4' }}>
              <div style={{ fontSize:10, color:'#16A34A', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:6 }}>🚀 biggest winner</div>
              <div style={{ fontSize:14, fontWeight:700, color:'#166534' }}>{top.label} {top.name} up {top.pct.toFixed(1)}% over {analyticsWindow}</div>
            </Card>
          )
        ) : (
          <Card style={{ borderLeft:`3px solid ${BLUE}` }}>
            <div style={{ fontSize:10, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:6 }}>steady</div>
            <div style={{ fontSize:13, color:SLATE }}>No moves beyond ±{THRESH}% in the last {analyticsWindow}. Biggest shift: {top.label} {top.name} {fmtPct(top.pct)}.</div>
          </Card>
        )
      ) : (
        <Card style={{ borderLeft:`3px solid ${BLUE}` }}>
          <div style={{ fontSize:10, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:6 }}>collecting data</div>
          <div style={{ fontSize:13, color:SLATE }}>Trends appear once there are {N} days of snapshots (currently {histDays}). Live follower changes are tracked above in the meantime.</div>
        </Card>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// BRAND GUIDELINES TAB — read-only reference surface for editing videos.
// Fully self-contained styling (its own palette + inline styles) so nothing
// leaks into other tabs. No writes to any Command Center data.
// ═══════════════════════════════════════════════════════════════════════════
// ── Formats library (Act 09): Paul's video formats as a tap-in library.
// Each format gets a 9:16 example thumbnail + name on the front; the full
// breakdown (shape, text system, shoot list, nuances as exact steps) lives in
// the panel that opens under the grid. Format names describe the kind of
// video, never the creator a format was learned from (Paul, 2026-11-26: the
// house edit is "wait for it", not "Jake style"; Jake is the reference inside
// that page only). Nuances rule (Paul, 2026-11-26): non-obvious techniques
// are spelled out as exact do-this instructions, never hints.
const FORMATS = [
  { id:'wait-for-it', name:'wait for it', img:'wait-for-it.jpg', example:'https://www.tiktok.com/t/ZPND6mMtv/', tag:'one place or subject · the payoff is withheld to the end',
    ref:'reference: jake’s hogwarts express tiktok (the jacobite steam train, 50 seconds) and his etihad black friday video. jake is the example inside this page, never the name of the format.',
    sections:[
      ['the shape', '1 · hook with the payoff withheld (his price lands at 0:33, not 0:03). 2 · a real moment early: a question, a correction, a surprise, kept in. 3 · the fact run: facts in voiceover, every claim shown with its exact visual. 4 · the payoff, over proof footage. 5 · one practical tip. 6 · verdict + a question for the comments. pace: a new visual every 1-2 seconds, about 30 cuts in 50 seconds. the rule underneath everything: paul in frame, doing things, is the constant, and the collage rotates around him. aesthetic shots are ingredients, not the video; a room tour with nobody in it is wallpaper.'],
      ['text system', 'three tiers. 1 · small white lowercase captions carry the sentence (the brown auto captions, unchanged). 2 · big bold colour for the hook and payoff phrases, with arrows at the subject; the small lead line steps down a size as the hero word lands under it. 3 · title treatments and huge numerals for names and stats. labels on people are tracked, so the words travel with them: when you shoot someone who will get a tracked label, keep them fully in frame with space around them and hold the shot steady a beat.'],
      ['the pop words, in capcut', 'there is no template for this; capcut templates animate whole blocks in fixed positions and cost more tweaking than building it once. build one text clip with the animation set to in: a pop / scale-in set very short, about 0.1 seconds. frame-checked at full frame rate: his words snap in at full size within a frame or two; a 0.3 second spring reads noticeably softer than his. duplicate that clip for every pop word (duplication carries the font, styling and animation), retype, drag it into place, resize hero words and numbers bigger. stagger each clip’s start to the spoken word, and extend every clip’s end to the same finish point, so each new word pops in below the last and the whole list stays on screen, stacking down. pop words land only on key words: list items, numbers, the payoff. five to ten per video, never every word. save the project as a master and duplicate it per video; per video the only real work is placement.'],
      ['nuances: the smooth 0.5 moves', 'the floaty moves are shot, not edited; the cuts are hard cuts. frame-checked: his carriage pan has natural motion blur mid-pan, his push-in on the taxi driver shifts perspective (he is walking toward the man), and the closing shot opens from a tight face to the whole carriage in one take. do it like this: 1 · shoot the move as one take: start on the person or the pov, then pan, walk in, or pull back to the view. never shoot two static shots and glue them with a transition. 2 · use 0.5 (ultrawide) for these moves, subject near the centre; the wide field of view makes hand shake look tiny and the phone’s stabilization reads as glide. 3 · move at half the speed you think you need: pans from the waist with feet planted, push-ins heel-toe. 4 · tight to wide inside one shot: zoom slowly with the on-screen dial while recording (the phone blends the 0.5 to 1x lens switch) or physically step back. 5 · cut while the camera is already moving, and start the next shot moving the same direction. 6 · capcut stabilize is a rescue for a shaky clip only; it is not where this look comes from. the two loops right under this section show the moves rolling: the pull-back and the push-in.'],
      ['shoot list', 'plan the shots before the trip, not after it. the hero item close + wide, with one clean shot an arrow can point at · paul reacting on selfie cam, first impressions kept raw · at least one real interaction with staff or a local, their answer kept in · pov + exterior establishing of every place and vehicle · a proof insert for every number said out loud (ticket, menu, price tag, the item itself) · stills and screenshots for montage cutaways · the hero moment from two angles, saved for the back third · volume: this format burns a clip every 1-2 seconds, so a 50 second video needs 25-35 usable clips. shoot far more than the script seems to need.'],
    ], stills:true, demos:[
      { after:'nuances: the smooth 0.5 moves', src:'/assets/brand/formats/demos/pull-back-clean.gif', label:'the pull-back, rolling: starts tight on his face, then opens out to the whole seat and table in the same shot. one take: zoom out on the dial or step back while it rolls, never a cut.' },
      { after:'nuances: the smooth 0.5 moves', src:'/assets/brand/formats/demos/push-in-clean.gif', label:'the push-in, rolling: he walks toward the taxi driver and the man grows in frame. heel-toe, half the speed you think, one take.' },
    ] },
  { id:'24-hours-in', name:'24 hours in', img:'24-hours-in-title.jpg', example:'https://www.tiktok.com/t/ZPNUKQoTX/', tag:'one place, one day · the itinerary is the video',
    ref:'reference: @camberplaces, “how to spend 24 hours in big bear” (74 seconds).',
    sections:[
      ['the shape', 'title build first: over the hero shot of the place, small caption words build, then the place name lands huge with a guide card beside it. then the stops in day order: where to stay, lunch, shops, dinner, drinks, next-morning coffee and breakfast, one walk or activity. eight stops in 74 seconds in the reference. it closes on: “and that was it, our 24 hours in ___.” no hard call to action.'],
      ['the signature device', 'every stop is introduced the same way: the place name in big display text, plus a listing card graphic composited over the footage: a photo of the place, its name, a one-line description, and category tags (pool / boutique hotel / scenic views). build the card once, reuse it at every stop. that repetition is what makes it feel like a format instead of a montage.'],
      ['text system', 'small white lowercase word-by-word captions, centred, carry the voiceover. big rounded bold display names for each place, white or tinted per stop. the listing card does the rest.'],
      ['the honesty rule', 'a micro-verdict at almost every stop, including a mild negative when it is true: the reference flat-out calls one dish disappointing, which is exactly what makes its favourites believable. name your favourites out loud (“our favourite place to stay”). one honest verdict per stop, said in the voiceover.'],
      ['how it differs from wait for it', 'wait for it withholds one payoff to the end; this format distributes it, every stop is a small reveal, and the curiosity is what comes next on the list. the reference creators stay behind the camera; paul’s version keeps paul in frame, reacting and eating, per his own brand.'],
      ['shoot list', 'the stay: sign, exterior, room, view, two or three detail shots (bathroom, chair, deck). every stop: one establishing shot clean enough to carry the name title and card, then three to five detail shots, and one tight food shot per food stop. one verdict per stop. a hero wide of the place for the title build and a closing scenic shot. about 40-50 usable clips for a 70-80 second cut.'],
    ] },
  { id:'know-before-you-go', name:'know before you go', img:'know-before-you-go-cover.jpg', example:'https://www.instagram.com/reel/DgG12Y0Rdak/', tag:'3 things i wish i knew before going to ___',
    ref:'paul’s travel series. episodes: japan (37s, 546,974 plays), italy (62s), sorrento (49s), australia (28s).',
    sections:[
      ['the shape', 'the hook names the place and the count, and the hook text types on at the payoff word in sky blue. then the tips in order; every tip gets its proof visual, the actual thing happening, not a generic pretty shot. faces before landmarks. close on the strongest tip or a one-line verdict.'],
      ['the rules', 'target about 28-40 seconds (japan 37s, australia 28s; italy at 62s is the long outlier). voiceover gaps near zero. captions one word at a time, brand font, plain white, no outline, centred about 78% down (the brown system). no shot repeats. no punch-in zooms or hard crops. colour matched light and bright before assembly, not after.'],
      ['the edit, step by step', '1 · colour match every clip light and bright first, before any assembly. 2 · lay the voiceover down as one unlinked track and cut the gaps between lines to near zero. 3 · cut each tip to its proof visual; a tip is only as long as its proof takes. 4 · build the hook text so it finishes typing on exactly at the payoff word, in sky blue. 5 · auto captions on (brown), one word at a time, about 78% down; check no caption lands on a bright shot. 6 · scan the timeline for repeated shots and punch-in zooms; both are banned in this series, replace or re-crop. 7 · final pass at full size: a face before the landmark in every tip, and the hook fully readable inside the first two seconds.'],
      ['how it is judged', 'at seven days, on shares + saves per 1,000 views first (japan: 49.6 per 1k). not on day one, and never on views alone.'],
    ] },
  { id:'storytime', name:'storytime', img:'storytime-fiance-cover.jpg', example:'https://www.instagram.com/reel/C3_a66MPe27/', tag:'one story, told to camera',
    ref:'paul’s narrative format. the proposal cliff story is banked for this format.',
    sections:[
      ['the structure', 'break every story into four beats: claim, specifics, turn, button. connect the beats with “but” or “therefore”, never flat “and then” sequencing. the turn is where the story changes direction; the button is the line it lands on. when feej drafts one, the hinge words are bolded so the turns are visible on the page.'],
      ['delivery', 'low-fi and direct to camera: seated, car, gym walk, getting ready, or dog walk. the hook still stacks in the first two seconds (on-screen text, spoken hook, payoff up front) even in the casual formats.'],
      ['the edit', 'one take, minimal surgery. cut only on the beats: trim anything that is not claim, specifics, turn or button. captions on (brown), and the hook text goes on inside the first two seconds even though the delivery is casual. never cover a cut with b-roll; the face is the format. if the story runs long, cut a whole beat, not seconds off every line.'],
      ['example frame', 'the tile is the "how i met my fiancé" cover (376k views): paul close to camera, mid-story, the whole hook carried as on-screen text. one face, one story, nothing else in frame.'],
    ] },
  { id:'low-fi-five', name:'low-fi five', img:'low-fi-five-cover.jpg', example:'https://www.tiktok.com/@paul_ferrante/video/7648811357604695310', tag:'the low-effort lane · five formats, phone only',
    ref:'paul’s five locked low-fi formats.',
    sections:[
      ['the five', 'car debriefs · gym walks · storytimes · getting ready · dog walks.'],
      ['the job', 'one to two a week, filling the funny and wildcard slots in the four-a-week grid. no lighting rig, no shot list, no second shooter: the constraint is the format. the hook still stacks in the first two seconds (on-screen text, spoken hook, payoff up front).'],
      ['the edit', 'almost none, on purpose. trim the head and tail, captions on (brown), hook text inside the first two seconds, post. if a low-fi video needs more than ten minutes in capcut, it is not low-fi anymore.'],
      ['example frame', 'the tile is a cover built in the house template for the korea drink tickets car debrief (265k views): the hotel gave him free rooftop bar tickets the one week he could not drink after surgery, and it never crossed his mind they also worked for coffee. one take, front camera, captions on.'],
    ] },
  { id:'open-loop', name:'open loop series', img:'open-loop-bleph-cover.jpg', example:'https://www.instagram.com/reel/De2U631yEHl/', tag:'a journey in episodes · the payoff is the finale',
    ref:'paul’s serialized journeys: 4 haircuts left (hair repair), the skin laundry journey, the posture fix.',
    sections:[
      ['the rules', 'name the end up front (“4 haircuts left”). every episode carries a micro-payoff so it stands alone, while the big payoff stays deferred to the end of the series. honest day-one framing: never an expert claim, never a results claim before it is earned. episodes land on natural checkpoints, not a weekly quota. only series about things paul is already doing.'],
      ['how it differs', 'a life cheat code video completes in one video; an open loop builds follow and return loyalty across episodes.'],
      ['the edit, per episode', 'open on the series name and the count (“4 haircuts left, cut two”) so a first-time viewer gets the premise inside two seconds. one micro-payoff lands before the halfway point. end on the checkpoint, not a fake cliffhanger: show the state of the thing exactly as it is. captions on (brown). keep a running folder per series so episode footage never mixes.'],
      ['example frame', 'the tile is the upper bleph progress cover: an extreme close-up of the eye, the state of the thing filling the whole frame, the series name and the count as the title (month three). the frame itself is the update.'],
    ] },
];

// ── Formats tab ─────────────────────────────────────────────────────────────
// Paul picked this design from mockups (2026-11-26): formats live in their
// own tab, not as a panel under the guidelines grid. A tile row sits at the
// top; tapping one fills the page underneath with the full breakdown. The
// brand guidelines tiles jump straight here via App's openFormat.
function FormatsTab({ sel, onSelect, onBack }) {
  const B = { sand:'#E1D9AE', ink:'#0A0A0A', sky:'#88EAF6', ocean:'#2A4A5E', slate:'#6E6E6E', white:'#FFFFFF' };
  const DISPLAY = "'Poppins', system-ui, -apple-system, sans-serif";
  const DIM = '#A7ADB5';
  const CARD = '#15181C';
  const LINE = '#262B31';
  const f = FORMATS.find(x => x.id === sel) || FORMATS[0];
  return (
    <div style={{ background:'#0E1114', borderRadius:18, padding:24, color:B.white }}>
      <div onClick={onBack} style={{ color:B.sky, fontSize:13, fontWeight:600, cursor:'pointer', marginBottom:14, display:'inline-block' }}>← brand guidelines</div>
      <div style={{ fontFamily:DISPLAY, fontWeight:800, fontSize:26, marginBottom:4 }}>formats</div>
      <p style={{ fontSize:13, color:DIM, lineHeight:1.6, margin:'0 0 18px', maxWidth:560 }}>every format in the library, with its full breakdown: the shape, the text system, the edit, and the shoot list. tap a tile to open it here.</p>
      <div style={{ display:'flex', gap:10, overflowX:'auto', paddingBottom:10, WebkitOverflowScrolling:'touch' }}>
        {FORMATS.map(x => (
          <div key={x.id} onClick={() => onSelect(x.id)} style={{ cursor:'pointer', flexShrink:0, width:84 }}>
            <div style={{ borderRadius:10, overflow:'hidden', outline: x.id === f.id ? `2px solid ${B.sky}` : 'none' }}>
              <img src={`/assets/brand/formats/${x.img}`} alt={x.name} style={{ width:84, height:150, objectFit:'cover', display:'block' }} />
            </div>
            <div style={{ fontSize:11, fontWeight: x.id === f.id ? 700 : 500, color: x.id === f.id ? B.white : DIM, marginTop:5, lineHeight:1.3 }}>{x.name}</div>
          </div>
        ))}
      </div>
      <div style={{ background:CARD, border:`1.5px solid ${LINE}`, borderRadius:16, padding:24, marginTop:14 }}>
        <div style={{ display:'flex', gap:18, flexWrap:'wrap', marginBottom:16 }}>
          <img src={`/assets/brand/formats/${f.img}`} alt={f.name} style={{ width:150, borderRadius:12, display:'block' }} />
          <div style={{ flex:1, minWidth:220 }}>
            <div style={{ fontFamily:DISPLAY, fontWeight:800, fontSize:24, marginBottom:4 }}>{f.name}</div>
            <div style={{ fontSize:12, color:DIM, marginBottom:10 }}>{f.tag}</div>
            <p style={{ fontSize:13, color:DIM, lineHeight:1.6, margin:0 }}>{f.ref}</p>
            {f.example && (
              <a href={f.example} target="_blank" rel="noreferrer" style={{ display:'inline-block', marginTop:12, background:B.sky, color:'#0A0A0A', fontSize:12.5, fontWeight:700, padding:'8px 14px', borderRadius:8, textDecoration:'none' }}>watch the example ↗</a>
            )}
          </div>
        </div>
        {f.sections.map(([h, body]) => (
          <div key={h} style={{ marginBottom:14 }}>
            <div style={{ fontSize:10, fontWeight:700, letterSpacing:'2.2px', color:B.sky, marginBottom:5 }}>{h}</div>
            <p style={{ fontSize:13.5, color:'#C7D5DE', lineHeight:1.65, margin:0, maxWidth:640 }}>{body}</p>
            {f.demos && f.demos.some(d => d.after === h) && (
              <div style={{ display:'flex', gap:14, flexWrap:'wrap', marginTop:12 }}>
                {f.demos.filter(d => d.after === h).map(d => (
                  <div key={d.src} style={{ width:230, maxWidth:'100%' }}>
                    <img src={d.src} alt={d.label} style={{ width:'100%', borderRadius:10, display:'block' }} />
                    <div style={{ fontSize:11, color:DIM, marginTop:6, lineHeight:1.5 }}>{d.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {f.stills === true && (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:12, marginTop:4 }}>
            {[
              ['hook-arrow.jpg','the hook: big bold phrase, arrow at the thing, the answer withheld'],
              ['real-interaction.jpg','real interaction: ask a person a question, keep their answer'],
              ['tracked-label.jpg','tracked label: the name rides with the person as they move'],
              ['still-title.jpg','photo stills + a title treatment carry the montage sections'],
              ['film-clip.jpg','cut in the source: the film clip proves the claim on screen'],
              ['you-in-frame.jpg','you in frame: present it, react to it, thumbs up'],
              ['proof-insert.jpg','proof insert: every number said out loud gets its object'],
              ['hero-moment.jpg','the hero moment is saved for the back third, never the open'],
            ].map(([f2, t]) => (
              <div key={f2}>
                <div style={{ borderRadius:12, overflow:'hidden' }}>
                  <img src={`/assets/brand/edit-style/${f2}`} alt={t} style={{ width:'100%', display:'block' }} />
                </div>
                <div style={{ fontSize:11, color:DIM, marginTop:6 }}>{t}</div>
              </div>
            ))}
          </div>
        )}
        {Array.isArray(f.stills) && (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(120px, 1fr))', gap:8, marginTop:6 }}>
            {f.stills.map(([src, label]) => (
              <div key={src}>
                <img src={src} alt={label} style={{ width:'100%', borderRadius:8, display:'block' }} />
                <div style={{ fontSize:10, color:DIM, marginTop:3 }}>{label}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BrandGuidelinesTab({ onOpenFormat }) {
  const B = { sand:'#E1D9AE', ink:'#0A0A0A', sky:'#88EAF6', ocean:'#2A4A5E', slate:'#6E6E6E', white:'#FFFFFF' };
  const DISPLAY = "'Poppins', system-ui, -apple-system, sans-serif";
  const DIM = '#A7ADB5';        // dim copy on the dark stage
  const FAINT = '#8B929B';      // smallest metadata on dark
  const CARD = '#15181C';       // dark card surface
  const LINE = '#262B31';       // hairline on dark
  const [copied, setCopied] = useState(null);
  const [libQ, setLibQ] = useState('');        // asset library search
  const [shareMode, setShareMode] = useState(false); // client-facing read-only view
  const [liveCounts, setLiveCounts] = useState(null); // live follower counts from the platform apis
  const [liveDemo, setLiveDemo] = useState(null);     // live instagram audience demographics

  // follower counts: pull live from the same stats endpoints the analytics tab uses.
  // the instagram response also carries audience demographics when IG insights
  // provides them. any failure leaves state untouched and the section falls
  // back silently to the static values.
  useEffect(() => {
    const grab = (url, pick) => fetch(url, { cache: 'no-store' }).then(r => r.json()).then(d => (d && d.ok) ? pick(d) : null).catch(() => null);
    const grabIg = fetch(`/api/instagram-stats?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.json()).catch(() => null);
    Promise.all([
      grab(`/api/tiktok-stats?t=${Date.now()}`,  d => d.profile?.followerCount),
      grabIg,
      grab(`/api/youtube-stats?t=${Date.now()}`, d => d.channel?.subscriberCount),
    ]).then(([tt, igD, yt]) => {
      const next = {};
      if (tt > 0) next.tt = tt;
      if (igD?.ok && igD.profile?.followersCount > 0) next.ig = igD.profile.followersCount;
      if (yt > 0) next.yt = yt;
      if (Object.keys(next).length) setLiveCounts(next);
      if (igD?.ok && igD.audience) setLiveDemo(igD.audience);
    }).catch(() => {});
  }, []);
  const fmtK = (n) => '~' + (n / 1000).toFixed(1) + 'k';
  const audCounts = {
    tiktok:    liveCounts?.tt ? fmtK(liveCounts.tt) : '~51.6k',
    instagram: liveCounts?.ig ? fmtK(liveCounts.ig) : '~13.2k',
    youtube:   liveCounts?.yt ? fmtK(liveCounts.yt) : '~1.8k',
  };
  // demographics: live instagram audience when available, else the june snapshot
  const marketBars = (liveDemo?.countries && liveDemo.countries.length)
    ? liveDemo.countries
    : [{ name:'united states', pct:39 }, { name:'australia', pct:38 }, { name:'canada', pct:13 }, { name:'united kingdom', pct:10 }];
  const coreAgePct = liveDemo?.age?.corePct ?? 68;
  const genderPct  = liveDemo?.gender?.malePct ?? 53;
  const genderVal  = liveDemo?.gender ? `${liveDemo.gender.malePct}% / ${liveDemo.gender.femalePct}%` : '53% / 47%';

  const LOGOS = [['on white','rgg-media-on-white-v2'],['on bright sky','rgg-media-on-bright-sky-v2'],['on ink','rgg-media-on-ink-v2']];
  const PF_LOGOS = [['on sand','pf-creator-on-sand'],['on bright sky','pf-creator-on-bright-sky'],['on white','pf-creator-on-white'],['on ink','pf-creator-on-ink']];
  const PILLARS = [
    ['travel','practical travel content focused on destinations, hotels, flights, and tips that help people make confident decisions and take action.'],
    ['lifestyle','day-to-day routines, habits, and real moments that feel natural, relatable, and human. the kind of content people actually see themselves in.'],
    ['commentary','relatable humour, opinions, and cultural observations that spark conversation and drive shares and saves.'],
    ['life hacks & recommendations','quick wins and simple ways to make everyday life easier. practical tips and recommendations i already share naturally, designed to help people save time, money, or effort.'],
  ];

  useEffect(() => {
    const id = 'bg-poppins';
    if (!document.getElementById(id)) {
      const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap';
      document.head.appendChild(l);
    }
  }, []);

  // client-facing read-only view: #brand-share hash (hash only, no backend)
  useEffect(() => { if ((window.location.hash || '') === '#brand-share') setShareMode(true); }, []);

  const copyHex = (hex) => { try { navigator.clipboard.writeText(hex); } catch (e) {} setCopied(hex); setTimeout(() => setCopied(c => (c === hex ? null : c)), 1400); };
  const dlFile = async (rel, outName) => {
    try {
      const r = await fetch(`/assets/brand/${rel}`); if (!r.ok) { return; }
      const blob = await r.blob(); const u = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = u; a.download = outName; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(u);
    } catch (e) {}
  };

  // one-click copy: platform glyphs are real inline SVGs, so copy actual markup.
  const GLYPH_SVG = {
    tiktok: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="#0A0A0A"><path d="M16.5 3c.3 2 1.6 3.4 3.5 3.6v2.4c-1.3.1-2.5-.3-3.5-1v6.5c0 3.2-2.4 5.5-5.4 5.5C8.4 20 6 17.8 6 14.9c0-3 2.5-5.3 5.7-5v2.6c-.4-.1-.8-.2-1.2-.2-1.5 0-2.7 1.2-2.7 2.7 0 1.5 1.2 2.6 2.6 2.6 1.5 0 2.7-1.1 2.7-2.8V3h3.4z"/></svg>',
    instagram: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="#0A0A0A" stroke="none"/></svg>',
    youtube: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" stroke-width="2"><rect x="2.5" y="6" width="19" height="12" rx="3.5"/><path d="M10.5 9.2v5.6l4.6-2.8z" fill="#0A0A0A" stroke="none"/></svg>',
    website: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18"/></svg>',
  };
  const flashCopied = (id) => { setCopied(id); setTimeout(() => setCopied(c => (c === id ? null : c)), 1400); };
  const copySvg = (name) => { try { navigator.clipboard.writeText(GLYPH_SVG[name]); } catch (e) {} flashCopied('svg:' + name); };

  // shareable read-only link for brands (hash only, no backend)
  const copyShareLink = () => {
    const url = `${window.location.origin}${window.location.pathname}#brand-share`;
    try { navigator.clipboard.writeText(url); } catch (e) {}
    flashCopied('share');
  };
  const exitShareMode = () => {
    setShareMode(false);
    try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
  };

  // ── the props table: paul's real video assets, served from /assets/brand/library/ ──
  // entry: [file, label, meta, preview tone] — the end tag also carries a thumbnail
  // (paul's display pic, shown as a circle); its download still delivers the .mov.
  const LIB = [
    ['numbered overlays', [
      ['01-notepad.png','notepad','overlay · png','deep'],
      ['02-price-tag.png','price tag','overlay · png','deep'],
      ['03-location-bar.png','location bar','overlay · png','deep'],
      ['04-chip.png','chip','overlay · png','deep'],
      ['05a-speech-bubble.png','speech bubble','overlay · png','deep'],
      ['05b-speech-bubble-dots.png','speech bubble · dots','overlay · png','deep'],
      ['06-pin.png','map pin','overlay · png','sand'],
      ['07a-arrow-short-straight-A.png','short straight arrow · a','overlay · png','deep'],
      ['07a-arrow-short-straight-B.png','short straight arrow · b','overlay · png','deep'],
      ['07b-arrow-long-straight-A.png','long straight arrow · a','overlay · png','deep'],
      ['07b-arrow-long-straight-B.png','long straight arrow · b','overlay · png','deep'],
      ['07c-arrow-short-curve-A.png','short curved arrow · a','overlay · png','deep'],
      ['07c-arrow-short-curve-B.png','short curved arrow · b','overlay · png','deep'],
      ['07d-arrow-long-curve-A.png','long curved arrow · a','overlay · png','deep'],
      ['07d-arrow-long-curve-B.png','long curved arrow · b','overlay · png','deep'],
      ['08a-circle-tall-A.png','tall circle · a','overlay · png','deep'],
      ['08a-circle-tall-B.png','tall circle · b','overlay · png','deep'],
      ['08b-circle-wide-A.png','wide circle · a','overlay · png','deep'],
      ['08b-circle-wide-B.png','wide circle · b','overlay · png','deep'],
      ['09-underline-A.png','underline · a','overlay · png','deep'],
      ['09-underline-B.png','underline · b','overlay · png','deep'],
      ['10a-check-A.png','check · a','overlay · png','deep'],
      ['10a-check-B.png','check · b','overlay · png','deep'],
      ['10b-cross-A.png','cross · a','overlay · png','deep'],
      ['10b-cross-B.png','cross · b','overlay · png','deep'],
    ]],
    ['polaroids', [
      ['polaroid-bright-sky.png','polaroid · bright sky','frame · png','deep'],
      ['polaroid-deep-ocean.png','polaroid · deep ocean','frame · png','deep'],
      ['polaroid-ink.png','polaroid · ink','frame · png','sand'],
      ['polaroid-parchment.png','polaroid · parchment','frame · png','deep'],
      ['polaroid-sand.png','polaroid · sand','frame · png','deep'],
      ['polaroid-white.png','polaroid · white','frame · png','deep'],
    ]],
    ['calendars', [
      ['calendar-30-mon-numbered.png','30-day calendar · mon, numbered','graphic · png','paper'],
      ['calendar-30-mon-numbered-all-x.png','30-day calendar · mon, all crossed','graphic · png','paper'],
      ['calendar-30-sun-blank.png','30-day calendar · sun, blank','graphic · png','paper'],
      ['week-calendar-mon-first.png','week calendar · mon first','graphic · png','paper'],
      ['week-calendar-sun-first.png','week calendar · sun first','graphic · png','paper'],
    ]],
    ['dividers & utilities', [
      ['divider-horizontal-regular-bright-sky.png','divider · bright sky','graphic · png','deep'],
      ['divider-horizontal-regular-ink.png','divider · ink','graphic · png','sand'],
      ['divider-horizontal-regular-sand.png','divider · sand','graphic · png','deep'],
      ['safe-zone.png','safe zone','graphic · png','deep'],
      ['listicle-note-pad.jpg','listicle note pad','graphic · jpg','paper'],
      ['end-tag.mov','end tag','video · mov','deep','paul-profile.jpg'],
    ]],
  ];
  const libQuery = libQ.trim().toLowerCase();
  const shownLib = libQuery
    ? LIB.map(([g, items]) => [g, items.filter(([, t, m]) => t.includes(libQuery) || m.includes(libQuery) || g.includes(libQuery))]).filter(([, items]) => items.length)
    : LIB;
  const libCount = shownLib.reduce((n, [, items]) => n + items.length, 0);

  // collapsible guideline categories + legend nav
  const [openActs, setOpenActs] = useState({});
  const ACTS = [
    ['bg-act-01','content pillars'],
    ['bg-act-02','brand story & positioning'],
    ['bg-act-03',"who's watching"],
    ['bg-act-04','logo & usage'],
    ['bg-act-05','colour, spotlit'],
    ['bg-act-06','type, full volume'],
    ['bg-act-07','house rules'],
    ['bg-act-08','the props table'],
    ['bg-act-09','templates & assets'],
    ['bg-act-10','channels & contact'],
  ];
  const jumpToAct = (id) => {
    setOpenActs(p => ({ ...p, [id]: true }));
    setTimeout(() => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior:'smooth', block:'start' }); }, 80);
  };

  // shared bits (dark stage)
  const Act = ({ n, title, sub, children }) => {
    const actId = 'bg-act-' + n.slice(4, 6);
    const open = openActs[actId] ?? (n.slice(4, 6) === '01');
    return (
      <section id={actId} style={{ marginBottom: open ? 64 : 30, scrollMarginTop:20 }}>
        <div onClick={() => setOpenActs(p => ({ ...p, [actId]: !open }))} title={open ? 'collapse section' : 'expand section'}
          style={{ cursor:'pointer', display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:16 }}>
          <div>
            <div style={{ fontSize:11, fontWeight:600, letterSpacing:2.6, color:B.sky, marginBottom:8 }}>{n}</div>
            <h2 style={{ fontFamily:DISPLAY, fontSize:'clamp(26px,4.5vw,36px)', fontWeight:800, color:B.white, margin:'0 0 10px', letterSpacing:-0.5, lineHeight:1 }}>{title}</h2>
          </div>
          <span style={{ color:B.sky, fontSize:22, fontWeight:800, lineHeight:1, marginTop:16, flexShrink:0 }}>{open ? '▾' : '▸'}</span>
        </div>
        {open && (<>
          {sub && <p style={{ fontSize:13.5, color:DIM, lineHeight:1.55, margin:'0 0 22px', maxWidth:560 }}>{sub}</p>}
          {children}
        </>)}
      </section>
    );
  };
  const surf = { background:CARD, borderRadius:16, padding:24, border:`1.5px solid ${LINE}` };
  const caption = { fontSize:13, color:DIM, lineHeight:1.6 };
  const X = ({ s=22 }) => (<span style={{ color:'#E0655F', fontWeight:800, fontSize:s, lineHeight:1 }}>✗</span>);
  const Check = ({ s=22 }) => (<span style={{ color:B.sky, fontWeight:800, fontSize:s, lineHeight:1 }}>✓</span>);
  const misuseTile = () => ({ position:'relative', background:CARD, border:`1px solid ${LINE}`, borderRadius:10, minHeight:60, display:'flex', alignItems:'center', justifyContent:'center', padding:8, overflow:'hidden', color:B.white });
  const Strike = () => (<span style={{ position:'absolute', left:'8%', right:'8%', top:'50%', height:2, background:'#E0655F', transform:'rotate(-12deg)' }} />);
  const bar = (lab, pct, val) => (
    <div key={lab} style={{ marginBottom:10 }}>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:B.white, marginBottom:4 }}><span>{lab}</span><span style={{ color:DIM }}>{val}</span></div>
      <div style={{ height:8, background:LINE, borderRadius:6, overflow:'hidden' }}><div style={{ width:`${pct}%`, height:'100%', background:B.sky, borderRadius:6 }} /></div>
    </div>
  );

  // platform glyphs (monochrome, on-brand)
  const TikTok = ({ c=B.sky, s=26 }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill={c}><path d="M16.5 3c.3 2 1.6 3.4 3.5 3.6v2.4c-1.3.1-2.5-.3-3.5-1v6.5c0 3.2-2.4 5.5-5.4 5.5C8.4 20 6 17.8 6 14.9c0-3 2.5-5.3 5.7-5v2.6c-.4-.1-.8-.2-1.2-.2-1.5 0-2.7 1.2-2.7 2.7 0 1.5 1.2 2.6 2.6 2.6 1.5 0 2.7-1.1 2.7-2.8V3h3.4z"/></svg>);
  const Insta = ({ c=B.sky, s=26 }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill={c} stroke="none"/></svg>);
  const YouTube = ({ c=B.sky, s=26 }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><rect x="2.5" y="6" width="19" height="12" rx="3.5"/><path d="M10.5 9.2v5.6l4.6-2.8z" fill={c} stroke="none"/></svg>);
  const Web = ({ c=B.sky, s=26 }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18"/></svg>);

  // download pill (sky outline, like the concept's library buttons)
  const DlBtn = ({ onClick, children }) => (
    <button onClick={onClick}
      style={{ width:'100%', border:`1.5px solid ${B.sky}`, borderRadius:999, padding:'9px 12px', fontSize:12.5, fontWeight:600, fontFamily:'inherit',
        cursor:'pointer', background:'transparent', color:B.sky }}>
      {children}
    </button>
  );

  // ── asset library card ──────────────────────────────────────
  const LibCard = ({ e }) => {
    const [f, t, m, tone, thumb] = e;
    return (
      <div style={{ background:CARD, border:`1.5px solid ${LINE}`, borderRadius:16, padding:13, display:'flex', flexDirection:'column' }}>
        <div style={{ borderRadius:10, height:100, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', marginBottom:11,
          background: tone === 'sand' ? B.sand : tone === 'paper' ? '#F4F1E2' : '#0D2B3D' }}>
          {thumb ? (
            <img src={`/assets/brand/library/${thumb}`} alt={t} style={{ width:78, height:78, borderRadius:'50%', objectFit:'cover' }} />
          ) : (
            <img src={`/assets/brand/library/${f}`} alt={t} style={{ maxWidth:'84%', maxHeight:'84%', objectFit:'contain' }} />
          )}
        </div>
        <div style={{ fontSize:14, fontWeight:600, color:B.white, lineHeight:1.25 }}>{t}</div>
        <div style={{ fontSize:10.5, color:FAINT, marginBottom:11 }}>{m}</div>
        <div style={{ marginTop:'auto' }}>
          <DlBtn onClick={() => dlFile(`library/${f}`, f)}>download</DlBtn>
        </div>
      </div>
    );
  };

  const BANDS = [
    ['sand','the canvas','#E1D9AE',B.sand,B.ink],
    ['bright sky','the spark','#88EAF6',B.sky,B.ink],
    ['deep ocean','the anchor','#2A4A5E',B.ocean,B.white],
    ['slate','the fine print','#6E6E6E',B.slate,B.white],
    ['white','the plate','#FFFFFF',B.white,B.ink],
    ['ink','the voice · the stage itself','#0A0A0A','#000000',B.white],
  ];

  return (
    <div style={{ background:B.ink, color:B.white, borderRadius:20, padding:'clamp(20px,4vw,56px) clamp(20px,4vw,56px) 0', fontFamily:"'Poppins', system-ui, -apple-system, sans-serif", textTransform:'lowercase', overflow:'hidden' }}>
      <div style={{ maxWidth:1000, margin:'0 auto' }}>

        {!shareMode ? (
          <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:8 }}>
            <button onClick={() => setShareMode(true)}
              style={{ background:B.sky, color:B.ink, border:'none', borderRadius:999, padding:'10px 18px', fontWeight:700, fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>share with brand</button>
          </div>
        ) : (
          <div style={{ background:CARD, borderRadius:14, padding:'14px 18px', marginBottom:24, border:`1.5px solid ${LINE}`, display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, flexWrap:'wrap' }}>
            <div>
              <div style={{ fontWeight:800, fontSize:14, fontFamily:DISPLAY, color:B.white }}>read-only brand view</div>
              <div style={{ ...caption, fontSize:12 }}>share this link with the brand. no editing controls are shown.</div>
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <button onClick={copyShareLink}
                style={{ background:B.sky, color:B.ink, border:'none', borderRadius:999, padding:'10px 16px', fontWeight:700, fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>
                {copied === 'share' ? 'copied ✓' : 'copy share link'}
              </button>
              <button onClick={exitShareMode}
                style={{ background:'transparent', color:B.sky, border:`1.5px solid ${B.sky}`, borderRadius:999, padding:'10px 16px', fontWeight:700, fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>exit</button>
            </div>
          </div>
        )}

        {/* HERO — the dark stage */}
        <header style={{ position:'relative', padding:'34px 0 44px' }}>
          <img src="/assets/brand/library/06-pin.png" alt="" style={{ width:64, position:'absolute', right:6, top:26, transform:'rotate(10deg)' }} />
          <div style={{ fontSize:11, fontWeight:600, letterSpacing:2.6, color:B.sky }}>paul ferrante · command centre</div>
          <div style={{ fontFamily:DISPLAY, fontSize:'clamp(44px,8vw,72px)', fontWeight:800, lineHeight:0.98, letterSpacing:-1, margin:'18px 0 16px', color:B.white }}>
            brand<br /><span style={{ color:B.sky }}>guidelines</span>
          </div>
          <p style={{ fontSize:14.5, lineHeight:1.6, color:DIM, maxWidth:430, margin:0 }}>the look, lit like a stage. colours, type, rules and every asset — one dark page that feels like the videos themselves.</p>
          <div style={{ marginTop:30, fontSize:11, fontWeight:600, letterSpacing:2.6, color:B.sky }}>lights down · scroll ↓</div>
          {/* structure */}
          <div style={{ marginTop:38, display:'flex', flexDirection:'column', alignItems:'flex-start' }}>
            <div style={{ background:B.white, color:B.ink, padding:'10px 22px', borderRadius:12, fontWeight:700, fontFamily:DISPLAY }}>rgg media</div>
            <div style={{ ...caption, fontSize:11, marginTop:6 }}>the media company</div>
            <div style={{ width:2, height:24, background:LINE, marginLeft:28 }} />
            <div style={{ display:'flex', gap:'clamp(16px,6vw,70px)', alignItems:'flex-start', flexWrap:'wrap' }}>
              {[['consulting services','agency / client work',null],['paul_ferrante','the creator arm','https://paulferrante-media-kit.vercel.app']].map(([t, s, url]) => (
                <div key={t} style={{ display:'flex', flexDirection:'column', alignItems:'flex-start' }}>
                  <div style={{ width:2, height:16, background:LINE, marginLeft:28 }} />
                  {url ? (
                    <a href={url} target="_blank" rel="noreferrer" style={{ background:CARD, color:B.sky, border:`1.5px solid ${B.sky}`, padding:'10px 18px', borderRadius:12, fontWeight:700, textDecoration:'none' }}>{t}</a>
                  ) : (
                    <div style={{ background:CARD, color:B.sky, border:`1.5px solid ${B.sky}`, padding:'10px 18px', borderRadius:12, fontWeight:700 }}>{t}</div>
                  )}
                  <div style={{ ...caption, fontSize:11, marginTop:6 }}>{s}</div>
                </div>
              ))}
            </div>
          </div>
        </header>

        {/* LEGEND · jump to a section (expands it if collapsed) */}
        <nav style={{ marginBottom:44 }}>
          <div style={{ fontSize:11, fontWeight:600, letterSpacing:2.6, color:B.sky, marginBottom:12 }}>jump to</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {ACTS.map(([id, label]) => (
              <button key={id} onClick={() => jumpToAct(id)}
                style={{ background:'transparent', border:`1.5px solid ${LINE}`, borderRadius:999, padding:'8px 15px', fontSize:12.5, fontWeight:600, fontFamily:'inherit', cursor:'pointer', color:B.white }}>
                {label}
              </button>
            ))}
          </div>
        </nav>

        {/* ACT 01 · PILLARS */}
        <Act n="act 01 · what i make" title="content pillars">
          <div>
            {PILLARS.map(([t, desc], i) => (
              <div key={t} style={{ padding:'20px 0', borderBottom:`1px solid ${LINE}`, borderTop: i === 0 ? `1px solid ${LINE}` : 'none' }}>
                <div style={{ fontSize:12, fontWeight:800, color:B.sky, letterSpacing:1.4 }}>{String(i + 1).padStart(2, '0')}</div>
                <div style={{ fontFamily:DISPLAY, fontSize:'clamp(21px,3.4vw,27px)', fontWeight:800, color:B.white, margin:'5px 0 6px' }}>{t}</div>
                <p style={{ fontSize:13.5, lineHeight:1.55, color:DIM, margin:0, maxWidth:640 }}>{desc}</p>
              </div>
            ))}
          </div>
        </Act>

        {/* ACT 02 · BRAND STORY */}
        <Act n="act 02 · the story" title="brand story & positioning">
          <div style={surf}>
            <div style={{ fontFamily:DISPLAY, fontSize:22, fontWeight:800, color:B.white, marginBottom:14, letterSpacing:-0.5 }}>paul_ferrante<span style={{ color:B.sky }}>.rgg</span></div>
            <p style={{ fontSize:16, lineHeight:1.75, color:B.white, margin:'0 0 16px' }}>
              paul_ferrante is a travel and lifestyle brand that keeps things simple, fun, and grounded. you get quick, honest takes on everyday life, smart travel tips, and moments that make you laugh because they're real. the style is clean and minimal so the content stays easy to watch, with a playful tone that doesn't take itself too seriously.
            </p>
            <p style={{ fontSize:16, lineHeight:1.75, color:B.white, margin:0 }}>
              paul_ferrante is for people who want inspiration without the fluff, practical ideas, relatable stories, and a sense of adventure you can actually see yourself in. it's content that feels approachable, useful, and a little bit cheeky, all wrapped in a relaxed, lowercase aesthetic.
            </p>
            <div style={{ marginTop:18, display:'flex', gap:8, flexWrap:'wrap' }}>
              {['approachable','useful','selective','strictly lowercase'].map(t => (
                <span key={t} style={{ background:'transparent', color:B.sky, border:`1.5px solid ${B.sky}`, padding:'6px 14px', borderRadius:999, fontSize:13, fontWeight:600 }}>{t}</span>
              ))}
            </div>
          </div>
        </Act>

        {/* ACT 03 · AUDIENCE */}
        <Act n="act 03 · the audience" title="who's watching">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:14, marginBottom:16 }}>
            {[[TikTok,'tiktok',audCounts.tiktok],[Insta,'instagram',audCounts.instagram],[YouTube,'youtube',audCounts.youtube]].map(([G, name, num]) => (
              <div key={name} style={{ ...surf, textAlign:'center' }}>
                <div style={{ display:'flex', justifyContent:'center', marginBottom:8 }}><G c={B.sky} s={30} /></div>
                <div style={{ fontFamily:DISPLAY, fontSize:26, fontWeight:800, color:B.white }}>{num}</div>
                <div style={{ ...caption, fontSize:12 }}>{name}</div>
              </div>
            ))}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))', gap:16 }}>
            <div style={surf}>
              <div style={{ fontWeight:700, marginBottom:14, color:B.white }}>top markets</div>
              {marketBars.map(c => bar(c.name, c.pct, c.pct + '%'))}
            </div>
            <div style={surf}>
              <div style={{ fontWeight:700, marginBottom:14, color:B.white }}>age & gender</div>
              {bar('25-44 (core)',coreAgePct,'core')}{bar('gender split',genderPct,genderVal)}
              <div style={{ ...caption, marginTop:10 }}>{liveDemo ? 'follower counts + instagram audience · update automatically' : 'follower counts update automatically from the platforms — demographics snapshot june 2026.'}</div>
            </div>
          </div>
        </Act>

        {/* ACT 04 · LOGO & USAGE */}
        <Act n="act 04 · the mark" title="logo & usage">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:16, marginBottom:16 }}>
            {LOGOS.map(([name, file]) => (
              <div key={file} style={surf}>
                <div style={{ borderRadius:12, overflow:'hidden', marginBottom:12, border:`1px solid ${LINE}` }}>
                  <img src={`/assets/brand/logo/${file}.png`} alt={name} style={{ width:'100%', display:'block' }} />
                </div>
                <div style={{ fontSize:13, fontWeight:600, marginBottom:10, textAlign:'center', color:B.white }}>{name}</div>
                <DlBtn onClick={() => dlFile(`logo/${file}.png`, `${file}.png`)}>download</DlBtn>
              </div>
            ))}
          </div>
          <div style={{ fontWeight:700, marginBottom:12, color:B.white }}>pf creator</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:16, marginBottom:16 }}>
            {PF_LOGOS.map(([name, file]) => (
              <div key={file} style={surf}>
                <div style={{ borderRadius:12, overflow:'hidden', marginBottom:12, border:`1px solid ${LINE}` }}>
                  <img src={`/assets/brand/logo/${file}.png`} alt={name} style={{ width:'100%', display:'block' }} />
                </div>
                <div style={{ fontSize:13, fontWeight:600, marginBottom:10, textAlign:'center', color:B.white }}>{name}</div>
                <DlBtn onClick={() => dlFile(`logo/${file}.png`, `${file}.png`)}>download</DlBtn>
              </div>
            ))}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:16 }}>
            <div style={surf}>
              <div style={{ marginBottom:10, fontWeight:700, color:B.sky }}>why everything is lowercase</div>
              <p style={{ fontSize:14, lineHeight:1.65, margin:'0 0 12px', color:B.white }}>rgg is a fun, casual, playful brand. the lowercase wordmark is part of that tone, so it's a rule, not a typo.</p>
              <ul style={{ margin:0, paddingLeft:18, fontSize:14, lineHeight:1.9, color:DIM }}>
                <li>do not capitalize.</li>
                <li>no gradients or heavy shadows.</li>
                <li>do not crowd with other logos.</li>
                <li>prioritize white space.</li>
              </ul>
            </div>
            <div style={surf}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}><X /><b style={{ color:'#E0655F' }}>misuse</b></div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                <div style={misuseTile()}><span style={{ fontFamily:DISPLAY, fontWeight:800, fontSize:18, textTransform:'uppercase' }}>RGG MEDIA</span><Strike/></div>
                <div style={misuseTile()}><span style={{ fontFamily:DISPLAY, fontWeight:800, fontSize:18, background:'linear-gradient(90deg,#88EAF6,#2A4A5E)', WebkitBackgroundClip:'text', backgroundClip:'text', color:'transparent' }}>rgg media</span><Strike/></div>
                <div style={misuseTile()}><span style={{ fontFamily:DISPLAY, fontWeight:800, fontSize:18, textShadow:'3px 4px 5px rgba(0,0,0,0.5)' }}>rgg media</span><Strike/></div>
                <div style={misuseTile()}><span style={{ fontFamily:DISPLAY, fontWeight:800, fontSize:14 }}>rgg media ▢ ◆ ★</span><Strike/></div>
              </div>
            </div>
          </div>
        </Act>

        {/* ACT 05 · COLOUR */}
        <Act n="act 05 · colour" title="colour, spotlit" sub="five colours. on a black stage, each one holds its own light. tap any band to copy its hex.">
          <div>
            {BANDS.map(([name, role, hex, bg, fg]) => (
              <div key={hex} onClick={() => copyHex(hex)} title="tap to copy hex"
                style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', padding:'15px 18px', borderRadius:12, marginBottom:10, minHeight:70, background:bg, color:fg, cursor:'pointer', position:'relative',
                  border: name === 'ink' ? `1.5px solid ${B.sky}` : 'none' }}>
                <div>
                  <div style={{ fontSize:16.5, fontWeight:800, lineHeight:1.1 }}>{name}</div>
                  <div style={{ fontSize:11.5, opacity:0.85 }}>{role}</div>
                </div>
                <div style={{ fontSize:12, fontWeight:600, letterSpacing:0.6 }}>{hex.toLowerCase()}</div>
                {copied === hex && (<div style={{ position:'absolute', top:10, right:10, background:B.ink, color:B.sky, fontSize:11, fontWeight:700, padding:'4px 10px', borderRadius:999 }}>copied ✓</div>)}
              </div>
            ))}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:16, marginTop:16 }}>
            <div style={{ background:CARD, borderRadius:16, padding:20, border:`1.5px solid ${LINE}` }}>
              <span style={{ display:'inline-block', background:B.sand, borderRadius:10, padding:'10px 14px', fontFamily:DISPLAY, fontSize:17, fontWeight:700, color:B.sky }}>bright sky text on sand</span>
              <div style={{ marginTop:12, display:'flex', alignItems:'center', gap:8 }}><X s={18}/><span style={caption}>contrast too low. never do this.</span></div>
            </div>
            <div style={{ background:CARD, borderRadius:16, padding:20, border:`1.5px solid ${LINE}` }}>
              <span style={{ display:'inline-block', background:B.sand, borderRadius:10, padding:'10px 14px', fontFamily:DISPLAY, fontSize:17, fontWeight:700, color:B.ocean }}>deep ocean text on sand</span>
              <div style={{ marginTop:12, display:'flex', alignItems:'center', gap:8 }}><Check s={18}/><span style={caption}>approved. use ocean for accents on sand.</span></div>
            </div>
          </div>
        </Act>

        {/* ACT 06 · TYPE */}
        <Act n="act 06 · type" title="type, full volume">
          <div style={{ fontFamily:DISPLAY, fontSize:'clamp(80px,16vw,118px)', fontWeight:800, lineHeight:0.92, color:B.white }}>a<span style={{ color:B.sky }}>a</span></div>
          <p style={{ fontSize:14.5, lineHeight:1.7, wordBreak:'break-all', margin:'12px 0 20px', color:DIM }}>abcdefghijklmnopqrstuvwxyz<br />0123456789 · ! ? &amp; ’</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:12 }}>
            <div style={{ border:`1.5px solid ${LINE}`, borderRadius:14, padding:19 }}>
              <div style={{ fontFamily:"'ITC Avant Garde Gothic Pro', 'Poppins', sans-serif", fontSize:20, fontWeight:700, color:B.white, marginBottom:5 }}>itc avant garde gothic pro bold</div>
              <div style={{ fontFamily:"'ITC Avant Garde Gothic Pro', 'Poppins', sans-serif", fontSize:14.5, fontWeight:700, letterSpacing:0.4, color:DIM, marginBottom:7 }}>abcdefghijklmnopqrstuvwxyz 0123456789</div>
              <p style={{ fontSize:13, lineHeight:1.55, color:DIM, margin:0 }}><b style={{ color:B.sky, fontWeight:600 }}>video and social headlines.</b> opening lockups, covers, step labels and video titles. always big, tight, lowercase.</p>
            </div>
            <div style={{ border:`1.5px solid ${LINE}`, borderRadius:14, padding:19 }}>
              <div style={{ fontFamily:DISPLAY, fontSize:20, fontWeight:800, color:B.white, marginBottom:5 }}>poppins extrabold</div>
              <p style={{ fontSize:13, lineHeight:1.55, color:DIM, margin:0 }}><b style={{ color:B.sky, fontWeight:600 }}>dashboard and documents.</b> the type this dashboard and his documents are set in. big, tight, lowercase.</p>
            </div>
            <div style={{ border:`1.5px solid ${LINE}`, borderRadius:14, padding:19 }}>
              <div style={{ fontFamily:DISPLAY, fontSize:20, fontWeight:400, color:B.white, marginBottom:5 }}>poppins regular</div>
              <p style={{ fontSize:13, lineHeight:1.55, color:DIM, margin:0 }}><b style={{ color:B.sky, fontWeight:600 }}>everything else.</b> captions, labels, body copy. keep it lowercase.</p>
            </div>
          </div>
        </Act>

        {/* ACT 07 · RULES */}
        <Act n="act 07 · the rules" title="house rules">
          <div>
            {[
              ['lowercase, always.','headlines, captions, buttons. everything.'],
              ['no gradients.','flat colour only — the stage is flat black, the accents are flat colour.'],
              ['sky is an accent.','it lights the important word. it is never body text.'],
              ['leave room.','black space is breathing room. don\'t crowd the stage.'],
            ].map(([b, rest], i) => (
              <div key={b} style={{ display:'flex', gap:16, padding:'15px 0', borderBottom: i < 3 ? `1px solid ${LINE}` : 'none', alignItems:'baseline' }}>
                <div style={{ fontFamily:DISPLAY, fontSize:19, fontWeight:800, color:B.sky, minWidth:34 }}>{String(i + 1).padStart(2, '0')}</div>
                <p style={{ fontSize:14, lineHeight:1.55, color:B.white, margin:0 }}><b style={{ fontWeight:800 }}>{b}</b> <span style={{ color:DIM }}>{rest}</span></p>
              </div>
            ))}
          </div>
        </Act>

        {/* ACT 08 · ASSET LIBRARY — the props table */}
        <Act n="act 08 · asset library" title="the props table"
          sub="the real files, laid out backstage. on dark cards the light overlays pop exactly like they do on footage. tap download from any computer — no drive needed.">
          {!shareMode && (
            <input value={libQ} onChange={e => setLibQ(e.target.value)} placeholder="search assets…"
              style={{ width:'100%', maxWidth:420, background:CARD, border:`1.5px solid ${LINE}`, borderRadius:999, padding:'11px 18px', fontSize:13, fontFamily:'inherit', outline:'none', marginBottom:16, display:'block', color:B.white }} />
          )}
          {libQuery && (
            <div style={{ ...caption, marginBottom:12 }}>{libCount} asset{libCount === 1 ? '' : 's'} match{libCount === 1 ? 'es' : ''} "{libQ.trim()}"</div>
          )}
          {shownLib.map(([group, items]) => (
            <div key={group} style={{ marginBottom:28 }}>
              <div style={{ fontSize:11, fontWeight:600, letterSpacing:2.6, color:B.sky, marginBottom:12 }}>{group}</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:13 }}>
                {items.map(e => <LibCard key={e[0]} e={e} />)}
              </div>
            </div>
          ))}
          {libQuery && shownLib.length === 0 && (
            <div style={{ ...caption, padding:'20px 0' }}>no assets match that search.</div>
          )}
        </Act>

        {/* ACT 09 · TEMPLATES */}
        <Act n="act 09 · templates" title="templates & assets">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:16 }}>
            <div style={{ ...surf, gridColumn:'1 / -1' }}>
              <div style={{ fontWeight:700, marginBottom:10, color:B.white }}>formats</div>
              <p style={{ ...caption, margin:'0 0 14px' }}>every format paul shoots, as a library. tap a format and its full breakdown opens in the formats tab: the shape, the text system, the shoot list, and the nuances spelled out as exact steps.</p>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))', gap:13 }}>
                {FORMATS.map(f => (
                  <div key={f.id} onClick={() => onOpenFormat && onOpenFormat(f.id)} style={{ cursor:'pointer' }}>
                    <div style={{ borderRadius:12, overflow:'hidden' }}>
                      <img src={`/assets/brand/formats/${f.img}`} alt={f.name} style={{ width:'100%', aspectRatio:'9/16', objectFit:'cover', display:'block' }} />
                    </div>
                    <div style={{ fontSize:12, fontWeight:600, color:B.white, marginTop:7 }}>{f.name}</div>
                    <div style={{ fontSize:11, color:DIM }}>{f.tag}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={surf}>
              <div style={{ fontWeight:700, marginBottom:10, color:B.white }}>listicle frame</div>
              <div style={{ background:'#0D2B3D', borderRadius:12, padding:12, display:'flex', justifyContent:'center' }}>
                <img src="/assets/brand/extras/listicle-template-2.png" alt="listicle template" style={{ maxHeight:240, maxWidth:'100%', objectFit:'contain' }} />
              </div>
              <p style={{ ...caption, margin:'10px 0 12px' }}>transparent notes frame for listicle videos. overlay it and type your list inside.</p>
              <DlBtn onClick={() => dlFile('extras/listicle-template-2.png','rgg-listicle-template.png')}>download png</DlBtn>
            </div>
            <div style={surf}>
              <div style={{ fontWeight:700, marginBottom:10, color:B.white }}>thumbnail accent bar</div>
              <div style={{ background:'#0D2B3D', borderRadius:12, padding:16, display:'flex', flexDirection:'column', gap:14 }}>
                {[['sand','life cheat code'],['sky','travel'],['white','everything else']].map(([c, use]) => (
                  <div key={c}>
                    <img src={`/assets/brand/bars/accent-bar-${c}.png`} alt={`${c} accent bar`} style={{ width:'100%', height:19, display:'block', borderRadius:2 }} />
                    <div style={{ fontSize:11, color:DIM, marginTop:5 }}>{c} · {use}</div>
                  </div>
                ))}
              </div>
              <p style={{ ...caption, margin:'10px 0 12px' }}>the bar sits above the title text on every cover and open tag. colour = the kind of video: sand for life cheat code explainers, sky for travel, white for everything else. title text is itc avant garde gothic pro bold, white with the key word in sky. bars are 286 × 19 at cover scale (these pngs are 4x, 1144 × 76).</p>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <DlBtn onClick={() => dlFile('bars/accent-bar-sky.png','accent-bar-sky.png')}>download sky bar</DlBtn>
                <DlBtn onClick={() => dlFile('bars/accent-bar-sand.png','accent-bar-sand.png')}>download sand bar</DlBtn>
                <DlBtn onClick={() => dlFile('bars/accent-bar-white.png','accent-bar-white.png')}>download white bar</DlBtn>
              </div>
            </div>
            <div style={{ ...surf, gridColumn:'1 / -1' }}>
              <div style={{ fontWeight:700, marginBottom:10, color:B.white }}>social covers · thumbnails</div>
              <div style={{ display:'flex', justifyContent:'center' }}>
                <div style={{ width:'100%', maxWidth:440 }}>
                  <div style={{ borderRadius:12, overflow:'hidden' }}>
                    <img src="/assets/brand/covers/feed-grid-covers.jpg" alt="paul's tiktok feed grid showing the cover system across his videos" style={{ width:'100%', display:'block' }} />
                  </div>
                  <div style={{ fontSize:11, color:DIM, marginTop:6 }}>the system in the wild · his tiktok feed grid, november 2026</div>
                </div>
              </div>
              <p style={{ ...caption, margin:'10px 0 12px' }}>every cover is built from the video itself, never a stock still. canvas 1080 × 1350. the frame comes from the actual video: eyes open and flattering, audited at full resolution for burned-in captions; if any text survives, crop or reposition until it is gone. every frame gets the same enhance pass: autocontrast cutoff 1, colour 1.08, sharpness 1.15. the accent bar sits above the text (see thumbnail accent bar), and the text block sits at the top of the frame by default, always clear of his face. type is itc avant garde gothic pro bold, fitted to the frame width, lowercase, one to two lines, punchy. the text is white, and the payoff word or line takes the category colour: sand #e1d9ae for life cheat code, sky blue for travel, white for everything else.</p>
              <DlBtn onClick={() => dlFile('covers/feed-grid-covers.jpg','feed-grid-covers.jpg')}>download feed grid</DlBtn>
            </div>
            <div style={surf}>
              <div style={{ fontWeight:700, marginBottom:10, color:B.white }}>title slide · interlocked hero</div>
              <div style={{ borderRadius:12, overflow:'hidden' }}>
                <img src="/assets/brand/title-slide/title-slide-sky.jpg" alt="title slide with the hero phrase an app in sky blue" style={{ width:'100%', display:'block' }} />
              </div>
              <div style={{ fontSize:11, color:DIM, margin:'6px 0 10px' }}>hero in sky</div>
              <div style={{ borderRadius:12, overflow:'hidden' }}>
                <img src="/assets/brand/title-slide/title-slide-sand.jpg" alt="title slide with the hero phrase built me in sand" style={{ width:'100%', display:'block' }} />
              </div>
              <div style={{ fontSize:11, color:DIM, marginTop:6 }}>hero in sand</div>
              <p style={{ ...caption, margin:'10px 0 12px' }}>the title slide for the opening of a video, built as one interlocking block instead of stacked lines. a small white lead line sits on top ('one prompt'). directly under it, the hero phrase, one to three words, set huge in the hero colour and spanning most of the frame width ('an app', 'built me'). the rest of the title follows in medium white, tucked directly underneath the hero with tight leading so nothing reads as a separate line. everything is itc avant garde gothic pro bold, lowercase, centred. the hero takes the category colour: sand for life cheat code, sky blue for travel, white for everything else. the lead and supporting lines always stay white. the sky hero is the signature variant, shown in the top example. placement: mid-frame, on the chest of a talking-head frame, ending well clear of the caption zone at the bottom of the frame.</p>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <DlBtn onClick={() => dlFile('title-slide/title-slide-sky.jpg','title-slide-sky.jpg')}>download sky title slide</DlBtn>
                <DlBtn onClick={() => dlFile('title-slide/title-slide-sand.jpg','title-slide-sand.jpg')}>download sand title slide</DlBtn>
              </div>
            </div>
            <div style={surf}>
              <div style={{ fontWeight:700, marginBottom:10, color:B.white }}>end lockup · follow for more</div>
              <div style={{ background:'#0D2B3D', borderRadius:12, padding:16, marginBottom:10 }}>
                <img src="/assets/brand/lockups/end-lockup-life-cheat.png" alt="end lockup, life cheat codes in sand" style={{ width:'100%', display:'block' }} />
                <div style={{ fontSize:11, color:DIM, marginTop:8 }}>life cheat code · line two in sand</div>
              </div>
              <div style={{ background:'#0D2B3D', borderRadius:12, padding:16 }}>
                <img src="/assets/brand/lockups/end-lockup-travel.png" alt="end lockup, travel tips in sky" style={{ width:'100%', display:'block' }} />
                <div style={{ fontSize:11, color:DIM, marginTop:8 }}>travel · line two in sky</div>
              </div>
              <p style={{ ...caption, margin:'10px 0 12px' }}>the closing lockup, centred at the end of every video. his profile photo on the sky disc with the thin green ring, and the white check badge overlapping the bottom of the photo. two lines of text sit under it: itc avant garde gothic pro bold, lowercase, centred. line one never changes: 'follow for more' in white. line two swaps its words and its colour with the kind of video: 'life cheat codes' in sand on life cheat code videos, 'travel tips' in sky on travel videos, and white for everything else, with the wording following the same pattern. the text carries the standard shadow (black, opacity 40%, blurriness 35%, distance 4, angle -45°) so it holds up on light footage.</p>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <DlBtn onClick={() => dlFile('lockups/end-lockup-life-cheat.png','end-lockup-life-cheat.png')}>download life cheat lockup</DlBtn>
                <DlBtn onClick={() => dlFile('lockups/end-lockup-travel.png','end-lockup-travel.png')}>download travel lockup</DlBtn>
              </div>
            </div>
            <div style={surf}>
              <div style={{ fontWeight:700, marginBottom:10, color:B.white }}>auto captions</div>
              <div style={{ borderRadius:12, overflow:'hidden', marginBottom:10 }}>
                <img src="/assets/brand/captions/brown-caption-reference.png" alt="brown caption template on a real frame" style={{ width:'100%', display:'block' }} />
              </div>
              <div style={{ fontSize:11, color:DIM, marginBottom:10 }}>the brown template in the wild · still from the muse meal app video, tuesday, november 24, 2026</div>
              <p style={{ ...caption, margin:0 }}>capcut auto captions, template: brown (favourited). apply to all main captions on. words appear one at a time, plain white letters, no background box, no preset style. font size 5, character spacing 1, line spacing 0, centred, sitting low on the frame (about 78% down). if a caption ever lands on a bright background, fix the shot or the placement first; the style itself never changes.</p>
            </div>
            <div style={surf}>
              <div style={{ fontWeight:700, marginBottom:10, color:B.white }}>text template · step labels (name to come)</div>
              <div style={{ borderRadius:12, overflow:'hidden', marginBottom:10 }}>
                <img src="/assets/brand/text-templates/step-label-closet.jpg" alt="step label text template on a real frame" style={{ width:'100%', display:'block' }} />
              </div>
              <div style={{ fontSize:11, color:DIM, marginBottom:10 }}>in the wild · still from the closet app video, posted as an instagram reel</div>
              <p style={{ ...caption, margin:0 }}>the step label treatment for walkthrough videos. the label ("step 1") sits in white, itc avant garde gothic pro bold, lowercase, with a thin white rule running right from the text. the step descriptor ("closet photo inventory") stacks directly underneath in sky blue (116, 230, 240), same font and weight, lowercase, with tight leading so the label and descriptor read as one block. the block sits over the footage, mid-frame. as used in the closet app video.</p>
            </div>
            <div style={surf}>
              <div style={{ fontWeight:700, marginBottom:10, color:B.white }}>timestamp clock · bedside window</div>
              <div style={{ borderRadius:12, overflow:'hidden', marginBottom:10 }}>
                <img src="/assets/brand/clock/timestamp-clock-colors.jpg" alt="timestamp clock sticker in all seven brand colours" style={{ width:'100%', display:'block' }} />
              </div>
              <div style={{ fontSize:11, color:DIM, marginBottom:10 }}>the seven brand colours · the time is a sample; the sticker files below are blank</div>
              <p style={{ ...caption, margin:'0 0 12px' }}>the timestamp device for routine and day-structure videos: a wide, narrow bedside-clock window with a hairline inset, an indicator dot and a single base bar. the time is set inside the blank sticker in itc avant garde gothic pro bold, lowercase, and it is always the real, unrounded time. face colour follows the category system: sand on life cheat code videos, sky on travel, ink or white anywhere else, with bright sky, deep ocean and slate as alternates. keep it small, in a corner, clear of the captions. first used on the stay-young video, friday, november 27, 2026.</p>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <DlBtn onClick={() => dlFile('clock/timestamp-clock-ink.png','timestamp-clock-ink.png')}>download ink clock (blank)</DlBtn>
                <DlBtn onClick={() => dlFile('clock/timestamp-clock-sand.png','timestamp-clock-sand.png')}>download sand clock (blank)</DlBtn>
                <DlBtn onClick={() => dlFile('clock/timestamp-clock-sky.png','timestamp-clock-sky.png')}>download sky clock (blank)</DlBtn>
                <DlBtn onClick={() => dlFile('clock/timestamp-clock-bright-sky.png','timestamp-clock-bright-sky.png')}>download bright sky clock (blank)</DlBtn>
                <DlBtn onClick={() => dlFile('clock/timestamp-clock-deep-ocean.png','timestamp-clock-deep-ocean.png')}>download deep ocean clock (blank)</DlBtn>
                <DlBtn onClick={() => dlFile('clock/timestamp-clock-slate.png','timestamp-clock-slate.png')}>download slate clock (blank)</DlBtn>
                <DlBtn onClick={() => dlFile('clock/timestamp-clock-white.png','timestamp-clock-white.png')}>download white clock (blank)</DlBtn>
              </div>
            </div>
          </div>
        </Act>

        {/* ACT 10 · CHANNELS */}
        <Act n="act 10 · channels" title="channels & contact">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:14 }}>
            {[[TikTok,'tiktok','https://www.tiktok.com/@paul_ferrante'],[Insta,'instagram','https://www.instagram.com/paul_ferrante/'],[YouTube,'youtube','https://www.youtube.com/@paul_ferrante'],[Web,'website','https://paullferrantemedia.my.canva.site']].map(([G, name, url]) => (
              <div key={url} style={{ ...surf, display:'flex', flexDirection:'column', alignItems:'center', gap:10 }}>
                <a href={url} target="_blank" rel="noopener noreferrer" style={{ textDecoration:'none', color:B.white, display:'flex', flexDirection:'column', alignItems:'center', gap:10 }}>
                  <G c={B.sky} s={32} />
                  <span style={{ fontWeight:600, fontSize:14 }}>{name}</span>
                </a>
                <button onClick={() => copySvg(name)}
                  style={{ border:`1.5px solid ${B.sky}`, borderRadius:999, padding:'6px 14px', fontSize:11, fontWeight:600, fontFamily:'inherit', cursor:'pointer', background:'transparent', color:B.sky }}>
                  {copied === 'svg:' + name ? 'copied ✓' : 'copy svg'}
                </button>
              </div>
            ))}
          </div>
        </Act>

        <footer style={{ padding:'10px 0 4px', textAlign:'center', borderTop:`1px solid ${LINE}` }}>
          <div style={{ fontFamily:DISPLAY, fontWeight:800, fontSize:20, color:B.white, marginTop:26 }}>paul <span style={{ color:B.sky }}>ferrante</span></div>
          <div style={{ marginTop:6, color:FAINT, fontSize:11 }}>rgg media · brand guidelines · june 2026</div>
        </footer>

      </div>
      <div style={{ height:6, background:B.sky, margin:'28px calc(clamp(20px,4vw,56px) * -1) 0' }} />
    </div>
  );
}

// ── Books UI busy registry ──────────────────────────────────────────────
// Module scope (NOT inside App): lets the cloud-sync poll pause while Paul is
// working in a Books expense drawer, modal, profit panel, or drill-down, so
// an App re-render can't wipe out a multi-step flow (video link → save,
// delete → confirm, drill-down browsing). Same pattern as dealFormOpenRef,
// but the UI state lives in the Books components while the poll lives in App,
// so a module-level registry bridges them. A Set of reason tokens — NOT a
// single boolean — so nested overlays can't clobber each other: closing the
// profit panel must not drop protection while the underlying expense drawer
// is still open (that exact clobber caused a poll-driven remount and a stale
// linked-campaigns render, 2026-10-04).
const booksBusyReasons = new Set();
function setBooksUiBusy(v, reason) {
  const r = reason || 'default';
  if (v) booksBusyReasons.add(r); else booksBusyReasons.delete(r);
}
function booksUiBusy() { return booksBusyReasons.size > 0; }

export default function App() {
  const width = useWindowWidth();
  const isMobile = width < 768;
  const pad = isMobile ? '16px' : '24px 28px';
  const gutter = isMobile ? 12 : 14;
  const [authed, setAuthed] = useState(() => !!localStorage.getItem('pf_session'));

  if (!authed) return <LoginScreen onAuth={() => setAuthed(true)} />;

  // ── All state (must be declared before any effects that reference them) ──────
  const [deals,      setDeals]      = useState(() => (load('pf_deals', INIT_DEALS) || []).map(d => ({ ...d, s: canonStage(d.s) })));
  const [crm,        setCrm]        = useState(INIT_CRM);
  const [delivs,     setDelivs]     = useState(() => load('pf_delivs',     INIT_DELIVS));
  // Retired milestone ids (removed at Paul's request) are stripped from cached
  // localStorage too, so they disappear on his devices as well as fresh loads.
  const [milestones, setMilestones] = useState(() => load('pf_milestones', INIT_MILESTONES).filter(m => !RETIRED_MILESTONE_IDS.includes(m.id)));
  const [revenue,    setRevenue]    = useState(() => load('pf_revenue',    INIT_REVENUE));
  const [igFollowers, setIgFollowers] = useState(() => load('pf_ig_followers', 12900));
  const [ttFollowers, setTtFollowers] = useState(() => load('pf_tt_followers', 50900));
  const [ytSubs,      setYtSubs]      = useState(() => load('pf_yt_subs',      1730));
  // ── Overview delta layer: daily snapshots + window + live follower events ──
  // snapshots: { 'YYYY-MM-DD'(Pacific): { ig:{f,e,v}, tt:{f,e,v}, yt:{f,e,v} } }
  // f=followers, e=avgEngRate, v=avgViews. Persisted to localStorage + Vercel KV.
  const [snapshots,       setSnapshots]       = useState(() => load('pf_snapshots', {}));
  const [analyticsWindow, setAnalyticsWindow] = useState('7d'); // '24h' | '7d' | '30d'
  // overview sections: collapse + reorder state (persisted); revenue tab filters
  const [ovOrder, setOvOrder] = useState(() => load('ovOrder', ['trends', 'revenue', 'milestones', 'deals']));
  const [ovCollapsed, setOvCollapsed] = useState(() => load('ovCollapsed', {}));
  const [revPlatform, setRevPlatform] = useState('All');
  const [revBrandQ, setRevBrandQ] = useState('');
  const [followerEvents,  setFollowerEvents]  = useState([]);   // {t, plat, delta} live changes
  const [ytConnected, setYtConnected] = useState(false);
  const [igConnected, setIgConnected] = useState(false);
  const [ytAnalytics,        setYtAnalytics]        = useState(null);
  const [ytAnalyticsLoading, setYtAnalyticsLoading] = useState(false);
  const [ytAnalyticsError,   setYtAnalyticsError]   = useState(null);
  const [selectedYtVideo,    setSelectedYtVideo]    = useState(null);
  const [igAnalytics,        setIgAnalytics]        = useState(null);
  const [igAnalyticsLoading, setIgAnalyticsLoading] = useState(false);
  const [igAnalyticsError,   setIgAnalyticsError]   = useState(null);
  const [ttAnalytics,        setTtAnalytics]        = useState(null);
  const [ttAnalyticsLoading, setTtAnalyticsLoading] = useState(false);
  const [ttAnalyticsError,   setTtAnalyticsError]   = useState(null);
  // ── Child-7: section enhancements (pure insertions) ────────────
  const [showAllYtVids, setShowAllYtVids]       = useState(false); // analytics: top videos show more
  const [showAllIgPosts, setShowAllIgPosts]     = useState(false); // analytics: top posts show more
  const [showAllTtVids, setShowAllTtVids]       = useState(false); // analytics: tiktok videos show more
  const [ciHookBank, setCiHookBank]             = useState(() => load('pf_ci_hookbank', []));
  const [ciHookBankOpen, setCiHookBankOpen]     = useState(false);
  const [ciKeywords, setCiKeywords]             = useState(() => load('pf_ci_keywords', []));
  const [ciKeywordInput, setCiKeywordInput]     = useState('');
  const [ciRedditSub, setCiRedditSub]           = useState('all');
  const [ciSwipe, setCiSwipe]                   = useState(() => load('pf_ci_swipe', []));
  const [ciSwipeOpen, setCiSwipeOpen]           = useState(false);
  // Plain helpers (no hooks): trending-videos client cache + relative time.
  // Note: these close over App-scope consts declared below (fetchCI, ciVideos,
  // setCiVideos); they are only *called* from event handlers / section renders,
  // which run after the whole App body has executed, so no TDZ issue.
  const ci7TimeAgo = (iso) => {
    if (!iso) return '';
    const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const h = Math.floor(mins / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };
  const TRENDING_CACHE_KEY = 'pf_ci_videos_cache';
  const TRENDING_CACHE_TTL = 6 * 60 * 60 * 1000; // ~6h
  const readTrendingCache = () => {
    const c = load(TRENDING_CACHE_KEY, null);
    if (!c || !c.fetchedAt || !Array.isArray(c.data) || c.data.length === 0) return null;
    if (Date.now() - new Date(c.fetchedAt).getTime() > TRENDING_CACHE_TTL) return null;
    return c;
  };
  const refreshTrendingVideos = (forceLive) => {
    // Instant cache path: fresh (<6h) cached results render immediately and are
    // labelled as cached; forceLive=true (or a stale/missing cache) goes to the
    // API, which keeps its shipped 25s client timeout inside fetchCI.
    if (!forceLive) {
      const c = readTrendingCache();
      if (c) { setCiVideos({ data: c.data, loading: false, error: null, fetchedAt: c.fetchedAt, fromCache: true }); return; }
    }
    setCiVideos({ data: null, loading: false, error: null, fetchedAt: null });
    fetchCI('videos');
  };
  const maybeCacheTrendingVideos = () => {
    // Write-through cache: idempotent, guarded by fetchedAt, skips cache-sourced data.
    if (ciVideos && ciVideos.data && ciVideos.data.length > 0 && ciVideos.fetchedAt && !ciVideos.fromCache) {
      const c = load(TRENDING_CACHE_KEY, null);
      if (!c || c.fetchedAt !== ciVideos.fetchedAt) save(TRENDING_CACHE_KEY, { data: ciVideos.data, fetchedAt: ciVideos.fetchedAt });
    }
  };
  const [ttConnected, setTtConnected] = useState(false);
  const [flash,       setFlash]       = useState(null);
  const [tab,          setTab]          = useState('overview');
  const [fmtSel,       setFmtSel]       = useState('wait-for-it'); // formats tab: selected format
  const openFormat = (id) => { setFmtSel(id); setTab('formats'); setTimeout(() => window.scrollTo(0, 0), 40); };
  // Deep links: #pitch=<ids> opens the Discovery pitch view, #brand-share opens
  // Brand Guidelines in read-only share mode. The tabs parse the hash themselves.
  useEffect(() => {
    const h = window.location.hash || '';
    if (h.startsWith('#pitch=')) setTab('discovery');
    else if (h.startsWith('#brand-share')) setTab('brand');
  }, []);
  const [toast,        setToast]        = useState(null);
  const [dragId,       setDragId]       = useState(null);
  const [dragOver,     setDragOver]     = useState(null);
  const [commFilter,   setCommFilter]   = useState('all');
  const [mobileStage,  setMobileStage]  = useState('Pitching');
  const [expandedStages, setExpandedStages] = useState({});
  const [dealSearch,   setDealSearch]   = useState('');
  const [dealPlatform, setDealPlatform] = useState('All');
  const [dealStage,    setDealStage]    = useState('All');
  const [dealModal,    setDealModal]    = useState(null);
  // Revenue drill-down (Revenue tab): same shape/pattern as the Books expense
  // drill-down. scope 'paid' = paid 2026 deals (sums to Total Earned);
  // scope 'pipeline' = Pitching/Awaiting Approval/Delivered deals (sums to
  // Active Pipeline). entry 'cards' marks a direct list opened straight from
  // the tab cards (Best Month) — its back target is the cards, not a parent
  // breakdown. Persisted to sessionStorage and holding the cloud-sync poll
  // off while open, exactly like the Books drills.
  function validRevenueDrill(v) {
    if (!v || typeof v !== 'object') return null;
    const scope = v.scope === 'pipeline' ? 'pipeline' : 'paid';
    const entry = v.entry === 'cards' ? 'cards' : undefined;
    if (v.view === 'cats') return { view:'cats', scope };
    if (v.view === 'list' && ['brand','stage','month','quarter'].includes(v.mode) && typeof v.key === 'string' && v.key
        && typeof v.label === 'string') return { view:'list', scope, mode: v.mode, key: v.key, label: v.label, ...(entry ? { entry } : {}) };
    return null;
  }
  const [revDrill, setRevDrillRaw] = useState(() => validRevenueDrill(_ssGet('revenue_drill', null)));
  function setRevDrill(v) { _ssSet('revenue_drill', v); setRevDrillRaw(validRevenueDrill(v)); }
  useEffect(() => { setBooksUiBusy(!!revDrill, 'revenue-drill'); }, [revDrill]);
  useEffect(() => () => setBooksUiBusy(false, 'revenue-drill'), []);
  const openRevenueDrill = (scope) => { setRevDrill({ view:'cats', scope }); setTab('revenue'); };
  // ── Deals board enhancements: board/calendar view, bulk select, per-deal tasks ──
  const [dealView,     setDealView]     = useState('board');   // 'board' | 'calendar'
  const [selDeals,     setSelDeals]     = useState([]);        // bulk-selected deal ids
  const [bulkStage,    setBulkStage]    = useState('');
  const [bulkDate,     setBulkDate]     = useState('');
  const [calCursor,    setCalCursor]    = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [openTasks,    setOpenTasks]    = useState({});        // dealId -> task expander open
  const [taskInputs,   setTaskInputs]   = useState({});        // dealId -> { text, due }
  const [followerEdit, setFollowerEdit] = useState(null);
  const [editCrmId,       setEditCrmId]       = useState(null);
  const [crmBuf,          setCrmBuf]          = useState({});
  const [crmFilter,       setCrmFilter]       = useState({ search:'', status:'All', type:'All', country:'All', niche:'All' });
  // ── CRM re-engagement + email drafts (child-6) ──────────
  const [crmDraftLog,   setCrmDraftLog]   = useState(() => load('pf_crm_draft_log', [])); // logged drafts, never sent
  const [draftComposer, setDraftComposer] = useState(null);                             // {contactId, template, subject, body, showHistory}
  // ── Deliverables: files + timeline view (child-6) ───────
  const [delivFiles,    setDelivFiles]    = useState(() => load('pf_deliv_files', {}));   // {delivKey: [{v,name,size,ts,dataUrl}]}
  const [delivView,     setDelivView]     = useState('list');                             // 'list' | 'timeline'
  const [expandedDeliv, setExpandedDeliv] = useState(null);                              // deliv key with files panel open
  const [pendingCrmBrand, setPendingCrmBrand] = useState(null); // { b, v, del } after deal save
  const [editDelivId,  setEditDelivId]  = useState(null);
  const [delivBuf,     setDelivBuf]     = useState({});
  const [editMsId,     setEditMsId]     = useState(null);
  const [editMsVal,    setEditMsVal]    = useState('');
  const [syncStatus,   setSyncStatus]   = useState('idle');

  // ── Feature 1: Analytics sort ──────────────────────────────
  const [ytSort, setYtSort] = useState('views'); // 'views' | 'engRate' | 'likes' | 'comments' | 'date'
  const [expandedHook, setExpandedHook] = useState(null); // analytics: expanded hook-format row
  const [hookTextMap, setHookTextMap] = useState({}); // in-video hook transcripts, keyed "platform:id" (what Paul actually says, not captions)

  // ── Feature 2: Posting Cadence ─────────────────────────────
  const getWeekStart = () => {
    const d = new Date(); d.setHours(0,0,0,0);
    d.setDate(d.getDate() - (d.getDay() === 0 ? 6 : d.getDay() - 1));
    return d.toISOString().split('T')[0];
  };
  const [weeklyPosts, setWeeklyPosts] = useState(() => {
    const stored = load('pf_weekly_posts', { count: 0, weekStart: '' });
    if (stored.weekStart !== getWeekStart()) return { count: 0, weekStart: getWeekStart() };
    return stored;
  });

  // ── Feature 4: Content Intel ───────────────────────────────
  const [ciReddit, setCiReddit] = useState({ data: null, loading: false, error: null, fetchedAt: null });
  const [ciVideos, setCiVideos] = useState({ data: null, loading: false, error: null, fetchedAt: null });
  const [ciCreators, setCiCreators] = useState({ data: null, loading: false, error: null, fetchedAt: null });
  const [ciExpandedVideo, setCiExpandedVideo] = useState(null);
  const [ciFavorites, setCiFavorites] = useState(() => load('pf_ci_favorites', []));
  const [ciIdeas, setCiIdeas] = useState(() => load('pf_ci_ideas', { saved: [], prioritized: [], created: [] }));
  const [ciToast, setCiToast] = useState(null);

  const syncTimer       = useRef(null);
  const cloudReady      = useRef(false);
  const isApplyingCloud = useRef(false);
  // Bug 2: track whether a deal form is open so the sync poll can pause and
  // never overwrite unsaved input. Kept in a ref because the poll effect below
  // closes over its initial scope (empty deps) and would otherwise see a stale
  // value. Synced to `dealModal` via the effect just below.
  const dealFormOpenRef = useRef(false);
  useEffect(() => { dealFormOpenRef.current = !!dealModal; }, [dealModal]);

  // ── Cloud sync: load from cloud and apply state ──────────────
  // Bail-out helpers: when the incoming cloud value is deep-equal to current
  // state, keep the previous reference so React skips the re-render. Without
  // this, every 15s poll re-renders App even when nothing changed — and an App
  // re-render remounts tab content, which would close an open Books expense
  // drawer mid-task.
  const sameJSON = (a, b) => { try { return JSON.stringify(a) === JSON.stringify(b); } catch (_) { return false; } };
  const setIfChanged = (setter, next) => setter((prev) => (sameJSON(prev, next) ? prev : next));
  const applyCloudState = (state, quiet = false) => {
    if (!state) return;
    // Block pushToCloud from firing while we apply cloud data — prevents feedback loop
    isApplyingCloud.current = true;
    if (state.deals)       { const _nd = (state.deals||[]).map(d=>({ ...d, s: canonStage(d.s) })); setIfChanged(setDeals, _nd); localStorage.setItem('pf_deals', JSON.stringify(_nd)); }
    if (state.crm) {
      // INIT_CRM is always the permanent base. Cloud data overrides any edited entries
      // and appends any manually-added contacts that aren't in the base set.
      const cloudByName = new Map(state.crm.map(c => [(c.b || '').toLowerCase(), c]));
      const merged = [
        ...INIT_CRM.map(c => cloudByName.get((c.b || '').toLowerCase()) || c),
        ...state.crm.filter(c => !INIT_CRM.some(ic => (ic.b || '').toLowerCase() === (c.b || '').toLowerCase())),
      ];
      setIfChanged(setCrm, merged);
      localStorage.setItem('pf_crm', JSON.stringify(merged));
    }
    if (state.delivs)      { setIfChanged(setDelivs, state.delivs);           localStorage.setItem('pf_delivs',       JSON.stringify(state.delivs)); }
    if (state.milestones)  { const _ms = (state.milestones||[]).filter(m => !RETIRED_MILESTONE_IDS.includes(m.id)); setIfChanged(setMilestones, _ms); localStorage.setItem('pf_milestones', JSON.stringify(_ms)); }
    if (state.revenue)     { setIfChanged(setRevenue, state.revenue);         localStorage.setItem('pf_revenue',      JSON.stringify(state.revenue)); }
    if (state.igFollowers) { setIgFollowers((prev) => (prev === state.igFollowers ? prev : state.igFollowers)); localStorage.setItem('pf_ig_followers', JSON.stringify(state.igFollowers)); }
    if (state.ttFollowers) { setTtFollowers((prev) => (prev === state.ttFollowers ? prev : state.ttFollowers)); localStorage.setItem('pf_tt_followers', JSON.stringify(state.ttFollowers)); }
    if (state.snapshots) { setSnapshots(prev => { const merged = { ...state.snapshots, ...prev }; localStorage.setItem('pf_snapshots', JSON.stringify(merged)); return merged; }); }
    // Reset flag after effects have had time to run (~200ms is plenty)
    setTimeout(() => { isApplyingCloud.current = false; }, 200);
    if (!quiet) { setSyncStatus('saved'); setTimeout(() => setSyncStatus('idle'), 2000); }
  };

  // ── Cloud sync: load on mount + poll every 30s ────────────────
  useEffect(() => {
    const fetchCloud = (isMount = false) => {
      if (isMount) setSyncStatus('syncing');
      // ?t= cache-buster ensures browser never serves a cached GET response
      fetch(`/api/sync?t=${Date.now()}`, { cache: 'no-store', headers: { ...authHeaders() } })
        .then(r => {
          if (r.status === 401) { handleAuthFailure(); throw new Error('unauthorized'); }
          return r.json();
        })
        .then(({ state }) => {
          applyCloudState(state, !isMount);
          if (isMount) { cloudReady.current = true; setSyncStatus('saved'); setTimeout(() => setSyncStatus('idle'), 2000); }
        })
        .catch(() => { if (isMount) { cloudReady.current = true; setSyncStatus('error'); } });
    };
    fetchCloud(true);
    // SINGLE interval, created once here, cleared on unmount below. No stacking.
    console.log('[books-fix] sync poll interval CREATED (id tracked once, cleared on unmount)');
    const poll = setInterval(() => {
      // Pause the refresh while a deal form is open, while a Books expense
      // drawer/modal is open, OR while the user is typing into ANY field
      // (e.g. the Books Inbox review cards). A refresh re-renders the dashboard,
      // which on the Books page remounts the review card and steals focus /
      // interrupts typing — and would close an open expense drawer mid-task
      // (video link → save, delete → confirm). Skipping the refresh while a
      // field is focused or a drawer is open keeps edits and caret intact; it
      // resumes automatically on blur/save/close.
      const ae = (typeof document !== 'undefined') ? document.activeElement : null;
      const fieldFocused = !!ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName || '');
      console.log('[books-fix] sync poll fired; dealFormOpen=', dealFormOpenRef.current, 'fieldFocused=', fieldFocused, fieldFocused ? '(' + (ae.getAttribute('placeholder') || ae.name || ae.type || ae.tagName) + ')' : '', 'booksUiBusy=', booksUiBusy());
      if (dealFormOpenRef.current || booksUiBusy() || fieldFocused) {
        console.log('[books-fix] sync poll SKIPPED — editing in progress (focused field / open form / books drawer); refresh paused, no remount, input preserved');
        return;
      }
      if (!syncTimer.current) fetchCloud(false);
    }, 15000);
    return () => { console.log('[books-fix] sync poll interval CLEARED on unmount'); clearInterval(poll); };
  }, []);

  // ── Cloud sync: push on every change (debounced 1.5s) ────────
  const pushToCloud = (patch) => {
    if (!cloudReady.current || isApplyingCloud.current) return;
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      syncTimer.current = null; // clear so poll can run again
      setSyncStatus('syncing');
      fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(patch),
      })
        .then(r => {
          if (r.status === 401) { handleAuthFailure(); throw new Error('unauthorized'); }
          setSyncStatus('saved'); setTimeout(() => setSyncStatus('idle'), 2000);
        })
        .catch(() => setSyncStatus('error'));
    }, 1500);
  };

  useEffect(() => { localStorage.setItem('pf_deals',        JSON.stringify(deals));       pushToCloud({ deals, crm, delivs, milestones, revenue, igFollowers, ttFollowers, snapshots }); }, [deals]);
  useEffect(() => { localStorage.setItem('pf_crm',          JSON.stringify(crm));         pushToCloud({ deals, crm, delivs, milestones, revenue, igFollowers, ttFollowers, snapshots }); }, [crm]);
  useEffect(() => { localStorage.setItem('pf_delivs',       JSON.stringify(delivs));      pushToCloud({ deals, crm, delivs, milestones, revenue, igFollowers, ttFollowers, snapshots }); }, [delivs]);
  useEffect(() => { localStorage.setItem('pf_milestones',   JSON.stringify(milestones));  pushToCloud({ deals, crm, delivs, milestones, revenue, igFollowers, ttFollowers, snapshots }); }, [milestones]);
  useEffect(() => { localStorage.setItem('pf_revenue',      JSON.stringify(revenue));     pushToCloud({ deals, crm, delivs, milestones, revenue, igFollowers, ttFollowers, snapshots }); }, [revenue]);
  useEffect(() => { localStorage.setItem('pf_ig_followers', JSON.stringify(igFollowers)); pushToCloud({ deals, crm, delivs, milestones, revenue, igFollowers, ttFollowers, snapshots }); }, [igFollowers]);
  useEffect(() => { localStorage.setItem('pf_tt_followers', JSON.stringify(ttFollowers)); pushToCloud({ deals, crm, delivs, milestones, revenue, igFollowers, ttFollowers, snapshots }); }, [ttFollowers]);
  useEffect(() => { localStorage.setItem('pf_snapshots', JSON.stringify(snapshots)); pushToCloud({ deals, crm, delivs, milestones, revenue, igFollowers, ttFollowers, snapshots }); }, [snapshots]);

  // ── Live follower-change events: flash the platform card + log "+N" ────────
  const prevFollowersRef = useRef({ ig:null, tt:null, yt:null });
  useEffect(() => {
    const cur = { ig: igFollowers, tt: ttFollowers, yt: ytSubs };
    Object.entries(cur).forEach(([k, val]) => {
      const p = prevFollowersRef.current[k];
      if (p != null && val != null && val !== p) {
        setFollowerEvents(ev => [{ t: Date.now(), plat: k, delta: val - p }, ...ev].slice(0, 20));
        setFlash(k); setTimeout(() => setFlash(null), 1300);
      }
      if (val != null) prevFollowersRef.current[k] = val;
    });
  }, [igFollowers, ttFollowers, ytSubs]);

  // ── Daily snapshot capture (one record/day, Pacific date) ─────────────────
  // Followers come from the live API; engagement + avg views from the same
  // aggregates the Analytics page uses. Missing metrics stay null (cold-start),
  // and get backfilled the next time Analytics has loaded that day.
  useEffect(() => {
    if (!igFollowers && !ttFollowers && !ytSubs) return;
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
    const rec = {
      ig: { f: igFollowers || 0, e: igAnalytics?.aggregates?.avgEngRate ?? null, v: igAnalytics?.aggregates?.avgViews ?? igAnalytics?.aggregates?.avgReach ?? null },
      tt: { f: ttFollowers || 0, e: ttAnalytics?.aggregates?.avgEngRate ?? null, v: ttAnalytics?.aggregates?.avgViews ?? null },
      yt: { f: ytSubs || 0,      e: ytAnalytics?.aggregates?.avgEngRate ?? null, v: ytAnalytics?.aggregates?.avgViews ?? null },
    };
    setSnapshots(prev => {
      const ex = prev[day] || {};
      const m = (a = {}, b = {}) => ({ f: b.f ?? a.f, e: b.e ?? a.e, v: b.v ?? a.v });
      const next = { ...prev, [day]: { ig: m(ex.ig, rec.ig), tt: m(ex.tt, rec.tt), yt: m(ex.yt, rec.yt) } };
      if (JSON.stringify(next[day]) === JSON.stringify(prev[day])) return prev; // no change → no loop
      console.log('[overview-delta] snapshot captured for', day, JSON.stringify(next[day]));
      return next;
    });
  }, [igFollowers, ttFollowers, ytSubs, igAnalytics, ttAnalytics, ytAnalytics]);
  useEffect(() => { localStorage.setItem('pf_weekly_posts', JSON.stringify(weeklyPosts)); }, [weeklyPosts]);
  useEffect(() => { localStorage.setItem('pf_ci_favorites', JSON.stringify(ciFavorites)); }, [ciFavorites]);

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(null), 2200); };

  // ── Feature helpers ───────────────────────────────────────────
  const logPost = () => setWeeklyPosts(p => ({ ...p, count: p.count + 1 }));

  const fetchCI = async (section) => {
    const setters = { reddit: setCiReddit, videos: setCiVideos, creators: setCiCreators };
    const endpoints = { reddit: '/api/reddit-pulse', videos: '/api/trending-videos', creators: '/api/creator-watch' };
    const setter = setters[section];
    setter(p => ({ ...p, loading: true, error: null }));
    // Client-side timeout: loading must always resolve into data or an
    // actionable error, never spin forever if the API hangs.
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);
    try {
      // Fresh seed every call — backend uses it to rotate sources/windows/prompts.
      // The &t= is a hard cache-buster so any intermediate cache is bypassed.
      const seed = Date.now();
      const r = await fetch(`${endpoints[section]}?seed=${seed}&t=${seed}`, { cache: 'no-store', signal: controller.signal });
      clearTimeout(timeoutId);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      // Defensive: drop any null/non-object entries before storing — previously crashed Content Intel
      const rawResults = Array.isArray(d.results) ? d.results : [];
      const results = rawResults.filter(x => x && typeof x === 'object');
      if (results.length === 0) {
        setter({ data: [], loading: false, error: 'No fresh content returned — try again in a moment.', fetchedAt: d.fetchedAt || new Date().toISOString() });
        return;
      }
      setter({ data: results, loading: false, error: null, fetchedAt: d.fetchedAt });
    } catch (e) {
      clearTimeout(timeoutId);
      const msg = e && e.name === 'AbortError'
        ? 'Request timed out — please try again.'
        : (e && e.message) || 'Request failed — please try again.';
      setter(p => ({ ...p, loading: false, error: msg }));
    }
  };

  const toggleFavorite = (creator) => {
    setCiFavorites(prev => {
      const exists = prev.find(f => f.handle === creator.handle);
      if (exists) return prev.filter(f => f.handle !== creator.handle);
      return [...prev, creator];
    });
  };

  const saveIdeaToast = (msg) => {
    setCiToast(msg);
    setTimeout(() => setCiToast(null), 2500);
  };

  const saveIdea = (idea) => {
    setCiIdeas(prev => {
      const updated = { ...prev, saved: [{ ...idea, id: Date.now(), savedAt: new Date().toISOString() }, ...prev.saved] };
      save('pf_ci_ideas', updated);
      return updated;
    });
    saveIdeaToast('💡 Saved to ideas!');
  };

  const moveIdea = (id, from, to) => {
    setCiIdeas(prev => {
      const item = prev[from].find(i => i.id === id);
      if (!item) return prev;
      const updated = {
        ...prev,
        [from]: prev[from].filter(i => i.id !== id),
        [to]: to === 'created'
          ? [{ ...item, createdAt: new Date().toISOString() }, ...prev[to]]
          : [item, ...prev[to]],
      };
      save('pf_ci_ideas', updated);
      return updated;
    });
  };

  const deleteIdea = (id, from) => {
    setCiIdeas(prev => {
      const updated = { ...prev, [from]: prev[from].filter(i => i.id !== id) };
      save('pf_ci_ideas', updated);
      return updated;
    });
  };

  const getPillarTag = (text) => {
    const t = (text || '').toLowerCase();
    if (/pet|dog|cat|animal/.test(t)) return ['Pet', '#F5C6CB', '#8B3A3A'];
    if (/how|tip|hack|guide|budget|cost|save|pack|book|flight|visa|cheap/.test(t)) return ['Educational', '#F1ECDA', '#2A4A5E'];
    if (/my life|i did|i went|i spent|i moved|i quit|story|happened|honest/.test(t)) return ['Storytime', '#E1D9AE', '#6B5E2A'];
    return ['Relatable', '#E8F0E8', '#2A6B2A'];
  };

  // ── Handlers ──────────────────────────────────────────────────
  const handleDrop = targetStatus => {
    if (dragId == null) return;
    setDeals(prev => prev.map(d => d.id === dragId ? { ...d, s: targetStatus } : d));
    setDragId(null); setDragOver(null);
    showToast(`Moved to ${targetStatus}`);
  };
  const saveDeal = form => {
    if (!form.b?.trim()) return;
    const isNew = !form.id;
    const id = isNew ? Date.now() : form.id;
    const dealRecord = { ...form, id };
    if (isNew) { setDeals(prev => [...prev, dealRecord]); }
    else { setDeals(prev => prev.map(d => d.id === id ? dealRecord : d)); }

    // Reminder scheduling. today is a calendar day in Pacific (Paul is in Santa Monica)
    // to match the backend's America/Los_Angeles comparison.
    const todayLA = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
    // Phase 2: only (re)schedule when a future/today date is set AND it differs from the
    // date we've already scheduled for this deal — prevents duplicate emails on re-save.
    const needsSchedule = form.remindDate && form.nextStep
      && form.remindDate >= todayLA
      && form.remindDate !== form.remindScheduledFor;

    if (needsSchedule) {
      const dateChanged = form.remindScheduledFor && form.remindScheduledFor !== form.remindDate;
      // Don't swallow failures silently — surface them so a broken email pipeline is visible.
      fetch('/api/remind', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({
        brand:form.b, nextStep:form.nextStep, remindDate:form.remindDate, dealValue:form.v,
        idempotencyKey: `remind-${id}-${form.remindDate}`,
        cancelId: dateChanged ? (form.remindEmailId || null) : null,
      }) })
        .then(async r => {
          const d = await r.json().catch(()=>({}));
          console.log('[remind] save response', r.status, d);
          if (!r.ok) { showToast(`⚠ Reminder NOT sent (${r.status}) — check email setup`); return; }
          // Record which date we've scheduled (+ Resend id) so re-saves don't duplicate it.
          setDeals(prev => prev.map(x => x.id === id ? { ...x, remindScheduledFor: form.remindDate, remindEmailId: d.id || x.remindEmailId } : x));
        })
        .catch(e => { console.log('[remind] save error', e); showToast('⚠ Reminder request failed (network)'); });
      showToast(`✓ Saved + reminder set for ${form.remindDate}`);
    } else { showToast(isNew ? 'Deal added!' : 'Deal updated!'); }
    // After saving a NEW deal, check if brand is already in CRM
    if (isNew) {
      const brand = form.b.toLowerCase().trim();
      const inCrm = crm.some(c => c.b.toLowerCase().trim() === brand);
      if (!inCrm) setTimeout(() => setPendingCrmBrand({ b: form.b, v: form.v || 0, del: form.del || '' }), 400);
    }
    setDealModal(null);
  };
  const deleteDeal = id => { setDeals(prev => prev.filter(d => d.id !== id)); setDealModal(null); showToast('Deal removed'); };

  const startEditCrm = c => { setEditCrmId(c.id); setCrmBuf({ ...c }); };
  const saveCrm = () => { setCrm(prev => prev.map(c => c.id === editCrmId ? { ...crmBuf } : c)); setEditCrmId(null); showToast('CRM updated!'); };
  const addCrm = (prefill = {}) => {
    const id = Date.now();
    const today = new Date().toISOString().slice(0,10);
    const entry = { id, b: prefill.b||'New Brand', n:'—', e:'', s:'Warm Lead', type:'Brand Direct', country:'United States', brands: prefill.b||'', niche:[], paidDeal: prefill.paidDeal||false, dealValue: prefill.dealValue||0, lastDate: today, last: new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}), note: prefill.note||'' };
    setCrm(prev => [...prev, entry]); setEditCrmId(id); setCrmBuf({ ...entry });
  };
  const deleteCrm = id => { setCrm(prev => prev.filter(c => c.id !== id)); setEditCrmId(null); showToast('Removed'); };

  const startEditDeliv = d => { setEditDelivId(d.id); setDelivBuf({ ...d }); };
  const saveDeliv = () => { setDelivs(prev => prev.map(d => d.id === editDelivId ? { ...delivBuf } : d)); setEditDelivId(null); showToast('Updated!'); };
  const addDeliv = () => {
    const id = Date.now();
    const entry = { id, b:'New Brand', sc:'Add notes', d:'TBC', s:'Pitching', pl:'TikTok', pay:'$0' };
    setDelivs(prev => [...prev, entry]); setEditDelivId(id); setDelivBuf({ ...entry });
  };
  const deleteDeliv = id => { setDelivs(prev => prev.filter(d => d.id !== id)); setEditDelivId(null); showToast('Removed'); };

  const startEditMs = m => { setEditMsId(m.id); setEditMsVal(m.cur || ''); };
  const saveMs = () => {
    setMilestones(prev => prev.map(m => {
      if (m.id !== editMsId) return m;
      const curNum = parseFloat(editMsVal.replace(/[^0-9.]/g, '')) || 0;
      const goalNum = parseFloat((m.goal || '').replace(/[^0-9.]/g, '')) || 1;
      return { ...m, cur: editMsVal, pct: Math.min(100, Math.round((curNum / goalNum) * 100)) };
    }));
    setEditMsId(null); showToast('Milestone updated!');
  };

  // ── YouTube API ───────────────────────────────────────────────
  useEffect(() => {
    const { YT_API_KEY, YT_CHANNEL_ID } = CONFIG;
    if (YT_API_KEY === 'YOUR_YOUTUBE_API_KEY') return;
    const fetchYT = () =>
      fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${YT_CHANNEL_ID}&key=${YT_API_KEY}`)
        .then(r => r.json())
        .then(d => { const n = parseInt(d?.items?.[0]?.statistics?.subscriberCount); if (!isNaN(n)) { setYtSubs((prev) => (prev === n ? prev : n)); setYtConnected(true); } })
        .catch(() => {});
    fetchYT();
    const id = setInterval(fetchYT, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  // ── Instagram analytics on startup (powers Overview + auto post count) ──
  useEffect(() => {
    fetch(`/api/instagram-stats?t=${Date.now()}`, { cache: 'no-store' })
      .then(r => r.json())
      .then(d => {
        if (d.ok) {
          diagLogPlatform('INSTAGRAM', d);
          setIgAnalytics(d);
          setIgConnected(true);
          if (d.profile?.followersCount) setIgFollowers(d.profile.followersCount);
        }
      })
      .catch(() => {});
  }, []);

  // ── TikTok analytics on startup (powers Overview + auto post count) ──
  useEffect(() => {
    fetch(`/api/tiktok-stats?t=${Date.now()}`, { cache: 'no-store' })
      .then(r => r.json())
      .then(d => {
        if (d.ok) {
          diagLogPlatform('TIKTOK', d);
          setTtAnalytics(d);
          setTtConnected(true);
          if (d.profile?.followerCount) setTtFollowers(d.profile.followerCount);
        }
      })
      .catch(() => {});
  }, []);

  // ── In-video hook transcripts on startup (powers hook analytics from spoken hooks, not captions) ──
  // Independent of platform gating: shows "caption" fallback wherever a transcript is missing.
  useEffect(() => {
    fetch(`/api/sync?action=hook-text&t=${Date.now()}`, { cache: 'no-store' })
      .then(r => r.json())
      .then(d => { if (d.ok && d.hooks) setHookTextMap(d.hooks); })
      .catch(() => {});
  }, []);

  // ── YouTube FULL analytics on startup (powers Overview trends) ──
  // The other startup effect only fetches subscriberCount into ytSubs; without this,
  // ytAnalytics (engagement + avg views) was null on Overview until the Analytics tab
  // was opened, so YouTube's trend cells never populated there.
  useEffect(() => {
    fetch(`/api/youtube-stats?t=${Date.now()}`, { cache: 'no-store' })
      .then(r => r.json())
      .then(d => {
        if (d.ok) {
          diagLogPlatform('YOUTUBE', d);
          setYtAnalytics(d);
          if (d.channel?.subscriberCount) { setYtSubs(d.channel.subscriberCount); setYtConnected(true); }
        }
      })
      .catch(() => {});
  }, []);

  // ── Auto-count posts published this week (Mon–Sun) across IG + TikTok + YouTube ──
  // Cross-posts (same video posted to multiple platforms on the same day) count as ONE post.
  // Dedupe by calendar day — matches Paul's workflow of posting the same video across platforms.
  const weeklyAutoCount = (() => {
    const weekStartMs = new Date(getWeekStart()).getTime();
    const days = new Set();
    const addIfThisWeek = (raw) => {
      if (!raw) return;
      const ms = new Date(raw).getTime();
      if (!ms || ms < weekStartMs) return;
      // Bucket by local calendar day so cross-posted videos on the same day collapse to 1
      const d = new Date(ms);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      days.add(key);
    };
    (igAnalytics?.posts  || []).forEach(p => addIfThisWeek(p.timestamp));
    (ttAnalytics?.videos || []).forEach(v => addIfThisWeek(v.createdAt));
    (ytAnalytics?.videos || []).forEach(v => addIfThisWeek(v.publishedAt));
    return days.size;
  })();

  // ── PHASE 0 DIAGNOSTIC — logs RAW api object vs MAPPED UI object, side by side.
  //    Purely additive; changes no data logic. Remove after diagnosis.
  const diagLogPlatform = (platform, raw) => {
    try {
      console.group(`%c[DIAG ${platform}] raw → mapped`, 'color:#fff;background:#0E6A80;padding:2px 6px;border-radius:3px');
      console.log('RAW API object:', raw);

      if (platform === 'INSTAGRAM') {
        const agg = raw?.aggregates || {};
        const prof = raw?.profile || {};
        const posts = raw?.posts || [];
        console.table([
          { field:'reach',     path:'aggregates.avgReach',    raw:agg.avgReach,    mapped:(agg.avgReach>0?agg.avgReach:'— (blank)') },
          { field:'saves',     path:'posts[].saveCount',      raw:posts[0]?.saveCount, mapped:(agg.avgReach>0?'saves÷reach':'saves÷followers') },
          { field:'likes',     path:'posts[].likeCount',      raw:posts[0]?.likeCount, mapped:posts[0]?.likeCount },
          { field:'comments',  path:'posts[].commentCount',   raw:posts[0]?.commentCount, mapped:posts[0]?.commentCount },
          { field:'engRate',   path:'posts[].engagementRate', raw:posts[0]?.engagementRate, mapped:(posts[0]?.reach>0?posts[0]?.engagementRate:'FALLBACK: totalInt÷followers') },
          { field:'thumbnail', path:'posts[].thumbnail',      raw:posts[0]?.thumbnail, mapped:posts[0]?.thumbnail||'(none)' },
        ]);
        console.log('followersCount:', prof.followersCount, '| mediaCount:', prof.mediaCount, '| reachAvailable:', agg.avgReach>0);
        console.log('per-post {id, mediaType, reach, saves, thumbnailUrl}:');
        console.table(posts.map(p => ({ id:p.id, mediaType:p.mediaType, reach:p.reach, saves:p.saveCount, thumbnailUrl:p.thumbnail })));
      } else if (platform === 'TIKTOK') {
        const agg = raw?.aggregates || {};
        const vids = raw?.videos || [];
        console.table([
          { field:'reach',     path:'(TikTok has no reach — uses viewCount)', raw:vids[0]?.viewCount, mapped:vids[0]?.viewCount },
          { field:'saves',     path:'(TikTok API returns no saves — shareCount only)', raw:vids[0]?.shareCount, mapped:'N/A' },
          { field:'likes',     path:'videos[].likeCount',      raw:vids[0]?.likeCount, mapped:vids[0]?.likeCount },
          { field:'comments',  path:'videos[].commentCount',   raw:vids[0]?.commentCount, mapped:vids[0]?.commentCount },
          { field:'engRate',   path:'videos[].engagementRate', raw:vids[0]?.engagementRate, mapped:vids[0]?.engagementRate },
          { field:'thumbnail', path:'videos[].thumbnail (cover_image_url)', raw:vids[0]?.thumbnail, mapped:vids[0]?.thumbnail||'(none)' },
        ]);
        console.log('per-video {id, reach(views), saves(shares), thumbnailUrl}:');
        console.table(vids.map(v => ({ id:v.id, mediaType:'VIDEO', reach:v.viewCount, saves:v.shareCount, thumbnailUrl:v.thumbnail })));
      } else if (platform === 'YOUTUBE') {
        const agg = raw?.aggregates || {};
        const vids = raw?.videos || [];
        console.table([
          { field:'reach',     path:'(YouTube uses viewCount)',  raw:vids[0]?.viewCount, mapped:vids[0]?.viewCount },
          { field:'saves',     path:'(YouTube API exposes no saves)', raw:undefined, mapped:'N/A' },
          { field:'likes',     path:'videos[].likeCount',      raw:vids[0]?.likeCount, mapped:vids[0]?.likeCount },
          { field:'comments',  path:'videos[].commentCount',   raw:vids[0]?.commentCount, mapped:vids[0]?.commentCount },
          { field:'engRate',   path:'videos[].engagementRate', raw:vids[0]?.engagementRate, mapped:vids[0]?.engagementRate },
          { field:'thumbnail', path:'videos[].thumbnail',      raw:vids[0]?.thumbnail, mapped:vids[0]?.thumbnail||'(none)' },
        ]);
        console.log('per-video {id, reach(views), thumbnailUrl}:');
        console.table(vids.map(v => ({ id:v.id, mediaType:'VIDEO', reach:v.viewCount, saves:'N/A', thumbnailUrl:v.thumbnail })));
      }
      console.groupEnd();
    } catch (e) { console.warn('[DIAG] log failed for', platform, e); }
  };

  // ── YouTube Analytics (fetched when Analytics tab is opened) ──
  const loadIgAnalytics = (force = false) => {
    setIgAnalyticsLoading(true); setIgAnalyticsError(null);
    fetch(`/api/instagram-stats?t=${Date.now()}${force ? '&force=true' : ''}`, { cache:'no-store' })
      .then(r => r.json())
      .then(d => {
        if (d.ok) {
          diagLogPlatform('INSTAGRAM', d);
          setIgAnalytics(d);
          setIgConnected(true);
          if (d.profile?.followersCount) setIgFollowers(d.profile.followersCount);
          // If reach is still 0 (old cached data), auto force-refresh once to use updated metrics
          if (d.aggregates?.avgReach === 0 && !force) {
            setTimeout(() => loadIgAnalytics(true), 800);
          }
        } else setIgAnalyticsError(d.error || 'Failed');
      })
      .catch(() => setIgAnalyticsError('Network error'))
      .finally(() => setIgAnalyticsLoading(false));
  };
  const loadTtAnalytics = (force = false) => {
    setTtAnalyticsLoading(true); setTtAnalyticsError(null);
    fetch(`/api/tiktok-stats?t=${Date.now()}${force ? '&force=true' : ''}`, { cache:'no-store' })
      .then(r => r.json())
      .then(d => {
        if (d.ok) {
          diagLogPlatform('TIKTOK', d);
          setTtAnalytics(d);
          setTtConnected(true);
          if (d.profile?.followerCount) setTtFollowers(d.profile.followerCount);
        } else if (!d.notConnected) {
          setTtAnalyticsError(d.error || 'Failed');
        }
      })
      .catch(() => setTtAnalyticsError('Network error'))
      .finally(() => setTtAnalyticsLoading(false));
  };
  const loadYtAnalytics = (force = false) => {
    setYtAnalyticsLoading(true);
    setYtAnalyticsError(null);
    fetch(`/api/youtube-stats?t=${Date.now()}${force ? '&force=true' : ''}`, { cache: 'no-store' })
      .then(r => r.json())
      .then(data => {
        if (data.ok) { diagLogPlatform('YOUTUBE', data); setYtAnalytics(data); }
        else { setYtAnalyticsError(data.error || 'Failed to load analytics'); }
      })
      .catch(() => setYtAnalyticsError('Network error — check connection'))
      .finally(() => setYtAnalyticsLoading(false));
  };
  useEffect(() => {
    if (tab !== 'analytics') return;
    if (!ytAnalytics && !ytAnalyticsLoading) loadYtAnalytics();
    if (!igAnalytics && !igAnalyticsLoading) loadIgAnalytics();
    if (!ttAnalytics && !ttAnalyticsLoading) loadTtAnalytics();
  }, [tab]);

  // ── Content Intel auto-fetch on tab change ────────────────────
  useEffect(() => {
    if (tab === 'content-intel') {
      if (!ciReddit.data && !ciReddit.loading) fetchCI('reddit');
      if (!ciVideos.data && !ciVideos.loading) fetchCI('videos');
      if (!ciCreators.data && !ciCreators.loading) fetchCI('creators');
    }
  }, [tab]);

  // ── Live pulse ────────────────────────────────────────────────
  // Only fire flashes on tabs that actually show the live-stat cards (Overview).
  // On Books/CRM/Deliverables etc the flash setState causes the whole Dashboard
  // to re-render every 4s, which made typing into the Books expense description
  // feel like the tab was "refreshing every few seconds."
  useEffect(() => {
    if (tab !== 'overview' && tab !== 'analytics' && tab !== 'audience') return;
    const id = setInterval(() => {
      const r = Math.random();
      if (r < 0.38 && !igConnected)      { setFlash('ig'); setTimeout(() => setFlash(null), 700); }
      else if (r < 0.76 && !ttConnected) { setFlash('tt'); setTimeout(() => setFlash(null), 700); }
      else if (!ytConnected)             { setFlash('yt'); setTimeout(() => setFlash(null), 700); }
    }, 4000);
    return () => clearInterval(id);
  }, [igConnected, ttConnected, ytConnected, tab]);

  // ── Derived ───────────────────────────────────────────────────
  const paidDeals     = deals.filter(d => d.s === 'Paid');
  const totalRevenue  = paidDeals.reduce((s, d) => s + (d.v || 0), 0);
  // "Total Earned (2026)" counts only Paid deals from 2026. Bare-month / TBC
  // dates fall back to the current year, matching paidSumForYear in Books.
  const EARNED_YEAR = 2026;
  const paidDeals2026    = paidDeals.filter(d => dealYear(d.d, new Date().getFullYear()) === EARNED_YEAR);
  const totalRevenue2026 = paidDeals2026.reduce((s, d) => s + dealAmount(d.v), 0);
  // Monthly revenue chart buckets, derived from Paid deals' actual dates so
  // e.g. Task Rabbit ($440, dated 2026-04-11) lands in April. Undated (TBC)
  // deals are excluded — they have no month to land in.
  const REVENUE_MONTHS = [ { y:2025, m:10 }, { y:2025, m:11 }, { y:2026, m:0 }, { y:2026, m:1 }, { y:2026, m:2 }, { y:2026, m:3 } ];
  const MONTH_ABBR = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const revenueByMonth = REVENUE_MONTHS.map(({ y, m }) => ({
    m: MONTH_ABBR[m],
    r: paidDeals.reduce((s, d) => {
      const ym = dealYearMonth(d.d, new Date().getFullYear());
      return (ym && ym.y === y && ym.m === m) ? s + dealAmount(d.v) : s;
    }, 0),
  }));
  const pipelineDeals = deals.filter(d => ['Pitching','Awaiting Approval','Delivered'].includes(canonStage(d.s)));
  const pipelineValue = pipelineDeals.reduce((s, d) => s + dealAmount(d.v), 0);
  const biggestDeal   = paidDeals.reduce((best, d) => (d.v || 0) > (best?.v || 0) ? d : best, null);
  const filteredComments = commFilter === 'positive' ? COMMENTS.filter(c => c.pos) : commFilter === 'questions' ? COMMENTS.filter(c => !c.pos) : COMMENTS;

  // ── Deals board search/filter (view-only: never mutates `deals`) ──
  const dealPlatforms = ['All', ...new Set(deals.map(d => d.p).filter(Boolean))];
  const dealMatchesQuery = (d) => {
    const q = dealSearch.trim().toLowerCase();
    return (!q || (d.b || '').toLowerCase().includes(q)) && (dealPlatform === 'All' || d.p === dealPlatform);
  };
  // Desktop columns respect the stage dropdown too; mobile uses its own stage selector.
  const dealsForColumn = (status) => deals.filter(d =>
    d.s === status && dealMatchesQuery(d) && (dealStage === 'All' || d.s === dealStage));
  const mobileDeals = deals.filter(d => d.s === mobileStage && dealMatchesQuery(d));

  // ── Milestones: live numbers, not stored ones ────────────────
  // Milestone `cur` and `pct` are derived from current state so they always
  // match what the Overview's Revenue / Pipeline / Total Audience cards show.
  // Hardcoded stored values used to drift (e.g. milestone said "$4,055" while
  // Total Earned said "$2,500"); deriving at render time fixes that drift.
  const fmtMilestoneNum = (n, prefix = '', suffix = '') => {
    if (n == null || isNaN(n)) return `${prefix}0${suffix}`;
    if (n >= 1000) return `${prefix}${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K${suffix}`;
    return `${prefix}${Math.round(n).toLocaleString()}${suffix}`;
  };
  const parseGoal = (g) => {
    // Goals come in as "$45K", "90K", "260", "100K", "20K" etc.
    // Strip $ + commas, then expand K (×1000) and M (×1,000,000) so the
    // percentage math is against the real numeric goal — not the bare digits.
    const raw = String(g || '').trim().replace(/[$,\s]/g, '');
    const m = raw.match(/^([0-9]*\.?[0-9]+)\s*([kKmM]?)/);
    if (!m) return 1;
    const num = parseFloat(m[1]);
    const suf = (m[2] || '').toLowerCase();
    if (!isFinite(num) || num <= 0) return 1;
    if (suf === 'k') return num * 1000;
    if (suf === 'm') return num * 1000000;
    return num;
  };
  const computeMilestone = (m) => {
    if (m.done) return m; // Completed milestones stay as-is
    const goalN = parseGoal(m.goal);
    let curN = null;
    let curStr = m.cur;
    // Map well-known milestones to live data sources
    if (m.cat === 'Revenue' || /revenue/i.test(m.t)) {
      curN = totalRevenue;
      curStr = `$${curN.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    } else if (m.cat === 'Deals' || /^Deals:/i.test(m.t)) {
      curN = paidDeals.length;
      curStr = String(curN);
    } else if (/^TikTok:/i.test(m.t)) {
      curN = ttFollowers;
      curStr = fmtMilestoneNum(curN);
    } else if (/^Instagram:/i.test(m.t)) {
      curN = igFollowers;
      curStr = fmtMilestoneNum(curN);
    } else if (/^YouTube:/i.test(m.t)) {
      curN = ytSubs;
      curStr = fmtMilestoneNum(curN);
    } else if (m.cat === 'Audience' || /total audience/i.test(m.t)) {
      curN = (igFollowers || 0) + (ttFollowers || 0) + (ytSubs || 0);
      curStr = fmtMilestoneNum(curN);
    } else if (m.cat === 'Content' || /^Content:/i.test(m.t)) {
      // Content posts: use stored cur (user-edited) — there's no clean
      // year-to-date total available from the APIs
      curN = parseFloat(String(m.cur || '').replace(/[^0-9.]/g, '')) || 0;
      curStr = m.cur;
    } else {
      curN = parseFloat(String(m.cur || '').replace(/[^0-9.]/g, '')) || 0;
      curStr = m.cur;
    }
    const pct = Math.min(100, Math.max(0, Math.round((curN / goalN) * 100)));
    return { ...m, cur: curStr, pct };
  };
  const liveMilestones = milestones.map(computeMilestone);

// BOOKS TAB — AI-Powered Expense Tracker
// Paste this entire block above the main dashboard component's `return ()` in
// paul_ferrante_dashboard.jsx (e.g., somewhere between line 2500 and 2530, just
// before `const TABS = ...`). All names are scoped to functions, no globals.
//
// Dependencies expected in scope: React (useState, useEffect, useRef), the existing
// color constants BG, CARD, BDR, BLUE, YELL, OCEAN, SLATE, TEXT, and `usd()`.
// ═══════════════════════════════════════════════════════════════════════════

// ── Books palette aliases (the spec's tokens mapped onto existing constants) ─
// "Ink"          → TEXT  ('#0A0A0A')
// "Sand wash"    → BG    ('#FFFFFF')   plus CARD ('#FFFFFF') for surfaces
// "Bright Sky"   → BLUE  ('#88EAF6')   accent (use sparingly)
// "Deep Ocean"   → '#2A4A5E'   header/nav surfaces (deep end)
// "Slate"        → SLATE ('#6E6E6E') for muted/secondary copy (deep end)
// "Sand"         → YELL  ('#E1D9AE')   warm surface
const BOOKS = {
  ink: TEXT, parchment: BG, surface: CARD, border: BDR,
  brightSky: BLUE, deepOcean: SLATE, sand: YELL, muted: '#6E6E6E',
};

const BOOKS_API = '/api/sync';

// Session token for authenticated API calls (set at login via /api/auth,
// stored in localStorage.pf_session). Read at call time so a fresh login
// is picked up without a reload.
function authHeaders() {
  try {
    const t = localStorage.getItem('pf_session');
    return t ? { 'Authorization': 'Bearer ' + t } : {};
  } catch (_) { return {}; }
}
// If the session died (bad/rotated credentials), drop it and force re-login.
function handleAuthFailure() {
  try { localStorage.removeItem('pf_session'); } catch (_) {}
  window.location.reload();
}

const FLAG_META = {
  extraction_failed:        { color: '#DC2626', label: 'Extraction failed', tip: 'AI could not read this receipt. Manual entry required.' },
  low_confidence_extraction:{ color: '#D97706', label: 'Low confidence',    tip: 'AI flagged this extraction as uncertain — verify the fields.' },
  auto_link_pending:        { color: '#2563EB', label: 'Auto-link pending', tip: 'A deal was auto-suggested. Confirm or change before reviewing.' },
  missing_purpose:          { color: '#6E6E6E', label: 'No purpose',        tip: 'Add a business purpose (under 10 chars treated as missing).' },
  unlinked_high_value:      { color: '#7C3AED', label: 'Unlinked >$200',    tip: 'Travel category, over $200, no deal link, unreviewed.' },
  category_other:           { color: '#475569', label: 'Category: Other',   tip: 'AI fell back to "Other". Pick a more specific category.' },
  vendor_unknown:           { color: '#0891B2', label: 'New vendor',        tip: 'First time seeing this vendor. Confirm category to teach the system.' },
  over_30_days_unreviewed:  { color: '#B45309', label: '>30 days unreviewed', tip: 'Sitting in queue more than 30 days.' },
};

const CATEGORIES = [
  'Equipment & Hardware','Software & Subscriptions','Travel - Lodging','Travel - Transportation',
  'Travel - Meals','Meals & Entertainment','Home Office','Professional Services',
  'Marketing & Advertising','Internet & Phone','Production Costs','Education & Research',
  'Bank & Payment Fees','Office Supplies','Other',
];

// Fixed payment-method taxonomy for the Books add/edit forms (2026-10-04).
// Replaces the old free-text field that produced 8+ inconsistent labels.
const PAYMENT_METHODS = [
  'Amex Business (…1016)',
  'Amex Personal (…4012)',
  'Relay Business Checking (…3869)',
  'Chase Checking (…5971)',
  'Chase Savings (…6385)',
  'Foreign card',
  'Cash',
  'Other',
];

// Fixed currency taxonomy for the Books add/edit forms (2026-10-04).
// Foreign-currency amounts saved without a currency used to default to USD,
// which broke the YTD total (e.g. JPY/KRW saved as USD).
const CURRENCIES = ['USD','KRW','JPY','AUD','EUR','GBP','CAD'];

// ── Canonical deal stages — ONE taxonomy shared by the Deals tab and Books. ──
// Legacy labels ("In Discussions", "Sold In") are mapped onto these on read so
// any old data coerces cleanly. There is no other stage vocabulary anywhere.
const DEAL_STATUSES = ['Pitching','Awaiting Approval','Delivered','Paid','Not Paid'];
// Map legacy labels onto canonical stages. Inlined (no module-level const) so it
// is safe to call from the `deals` state initializer during the very first
// render, before later module consts have initialized (avoids a TDZ crash).
function canonStage(s) {
  if (s === 'In Discussions' || s === 'In Discussion') return 'Pitching';
  if (s === 'Sold In') return 'Delivered';
  return s || 'Pitching';
}

// Coerce any amount (number | "1200" | "-" | "" | null) to a finite number.
// Guards the sums against the Meta Ray-Bans "-" row and string-typed values.
function dealAmount(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }

// Parse a year out of a deal's freeform date: "Nov 25" -> 2025, "Jan 2026" -> 2026,
// bare "Jan"/"TBC"/"" -> fallbackYear. Used only for year-scoped revenue.
function dealYear(monthStr, fallbackYear) {
  const t = String(monthStr == null ? '' : monthStr).trim();
  let m = t.match(/(20\d{2})/); if (m) return Number(m[1]);
  m = t.match(/\b(\d{2})\b/);   if (m) return 2000 + Number(m[1]);
  return fallbackYear;
}

// Month bucket for a deal date string → { y, m } (m = 0-based month index).
// Handles ISO dates ('2026-04-11') and bare months ('Jan', 'Nov 25').
// Returns null for TBC/unknown dates, which can't be placed in a month.
function dealYearMonth(dstr, fallbackYear) {
  const t = String(dstr == null ? '' : dstr).trim();
  let m = t.match(/(20\d{2})-(\d{1,2})-(\d{1,2})/);
  if (m) return { y: Number(m[1]), m: Number(m[2]) - 1 };
  m = t.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*(\d{2,4})?/i);
  if (m) {
    const mi = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m[1].slice(0, 3).toLowerCase());
    let y = fallbackYear;
    if (m[2]) y = m[2].length === 2 ? 2000 + Number(m[2]) : Number(m[2]);
    return { y, m: mi };
  }
  return null;
}

// Project the dashboard's single source-of-truth deals (state `deals`, schema
// {id,b,s,v,d,p,...}) into the shape the Books components expect. This is a VIEW
// of the same store — never a second copy. deal_id ('pf-<id>') is stable across
// sessions so expense links survive reloads.
function projectDealsForBooks(deals) {
  return (deals || []).map((d) => ({
    deal_id: 'pf-' + d.id,
    brand: d.b || '',
    deal_value: dealAmount(d.v),
    status: canonStage(d.s),
    platform: d.p || '',
    month: d.d || '',
    deliverable: d.del || '',
    paid_date: d.paid_date || '',
    shoot_start_date: d.shoot_start_date || '',
    shoot_end_date: d.shoot_end_date || '',
    deliverable_url: d.deliverable_url || '',
    invoice_url: d.invoice_url || '',
    auto_linked_deal_id: '',
    _src_id: d.id,
  }));
}

// Revenue YTD = SUM(amount where stage===Paid AND year===selected). Pitching,
// Awaiting Approval, Delivered, Not Paid and Declined never count toward revenue.
// Bare-month deals (no explicit year) are attributed to the current calendar year.
function paidSumForYear(projected, year) {
  const fb = new Date().getFullYear();
  return (projected || []).reduce((s, d) =>
    (canonStage(d.status) === 'Paid' && dealYear(d.month, fb) === year)
      ? s + dealAmount(d.deal_value) : s, 0);
}
// Pipeline value (NOT revenue) = SUM(amount where stage in the active funnel).
function pipelineSum(projected) {
  return (projected || []).reduce((s, d) =>
    ['Pitching', 'Awaiting Approval', 'Delivered'].includes(canonStage(d.status)) ? s + dealAmount(d.deal_value) : s, 0);
}

// ── Single source of truth for the Inbox "Business purpose" template dropdown ──
// { group, label, text }. Short label shows in the menu; full text fills the
// field. Rendered into <optgroup>s. NOT pulled from Notion (live sync out of scope).
const MEAL_PURPOSE_TEMPLATES = [
  { group:'Travel meals', label:'Travel meal (solo / day-to-day)', text:'Meal incurred during business travel for content production and creator business activities for RGG Media.' },
  { group:'Travel meals', label:'Travel meal (filming day)', text:'Meal purchased during business travel for content creation, filming, and audience development activities.' },
  { group:'Travel meals', label:'Travel meal (full creator ops)', text:'Meal incurred during business travel for content production, brand partnership activities, business development, and creator operations for RGG Media.' },
  { group:'Networking / business development', label:'Networking / biz dev meal', text:'Business meal related to creator partnerships, networking, brand relationship development, and business growth activities for RGG Media.' },
  { group:'Client / prospect present', label:'Coffee with brand rep', text:'Coffee meeting with [name] from [Brand] regarding potential content partnership.' },
  { group:'Client / prospect present', label:'Lunch with prospective partner', text:'Lunch with [name] from [Brand] to discuss sponsorship opportunities and campaign concepts.' },
  { group:'Client / prospect present', label:'Dinner with agency rep', text:'Dinner with [name] from [Agency] regarding creator campaign opportunities.' },
  { group:'Equipment & tech', label:'Equipment / electronics', text:'Equipment purchased for content production, filming, editing, and creator business operations for RGG Media.' },
  { group:'Equipment & tech', label:'Software / subscription', text:'Software or subscription used for content production, editing, scheduling, and creator business operations for RGG Media.' },
  { group:'Office & overhead', label:'Internet / phone / utilities', text:'Internet, phone, or communications service used for content production and creator business operations for RGG Media.' },
  { group:'Office & overhead', label:'Home office (business-use portion)', text:'Business-use portion of home office expense supporting content production, administration, and creator business operations for RGG Media.' },
  { group:'Office & overhead', label:'Office supplies', text:'Office supplies used for creator business operations and administration for RGG Media.' },
  { group:'Production & growth', label:'Production materials / props', text:'Materials or props purchased for content production and creator content for RGG Media.' },
  { group:'Production & growth', label:'Advertising / promotion', text:'Advertising and promotion expense supporting RGG Media content and audience growth.' },
  { group:'Production & growth', label:'Professional services', text:'Professional services supporting RGG Media business operations, compliance, and administration.' },
  { group:'General', label:'General business expense', text:'Ordinary and necessary business expense incurred for creator business operations for RGG Media.' },
  { group:'Travel transport & lodging', label:'Flights / airfare', text:'Airfare for business travel related to content production, filming, and creator business operations for RGG Media.' },
  { group:'Travel transport & lodging', label:'Ground transport (taxi / rideshare / transit)', text:'Ground transportation during business travel for content production and creator business operations for RGG Media.' },
  { group:'Travel transport & lodging', label:'Rental car / fuel', text:'Vehicle rental or fuel for business travel related to content production and creator business operations for RGG Media.' },
  { group:'Travel transport & lodging', label:'Hotel / lodging', text:'Lodging during business travel for content production, filming, and creator business operations for RGG Media.' },
  { group:'Travel transport & lodging', label:'Other travel (baggage / parking / tolls)', text:'Travel-related expense incurred during business travel for content production and creator business operations for RGG Media.' },
];
const TEMPLATE_GROUPS = [...new Set(MEAL_PURPOSE_TEMPLATES.map(t => t.group))]; // preserve order, one source

// PHASE 0 proof (runs once on load):
console.log('[books-template] PHASE0 draft path: per-card draft keyed by ("books_draft_"+expense_id) in sessionStorage; card inputs read from `edit` state; setEdit() writes draft+state. The template dropdown writes business_purpose via this SAME setEdit path (no clobber on refresh).');
console.log('[books-template] PHASE0 Business Purpose binding: <input value={edit.business_purpose} onChange={e=>setEdit({...edit, business_purpose:e.target.value})}/> (now also has a ref for placeholder selection).');
console.log('[books-template] config MEAL_PURPOSE_TEMPLATES length=' + MEAL_PURPOSE_TEMPLATES.length + ' groups=' + JSON.stringify(TEMPLATE_GROUPS) + ' labels=' + JSON.stringify(MEAL_PURPOSE_TEMPLATES.map(t => t.label)));

// ── Helpers ──────────────────────────────────────────────────────────────────
function booksApi(action, opts = {}) {
  const { method = 'GET', body, query = {} } = opts;
  const params = new URLSearchParams({ action, ...query }).toString();
  return fetch(`${BOOKS_API}?${params}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: body ? JSON.stringify(body) : undefined,
  }).then(async (r) => {
    if (r.status === 401) { handleAuthFailure(); throw new Error('Session expired — please log in again.'); }
    const text = await r.text();
    let json = {};
    try { json = JSON.parse(text); } catch (_) {}
    if (!r.ok) throw new Error(json.error || text || `HTTP ${r.status}`);
    return json;
  });
}

function fmtDate(d) { return d ? String(d) : '—'; }
// linked_videos is stored as a JSON array string on the expense row.
// Parse defensively: malformed input → [].
function parseLinkedVideos(row) {
  try {
    const v = row && row.linked_videos;
    if (!v) return [];
    const arr = typeof v === 'string' ? JSON.parse(v) : v;
    return Array.isArray(arr) ? arr.filter((x) => x && x.video_id && x.url) : [];
  } catch (_) { return []; }
}
// linked_deals is stored as a JSON array string on the expense row.
// Parse defensively: malformed input → [].
function parseLinkedDeals(row) {
  try {
    const v = row && row.linked_deals;
    if (!v) return [];
    const arr = typeof v === 'string' ? JSON.parse(v) : v;
    return Array.isArray(arr) ? arr.filter((x) => x && x.deal_id) : [];
  } catch (_) { return []; }
}
function linkedDealCount(r) { return parseLinkedDeals(r).length; }
// useStoreDerivedList — drawer link-list state derived from the canonical
// store row, with only unsaved taps kept locally as deltas.
//
// HISTORY (2026-10-04): fix rounds 2-4 kept a local snapshot of the row's
// link list and tried to keep it in sync (useRowSyncedList: re-sync when the
// row payload changed while the list still matched the previous payload).
// Every sync heuristic had a hole — a stale mount, then the
// profit-panel/nested-drawer round-trip, which left the parent drawer showing
// an empty linked-campaigns section while the link was intact server-side.
// CHANGE OF STRATEGY (round 5): the DISPLAYED list is derived from the store
// row on every render; only the user's own unsaved link/unlink taps live in
// local state:
//
//   displayed = parse(rowValue) − removedKeys + addedItems
//
// No remount, overlay open/close, or missed sync can ever show a stale list —
// the section always reflects the store row. Deltas survive background
// refreshes (they're independent of the row prop) and are dropped
// automatically once the store row absorbs them (save + reload), or on save.
function useStoreDerivedList(parse, rowValue, keyOf) {
  const storeList = parse(rowValue);
  const [deltas, setDeltas] = useState(() => ({ added: [], removed: new Set() }));
  // Drop deltas the store has already absorbed (e.g. save + reload landed).
  useEffect(() => {
    setDeltas((d) => {
      if (d.added.length === 0 && d.removed.size === 0) return d;
      const keys = new Set(storeList.map(keyOf));
      const absorbed = d.added.every((x) => keys.has(keyOf(x)))
        && [...d.removed].every((k) => !keys.has(k));
      return absorbed ? { added: [], removed: new Set() } : d;
    });
  }, [rowValue]);
  const storeKeys = new Set(storeList.map(keyOf));
  const removed = deltas.removed;
  const displayed = storeList
    .filter((x) => !removed.has(keyOf(x)))
    .concat(deltas.added.filter((x) => !storeKeys.has(keyOf(x))));
  const add = (item) => {
    const k = keyOf(item);
    setDeltas((d) => {
      const next = new Set(d.removed);
      next.delete(k);
      const alreadyAdded = d.added.some((x) => keyOf(x) === k);
      const added = alreadyAdded || storeKeys.has(k) ? d.added : [...d.added, item];
      if (added === d.added && next.size === d.removed.size) return d;
      return { added, removed: next };
    });
  };
  const remove = (key) => {
    setDeltas((d) => ({
      added: d.added.filter((x) => keyOf(x) !== key),
      removed: new Set(d.removed).add(key),
    }));
  };
  const clearDeltas = () => setDeltas({ added: [], removed: new Set() });
  const hasPending = deltas.added.length > 0 || deltas.removed.size > 0;
  return { displayed, add, remove, clearDeltas, hasPending };
}
// Every deal id an expense is tied to: the new linked_deals JSON snapshots
// plus the legacy single-link fields (auto/linked/linked_2). Used by the
// campaign profitability view so nothing linked the old way is missed.
function expenseDealIds(row) {
  const ids = [];
  parseLinkedDeals(row).forEach((x) => { if (x.deal_id && !ids.includes(x.deal_id)) ids.push(x.deal_id); });
  ['linked_deal_id', 'linked_deal_id_2', 'auto_linked_deal_id'].forEach((k) => {
    const v = String((row && row[k]) || '').trim();
    if (v && !ids.includes(v)) ids.push(v);
  });
  return ids;
}
function expensesForDeal(expenses, dealId) {
  return (expenses || []).filter((r) => expenseDealIds(r).includes(dealId));
}
// Tax category is stored locally (never blank — getTaxCategory falls back to
// 'other'), so "missing" means no explicit tag was ever set.
function hasExplicitTaxCategory(row) {
  if (!row) return false;
  const v = row.tax_category || taxCatMap()[row.expense_id] || '';
  return TAX_CATEGORIES.includes(v);
}
function rowHasReceipt(r) { return !!((r && r.receipt_url) || getReceiptPhoto(r && r.expense_id)); }
function rowHasPurpose(r) { return String((r && r.business_purpose) || '').trim().length >= 10; }
function linkedVideoCount(r) { return parseLinkedVideos(r).length; }
function fmtMoney(n, ccy = 'USD') {
  if (n === '' || n == null || isNaN(Number(n))) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: ccy || 'USD' }).format(Number(n));
}
// Approximate FX rates (USD per 1 unit) for the SUMMARY Expenses total only.
// Per-receipt cards still show the original amount + currency; the CPA applies
// date-specific rates. Without this, foreign amounts (₩, ¥, A$) get summed as USD.
const FX_TO_USD = { USD:1, AUD:0.66, KRW:0.00073, JPY:0.0067, EUR:1.08, GBP:1.27, CAD:0.73, NZD:0.61, THB:0.028, SGD:0.74, HKD:0.128, TWD:0.031, CNY:0.14, MXN:0.058, IDR:0.000063, VND:0.000039, PHP:0.018, MYR:0.22, INR:0.012, CHF:1.12, AED:0.272 };
function toUSD(amount, currency) {
  const a = Number(amount) || 0;
  const r = FX_TO_USD[String(currency || 'USD').toUpperCase().trim()];
  return r != null ? a * r : a;
}

// Duplicate-detection key: normalized vendor + numeric amount + date (2026-10-04).
// Two expenses sharing a key are vendor+amount+date twins ("possible duplicates").
function expenseDupKey(r) {
  const v = String(r.vendor || '').trim().toLowerCase();
  const a = Number(r.amount);
  const d = String(r.date || '').slice(0, 10);
  if (!v || !d || isNaN(a)) return '';
  return v + '|' + a.toFixed(2) + '|' + d;
}
function withinYear(row, year) { return String(row.date || '').startsWith(String(year)); }

// sessionStorage helpers — let the current sub-tab and any draft edits survive
// any parent remount (the Books-tab component used to lose your in-progress
// typing if anything in the dashboard caused a refresh).
function _ssGet(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return fallback;
    var v = window.sessionStorage.getItem(key);
    if (v == null) return fallback;
    try { return JSON.parse(v); } catch (_) { return v; }
  } catch (_) { return fallback; }
}
function _ssSet(key, value) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch (_) { /* quota or privacy mode — silently ignore */ }
}

// ─────────────────────────────────────────────────────────────────────────────
// BooksTab — top-level component
// ─────────────────────────────────────────────────────────────────────────────
function BooksTab({ isMobile, showToast, dashboardDeals = [], dashboardPaidDeals = [], dashboardTotalRevenue = 0, onOpenDeal }) {
  const [year, setYearRaw] = useState(function () { return Number(_ssGet('books_year', new Date().getFullYear())) || new Date().getFullYear(); });
  const [sub, setSubRaw]   = useState(function () { return _ssGet('books_sub', 'inbox'); });
  // Expense drill-down: null = off (normal sub-tabs),
  // {view:'cats'} = breakdown cards, {view:'list', mode, key, label} =
  // expense list filtered to one group. mode is 'category' | 'tax' |
  // 'month' | 'quarter'. Persisted to sessionStorage (like year/sub) so a
  // background remount — e.g. the App cloud-sync poll re-rendering the Books
  // tree — restores the exact drill view instead of collapsing it.
  const DRILL_MODE_IDS = ['category', 'tax', 'month', 'quarter'];
  function validDrill(v) {
    if (!v || typeof v !== 'object') return null;
    if (v.view === 'cats') return { view: 'cats' };
    if (v.view === 'list' && DRILL_MODE_IDS.includes(v.mode) && typeof v.key === 'string' && v.key
        && typeof v.label === 'string') return { view: 'list', mode: v.mode, key: v.key, label: v.label };
    return null;
  }
  const [drill, setDrillRaw] = useState(() => validDrill(_ssGet('books_drill', null)));
  function setDrill(v) { _ssSet('books_drill', v); setDrillRaw(validDrill(v)); }
  // While the drill-down is open, hold the cloud-sync poll off — the same
  // treatment drawers get — so a background refetch can't remount the
  // breakdown/filter views mid-task. (Reason token, not a bare boolean, so
  // the nested drawer/profit-panel flags can't clobber it.)
  useEffect(() => { setBooksUiBusy(!!drill, 'drill'); }, [drill]);
  useEffect(() => () => setBooksUiBusy(false, 'drill'), []);
  // Revenue drill-down: same shape/pattern as the expense drill-down, but the
  // universe is paid deals for the Books year (sums exactly to Revenue YTD).
  // null = off, {view:'cats'} = breakdown cards, {view:'list', mode, key,
  // label} = deal list filtered to one group. Persisted to sessionStorage and
  // holding the sync poll off, exactly like the expense drill-down.
  const REV_DRILL_MODE_IDS = ['brand', 'stage', 'month', 'quarter'];
  function validRevDrill(v) {
    if (!v || typeof v !== 'object') return null;
    if (v.view === 'cats') return { view: 'cats' };
    if (v.view === 'list' && REV_DRILL_MODE_IDS.includes(v.mode) && typeof v.key === 'string' && v.key
        && typeof v.label === 'string') return { view: 'list', mode: v.mode, key: v.key, label: v.label };
    return null;
  }
  const [revDrill, setRevDrillRaw] = useState(() => validRevDrill(_ssGet('books_rev_drill', null)));
  function setRevDrill(v) { _ssSet('books_rev_drill', v); setRevDrillRaw(validRevDrill(v)); }
  useEffect(() => { setBooksUiBusy(!!revDrill, 'rev-drill'); }, [revDrill]);
  useEffect(() => () => setBooksUiBusy(false, 'rev-drill'), []);
  const [data, setData]    = useState({ expenses: [], deals: [], vendorMemory: [], pendingDuplicates: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]     = useState(null);

  // Persist year + sub on every change so a remount restores the user's place.
  function setYear(v) { _ssSet('books_year', v); setYearRaw(v); }
  function setSub(v)  { _ssSet('books_sub',  v); setSubRaw(v);  }

  // reload(initial): refetch the year's books. Only the FIRST load blanks the
  // UI with the full "Loading…" skeleton. Background refetches (after a save,
  // or any future auto-refresh) keep the current table AND any open drawer
  // mounted and just show a subtle "updating…" indicator — unmounting the
  // sub-tab tree here used to destroy in-progress drawer work (video link →
  // save, delete → confirm).
  const reload = async (initial = false) => {
    if (initial) setLoading(true); else setRefreshing(true);
    setError(null);
    try {
      const j = await booksApi('books-data', { query: { year } });
      setData({ expenses: j.expenses || [], deals: j.deals || [], vendorMemory: j.vendorMemory || [], pendingDuplicates: j.pendingDuplicates || [] });
    } catch (e) { setError(e.message); }
    if (initial) setLoading(false); else setRefreshing(false);
  };

  useEffect(() => { reload(true); /* eslint-disable-line */ }, [year]);

  // ── SINGLE SOURCE OF TRUTH ──────────────────────────────────────────────
  // Every deal figure in Books derives from `dashboardDeals` (the Deals-tab
  // store), projected into the Books shape. We never read the Books sheet's
  // deals tab — `data2` replaces data.deals with the projected store so every
  // child component (Inbox links, Deals board, Audit, Export) sees the SAME
  // deals as the Deals tab. Expenses still come from the sheet (data.expenses).
  const storeDeals = projectDealsForBooks(dashboardDeals);
  const data2 = { ...data, deals: storeDeals };

  // KPIs
  // Convert each receipt to USD by its currency before summing — foreign-currency
  // receipts (KRW/JPY/AUD/…) must not be added as raw dollars.
  const totalExpenses = data.expenses.reduce((s, r) => s + toUSD(r.amount, r.currency), 0);

  // Revenue YTD = SUM(amount where stage===Paid AND year===selected). Derived,
  // never duplicated. Pipeline / Awaiting / Delivered / Not Paid never count.
  const totalRevenue  = paidSumForYear(storeDeals, year);
  const pipelineTotal = pipelineSum(storeDeals);
  // Revenue drill-down universe: the raw paid deals behind Revenue YTD, so the
  // breakdown sums exactly to the card. Raw store schema (not the projection)
  // so tapping a deal can open the real deal modal via onOpenDeal.
  const revDeals = (dashboardDeals || []).filter((d) =>
    canonStage(d.s) === 'Paid' && dealYear(d.d, new Date().getFullYear()) === year);
  // "Needs review" matches the Inbox queue: anything not yet marked reviewed.
  // (Previously this counted flagged expenses, which include reviewed rows.)
  const flaggedCount  = data.expenses.filter((r) => String(r.reviewed).toLowerCase() !== 'true').length;

  // ── PHASE 4 guardrail: recompute the Paid total a SECOND, independent way
  // (straight off dashboardDeals, not via the projection) and assert it equals
  // the KPI. If any future edit reintroduces a divergent deals source, this
  // fires a visible badge + console.error instead of drifting silently.
  const guardDealsPaid = (dashboardDeals || []).reduce((s, d) =>
    (canonStage(d.s) === 'Paid' && dealYear(d.d, new Date().getFullYear()) === year)
      ? s + dealAmount(d.v) : s, 0);
  const driftOk = Math.round(guardDealsPaid * 100) === Math.round(totalRevenue * 100);
  if (!driftOk) {
    console.error('[books-guard] DRIFT — Books Revenue YTD (' + fmtMoney(totalRevenue) +
      ') !== Deals paid total (' + fmtMoney(guardDealsPaid) + ') for year ' + year);
  }
  console.log('[books-fix] year=' + year +
    ' · Revenue YTD ' + fmtMoney(totalRevenue) +
    ' · Pipeline ' + fmtMoney(pipelineTotal) +
    ' · Expenses ' + fmtMoney(totalExpenses) +
    ' · Net ' + fmtMoney(totalRevenue - totalExpenses) +
    ' · deals=' + storeDeals.length +
    ' · drift ' + (driftOk ? 'OK' : 'MISMATCH'));

  const SUB_TABS = [
    ['inbox',       'Inbox'],
    ['expenses',    'Expenses'],
    ['deals',       'Deals'],
    ['audit',       'Audit View'],
    ['export',      'Year-End Export'],
  ];

  const yearOptions = [];
  for (let y = new Date().getFullYear(); y >= 2024; y--) yearOptions.push(y);

  return (
    <div>
      {/* ── Header strip ──────────────────────────────────────────── */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12, marginBottom:18 }}>
        <div>
          <div style={{ fontSize: isMobile?20:24, fontWeight:800, color:BOOKS.ink, letterSpacing:'-0.5px' }}>Books</div>
          <div style={{ fontSize:11, color:BOOKS.muted, letterSpacing:'2px', textTransform:'uppercase', marginTop:2 }}>RGG Media · {year}</div>
        </div>
        <select
          value={year} onChange={(e) => { setYear(Number(e.target.value)); setDrill(null); setRevDrill(null); }}
          style={{ background:BOOKS.parchment, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'8px 12px', fontSize:13, fontFamily:'inherit', color:BOOKS.ink, cursor:'pointer' }}
        >
          {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* ── PHASE 4 drift guardrail badge ────────────────────────── */}
      {!driftOk && (
        <div style={{ background:'#FEF2F2', border:'1px solid #FCA5A5', color:'#991B1B', padding:'10px 14px', borderRadius:8, marginBottom:14, fontSize:12, fontWeight:600, display:'flex', alignItems:'center', gap:8 }}>
          ⚠ Numbers out of sync — Books Revenue YTD {fmtMoney(totalRevenue)} ≠ Deals paid total {fmtMoney(guardDealsPaid)} for {year}. The Deals tab is the source of truth; reload or check the Deals tab.
        </div>
      )}

      {/* ── KPI strip ────────────────────────────────────────────── */}
      <div style={{ display:'grid', gridTemplateColumns: isMobile?'repeat(2,1fr)':'repeat(4,1fr)', gap:12, marginBottom:18 }}>
        <KpiCard label="Expenses YTD" value={fmtMoney(totalExpenses)} tone="ink"
          onClick={() => { setRevDrill(null); setDrill({ view:'cats' }); }} clickable hint="tap for category breakdown" />
        <KpiCard label="Revenue YTD"  value={fmtMoney(totalRevenue)}  tone="deepOcean"
          onClick={() => { setDrill(null); setRevDrill({ view:'cats' }); }} clickable hint="tap for deal breakdown" />
        <KpiCard label="Net"          value={fmtMoney(totalRevenue - totalExpenses)} tone={totalRevenue >= totalExpenses ? 'green' : 'red'} />
        <KpiCard
          label="Needs review"
          value={String(flaggedCount)}
          tone="brightSky"
          onClick={() => setSub('inbox')}
          clickable={flaggedCount > 0}
        />
      </div>

      {/* ── Expense category donut ─────────────────────────────────── */}
      {!loading && <CategoryPieChart expenses={data.expenses} isMobile={isMobile} />}

      {/* ── Sub-nav ──────────────────────────────────────────────── */}
      <div style={{ display:'flex', gap:0, borderBottom:`1px solid ${BOOKS.border}`, marginBottom:16, overflowX:'auto', WebkitOverflowScrolling:'touch' }}>
        {SUB_TABS.map(([id, lbl]) => (
          <button
            key={id} onClick={() => setSub(id)}
            style={{
              background:'none', border:'none', cursor:'pointer', fontFamily:'inherit',
              padding:'10px 16px', fontSize:13, fontWeight: sub === id ? 700 : 500,
              color: sub === id ? BOOKS.ink : BOOKS.muted,
              borderBottom: sub === id ? `2px solid ${BOOKS.ink}` : '2px solid transparent',
              marginBottom:'-1px', whiteSpace:'nowrap', flexShrink:0,
            }}
          >{lbl}</button>
        ))}
      </div>

      {/* ── Sub-tab body (or expense drill-down, or revenue drill-down) ─── */}
      {error && <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', color:'#991B1B', padding:'10px 14px', borderRadius:8, marginBottom:16, fontSize:12 }}>Error: {error}</div>}
      {loading && <div style={{ color:BOOKS.muted, fontSize:13, padding:'20px 0' }}>Loading {year} books…</div>}
      {!loading && revDrill !== null && (
        <>
          {refreshing && <div style={{ color:BOOKS.muted, fontSize:11, padding:'0 0 8px' }}>updating…</div>}
          {revDrill.view === 'cats' ? (
            <DealBreakdown deals={revDeals} title="revenue breakdown"
              headline={fmtMoney(totalRevenue)} sub={`${year} · paid deals`}
              onPick={(mode, key, label) => setRevDrill({ view:'list', mode, key, label })}
              onBack={() => setRevDrill(null)} backLabel="books" isMobile={isMobile}
              storageKey="books_rev_drill_mode" />
          ) : (
            <DealDrillList deals={revDeals} mode={revDrill.mode} groupKey={revDrill.key} label={revDrill.label}
              onBack={() => setRevDrill({ view:'cats' })}
              onOpenDeal={(d) => { if (onOpenDeal) onOpenDeal(d); }}
              isMobile={isMobile} />
          )}
        </>
      )}
      {!loading && revDrill === null && drill !== null && (
        <>
          {refreshing && <div style={{ color:BOOKS.muted, fontSize:11, padding:'0 0 8px' }}>updating…</div>}
          {drill.view === 'cats' ? (
            <CategoryBreakdown expenses={data.expenses}
              onPick={(mode, key, label) => setDrill({ view:'list', mode, key, label })}
              onBack={() => setDrill(null)} isMobile={isMobile} />
          ) : (
            <div>
              <div style={{ marginBottom:12, fontSize:12, display:'flex', alignItems:'center', gap:6 }}>
                <button onClick={() => setDrill({ view:'cats' })}
                  style={{ background:'none', border:'none', fontSize:12, color:SLATE, fontWeight:600, cursor:'pointer', fontFamily:'inherit', padding:0 }}>← back</button>
                <span style={{ color:BOOKS.muted }}>/</span>
                <span style={{ fontWeight:700, color:BOOKS.ink }}>{drill.label}</span>
              </div>
              <ExpensesTab key={drill.mode + ':' + drill.key} data={data2} year={year} reload={reload} isMobile={isMobile} showToast={showToast}
                initialCategory={drill.mode === 'category' ? drill.key : ''}
                initialTaxCat={drill.mode === 'tax' ? drill.key : ''}
                initialMonth={drill.mode === 'month' ? drill.key : ''}
                initialQuarter={drill.mode === 'quarter' ? drill.key : ''}
                showInfoFlags />
            </div>
          )}
        </>
      )}
      {!loading && revDrill === null && drill === null && (
        <>
          {refreshing && <div style={{ color:BOOKS.muted, fontSize:11, padding:'0 0 8px' }}>updating…</div>}
          {!error && (
            <>
              {sub === 'inbox'    && <InboxTab    data={data2} year={year} reload={reload} isMobile={isMobile} showToast={showToast} />}
              {sub === 'expenses' && <ExpensesTab data={data2} year={year} reload={reload} isMobile={isMobile} showToast={showToast} />}
              {sub === 'deals'    && <DealsTab    data={data2} year={year} pipelineTotal={pipelineTotal} revenueYTD={totalRevenue} reload={reload} isMobile={isMobile} showToast={showToast} />}
              {sub === 'audit'    && <AuditTab    data={data2} year={year} isMobile={isMobile} />}
              {sub === 'export'   && <ExportTab   data={data2} year={year} />}
            </>
          )}
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// KPI card
// ─────────────────────────────────────────────────────────────────────────────
function KpiCard({ label, value, tone, onClick, clickable, hint }) {
  const toneColor = {
    ink: TEXT, deepOcean: SLATE, brightSky: '#2A4A5E', green: '#16A34A', red: '#DC2626',
  }[tone] || TEXT;
  return (
    <div
      onClick={clickable ? onClick : undefined}
      style={{
        background: BOOKS.surface, border: `1px solid ${BOOKS.border}`, borderRadius:12,
        padding:'14px 16px', cursor: clickable ? 'pointer' : 'default',
        transition:'all 0.12s', minHeight:74,
      }}
      onMouseEnter={(e) => { if (clickable) e.currentTarget.style.borderColor = BOOKS.ink; }}
      onMouseLeave={(e) => { if (clickable) e.currentTarget.style.borderColor = BOOKS.border; }}
    >
      <div style={{ fontSize:10, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700, marginBottom:6 }}>{label}</div>
      <div style={{ fontSize:22, fontWeight:800, color:toneColor, letterSpacing:'-0.5px' }}>{value}</div>
      {hint && <div style={{ fontSize:10, color:BOOKS.muted, marginTop:4 }}>{hint}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CategoryPieChart — donut breakdown of expenses by display category for the
// Books tab. Aggregates data.expenses (already year-filtered by the reload)
// with the same toUSD conversion as the Expenses YTD KPI.
// ─────────────────────────────────────────────────────────────────────────────
const PIE_COLORS = ['#1F6E8C', '#2A9DB8', '#5FB8C9', '#7FC9D8', '#9BBFCF', '#E1D9AE', '#C9A96A', '#8FAE9B', '#6E8E9E', '#3D5A66', '#A8D8E0', '#D9CFA8'];
function CategoryPieChart({ expenses, isMobile }) {
  const catData = useMemo(() => {
    const m = {};
    for (const r of (expenses || [])) {
      const c = String(r.category || 'uncategorized').trim() || 'uncategorized';
      m[c] = (m[c] || 0) + toUSD(r.amount, r.currency);
    }
    return Object.entries(m)
      .map(([name, value]) => ({ name, value }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [expenses]);
  const total = catData.reduce((s, d) => s + d.value, 0);
  if (!catData.length) return null;
  const PieTip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    const d = payload[0].payload || {};
    const pct = total > 0 ? (d.value / total * 100) : 0;
    return (
      <div style={{ background:CARD, border:`1px solid ${BDR}`, borderRadius:8, padding:'8px 12px', fontSize:12 }}>
        <div style={{ fontWeight:700, color:TEXT, marginBottom:2 }}>{String(d.name || '').toLowerCase()}</div>
        <div style={{ color:SLATE }}>{fmtMoney(d.value)} · {pct.toFixed(1)}%</div>
      </div>
    );
  };
  const size = isMobile ? 210 : 230;
  return (
    <Card style={{ marginBottom:18 }}>
      <Label>spend by category</Label>
      <div style={{ display:'flex', flexDirection: isMobile ? 'column' : 'row', alignItems:'center', gap: isMobile ? 12 : 24 }}>
        <div style={{ position:'relative', width:size, height:size, flexShrink:0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={catData} dataKey="value" nameKey="name" innerRadius={size * 0.31} outerRadius={size * 0.46} paddingAngle={2} strokeWidth={0}>
                {catData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip content={<PieTip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', pointerEvents:'none' }}>
            <div style={{ fontSize:20, fontWeight:800, color:TEXT, letterSpacing:'-0.5px' }}>{fmtMoney(total)}</div>
            <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'1.5px', marginTop:2 }}>total</div>
          </div>
        </div>
        <div style={{ flex:1, width:'100%', display:'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap:'8px 20px', alignContent:'center' }}>
          {catData.map((d, i) => (
            <div key={d.name} style={{ display:'flex', alignItems:'center', gap:8, fontSize:12, minWidth:0 }}>
              <span style={{ width:10, height:10, borderRadius:'50%', background:PIE_COLORS[i % PIE_COLORS.length], flexShrink:0 }} />
              <span style={{ color:TEXT, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{d.name.toLowerCase()}</span>
              <span style={{ marginLeft:'auto', color:SLATE, whiteSpace:'nowrap', paddingLeft:8 }}>{fmtMoney(d.value)} · {(total > 0 ? (d.value / total * 100) : 0).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CategoryBreakdown — expense drill-down level 1: per-group totals/cards.
// Entered by tapping the "Expenses YTD" KPI card. Grouping modes: expense
// category, tax category (with a "missing tax category" card for untagged
// expenses), month, or quarter. Tapping a card drills into the filtered
// expense list, and tapping an expense row opens the existing detail drawer —
// the full drill path is card → group → expense.
// ─────────────────────────────────────────────────────────────────────────────
const DRILL_MODES = [
  { id:'category', label:'by category' },
  { id:'tax',      label:'by tax category' },
  { id:'month',    label:'by month' },
  { id:'quarter',  label:'by quarter' },
];
function drillGroupKey(r, mode) {
  if (mode === 'tax') return hasExplicitTaxCategory(r) ? getTaxCategory(r) : '__missing__';
  if (mode === 'month') return String(r.date || '').slice(0, 7) || 'no date';
  if (mode === 'quarter') {
    const d = String(r.date || '');
    const mo = Number(d.slice(5, 7)) || 0;
    return d.slice(0, 4) ? d.slice(0, 4) + '-Q' + Math.ceil(mo / 3) : 'no date';
  }
  return r.category || 'Uncategorized';
}
function drillGroupLabel(mode, key) {
  if (mode === 'tax' && key === '__missing__') return 'missing tax category';
  return key;
}
function CategoryBreakdown({ expenses, onPick, onBack, isMobile }) {
  // Grouping mode persists across remounts (same sessionStorage pattern as
  // the drill view itself) so a background refresh can't reset the toggle.
  const [mode, setModeRaw] = useState(() => {
    const m = _ssGet('books_drill_mode', 'category');
    return ['category', 'tax', 'month', 'quarter'].includes(m) ? m : 'category';
  });
  function setMode(m) { _ssSet('books_drill_mode', m); setModeRaw(m); }
  const groups = useMemo(() => {
    const m = {};
    (expenses || []).forEach((r) => {
      const k = drillGroupKey(r, mode);
      if (!m[k]) m[k] = { key: k, total: 0, count: 0 };
      m[k].total += toUSD(r.amount, r.currency);
      m[k].count += 1;
    });
    const arr = Object.values(m);
    // Time modes read newest-first; category modes read biggest-first.
    if (mode === 'month' || mode === 'quarter') arr.sort((a, b) => b.key.localeCompare(a.key));
    else arr.sort((a, b) => b.total - a.total);
    return arr;
  }, [expenses, mode]);
  return (
    <div>
      <div style={{ marginBottom:12, fontSize:12 }}>
        <button onClick={onBack}
          style={{ background:'none', border:'none', fontSize:12, color:SLATE, fontWeight:600, cursor:'pointer', fontFamily:'inherit', padding:0 }}>← expenses</button>
      </div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:8, margin:'0 0 12px' }}>
        <div style={{ fontSize:13, fontWeight:700, color:BOOKS.ink }}>expenses breakdown</div>
        <div style={{ display:'flex', gap:4, background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:99, padding:3 }}>
          {DRILL_MODES.map((dm) => (
            <button key={dm.id} onClick={() => setMode(dm.id)}
              style={{
                background: mode === dm.id ? BOOKS.ink : 'transparent',
                color: mode === dm.id ? '#FFFFFF' : BOOKS.muted,
                border:'none', borderRadius:99, padding:'5px 12px', fontSize:11, fontWeight:600,
                cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap',
              }}>{dm.label}</button>
          ))}
        </div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns: isMobile ? 'repeat(2,1fr)' : 'repeat(4,1fr)', gap:12 }}>
        {groups.map((g) => {
          const missing = mode === 'tax' && g.key === '__missing__';
          return (
            <KpiCard key={g.key} label={drillGroupLabel(mode, g.key)} value={fmtMoney(g.total)}
              tone={missing ? 'red' : 'ink'}
              onClick={() => onPick(mode, g.key, drillGroupLabel(mode, g.key))} clickable
              hint={`${g.count} expense${g.count === 1 ? '' : 's'} · tap to view`} />
          );
        })}
        {groups.length === 0 && (
          <div style={{ fontSize:12, color:BOOKS.muted, padding:'12px 0' }}>no expenses this year.</div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DealBreakdown — revenue drill-down level 1: per-group totals/cards.
// Mirrors CategoryBreakdown (expense drill-down). Entered by tapping a revenue
// summary card. Grouping modes: brand, deal stage, month, or quarter. Tapping
// a card drills into the filtered deal list, and tapping a deal row opens the
// existing deal detail modal — the full drill path is card → group → deal.
// Uses the main-app theme (deals are a main-app concept shared by the revenue
// tab and Books). Lowercase copy throughout. No <label> anywhere — rows are
// plain divs with onClick (the label-activation bug wiped this pattern once).
// ─────────────────────────────────────────────────────────────────────────────
const DEAL_DRILL_MODES = [
  { id:'brand',   label:'by brand' },
  { id:'stage',   label:'by deal stage' },
  { id:'month',   label:'by month' },
  { id:'quarter', label:'by quarter' },
];
function dealDrillGroupKey(d, mode, fbYear) {
  if (mode === 'stage') return canonStage(d.s) || 'Pitching';
  if (mode === 'month' || mode === 'quarter') {
    const ym = dealYearMonth(d.d, fbYear);
    if (!ym) return 'no date';
    const mm = String(ym.m + 1).padStart(2, '0');
    if (mode === 'month') return ym.y + '-' + mm;
    return ym.y + '-Q' + (Math.floor(ym.m / 3) + 1);
  }
  return (d.b || '').trim() || 'unknown brand';
}
function DealBreakdown({ deals, title, headline, sub, onPick, onBack, backLabel, isMobile, storageKey, defaultMode }) {
  // Grouping mode persists across remounts (same sessionStorage pattern as the
  // expense drill-down) so a background refresh can't reset the toggle.
  // Mode keys and defaults are scoped per drill universe (e.g. paid deals
  // default to by brand, pipeline defaults to by deal stage) so a mode picked
  // in one universe never leaks into another.
  const fbDefault = DEAL_DRILL_MODES.some(x => x.id === defaultMode) ? defaultMode : 'brand';
  const [mode, setModeRaw] = useState(() => {
    const m = _ssGet(storageKey, fbDefault);
    return DEAL_DRILL_MODES.some(x => x.id === m) ? m : fbDefault;
  });
  function setMode(m) { _ssSet(storageKey, m); setModeRaw(m); }
  const fbYear = new Date().getFullYear();
  const groups = useMemo(() => {
    const m = {};
    (deals || []).forEach((d) => {
      const k = dealDrillGroupKey(d, mode, fbYear);
      if (!m[k]) m[k] = { key: k, total: 0, count: 0 };
      m[k].total += dealAmount(d.v);
      m[k].count += 1;
    });
    const arr = Object.values(m);
    // Time modes read newest-first; brand/stage modes read biggest-first.
    if (mode === 'month' || mode === 'quarter') arr.sort((a, b) => b.key.localeCompare(a.key));
    else arr.sort((a, b) => b.total - a.total);
    return arr;
  }, [deals, mode, fbYear]);
  const grandTotal = groups.reduce((s, g) => s + g.total, 0);
  const grandCount = groups.reduce((s, g) => s + g.count, 0);
  return (
    <div>
      <div style={{ marginBottom:12, fontSize:12 }}>
        <button onClick={onBack}
          style={{ background:'none', border:'none', fontSize:12, color:SLATE, fontWeight:600, cursor:'pointer', fontFamily:'inherit', padding:0 }}>← {backLabel || 'back'}</button>
      </div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:8, margin:'0 0 4px' }}>
        <div style={{ fontSize:13, fontWeight:700, color:TEXT }}>{title}</div>
        <div style={{ display:'flex', gap:4, background:CARD, border:`1px solid ${BDR}`, borderRadius:99, padding:3 }}>
          {DEAL_DRILL_MODES.map((dm) => (
            <button key={dm.id} onClick={() => setMode(dm.id)}
              style={{
                background: mode === dm.id ? TEXT : 'transparent',
                color: mode === dm.id ? '#FFFFFF' : SLATE,
                border:'none', borderRadius:99, padding:'5px 12px', fontSize:11, fontWeight:600,
                cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap',
              }}>{dm.label}</button>
          ))}
        </div>
      </div>
      <div style={{ fontSize:12, color:SLATE, marginBottom:12 }}>
        {headline} <span style={{ color:'#6E6E6E' }}>· {grandCount} deal{grandCount === 1 ? '' : 's'}{sub ? ` · ${sub}` : ''}</span>
      </div>
      <div style={{ display:'grid', gridTemplateColumns: isMobile ? 'repeat(2,1fr)' : 'repeat(4,1fr)', gap:12 }}>
        {groups.map((g) => (
          <div key={g.key} onClick={() => onPick(mode, g.key, g.key)}
            style={{
              background:CARD, border:`1px solid ${BDR}`, borderRadius:12, padding:'14px 16px',
              cursor:'pointer', minHeight:74,
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = TEXT; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = BDR; }}>
            <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700, marginBottom:6, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{g.key}</div>
            <div style={{ fontSize:22, fontWeight:800, color:TEXT, letterSpacing:'-0.5px' }}>{usd(g.total)}</div>
            <div style={{ fontSize:10, color:SLATE, marginTop:4 }}>{g.count} deal{g.count === 1 ? '' : 's'} · tap to view</div>
          </div>
        ))}
        {groups.length === 0 && (
          <div style={{ fontSize:12, color:'#6E6E6E', padding:'12px 0' }}>no deals here.</div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DealDrillList — revenue drill-down level 2: deals filtered to one group.
// Tapping a row opens the existing deal detail modal via onOpenDeal. Rows are
// plain divs (never <label>), whole-row tap target, no nested buttons.
// ─────────────────────────────────────────────────────────────────────────────
function DealDrillList({ deals, mode, groupKey, label, onBack, onOpenDeal, isMobile }) {
  const fbYear = new Date().getFullYear();
  const rows = useMemo(() => (deals || [])
    .filter((d) => dealDrillGroupKey(d, mode, fbYear) === groupKey)
    .sort((a, b) => dealAmount(b.v) - dealAmount(a.v)),
    [deals, mode, groupKey, fbYear]);
  const total = rows.reduce((s, d) => s + dealAmount(d.v), 0);
  return (
    <div>
      <div style={{ marginBottom:12, fontSize:12, display:'flex', alignItems:'center', gap:6 }}>
        <button onClick={onBack}
          style={{ background:'none', border:'none', fontSize:12, color:SLATE, fontWeight:600, cursor:'pointer', fontFamily:'inherit', padding:0 }}>← back</button>
        <span style={{ color:'#6E6E6E' }}>/</span>
        <span style={{ fontWeight:700, color:TEXT }}>{label}</span>
      </div>
      <div style={{ fontSize:12, color:SLATE, marginBottom:12 }}>
        {rows.length} deal{rows.length === 1 ? '' : 's'} · {usd(total)}
      </div>
      {rows.map((d) => (
        <div key={d.id} onClick={() => onOpenDeal(d)}
          style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 0', borderBottom:`1px solid ${BDR}`, cursor:'pointer', gap:12 }}>
          <div style={{ minWidth:0 }}>
            <div style={{ fontSize:isMobile ? 13 : 14, fontWeight:600, marginBottom:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{d.b || 'unknown brand'}</div>
            <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
              <Tag color={statusColor(canonStage(d.s))}>{canonStage(d.s)}</Tag>
              <span style={{ fontSize:11, color:'#6E6E6E' }}>{d.p}{d.d ? ` · ${d.d}` : ''}</span>
            </div>
          </div>
          <div style={{ fontSize:isMobile ? 16 : 20, fontWeight:800, color:TEXT, flexShrink:0, marginLeft:12 }}>{usd(dealAmount(d.v))}</div>
        </div>
      ))}
      {rows.length === 0 && (
        <div style={{ fontSize:12, color:'#6E6E6E', padding:'12px 0' }}>no deals in this group.</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FlagDots — small color dots for active flags
// ─────────────────────────────────────────────────────────────────────────────
function FlagDots({ flags }) {
  if (!flags || flags.length === 0) return null;
  return (
    <div style={{ display:'inline-flex', gap:4, alignItems:'center' }}>
      {flags.map((f) => {
        const meta = FLAG_META[f] || { color:'#6B7280', label:f, tip:f };
        return (
          <div key={f} title={`${meta.label}: ${meta.tip}`}
            style={{ width:8, height:8, borderRadius:'50%', background:meta.color, cursor:'help' }} />
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// InboxTab — Paul's daily review surface
// ─────────────────────────────────────────────────────────────────────────────
const FLAG_PRIORITY = ['extraction_failed','low_confidence_extraction','auto_link_pending','missing_purpose','unlinked_high_value','category_other','vendor_unknown','over_30_days_unreviewed'];
function priorityScore(flags) {
  if (!flags || flags.length === 0) return 99;
  let best = 99;
  flags.forEach((f) => {
    const idx = FLAG_PRIORITY.indexOf(f);
    if (idx >= 0 && idx < best) best = idx;
  });
  return best;
}

// ─────────────────────────────────────────────────────────────────────────────
// Books enhancements (child-3): tax-category tagging, review-history log,
// local receipt-photo attachments. All persist via the load()/save()
// localStorage helpers — no sheet schema changes required.
// ─────────────────────────────────────────────────────────────────────────────
const TAX_CATEGORIES = ['travel','meals','equipment','software','home office','professional services','other'];
// Best-guess tax category from the expense's existing category so Paul only
// overrides the odd ones out.
function suggestTaxCategory(category) {
  const c = String(category || '').toLowerCase();
  if (/travel/.test(c)) return 'travel';
  if (/meal|entertain|dining/.test(c)) return 'meals';
  if (/equipment|hardware|camera|gear/.test(c)) return 'equipment';
  if (/software|subscription|saas/.test(c)) return 'software';
  if (/home office/.test(c)) return 'home office';
  if (/professional|legal|accounting|consult/.test(c)) return 'professional services';
  return 'other';
}
// tax_category now has a real sheet column (Z) plus tax_description (AA),
// written by the API on update-expense / manual-expense. The localStorage map
// below stays as a fallback for rows tagged before the columns existed;
// the sheet value wins on read (see hasExplicitTaxCategory/getTaxCategory,
// which check the row first).
const TAX_CAT_KEY = 'books_tax_category_v1';
function taxCatMap() { const m = load(TAX_CAT_KEY, {}); return (m && typeof m === 'object') ? m : {}; }
function persistTaxCategory(expenseId, value) {
  if (!expenseId) return;
  const m = taxCatMap();
  m[expenseId] = TAX_CATEGORIES.includes(value) ? value : 'other';
  save(TAX_CAT_KEY, m);
}
function getTaxCategory(row) {
  if (!row) return 'other';
  // Sheet column is the source of truth; the localStorage map is only a
  // fallback for rows tagged before the columns existed.
  const v = row.tax_category || taxCatMap()[row.expense_id] || '';
  return TAX_CATEGORIES.includes(v) ? v : 'other';
}

// ── "Recently reviewed" audit history — one line per reviewed item. ──
const REVIEW_LOG_KEY = 'books_review_log_v1';
const REVIEW_LOG_MAX = 100;
function getReviewLog() { const l = load(REVIEW_LOG_KEY, []); return Array.isArray(l) ? l : []; }
function appendReviewLog(row) {
  const log = getReviewLog();
  log.unshift({
    ts: new Date().toISOString(),
    expense_id: row.expense_id || '',
    vendor: row.vendor || '(no vendor)',
    amount: row.amount || '',
    date: row.date || '',
  });
  save(REVIEW_LOG_KEY, log.slice(0, REVIEW_LOG_MAX));
}
function fmtReviewTs(ts) {
  try {
    return new Date(ts).toLocaleString('en-US', { month:'short', day:'numeric', hour:'numeric', minute:'2-digit' });
  } catch (_) { return ts || ''; }
}

// ── Local receipt photos — attached on the expense row, stored as downscaled
// JPEG data URLs in localStorage (the sheet's receipt_url only covers Drive
// scans). Every skip path calls back with a human-readable reason so a photo
// that can't be stored never fails silently.
// ─────────────────────────────────────────────────────────────────────────────
const RCPT_PHOTO_KEY = 'books_receipt_photos_v1';
const RCPT_MAX_DIM = 800;        // longest side after downscale
const RCPT_MAX_KB = 700;         // hard cap on the stored image
function getReceiptPhotos() { const m = load(RCPT_PHOTO_KEY, {}); return (m && typeof m === 'object') ? m : {}; }
function getReceiptPhoto(expenseId) { return (expenseId && getReceiptPhotos()[expenseId]) || null; }
function removeReceiptPhoto(expenseId) {
  if (!expenseId) return;
  const m = getReceiptPhotos(); delete m[expenseId]; save(RCPT_PHOTO_KEY, m);
}
// cb(errMsg | null)
function attachReceiptPhoto(expenseId, file, cb) {
  if (!expenseId) { cb('No expense to attach to.'); return; }
  if (!file) { cb('No file selected.'); return; }
  if (!/^image\//.test(file.type || '')) { cb('That file is not an image. Receipt photos must be image files.'); return; }
  const objUrl = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(objUrl);
    try {
      const scale = Math.min(1, RCPT_MAX_DIM / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
      const kb = Math.round(dataUrl.length * 0.75 / 1024);
      if (kb > RCPT_MAX_KB) { cb('Image is ' + kb + 'kb even after shrinking. Try a smaller photo.'); return; }
      try {
        const m = getReceiptPhotos(); m[expenseId] = dataUrl; save(RCPT_PHOTO_KEY, m);
      } catch (e) { cb('Browser storage is full. The photo could not be saved.'); return; }
      cb(null);
    } catch (e) { cb('Could not process that image (' + e.message + ').'); }
  };
  img.onerror = () => { URL.revokeObjectURL(objUrl); cb('Could not read that image file.'); };
  img.src = objUrl;
}

// CSV cell quoting shared by the client-side tax export. \r\n line endings and
// a BOM are added at write time so Excel opens the file cleanly.
function csvCell(v) {
  const s = String(v == null ? '' : v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

// Recently-reviewed history list (shared by the Inbox tab's two render paths).
// liveIds: expense_ids currently in Books; log entries for deleted expenses
// (e.g. removed QA test rows) are hidden instead of lingering forever.
function RecentReviewLog({ liveIds }) {
  const log = getReviewLog().slice(0, 8)
    .filter((e) => !liveIds || !e.expense_id || liveIds.has(e.expense_id));
  if (log.length === 0) return null;
  return (
    <div style={{ marginTop:16, background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:10, padding:'12px 14px' }}>
      <div style={{ fontSize:10, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700, marginBottom:8 }}>Recently reviewed</div>
      {log.map((e, i) => (
        <div key={(e.expense_id || '') + '_' + i}
          style={{ display:'flex', justifyContent:'space-between', gap:10, fontSize:12, color:BOOKS.ink, padding:'5px 0', borderTop: i ? `1px solid ${BOOKS.border}` : 'none' }}>
          <span style={{ fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {e.vendor}{e.date ? <span style={{ color:BOOKS.muted, fontWeight:400 }}> · {e.date}</span> : null}
          </span>
          <span style={{ color:BOOKS.muted, whiteSpace:'nowrap', fontVariantNumeric:'tabular-nums' }}>
            {e.amount !== '' && e.amount != null ? '$' + Number(e.amount).toFixed(2) + ' · ' : ''}{fmtReviewTs(e.ts)}
          </span>
        </div>
      ))}
    </div>
  );
}

// Probable-duplicate review card: shows the incoming receipt next to the booked
// entry it matched, with Skip (default) / Add anyway. Only "Add anyway" books it.
function DupCard({ dup, reload, showToast }) {
  const [busy, setBusy] = useState(false);
  const inc = dup.incoming || {}, mat = dup.matched || {};
  const money = (a) => (a === '' || a == null || isNaN(Number(a))) ? '—' : ('$' + Number(a).toFixed(2));
  const resolve = async (action) => {
    setBusy(true);
    try {
      await booksApi('resolve-dup', { method: 'POST', body: { dup_id: dup.dup_id, action } });
      showToast && showToast(action === 'add' ? 'Added as a separate expense' : 'Skipped duplicate');
      reload();
    } catch (e) { alert('Failed: ' + e.message); setBusy(false); }
  };
  return (
    <div style={{ border:'1px solid #F59E0B', background:'#FFFBEB', borderRadius:10, padding:'12px 14px', marginBottom:8 }}>
      <div style={{ fontSize:11, fontWeight:800, color:'#B45309', marginBottom:8 }}>Possible duplicate — NOT added to your books</div>
      <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:150 }}>
          <div style={{ fontSize:9, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1px', marginBottom:3 }}>Incoming receipt</div>
          <div style={{ fontSize:13, fontWeight:700, color:BOOKS.ink }}>{inc.vendor || '(no vendor)'}</div>
          <div style={{ fontSize:12, color:BOOKS.ink }}>{inc.date || '—'} · {money(inc.amount)}</div>
          {dup.receipt_url && <a href={dup.receipt_url} target="_blank" rel="noreferrer" style={{ fontSize:11, color:'#2563EB' }}>View receipt ↗</a>}
        </div>
        <div style={{ flex:1, minWidth:150 }}>
          <div style={{ fontSize:9, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1px', marginBottom:3 }}>Already booked</div>
          <div style={{ fontSize:13, fontWeight:700, color:BOOKS.ink }}>{mat.vendor || '(no vendor)'}</div>
          <div style={{ fontSize:12, color:BOOKS.ink }}>{mat.date || '—'} · {money(mat.amount)}</div>
        </div>
      </div>
      <div style={{ display:'flex', gap:8, marginTop:10, flexWrap:'wrap' }}>
        <button onClick={() => resolve('skip')} disabled={busy}
          style={{ background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'7px 14px', fontSize:12, fontWeight:700, cursor: busy?'wait':'pointer', fontFamily:'inherit' }}>
          Skip (it's a duplicate)
        </button>
        <button onClick={() => resolve('add')} disabled={busy}
          style={{ background:'none', color:BOOKS.ink, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'7px 14px', fontSize:12, cursor: busy?'wait':'pointer', fontFamily:'inherit' }}>
          Add anyway (separate expense)
        </button>
      </div>
    </div>
  );
}

function InboxTab({ data, reload, isMobile, showToast }) {
  // Live expense ids, so the Recently Reviewed log can hide entries for
  // deleted expenses (stale QA test rows) instead of showing them forever.
  const liveExpenseIds = useMemo(() => new Set((data.expenses || []).map((r) => r.expense_id)), [data.expenses]);
  // Show ALL unreviewed rows so every AI extraction lands in your approval queue.
  // Sorted by flag priority — flagged items bubble to top, clean ones below.
  const queue = data.expenses
    .filter((r) => String(r.reviewed).toLowerCase() !== 'true')
    .sort((a, b) => priorityScore(a.flags_computed) - priorityScore(b.flags_computed));

  // Proof: review cards are keyed by a STABLE id (expense_id), never by index,
  // so a background data merge reconciles in place instead of remounting them.
  console.log('[books-fix] Inbox cards keyed by stable expense_id (not index); queue=' + queue.length + (queue[0] ? ', firstKey=' + queue[0].expense_id : ''));

  // ── Backlog importer: pull receipts stuck in the Drive inbox, one per request
  // (Hobby's 10s function cap), looping in the browser until the inbox is empty.
  // The endpoint is duplicate-safe: relinks already-booked receipts (no total
  // change) and adds only genuinely new ones.
  const [importing, setImporting] = useState(false);
  const [importMsg, setImportMsg] = useState('');
  const runBacklogImport = async () => {
    if (importing) return;
    setImporting(true); setImportMsg('Starting…');
    // Relink-only pass: pages the inbox by offset (1 receipt per request to stay
    // under the 10s cap), tolerant matching attaches each receipt to its existing
    // entry. No rows are added, so totals can't change. Slow files are skipped.
    let offset = 0, relinked = 0, unmatched = 0, total = 0, guard = 0;
    while (guard++ < 400) {
      if (guard > 1) await new Promise((r) => setTimeout(r, 1200)); // throttle: stay under Sheets 60 reads/min
      let j = null;
      try {
        const r = await fetch('/api/sync?action=process-inbox&commit=1&limit=1&offset=' + offset + '&secret=pf_secret_2026&t=' + Date.now(), { cache: 'no-store' });
        if (r.ok) j = await r.json();
      } catch (_) {}
      if (!j) { offset += 1; setImportMsg(`Skipping a slow receipt… linked ${relinked} so far`); if (total && offset >= total) break; continue; }
      const s = j.summary || {};
      relinked += s.relinked || 0; unmatched += s.unmatched || 0;
      total = j.totalImagesInInbox || total;
      offset = (j.nextOffset != null) ? j.nextOffset : offset + 1;
      setImportMsg(`Scanning ${Math.min(offset, total)}/${total}… linked ${relinked}${unmatched ? `, ${unmatched} no-match` : ''}`);
      if (j.done) break;
      if (!j.processedThisCall) { offset += 1; if (total && offset >= total) break; }
    }
    setImportMsg(`Done. Linked ${relinked} receipt(s) to existing entries${unmatched ? `, ${unmatched} had no matching entry` : ''}.`);
    setImporting(false);
    reload();
  };
  // Probable-duplicate review section (Feature 2) — shown above the queue.
  const dupList = data.pendingDuplicates || [];
  const dupSection = dupList.length > 0 ? (
    <div style={{ marginBottom:16 }}>
      <div style={{ fontSize:12, fontWeight:800, color:'#B45309', marginBottom:8 }}>
        ⚠ {dupList.length} possible duplicate{dupList.length === 1 ? '' : 's'} — review before booking
      </div>
      {dupList.map((d) => <DupCard key={d.dup_id} dup={d} reload={reload} showToast={showToast} />)}
    </div>
  ) : null;

  const importBtn = (
    <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
      <button onClick={runBacklogImport} disabled={importing}
        style={{ background: importing ? BOOKS.surface : BOOKS.ink, color: importing ? BOOKS.ink : '#FFFFFF', border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'8px 14px', fontSize:12, fontWeight:600, cursor: importing ? 'wait' : 'pointer', fontFamily:'inherit' }}>
        {importing ? 'Importing…' : '⬇ Pull in receipt backlog'}
      </button>
      {importMsg && <span style={{ fontSize:12, color:BOOKS.muted }}>{importMsg}</span>}
    </div>
  );

  const bulkConfirmHighConfidence = async () => {
    const targets = queue.filter((r) => r.extraction_confidence === 'high'
      && (r.flags_computed || []).every((f) => f === 'auto_link_pending' || f === 'vendor_unknown'));
    if (targets.length === 0) return;
    if (!confirm(`Confirm ${targets.length} high-confidence extractions and mark reviewed?`)) return;
    for (const r of targets) {
      try {
        await booksApi('update-expense', {
          method: 'POST',
          body: { expense_id: r.expense_id, patch: { reviewed: 'TRUE' }, confirm_vendor_category: true },
        });
        appendReviewLog(r);
      } catch (e) { /* keep going */ }
    }
    showToast && showToast(`Confirmed ${targets.length}`);
    reload();
  };

  if (queue.length === 0) {
    return (
      <div>
        {dupSection}
        <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:12 }}>{importBtn}</div>
        <div style={{ background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:12, padding:'40px 24px', textAlign:'center' }}>
          <div style={{ fontSize:14, color:BOOKS.muted }}>Inbox is clear. Nothing needs review.</div>
          <div style={{ fontSize:12, color:BOOKS.muted, marginTop:6 }}>If receipts are sitting in your Drive folder, use “Pull in receipt backlog” above.</div>
        </div>
        <RecentReviewLog liveIds={liveExpenseIds} />
      </div>
    );
  }

  return (
    <div>
      {dupSection}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12, flexWrap:'wrap', gap:8 }}>
        <div style={{ fontSize:13, color:BOOKS.muted }}>
          {queue.length} item{queue.length === 1 ? '' : 's'} need{queue.length === 1 ? 's' : ''} review · sorted by priority
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
          {importBtn}
          <button onClick={bulkConfirmHighConfidence}
            style={{ background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'8px 14px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
            Confirm all high-confidence in view
          </button>
        </div>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        {queue.map((row) => (
          <InboxCard key={row.expense_id} row={row} deals={data.deals} reload={reload} isMobile={isMobile} showToast={showToast} />
        ))}
      </div>
      <RecentReviewLog liveIds={liveExpenseIds} />
    </div>
  );
}

function InboxCard({ row, deals, reload, isMobile, showToast }) {
  // Edit drafts persist in sessionStorage so any parent remount/refresh
  // doesn't wipe in-progress typing.
  const _draftKey = 'books_draft_' + row.expense_id;
  const [edit, setEditRaw] = useState(function () {
    const saved = _ssGet(_draftKey, null);
    if (saved && typeof saved === 'object') return saved;
    return {
      vendor: row.vendor || '', date: row.date || '', amount: row.amount || '',
      category: row.category || 'Other', business_purpose: row.business_purpose || '',
      linked_deal_id: row.linked_deal_id || '',
      tax_category: taxCatMap()[row.expense_id] || row.tax_category || suggestTaxCategory(row.category),
    };
  });
  // Wrap setEdit so every keystroke is persisted to sessionStorage
  function setEdit(next) {
    const value = (typeof next === 'function') ? next(edit) : next;
    _ssSet(_draftKey, value);
    setEditRaw(value);
  }
  const [saving, setSaving] = useState(false);
  const flags = row.flags_computed || [];

  // ── Local receipt photo (child-3): attached on the row, stored as a
  // downscaled data URL in localStorage. Shown when no Drive receipt_url exists.
  const [photo, setPhoto] = useState(function () { return getReceiptPhoto(row.expense_id); });
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoErr, setPhotoErr] = useState('');
  const onPhotoPick = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    setPhotoBusy(true); setPhotoErr('');
    attachReceiptPhoto(row.expense_id, f, (msg) => {
      setPhotoBusy(false);
      if (msg) { setPhotoErr(msg); return; }
      setPhoto(getReceiptPhoto(row.expense_id));
    });
  };
  const onPhotoRemove = () => { removeReceiptPhoto(row.expense_id); setPhoto(null); };

  // ── Business-purpose template fill (writes through the per-card draft path) ──
  const bpRef = useRef(null);
  const [imgError, setImgError] = useState(false);
  const _id8 = (row.expense_id || '').slice(0, 8);
  // Receipt image: derive a Drive thumbnail URL from the stored receipt_url
  // (webViewLink). receipt_url persistence happens server-side during extraction;
  // here we render the actual image instead of only a text link.
  const _receiptUrl = row.receipt_url || '';
  const _driveFileId = (() => { const m = _receiptUrl.match(/\/d\/([^/]+)/) || _receiptUrl.match(/[?&]id=([^&]+)/); return m ? m[1] : null; })();
  const _receiptThumb = _driveFileId ? `https://drive.google.com/thumbnail?id=${_driveFileId}&sz=w240` : null;
  useEffect(() => {
    console.log('[receipts] card ' + _id8 + ' field=receipt_url value=' + (_receiptUrl || '(EMPTY)') + ' driveFileId=' + (_driveFileId || 'none') + ' -> renders: ' + (_receiptUrl ? 'LINKED (📎 Receipt linked / View ↗)' : 'No receipt'));
  }, []);
  useEffect(() => {
    console.log('[books-template] dropdown rendered on Inbox card ' + _id8 + ' with ' + MEAL_PURPOSE_TEMPLATES.length + ' templates');
  }, []);
  const fillTemplate = (idxStr) => {
    if (idxStr === '' || idxStr == null) return;
    const tpl = MEAL_PURPOSE_TEMPLATES[Number(idxStr)];
    if (!tpl) return;
    // Same draft path the refresh fix uses — keyed by THIS card's expense_id only.
    setEdit({ ...edit, business_purpose: tpl.text });
    console.log('[books-template] fill card ' + _id8 + ' business_purpose <- "' + tpl.text + '"');
    console.log('[books-template] dropdown reset to "Select a template…" after fill (card ' + _id8 + ')');
    // Placeholder assist: select the first [bracketed] token so typing replaces it.
    const m = tpl.text.match(/\[[^\]]*\]/);
    setTimeout(() => {
      const el = bpRef.current;
      if (!el) return;
      el.focus();
      if (m) {
        el.setSelectionRange(m.index, m.index + m[0].length);
        console.log('[books-template] placeholder selected on card ' + _id8 + ' token=' + m[0] + ' range=[' + m.index + ',' + (m.index + m[0].length) + ']');
      } else {
        const len = tpl.text.length;
        el.setSelectionRange(len, len);
        console.log('[books-template] no placeholder on card ' + _id8 + '; caret at end (' + len + ')');
      }
    }, 0);
  };

  const confirm = async () => {
    setSaving(true);
    try {
      await booksApi('update-expense', {
        method: 'POST',
        body: {
          expense_id: row.expense_id,
          patch: { ...edit, reviewed: 'TRUE' },
          confirm_vendor_category: true,
        },
      });
      // Clear the saved draft once it's been committed to the Sheet
      try { if (typeof window !== 'undefined' && window.sessionStorage) window.sessionStorage.removeItem(_draftKey); } catch (_) {}
      // The tax tag now also persists to the sheet (tax_category column);
      // keep the local copy as a fallback and log this review for the
      // "Recently reviewed" history.
      persistTaxCategory(row.expense_id, edit.tax_category || getTaxCategory(row));
      appendReviewLog({ ...row, ...edit });
      showToast && showToast('Confirmed');
      reload();
    } catch (e) {
      alert('Save failed: ' + e.message);
    }
    setSaving(false);
  };

  // Delete this entry from the books (for duplicates / junk scans). Removes the
  // row via the existing delete-expense action; user confirms first.
  const deleteEntry = async () => {
    const label = `${row.vendor || '(no vendor)'} ${row.amount ? ('· $' + row.amount) : ''} ${row.date || ''}`.trim();
    if (!window.confirm(`Delete this entry from your books?\n\n${label}\n\nUse this for duplicates or blank/junk scans. This removes the row (and adjusts your totals).`)) return;
    setSaving(true);
    try {
      await booksApi('delete-expense', { method: 'POST', body: { expense_id: row.expense_id } });
      try { if (typeof window !== 'undefined' && window.sessionStorage) window.sessionStorage.removeItem(_draftKey); } catch (_) {}
      showToast && showToast('Deleted');
      reload();
    } catch (e) { alert('Delete failed: ' + e.message); }
    setSaving(false);
  };

  // ── Linked Deal dropdown: current, post-pitch deals within the last 60 days ──
  // Source = the SINGLE deals store (projected; canonical stages). Include stages
  // PAST "Pitching" (Awaiting Approval / Delivered / Paid); exclude "Pitching",
  // "Not Paid" and anything declined. Recency anchor = paid_date -> shoot_end_date
  // -> shoot_start_date; a deal with NO date is treated as still-active (not yet
  // closed) and kept. Deals older than 60 days drop out (books are closed by then).
  const POST_PITCH_STAGES = ['Awaiting Approval', 'Delivered', 'Paid'];
  const dealAnchor = (d) => d.paid_date || d.shoot_end_date || d.shoot_start_date || '';
  const dealOptions = (() => {
    const now = Date.now();
    const considered = (deals || []).map((d) => {
      const status = canonStage(d.status || '');
      const stageOk = POST_PITCH_STAGES.includes(status) && !/declin/i.test(status);
      const anchor = dealAnchor(d);
      let ageDays = null, recent = true;
      if (anchor) { ageDays = Math.floor((now - new Date(anchor + 'T12:00:00').getTime()) / 86400000); recent = ageDays <= 60; }
      const included = stageOk && recent;
      const reason = included ? 'INCLUDED' : (!stageOk ? 'EXCLUDED(stage)' : 'EXCLUDED(>60d)');
      return { d, status, anchor, ageDays, included, reason };
    });
    console.log('[linked-deal] card ' + ((row.expense_id||'').slice(0,8)) + ' — ' + considered.length + ' deal(s) considered:');
    considered.forEach((c) => console.log('[linked-deal]   ' + (c.d.brand || '(no brand)') + ' | stage=' + (c.status || '(none)') + ' | anchor=' + (c.anchor || 'none') + ' | ageDays=' + (c.ageDays == null ? 'n/a' : c.ageDays) + ' | ' + c.reason));
    return considered.filter((c) => c.included)
      .sort((a, b) => Number(b.d.deal_value || 0) - Number(a.d.deal_value || 0))
      .map((c) => ({ id: c.d.deal_id, label: `${c.d.brand} (${c.status})` }));
  })();

  const inputStyle = {
    background:BOOKS.parchment, border:`1px solid ${BOOKS.border}`, borderRadius:6,
    padding:'6px 10px', fontSize:12, fontFamily:'inherit', color:BOOKS.ink, width:'100%',
  };

  return (
    <div style={{
      background:BOOKS.parchment, border:`1px solid ${BOOKS.border}`, borderRadius:12,
      padding:14, display:'grid',
      gridTemplateColumns: isMobile ? '1fr' : '110px 1fr',
      gap:14,
    }}>
      {/* Left: receipt state. If a receipt reference (receipt_url) exists, ALWAYS
          show a clear green "linked" state (image if it loads, otherwise a
          paperclip + "Receipt linked" + clickable View). Only show the gray
          "No receipt" empty state when there is genuinely no reference. */}
      <div style={{ alignSelf:'start' }}>
        {_receiptUrl ? (
          <a href={_receiptUrl} target="_blank" rel="noreferrer" title="Open receipt in Drive"
             style={{ display:'block', height: isMobile?80:110, borderRadius:8, overflow:'hidden', border:'1px solid #16A34A', background:'#F0FDF4', textDecoration:'none' }}>
            {_receiptThumb && !imgError && (
              <img src={_receiptThumb} alt="receipt" onError={() => setImgError(true)}
                style={{ width:'100%', height: isMobile?80:110, objectFit:'cover', display:'block' }} />
            )}
            {(!_receiptThumb || imgError) && (
              <div style={{ height: isMobile?80:110, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:3, color:'#15803D' }}>
                <span style={{ fontSize:22, lineHeight:1 }}>📎</span>
                <span style={{ fontSize:11, fontWeight:800 }}>Receipt linked</span>
                <span style={{ fontSize:9, textDecoration:'underline' }}>View ↗</span>
              </div>
            )}
          </a>
        ) : photo ? (
          <div style={{ position:'relative', height: isMobile?80:110, borderRadius:8, overflow:'hidden', border:'1px solid #16A34A' }} title="Receipt photo attached locally">
            <img src={photo} alt="receipt photo" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
            <button onClick={onPhotoRemove} title="Remove photo"
              style={{ position:'absolute', top:4, right:4, background:'rgba(0,0,0,0.65)', color:'#FFFFFF', border:'none', borderRadius:6, width:22, height:22, fontSize:13, lineHeight:1, cursor:'pointer' }}>×</button>
          </div>
        ) : (
          <div style={{ height: isMobile?80:110, background:BOOKS.surface, border:`1px dashed ${BOOKS.border}`, borderRadius:8, color:BOOKS.muted, fontSize:11, textAlign:'center', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:5, padding:'0 6px' }}>
            <span>No receipt</span>
            <label style={{ cursor:'pointer', color:SLATE, fontWeight:700, textDecoration:'underline', fontSize:10 }}>
              {photoBusy ? 'processing…' : '+ attach photo'}
              <input type="file" accept="image/*" onChange={onPhotoPick} disabled={photoBusy} style={{ display:'none' }} />
            </label>
            {photoErr && <span style={{ color:'#DC2626', fontSize:9, lineHeight:1.3 }}>{photoErr}</span>}
          </div>
        )}
      </div>

      {/* Right: editable fields */}
      <div style={{ minWidth:0 }}>
        {/* Header line: confidence + flags */}
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10, flexWrap:'wrap' }}>
          <ConfidenceBadge level={row.extraction_confidence} />
          <FlagDots flags={flags} />
          {row.confidence_notes && (
            <div style={{ fontSize:11, color:BOOKS.muted, fontStyle:'italic' }}>{row.confidence_notes}</div>
          )}
        </div>

        {/* Field grid */}
        <div style={{ display:'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)', gap:10, marginBottom:10 }}>
          <Field label="Vendor"><input style={inputStyle} value={edit.vendor} onChange={(e) => setEdit({ ...edit, vendor: e.target.value })} /></Field>
          <Field label="Date"><input type="date" style={inputStyle} value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></Field>
          <Field label="Amount"><input type="number" step="0.01" style={inputStyle} value={edit.amount} onChange={(e) => setEdit({ ...edit, amount: e.target.value })} /></Field>
          <Field label="Category">
            <select style={inputStyle} value={edit.category} onChange={(e) => {
              const c = e.target.value;
              const prevSug = suggestTaxCategory(edit.category);
              // Re-suggest the tax tag only if the user hasn't overridden it
              setEdit({ ...edit, category: c, tax_category: (!edit.tax_category || edit.tax_category === prevSug) ? suggestTaxCategory(c) : edit.tax_category });
            }}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Tax category">
            <select style={inputStyle} value={edit.tax_category || getTaxCategory(row)}
              onChange={(e) => setEdit({ ...edit, tax_category: e.target.value })}>
              {TAX_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Tax description">
            <input style={inputStyle} value={edit.tax_description ?? row.tax_description ?? ''}
              placeholder="short description for the cpa"
              onChange={(e) => setEdit({ ...edit, tax_description: e.target.value })} />
          </Field>
        </div>

        {row.category_reasoning && (
          <div style={{ fontSize:11, color:BOOKS.muted, marginBottom:8, fontStyle:'italic' }}>
            AI reasoning: {row.category_reasoning}
          </div>
        )}

        {/* Deal link suggestion */}
        {(row.auto_linked_deal_id || dealOptions.length > 0) && (
          <div style={{ marginBottom:10 }}>
            <div style={{ fontSize:10, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1.2px', fontWeight:600, marginBottom:4 }}>
              Linked deal {row.auto_linked_deal_id && '· auto-suggested'}
            </div>
            <select style={inputStyle} value={edit.linked_deal_id} onChange={(e) => setEdit({ ...edit, linked_deal_id: e.target.value })}>
              <option value="">— No link —</option>
              {dealOptions.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>
          </div>
        )}

        {/* Template dropdown — fills Business purpose via this card's draft state.
            value is pinned to "" so it reads as an action and resets after each fill. */}
        <div style={{ marginBottom:6 }}>
          <select value="" onChange={(e) => fillTemplate(e.target.value)} style={{ ...inputStyle, cursor:'pointer' }} aria-label="Business purpose template">
            <option value="">Select a template…</option>
            {TEMPLATE_GROUPS.map((g) => (
              <optgroup key={g} label={g}>
                {MEAL_PURPOSE_TEMPLATES.map((t, i) => (t.group === g ? <option key={i} value={i}>{t.label}</option> : null))}
              </optgroup>
            ))}
          </select>
        </div>

        <Field label="Business purpose (required for audit)">
          <input ref={bpRef} style={inputStyle} placeholder="e.g. Travel for sponsored Airbnb shoot — Tokyo Hotels deal"
            value={edit.business_purpose} onChange={(e) => setEdit({ ...edit, business_purpose: e.target.value })} />
        </Field>

        <div style={{ display:'flex', gap:8, marginTop:12, flexWrap:'wrap' }}>
          <button onClick={confirm} disabled={saving}
            style={{ background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'8px 16px', fontSize:12, fontWeight:700, cursor: saving?'wait':'pointer', fontFamily:'inherit', opacity: saving?0.6:1 }}>
            {saving ? 'Saving…' : '✓ Confirm & mark reviewed'}
          </button>
          <button onClick={deleteEntry} disabled={saving} title="Delete this entry (duplicates / junk scans)"
            style={{ background:'none', color:'#DC2626', border:'1px solid #DC262644', borderRadius:8, padding:'8px 12px', fontSize:12, fontWeight:600, cursor: saving?'wait':'pointer', fontFamily:'inherit' }}>
            🗑 Delete
          </button>
          <div style={{ flex:1 }} />
          <div style={{ alignSelf:'center', fontSize:10, color:BOOKS.muted, fontFamily:'monospace' }}>
            {row.expense_id?.slice(0, 8)}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, plain }) {
  // plain: render as a div instead of a label. Use for sections whose children
  // include buttons (e.g. linked videos/campaigns rows with unlink buttons):
  // a <label> natively forwards ANY tap inside it as a synthetic click on its
  // first labelable descendant (the unlink button), causing phantom unlinks.
  // Real form fields keep the <label> so click-to-focus still works.
  const Tag = plain ? 'div' : 'label';
  return (
    <Tag style={{ display:'block' }}>
      <div style={{ fontSize:10, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1.2px', fontWeight:600, marginBottom:4 }}>{label}</div>
      {children}
    </Tag>
  );
}

function ConfidenceBadge({ level }) {
  const map = {
    high:    { bg:'#DCFCE7', fg:'#15803D', label:'HIGH CONFIDENCE' },
    medium:  { bg:'#FEF3C7', fg:'#B45309', label:'MEDIUM CONFIDENCE' },
    low:     { bg:'#FEE2E2', fg:'#991B1B', label:'LOW CONFIDENCE' },
    __failed__: { bg:'#FEE2E2', fg:'#991B1B', label:'EXTRACTION FAILED' },
  };
  const m = map[level] || map.medium;
  return (
    <span style={{ background:m.bg, color:m.fg, fontSize:9, fontWeight:800, letterSpacing:'1px', padding:'3px 8px', borderRadius:6 }}>
      {m.label}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ExpensesTab — full table view
// ─────────────────────────────────────────────────────────────────────────────
function ExpensesTab({ data, reload, isMobile, showToast, year, initialCategory = '', initialTaxCat = '', initialMonth = '', initialQuarter = '', showInfoFlags = false }) {
  const [filterCat, setFilterCat]         = useState(initialCategory || '');
  const [filterTaxCat, setFilterTaxCat]   = useState(initialTaxCat || '');
  const [filterMonth, setFilterMonth]     = useState(initialMonth || '');
  const [filterQuarter, setFilterQuarter] = useState(initialQuarter || '');
  const [filterFlagged, setFilterFlagged] = useState(false);
  const [filterUnrev, setFilterUnrev]     = useState(false);
  const [filterEntered, setFilterEntered] = useState('');
  const [search, setSearch]               = useState('');
  // Drawer selection is keyed by stable expense_id (not the row object), so a
  // background data refetch that replaces row objects can't close the drawer
  // or invalidate the detail panel's working copy.
  const [selectedId, setSelectedId]       = useState(null);
  const selected = (data.expenses || []).find((r) => r.expense_id === selectedId) || null;
  const [showManual, setShowManual]       = useState(false);
  const [showCsvImport, setShowCsvImport] = useState(false);

  // Tell the App-level cloud-sync poll when a drawer/modal is open so it pauses
  // instead of re-rendering (and remounting) the Books tree mid-task.
  useEffect(() => { setBooksUiBusy(!!selectedId || showManual || showCsvImport, 'drawer'); }, [selectedId, showManual, showCsvImport]);
  useEffect(() => () => setBooksUiBusy(false, 'drawer'), []);

  // Duplicate detection (2026-10-04): count expenses sharing a vendor+amount+date key.
  const dupCounts = useMemo(() => {
    const m = {};
    (data.expenses || []).forEach((r) => { const k = expenseDupKey(r); if (k) m[k] = (m[k] || 0) + 1; });
    return m;
  }, [data.expenses]);

  const filtered = data.expenses.filter((r) => {
    if (filterCat && r.category !== filterCat) return false;
    if (filterTaxCat) {
      const t = hasExplicitTaxCategory(r) ? getTaxCategory(r) : '';
      if (filterTaxCat === '__missing__' ? t !== '' : t !== filterTaxCat) return false;
    }
    if (filterMonth && String(r.date || '').slice(0, 7) !== filterMonth) return false;
    if (filterQuarter) {
      const d = String(r.date || '');
      const mo = Number(d.slice(5, 7)) || 0;
      if ((d.slice(0, 4) + '-Q' + Math.ceil(mo / 3)) !== filterQuarter) return false;
    }
    if (filterFlagged && (r.flags_computed || []).length === 0) return false;
    if (filterUnrev && String(r.reviewed).toLowerCase() === 'true') return false;
    if (filterEntered && r.entered_by !== filterEntered) return false;
    if (search) {
      const s = search.toLowerCase();
      if (!String(r.vendor || '').toLowerCase().includes(s)
        && !String(r.business_purpose || '').toLowerCase().includes(s)) return false;
    }
    return true;
  }).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const filterStyle = { background:BOOKS.parchment, border:`1px solid ${BOOKS.border}`, borderRadius:6, padding:'6px 10px', fontSize:12, fontFamily:'inherit', color:BOOKS.ink };

  return (
    <div>
      {/* Filter bar */}
      <div style={{ display:'flex', gap:8, marginBottom:12, flexWrap:'wrap', alignItems:'center' }}>
        <input placeholder="Search vendor or purpose…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...filterStyle, minWidth:200 }} />
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} style={filterStyle}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterEntered} onChange={(e) => setFilterEntered(e.target.value)} style={filterStyle}>
          <option value="">All sources</option>
          <option value="ai">AI extracted</option>
          <option value="paul">Paul (manual)</option>
          <option value="husband">Husband (manual)</option>
        </select>
        <label style={{ fontSize:12, color:BOOKS.muted, display:'flex', alignItems:'center', gap:5, cursor:'pointer' }}>
          <input type="checkbox" checked={filterFlagged} onChange={(e) => setFilterFlagged(e.target.checked)} /> Flagged only
        </label>
        <label style={{ fontSize:12, color:BOOKS.muted, display:'flex', alignItems:'center', gap:5, cursor:'pointer' }}>
          <input type="checkbox" checked={filterUnrev} onChange={(e) => setFilterUnrev(e.target.checked)} /> Unreviewed only
        </label>
        <div style={{ flex:1 }} />
        <button onClick={() => setShowCsvImport(true)}
          style={{ background:BOOKS.parchment, color:BOOKS.ink, border:`1px solid ${BOOKS.ink}`, borderRadius:6, padding:'7px 12px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
          ↑ Import CSV
        </button>
        <button onClick={() => setShowManual(true)}
          style={{ background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:6, padding:'7px 12px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
          + Add manually
        </button>
      </div>

      <div style={{ fontSize:12, color:BOOKS.muted, marginBottom:8 }}>
        Showing {filtered.length} of {data.expenses.length} expenses · total {fmtMoney(filtered.reduce((s, r) => s + toUSD(r.amount, r.currency), 0))} USD
      </div>
      {(filterTaxCat || filterMonth || filterQuarter) && (
        <div style={{ marginBottom:10, display:'flex', gap:6, alignItems:'center', fontSize:11, flexWrap:'wrap' }}>
          <span style={{ color:BOOKS.muted }}>drill filter:</span>
          {filterTaxCat && (
            <button onClick={() => setFilterTaxCat('')}
              style={{ background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:99, padding:'2px 10px', fontSize:11, fontWeight:600, color:BOOKS.ink, cursor:'pointer', fontFamily:'inherit' }}>
              {filterTaxCat === '__missing__' ? 'missing tax category' : 'tax: ' + filterTaxCat} ×
            </button>
          )}
          {filterMonth && (
            <button onClick={() => setFilterMonth('')}
              style={{ background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:99, padding:'2px 10px', fontSize:11, fontWeight:600, color:BOOKS.ink, cursor:'pointer', fontFamily:'inherit' }}>
              {filterMonth} ×
            </button>
          )}
          {filterQuarter && (
            <button onClick={() => setFilterQuarter('')}
              style={{ background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:99, padding:'2px 10px', fontSize:11, fontWeight:600, color:BOOKS.ink, cursor:'pointer', fontFamily:'inherit' }}>
              {filterQuarter} ×
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div style={{ border:`1px solid ${BOOKS.border}`, borderRadius:10, overflow:'hidden', overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12, minWidth: isMobile ? 700 : 'auto' }}>
          <thead style={{ background:BOOKS.surface }}>
            <tr style={{ textAlign:'left' }}>
              <th style={thStyle}>Date</th>
              <th style={thStyle}>Vendor</th>
              <th style={{ ...thStyle, textAlign:'right' }}>Amount</th>
              <th style={thStyle}>Category</th>
              <th style={thStyle}>Linked deal</th>
              <th style={thStyle}>Confidence</th>
              <th style={thStyle}>Reviewed</th>
              <th style={thStyle}>Flags</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.expense_id} onClick={() => setSelectedId(r.expense_id)}
                style={{ borderTop:`1px solid ${BOOKS.border}`, cursor:'pointer', background: selectedId === r.expense_id ? BOOKS.surface : 'transparent' }}>
                <td style={tdStyle}>{fmtDate(r.date)}</td>
                <td style={tdStyle}>{r.vendor || <span style={{ color:BOOKS.muted }}>—</span>}{dupCounts[expenseDupKey(r)] > 1 && (
                  <span title="Another expense has the same vendor, amount, and date"
                    style={{ marginLeft:6, fontSize:10, fontWeight:700, color:'#92400E', background:'#FEF3C7', border:'1px solid #FCD34D', borderRadius:99, padding:'1px 7px', whiteSpace:'nowrap' }}>possible duplicate</span>
                )}{linkedVideoCount(r) > 0 && (
                  <span title="Videos linked to this expense"
                    style={{ marginLeft:6, fontSize:10, fontWeight:700, color:'#1E40AF', background:'#EFF6FF', border:'1px solid #BFDBFE', borderRadius:99, padding:'1px 7px', whiteSpace:'nowrap' }}>▶ {linkedVideoCount(r)} video{linkedVideoCount(r) === 1 ? '' : 's'}</span>
                )}{linkedDealCount(r) > 0 && (
                  <span title="Campaigns linked to this expense"
                    style={{ marginLeft:6, fontSize:10, fontWeight:700, color:BOOKS.ink, background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:99, padding:'1px 7px', whiteSpace:'nowrap' }}>◆ {linkedDealCount(r)} campaign{linkedDealCount(r) === 1 ? '' : 's'}</span>
                )}{showInfoFlags && !rowHasReceipt(r) && (
                  <span title="No receipt attached — open the expense to add one"
                    style={missingPillStyle}>no receipt</span>
                )}{showInfoFlags && !rowHasPurpose(r) && (
                  <span title="No business purpose — open the expense to add one"
                    style={missingPillStyle}>no purpose</span>
                )}{showInfoFlags && !hasExplicitTaxCategory(r) && (
                  <span title="No tax category set — pick one in the expense drawer"
                    style={missingPillStyle}>no tax cat</span>
                )}</td>
                <td style={{ ...tdStyle, textAlign:'right', fontVariantNumeric:'tabular-nums', fontWeight:600 }}>{fmtMoney(r.amount, r.currency)}</td>
                <td style={tdStyle}>{r.category || <span style={{ color:BOOKS.muted }}>—</span>}</td>
                <td style={tdStyle}>{linkedDealLabel(r.linked_deal_id, data.deals)}</td>
                <td style={tdStyle}><ConfidenceBadge level={r.extraction_confidence} /></td>
                <td style={tdStyle}>{String(r.reviewed).toLowerCase() === 'true' ? '✓' : '—'}</td>
                <td style={tdStyle}><FlagDots flags={r.flags_computed} /></td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} style={{ textAlign:'center', padding:'40px 0', color:BOOKS.muted, fontSize:13 }}>No expenses match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selected && <ExpenseDetailPanel key={selected.expense_id} row={selected} deals={data.deals} expenses={data.expenses} onClose={() => setSelectedId(null)} reload={reload} showToast={showToast} />}
      {showManual && <ManualExpenseModal deals={data.deals} expenses={data.expenses} onClose={() => setShowManual(false)} reload={reload} showToast={showToast} />}
      {showCsvImport && <CsvImportModal year={year} onClose={() => setShowCsvImport(false)} reload={reload} showToast={showToast} />}
    </div>
  );
}

const thStyle = { padding:'10px 12px', fontWeight:700, fontSize:11, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1px' };
const tdStyle = { padding:'10px 12px', color:BOOKS.ink, verticalAlign:'top' };
// Amber pill for missing-info flags in the drill-down list (no receipt /
// no purpose / no tax category) — cleanup happens in the flow.
const missingPillStyle = { marginLeft:6, fontSize:10, fontWeight:700, color:'#92400E', background:'#FEF3C7', border:'1px solid #FCD34D', borderRadius:99, padding:'1px 7px', whiteSpace:'nowrap' };

function linkedDealLabel(dealId, deals) {
  if (!dealId) return <span style={{ color:'#6E6E6E' }}>—</span>;
  const d = deals.find((x) => x.deal_id === dealId);
  return d ? <span style={{ color:SLATE, fontWeight:600 }}>{d.brand}</span> : <span style={{ color:'#6E6E6E' }}>{dealId.slice(0, 8)}</span>;
}

// Receipt photo attachment (child-3): thumbnail + attach/remove, stored as a
// downscaled data URL in localStorage keyed by expense_id.
function ReceiptPhotoField({ expenseId }) {
  const [photo, setPhoto] = useState(function () { return getReceiptPhoto(expenseId); });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const pick = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    setBusy(true); setErr('');
    attachReceiptPhoto(expenseId, f, (msg) => {
      setBusy(false);
      if (msg) { setErr(msg); return; }
      setPhoto(getReceiptPhoto(expenseId));
    });
  };
  return (
    <div style={{ marginBottom:14 }}>
      <div style={{ fontSize:10, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1.2px', fontWeight:600, marginBottom:6 }}>Receipt photo</div>
      {photo ? (
        <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
          <img src={photo} alt="receipt photo" style={{ width:140, borderRadius:8, border:`1px solid ${BOOKS.border}`, display:'block' }} />
          <button onClick={() => { removeReceiptPhoto(expenseId); setPhoto(null); }}
            style={{ background:'none', color:'#DC2626', border:'1px solid #DC262644', borderRadius:8, padding:'7px 12px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
            Remove photo
          </button>
        </div>
      ) : (
        <label style={{ display:'block', border:`1px dashed ${BOOKS.border}`, borderRadius:8, padding:'14px', textAlign:'center', fontSize:12, color:SLATE, fontWeight:600, cursor: busy ? 'wait' : 'pointer', background:BOOKS.surface }}>
          {busy ? 'processing…' : '+ attach receipt photo'}
          <input type="file" accept="image/*" onChange={pick} disabled={busy} style={{ display:'none' }} />
        </label>
      )}
      {err && <div style={{ fontSize:11, color:'#DC2626', marginTop:6 }}>{err}</div>}
      {!photo && !err && <div style={{ fontSize:10, color:BOOKS.muted, marginTop:4 }}>Stored in this browser only, shrunk to fit. Shows up in the tax CSV as receipt attached.</div>}
    </div>
  );
}

function ExpenseDetailPanel({ row, deals, onClose, reload, showToast, expenses = [] }) {
  const [edit, setEdit] = useState({ ...row });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  // Displayed link lists are derived from the canonical store row on every
  // render; only unsaved taps live locally as deltas (see useStoreDerivedList).
  const vidLinks = useStoreDerivedList((v) => parseLinkedVideos({ linked_videos: v }), row.linked_videos, (v) => v.platform + ':' + v.video_id);
  const linkedVids = vidLinks.displayed;
  const [pickerOpen, setPickerOpen] = useState(false);
  const [catPosts, setCatPosts] = useState(null); // null = not yet loaded
  const [catLoading, setCatLoading] = useState(false);
  const [catFailed, setCatFailed] = useState(false);
  const [vidSearch, setVidSearch] = useState('');
  // Linked campaigns (deals): snapshot JSON column `linked_deals`, same
  // tap-to-link pattern as videos. The drawer re-resolves each snapshot
  // against the live deals prop for current stage/amount/invoice info.
  const dealLinks = useStoreDerivedList((v) => parseLinkedDeals({ linked_deals: v }), row.linked_deals, (x) => x.deal_id);
  const linkedDeals = dealLinks.displayed;
  const [dealPickerOpen, setDealPickerOpen] = useState(false);
  const [dealSearch, setDealSearch] = useState('');
  // Campaign profitability drill-down (opens DealProfitPanel for a linked deal).
  const [profitDealId, setProfitDealId] = useState(null);
  // Two-step unlink (2026-10-04, fix round 7): a single tap only ARMS the
  // button ("confirm unlink"); only a deliberate second tap writes the
  // unlink delta. A stray/ghost tap can never silently stage an unlink that
  // a later unrelated Save would persist (data-loss vector).
  const [confirmUnlinkDeal, setConfirmUnlinkDeal] = useState(null);
  const [confirmUnlinkVideo, setConfirmUnlinkVideo] = useState(null);

  // Lazy-load his posted-video catalog for the tap-to-link picker.
  // catalog-data is a public discovery action (same call the catalog UI makes).
  async function loadCatalogForPicker() {
    if (catPosts !== null || catLoading) return;
    setCatLoading(true);
    try {
      const r = await fetch(`/api/sync?action=catalog-data&t=${Date.now()}`, { cache: 'no-store' });
      const j = await r.json();
      if (j.ok) setCatPosts(j.catalog.posts || []);
      else { setCatPosts([]); setCatFailed(true); }
    } catch { setCatPosts([]); setCatFailed(true); }
    setCatLoading(false);
  }

  function addVideo(p) {
    vidLinks.add({
      platform: p.platform,
      video_id: p.postId,
      url: p.url || '',
      title: (p.text || '').slice(0, 200),
      thumbnail: p.thumbnail || '',
      linked_at: new Date().toISOString(),
    });
  }
  function removeVideo(v) {
    vidLinks.remove(v.platform + ':' + v.video_id);
  }

  function addDeal(d) {
    dealLinks.add({
      deal_id: d.deal_id,
      brand: d.brand || '',
      deal_value: Number(d.deal_value) || 0,
      status: d.status || '',
      platform: d.platform || '',
      linked_at: new Date().toISOString(),
    });
  }
  function removeDeal(x) {
    dealLinks.remove(x.deal_id);
  }
  // Live deal lookup: snapshots carry the stage/amount at link time, but the
  // drawer shows the CURRENT stage, amount, and invoice/payment info from the
  // deals store.
  const liveDeal = (id) => (deals || []).find((d) => d.deal_id === id) || null;
  // Deal for the profitability drill-down: live store row, or the link-time
  // snapshot if the deal no longer exists.
  const profitDeal = profitDealId
    ? (liveDeal(profitDealId) || (() => {
        const s = linkedDeals.find((x) => x.deal_id === profitDealId) || {};
        return { deal_id: profitDealId, brand: s.brand || '', deal_value: s.deal_value || 0, status: s.status || '', platform: s.platform || '', month: '' };
      })())
    : null;

  // Deal picker results: free-text search over brand/status/platform,
  // biggest campaigns first (the expense is most likely tied to a major deal).
  const dealPickerResults = (() => {
    const q = dealSearch.trim().toLowerCase();
    return (deals || [])
      .filter((d) => !q
        || String(d.brand || '').toLowerCase().includes(q)
        || String(d.status || '').toLowerCase().includes(q)
        || String(d.platform || '').toLowerCase().includes(q))
      .sort((a, b) => (Number(b.deal_value) || 0) - (Number(a.deal_value) || 0))
      .slice(0, 40);
  })();

  // Smart link suggestions: rank unlinked deals by (1) the expense date
  // falling inside the deal's shoot window, (2) the deal month matching the
  // expense month, (3) brand keywords in the expense vendor/purpose/notes,
  // (4) brand keywords in the titles of videos already linked to this
  // expense. Top 3 surface above the list so linking is usually one tap.
  const dealSuggestions = (() => {
    const expDate = String(edit.date || '').slice(0, 10);
    const expYM = expDate.slice(0, 7);
    const hay = [edit.vendor, edit.business_purpose, edit.notes].filter(Boolean).join(' ').toLowerCase();
    const vidText = linkedVids.map((v) => v.title || '').join(' ').toLowerCase();
    const unlinked = (deals || []).filter((d) => !linkedDeals.some((x) => x.deal_id === d.deal_id));
    const byValue = (a, b) => (Number(b.deal_value) || 0) - (Number(a.deal_value) || 0);
    const scored = unlinked
      .map((d) => {
        let s = 0;
        const ss = String(d.shoot_start_date || '').slice(0, 10);
        const se = String(d.shoot_end_date || '').slice(0, 10);
        if (expDate && ss && se && expDate >= ss && expDate <= se) s += 3;
        const dm = d.month ? dealYearMonth(d.month, 0) : null;
        if (dm && expYM && dm.y === Number(expYM.slice(0, 4)) && dm.m === Number(expYM.slice(5, 7)) - 1) s += 2;
        const tokens = String(d.brand || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
        if (tokens.some((t) => hay.includes(t))) s += 2;
        if (tokens.some((t) => vidText.includes(t))) s += 2;
        return { d, s };
      })
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || byValue(a.d, b.d))
      .slice(0, 3)
      .map((x) => x.d);
    if (scored.length > 0) return scored;
    // Best-effort fallback: nothing scored (e.g. deals have no shoot dates
    // set and no month/keyword overlap with this expense). Surface the 3
    // biggest unlinked campaigns so the labeled suggestions section always
    // renders and one-tap linking stays available.
    return unlinked.slice().sort(byValue).slice(0, 3);
  })();

  // One picker row renderer shared by the suggestions and the full list.
  const dealRow = (d, already, keyPrefix) => (
    <div key={(keyPrefix || '') + d.deal_id}
      onClick={() => { if (!already) addDeal(d); }}
      style={{ display:'flex', alignItems:'center', gap:8, padding:6, borderRadius:6, cursor:already ? 'default' : 'pointer', opacity:already ? 0.55 : 1 }}
      onMouseEnter={(e) => { if (!already) e.currentTarget.style.background = BOOKS.parchment; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:11, fontWeight:600, color:BOOKS.ink, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{d.brand || '(untitled)'}</div>
        <div style={{ fontSize:10, color:BOOKS.muted }}>{d.status || '—'}{d.deal_value ? ' · ' + fmtMoney(d.deal_value) : ''}{d.platform ? ' · ' + d.platform : ''}</div>
      </div>
      {already
        ? <span style={{ fontSize:11, fontWeight:700, color:BOOKS.muted, flexShrink:0 }}>linked ✓</span>
        : <button type="button" aria-label="link this campaign"
            onClick={(e) => { e.stopPropagation(); addDeal(d); }}
            style={{ background:'none', border:'none', padding:0, margin:0, fontSize:11, fontWeight:700, color:SLATE, flexShrink:0, cursor:'pointer', fontFamily:'inherit' }}>
            + link
          </button>}
    </div>
  );

  // Picker ranking (Paul, 2026-10-04): keyword/caption matching is PRIMARY.
  // His videos often post days/weeks after the trip (editing lag — e.g. Japan
  // videos made after return), so date-proximity-only ranking buries the right
  // videos (it also hid every YouTube result behind the top-40 cutoff).
  // Scoring: (1) keyword hits — tokens from vendor + purpose + notes + category
  // matched against caption/title text; (2) date secondary — videos posted
  // within ~90 days after the expense date (up to 7 days before for teasers),
  // nearer = higher. The free-text search box still filters as before.
  const pickerResults = (() => {
    if (!catPosts) return [];
    const q = vidSearch.trim().toLowerCase();
    const hay = [edit.vendor, edit.business_purpose, edit.notes, edit.category]
      .filter(Boolean).join(' ').toLowerCase();
    const stop = new Set(['the','and','for','with','from','your','you','our','this','that','was','were','are','has','have','had','will','would','can','not','but','what','when','where','who','how','all','any','out','off','via','per']);
    const keywords = [...new Set(hay.split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !stop.has(w)))];
    const expDate = edit.date ? new Date(edit.date + 'T12:00:00') : null;
    const WIN_BEFORE = 7, WIN_AFTER = 90;
    function scoreVideo(p) {
      const text = (p.text || '').toLowerCase();
      let kw = 0;
      for (const k of keywords) if (text.includes(k)) kw += 1;
      let dateScore = 0;
      if (expDate && p.date) {
        const daysAfter = (new Date(p.date).getTime() - expDate.getTime()) / 86400000;
        if (daysAfter >= -WIN_BEFORE && daysAfter <= WIN_AFTER) dateScore = 1 - Math.min(1, Math.abs(daysAfter) / WIN_AFTER);
      }
      return { kw, dateScore };
    }
    return catPosts
      .filter((p) => !q || (p.text || '').toLowerCase().includes(q))
      .map((p) => ({ p, ...scoreVideo(p) }))
      .sort((a, b) => (b.kw - a.kw) || (b.dateScore - a.dateScore))
      .slice(0, 40);
  })();

  const doDelete = async () => {
    setDeleting(true);
    try {
      await booksApi('delete-expense', { method:'POST', body: { expense_id: row.expense_id } });
      showToast && showToast('Deleted');
      reload(); onClose();
    } catch (e) { alert('Delete failed: ' + e.message); }
    setDeleting(false);
  };

  const save = async () => {
    setSaving(true);
    try {
      const patch = {};
      ['date','vendor','amount','currency','category','tax_category','tax_description','business_purpose','payment_method',
       'linked_deal_id','linked_deal_id_2','reviewed','notes'].forEach((k) => { patch[k] = edit[k] ?? ''; });
      patch.linked_videos = JSON.stringify(linkedVids);
      patch.linked_deals = JSON.stringify(linkedDeals);
      await booksApi('update-expense', { method:'POST', body: { expense_id: row.expense_id, patch, confirm_vendor_category: edit.category !== row.category_auto } });
      // The tax tag now also persists to the sheet (tax_category column);
      // keep the local copy as a fallback. Log a
      // review only on the transition from unreviewed to reviewed.
      persistTaxCategory(row.expense_id, edit.tax_category || getTaxCategory(row));
      if (String(edit.reviewed).toLowerCase() === 'true' && String(row.reviewed).toLowerCase() !== 'true') {
        appendReviewLog({ ...row, ...edit });
      }
      showToast && showToast('Saved');
      vidLinks.clearDeltas();
      dealLinks.clearDeltas();
      reload(); onClose();
    } catch (e) { alert('Save failed: ' + e.message); }
    setSaving(false);
  };

  const inputStyle = { background:BOOKS.parchment, border:`1px solid ${BOOKS.border}`, borderRadius:6, padding:'6px 10px', fontSize:12, fontFamily:'inherit', color:BOOKS.ink, width:'100%' };

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', zIndex:200, display:'flex', justifyContent:'flex-end' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width:'min(540px, 100vw)', height:'100%', background:BOOKS.parchment, padding:24, overflowY:'auto', boxShadow:'-4px 0 16px rgba(42,74,94,0.10)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 }}>
          <div>
            <div style={{ fontSize:18, fontWeight:800, color:BOOKS.ink }}>Expense detail</div>
            <div style={{ fontSize:10, color:BOOKS.muted, fontFamily:'monospace' }}>{row.expense_id}</div>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', fontSize:20, cursor:'pointer', color:BOOKS.muted }}>×</button>
        </div>

        {row.receipt_url && (
          <div style={{ marginBottom:14 }}>
            <a href={row.receipt_url} target="_blank" rel="noreferrer"
              style={{ display:'block', padding:'10px 14px', background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:8, color:SLATE, fontSize:12, fontWeight:600, textDecoration:'none' }}>
              View receipt in Drive ↗
            </a>
          </div>
        )}

        <ReceiptPhotoField expenseId={row.expense_id} />

        <div style={{ display:'grid', gap:12 }}>
          <Field label="Date"><input type="date" style={inputStyle} value={edit.date || ''} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></Field>
          <Field label="Vendor"><input style={inputStyle} value={edit.vendor || ''} onChange={(e) => setEdit({ ...edit, vendor: e.target.value })} /></Field>
          <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:8 }}>
            <Field label="Amount"><input type="number" step="0.01" style={inputStyle} value={edit.amount || ''} onChange={(e) => setEdit({ ...edit, amount: e.target.value })} /></Field>
            <Field label="Currency">
            <select style={inputStyle} value={String(edit.currency || 'USD').toUpperCase()} onChange={(e) => setEdit({ ...edit, currency: e.target.value })}>
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          </div>
          <Field label="Category">
            <select style={inputStyle} value={edit.category || ''} onChange={(e) => {
              const c = e.target.value;
              const prevSug = suggestTaxCategory(edit.category);
              // Re-suggest the tax tag only if the user hasn't overridden it
              setEdit({ ...edit, category: c, tax_category: (!edit.tax_category || edit.tax_category === prevSug) ? suggestTaxCategory(c) : edit.tax_category });
            }}>
              <option value="">— pick —</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Tax category">
            <select style={inputStyle} value={edit.tax_category || getTaxCategory(row)}
              onChange={(e) => setEdit({ ...edit, tax_category: e.target.value })}>
              {TAX_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Tax description">
            <input style={inputStyle} value={edit.tax_description ?? row.tax_description ?? ''}
              placeholder="short description for the cpa"
              onChange={(e) => setEdit({ ...edit, tax_description: e.target.value })} />
          </Field>
          <Field label="Business purpose">
            <textarea style={{ ...inputStyle, minHeight:60, fontFamily:'inherit' }} value={edit.business_purpose || ''} onChange={(e) => setEdit({ ...edit, business_purpose: e.target.value })} />
          </Field>
          <Field label="Linked deal (primary)">
            <select style={inputStyle} value={edit.linked_deal_id || ''} onChange={(e) => setEdit({ ...edit, linked_deal_id: e.target.value })}>
              <option value="">— No link —</option>
              {deals.map((d) => <option key={d.deal_id} value={d.deal_id}>{d.brand} ({d.status})</option>)}
            </select>
          </Field>
          <Field label="Linked deal (secondary)">
            <select style={inputStyle} value={edit.linked_deal_id_2 || ''} onChange={(e) => setEdit({ ...edit, linked_deal_id_2: e.target.value })}>
              <option value="">— No second link —</option>
              {deals.map((d) => <option key={d.deal_id} value={d.deal_id}>{d.brand} ({d.status})</option>)}
            </select>
          </Field>
          <Field plain label={`Linked videos${linkedVids.length ? ` (${linkedVids.length})` : ''}`}>
            <div>
              {linkedVids.map((v) => (
                <div key={v.platform + ':' + v.video_id}
                  style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6, background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:6 }}>
                  {v.thumbnail ? <img src={v.thumbnail} alt="" style={{ width:44, height:44, objectFit:'cover', borderRadius:6, flexShrink:0 }} /> : null}
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:11, fontWeight:600, color:BOOKS.ink, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{v.title || '(untitled)'}</div>
                    <div style={{ fontSize:10, color:BOOKS.muted }}>{v.platform}</div>
                  </div>
                  {v.url ? <a href={v.url} target="_blank" rel="noreferrer" style={{ fontSize:11, color:SLATE, flexShrink:0 }}>open ↗</a> : null}
                  {/* explicit "unlink" label (not ×): the × glyph was too easy
                      to confuse with the drawer's close ×, and a mistap silently
                      unlinks (2026-10-04). */}
                  <button type="button" onClick={() => { const k = v.platform + ':' + v.video_id; if (confirmUnlinkVideo === k) { removeVideo(v); setConfirmUnlinkVideo(null); } else { setConfirmUnlinkVideo(k); } }} title="unlink video"
                    style={{ background:'none', border:'none', fontSize:11, fontWeight:600, cursor:'pointer', color:confirmUnlinkVideo === (v.platform + ':' + v.video_id) ? '#DC2626' : BOOKS.muted, flexShrink:0, padding:'6px 8px', fontFamily:'inherit' }}>{confirmUnlinkVideo === (v.platform + ':' + v.video_id) ? 'confirm unlink' : 'unlink'}</button>
                </div>
              ))}
              {!pickerOpen ? (
                <button onClick={() => { setPickerOpen(true); loadCatalogForPicker(); }}
                  style={{ background:BOOKS.surface, color:BOOKS.ink, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'8px 14px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                  link videos
                </button>
              ) : (
                <div style={{ border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:8, marginTop:4, background:BOOKS.surface }}>
                  <input aria-label="search videos" placeholder="search your videos…" value={vidSearch} onChange={(e) => setVidSearch(e.target.value)}
                    style={{ ...inputStyle, marginBottom:8 }} />
                  {catLoading && <div style={{ fontSize:12, color:BOOKS.muted, padding:'8px 0' }}>loading videos…</div>}
                  {catFailed && <div style={{ fontSize:12, color:BOOKS.muted, padding:'8px 0' }}>couldn't load videos right now.</div>}
                  {catPosts && catPosts.length === 0 && !catFailed && !catLoading && (
                    <div style={{ fontSize:12, color:BOOKS.muted, padding:'8px 0' }}>no videos found.</div>
                  )}
                  <div style={{ maxHeight:260, overflowY:'auto' }}>
                    {pickerResults.map(({ p }) => {
                      const already = linkedVids.some((v) => v.platform === p.platform && v.video_id === p.postId);
                      return (
                        <div key={p.key || (p.platform + ':' + p.postId)}
                          onClick={() => { if (!already) addVideo(p); }}
                          style={{ display:'flex', alignItems:'center', gap:8, padding:6, borderRadius:6, cursor:already ? 'default' : 'pointer', opacity:already ? 0.55 : 1 }}
                          onMouseEnter={(e) => { if (!already) e.currentTarget.style.background = BOOKS.parchment; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                          {p.thumbnail ? <img src={p.thumbnail} alt="" style={{ width:40, height:40, objectFit:'cover', borderRadius:6, flexShrink:0 }} /> : null}
                          <div style={{ flex:1, minWidth:0 }}>
                            <div style={{ fontSize:11, fontWeight:600, color:BOOKS.ink, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{(p.text || '').slice(0, 80) || '(untitled)'}</div>
                            <div style={{ fontSize:10, color:BOOKS.muted }}>{p.platform}{p.date ? ' · ' + String(p.date).slice(0, 10) : ''}</div>
                          </div>
                          {already
                            ? <span style={{ fontSize:11, fontWeight:700, color:BOOKS.muted, flexShrink:0 }}>linked ✓</span>
                            : <button type="button" aria-label="link this video"
                                onClick={(e) => { e.stopPropagation(); addVideo(p); }}
                                style={{ background:'none', border:'none', padding:0, margin:0, fontSize:11, fontWeight:700, color:SLATE, flexShrink:0, cursor:'pointer', fontFamily:'inherit' }}>
                                + link
                              </button>}
                        </div>
                      );
                    })}
                  </div>
                  <button onClick={() => setPickerOpen(false)}
                    style={{ marginTop:8, background:'none', border:'none', fontSize:12, color:BOOKS.muted, cursor:'pointer', fontFamily:'inherit' }}>
                    done
                  </button>
                </div>
              )}
            </div>
          </Field>
          <Field plain label={`Linked campaigns${linkedDeals.length ? ` (${linkedDeals.length})` : ''}`}>
            <div>
              {linkedDeals.map((x) => {
                const live = liveDeal(x.deal_id) || {};
                const status = live.status || x.status || '—';
                const amount = (live.deal_value != null && live.deal_value !== '') ? live.deal_value : x.deal_value;
                const platform = live.platform || x.platform || '';
                return (
                  <div key={x.deal_id}
                    style={{ marginBottom:6, background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'12px 14px' }}>
                    {/* minHeight keeps the whole row comfortably tappable (2026-10-04: tap target felt narrow) */}
                    <div style={{ display:'flex', alignItems:'center', gap:8, minHeight:40 }}>
                      {/* panel-opening tap target is the text block ONLY. the unlink
                          control lives on its own action row below the card
                          content, outside this block's subtree entirely, so a
                          text tap can never reach the unlink handler and an
                          unlink tap can never open the panel. opening the panel
                          also disarms any armed unlink: opening it is never an
                          intent to unlink. */}
                      <div onClick={() => { if (live.deal_id) { setConfirmUnlinkDeal(null); setProfitDealId(x.deal_id); } }}
                        title={live.deal_id ? 'view campaign profit' : undefined}
                        style={{ flex:1, minWidth:0, cursor: live.deal_id ? 'pointer' : 'default' }}>
                        <div style={{ fontSize:12, fontWeight:700, color:BOOKS.ink, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{live.brand || x.brand || '(untitled campaign)'}</div>
                        <div style={{ fontSize:10, color:BOOKS.muted }}>{status}{amount ? ' · ' + fmtMoney(amount) : ''}{platform ? ' · ' + platform : ''}</div>
                      </div>
                      {live.invoice_url ? <a href={live.invoice_url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} style={{ fontSize:11, color:SLATE, flexShrink:0 }}>invoice ↗</a> : null}
                    </div>
                    {(live.paid_date || live.deliverable_url || status === 'Paid') && (
                      <div style={{ fontSize:10, color:BOOKS.muted, marginTop:4 }}>
                        {live.paid_date ? 'paid ' + live.paid_date : 'not paid yet'}
                        {live.deliverable_url ? <>{' · '}<a href={live.deliverable_url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} style={{ color:SLATE }}>deliverable ↗</a></> : null}
                      </div>
                    )}
                    {/* unlink lives on its own full-width action row BELOW the row
                        content, outside the panel-opening text block's subtree
                        entirely (2026-10-04: inline edge-button taps kept arming
                        unlink alongside panel opens in real Chromium, so the
                        control is physically separated). a tap on the row text
                        can never reach this button — different subtree, no shared
                        clickable ancestor — and a tap here can never open the
                        panel: no panel opener exists in its ancestor chain.
                        two-step arm/confirm preserved; stopPropagation kept as
                        belt-and-suspenders. */}
                    <div style={{ marginTop:14, paddingTop:10, borderTop:`1px dashed ${BOOKS.border}` }}>
                      {/* 2026-10-04 fix round 10: real-Chromium re-QA showed taps
                          aimed at the row text landing on this full-width button
                          (only ~12px separated them). the dead zone between the
                          text block and the button hit area is now ~24px, so a
                          near-miss tap lands on dead space instead of arming
                          unlink. the button hit area itself is unchanged and does
                          not extend above its visual row (no negative margins). */}
                      <button type="button" aria-label="unlink campaign"
                        onClick={(e) => { e.stopPropagation(); if (confirmUnlinkDeal === x.deal_id) { removeDeal(x); setConfirmUnlinkDeal(null); } else { setConfirmUnlinkDeal(x.deal_id); } }} title="unlink campaign"
                        style={{ display:'block', width:'100%', background:'none', border:'none', fontSize:11, fontWeight:600, cursor:'pointer', textAlign:'right', color:confirmUnlinkDeal === x.deal_id ? '#DC2626' : BOOKS.muted, padding:'8px 4px', fontFamily:'inherit' }}>{confirmUnlinkDeal === x.deal_id ? 'confirm unlink' : 'unlink campaign'}</button>
                    </div>
                  </div>
                );
              })}
              {!dealPickerOpen ? (
                <button onClick={() => setDealPickerOpen(true)}
                  style={{ background:BOOKS.surface, color:BOOKS.ink, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'8px 14px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                  link campaigns
                </button>
              ) : (
                <div style={{ border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:8, marginTop:4, background:BOOKS.surface }}>
                  <input aria-label="search campaigns" placeholder="search campaigns…" value={dealSearch} onChange={(e) => setDealSearch(e.target.value)}
                    style={{ ...inputStyle, marginBottom:8 }} />
                  {dealSuggestions.length > 0 && (
                    <div style={{ marginBottom:8 }}>
                      <div style={{ fontSize:10, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1px', fontWeight:700, marginBottom:4 }}>suggested</div>
                      {dealSuggestions.map((d) => dealRow(d, false, 'sug-'))}
                    </div>
                  )}
                  {(deals || []).length === 0 && (
                    <div style={{ fontSize:12, color:BOOKS.muted, padding:'8px 0' }}>no campaigns found.</div>
                  )}
                  <div style={{ maxHeight:260, overflowY:'auto' }}>
                    {dealPickerResults.map((d) => dealRow(d, linkedDeals.some((x) => x.deal_id === d.deal_id)))}
                  </div>
                  <button onClick={() => setDealPickerOpen(false)}
                    style={{ marginTop:8, background:'none', border:'none', fontSize:12, color:BOOKS.muted, cursor:'pointer', fontFamily:'inherit' }}>
                    done
                  </button>
                </div>
              )}
            </div>
          </Field>
          <Field label="Payment method">
            <select style={inputStyle}
              value={PAYMENT_METHODS.includes(edit.payment_method) ? (edit.payment_method || '') : (edit.payment_method ? '__raw__' : '')}
              onChange={(e) => setEdit({ ...edit, payment_method: e.target.value === '__raw__' ? edit.payment_method : e.target.value })}>
              <option value="">— Select —</option>
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              {!PAYMENT_METHODS.includes(edit.payment_method) && edit.payment_method
                ? <option value="__raw__">{edit.payment_method} (unmapped)</option> : null}
            </select>
          </Field>
          <Field label="Notes">
            <textarea style={{ ...inputStyle, minHeight:50, fontFamily:'inherit' }} value={edit.notes || ''} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} />
          </Field>
          <label style={{ display:'flex', alignItems:'center', gap:8, fontSize:12, color:BOOKS.ink, cursor:'pointer' }}>
            <input type="checkbox" checked={String(edit.reviewed).toLowerCase() === 'true'} onChange={(e) => setEdit({ ...edit, reviewed: e.target.checked ? 'TRUE' : 'FALSE' })} />
            Mark reviewed
          </label>
        </div>

        {(dealLinks.hasPending || vidLinks.hasPending) && (
          <div style={{ marginTop:16, fontSize:11, fontWeight:700, color:'#B45309', background:'#FEF3C7', border:'1px solid #F59E0B55', borderRadius:8, padding:'8px 12px' }}>
            link changes not saved yet — save to keep them, or close without saving to discard.
          </div>
        )}
        <div style={{ marginTop:20, display:'flex', gap:8 }}>
          <button onClick={save} disabled={saving}            style={{ flex:1, background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'10px', fontSize:13, fontWeight:700, cursor:saving?'wait':'pointer', fontFamily:'inherit', opacity:saving?0.6:1 }}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          <button onClick={onClose}
            style={{ background:BOOKS.surface, color:BOOKS.ink, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'10px 16px', fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>
            Cancel
          </button>
        </div>

        <div style={{ marginTop:24, borderTop:`1px solid ${BOOKS.border}`, paddingTop:16 }}>
          {!confirmDelete ? (
            <button onClick={() => setConfirmDelete(true)}
              style={{ background:'none', border:'1px solid #DC262644', color:'#DC2626', borderRadius:8, padding:'8px 14px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
              Delete expense
            </button>
          ) : (
            <div>
              <div style={{ fontSize:12, color:'#DC2626', fontWeight:700, marginBottom:8 }}>Delete this expense? This cannot be undone.</div>
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={doDelete} disabled={deleting}
                  style={{ background:'#DC2626', color:'#FFFFFF', border:'none', borderRadius:8, padding:'8px 14px', fontSize:12, fontWeight:700, cursor:deleting?'wait':'pointer', fontFamily:'inherit', opacity:deleting?0.6:1 }}>
                  {deleting ? 'Deleting…' : 'Yes, delete'}
                </button>
                <button onClick={() => setConfirmDelete(false)}
                  style={{ background:BOOKS.surface, color:BOOKS.ink, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'8px 14px', fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>
                  Keep
                </button>
              </div>
            </div>
          )}
        </div>

        {row.extracted_text && (
          <details style={{ marginTop:18, fontSize:11, color:BOOKS.muted }}>
            <summary style={{ cursor:'pointer', fontWeight:600 }}>Raw OCR text (debug)</summary>
            <pre style={{ marginTop:8, whiteSpace:'pre-wrap', maxHeight:200, overflow:'auto', background:BOOKS.surface, padding:10, borderRadius:6 }}>{row.extracted_text}</pre>
          </details>
        )}
        {profitDeal && (
          <DealProfitPanel deal={profitDeal} expenses={expenses} deals={deals} sourceExpenseId={row.expense_id}
            onClose={() => { setConfirmUnlinkDeal(null); setConfirmUnlinkVideo(null); setProfitDealId(null); }} reload={reload} showToast={showToast} />
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DealProfitPanel — campaign profitability view: the drill-down in the other
// direction. For one deal/campaign it shows every linked expense (new
// linked_deals JSON + legacy linked/auto fields, so nothing linked the old
// way is missed), every video linked to those expenses, total spend against
// the deal amount, and profit at a glance. Tapping an expense opens the
// regular expense drawer nested on top; tapping a linked campaign inside an
// expense drawer opens this panel — the two drill directions connect.
// ─────────────────────────────────────────────────────────────────────────────
function DealProfitPanel({ deal, expenses, deals, onClose, reload, showToast, sourceExpenseId = null }) {
  const [selectedId, setSelectedId] = useState(null);
  useEffect(() => { setBooksUiBusy(true, 'profit-drawer'); return () => setBooksUiBusy(false, 'profit-drawer'); }, []);
  const linked = useMemo(() => expensesForDeal(expenses, deal.deal_id), [expenses, deal]);
  const totalSpend = linked.reduce((s, r) => s + toUSD(r.amount, r.currency), 0);
  const value = dealAmount(deal.deal_value);
  const profit = value - totalSpend;
  const vids = useMemo(() => {
    const seen = new Set();
    const out = [];
    linked.forEach((r) => parseLinkedVideos(r).forEach((v) => {
      const k = v.platform + ':' + v.video_id;
      if (!seen.has(k)) { seen.add(k); out.push(v); }
    }));
    return out;
  }, [linked]);
  const selected = (expenses || []).find((r) => r.expense_id === selectedId) || null;
  const status = canonStage(deal.status);
  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', zIndex:210, display:'flex', justifyContent:'flex-end' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width:'min(540px, 100vw)', height:'100%', background:BOOKS.parchment, padding:24, overflowY:'auto', boxShadow:'-4px 0 16px rgba(42,74,94,0.10)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 }}>
          <div>
            <div style={{ fontSize:10, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700, marginBottom:4 }}>campaign profit</div>
            <div style={{ fontSize:18, fontWeight:800, color:BOOKS.ink }}>{deal.brand || '(untitled campaign)'}</div>
            <div style={{ fontSize:11, color:BOOKS.muted, marginTop:4 }}>
              {status}{deal.platform ? ' · ' + deal.platform : ''}{deal.month ? ' · ' + deal.month : ''}
            </div>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', fontSize:20, cursor:'pointer', color:BOOKS.muted }}>×</button>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:18 }}>
          <KpiCard label="deal amount" value={fmtMoney(value)} tone="ink" />
          <KpiCard label="total spend" value={fmtMoney(totalSpend)} tone="ink" hint={`${linked.length} expense${linked.length === 1 ? '' : 's'}`} />
          <KpiCard label="profit" value={fmtMoney(profit)} tone={profit >= 0 ? 'green' : 'red'}
            hint={value ? Math.round((profit / value) * 100) + '% margin' : 'gifted / no amount'} />
        </div>

        <div style={{ fontSize:10, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1.2px', fontWeight:600, marginBottom:8 }}>
          linked expenses ({linked.length})
        </div>
        {linked.length === 0 && (
          <div style={{ fontSize:12, color:BOOKS.muted, marginBottom:16 }}>no expenses linked to this campaign yet — link them from any expense drawer.</div>
        )}
        <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:18 }}>
          {linked.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map((r) => (
            <div key={r.expense_id} onClick={() => {
              // (2026-10-04, fix round 7): when this panel was opened from an
              // expense drawer, tapping the SAME expense just returns to that
              // drawer instead of stacking a redundant third-layer nested
              // drawer of the identical expense.
              if (sourceExpenseId && r.expense_id === sourceExpenseId) { onClose(); }
              else { setSelectedId(r.expense_id); }
            }}
              style={{ display:'flex', alignItems:'center', gap:8, background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'8px 12px', cursor:'pointer' }}>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:12, fontWeight:600, color:BOOKS.ink, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.vendor || '—'}</div>
                <div style={{ fontSize:10, color:BOOKS.muted }}>{fmtDate(r.date)}{r.category ? ' · ' + r.category : ''}</div>
              </div>
              <div style={{ fontSize:12, fontWeight:700, color:BOOKS.ink, fontVariantNumeric:'tabular-nums', flexShrink:0 }}>{fmtMoney(r.amount, r.currency)}</div>
            </div>
          ))}
        </div>

        <div style={{ fontSize:10, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1.2px', fontWeight:600, marginBottom:8 }}>
          linked videos ({vids.length})
        </div>
        {vids.length === 0 && (
          <div style={{ fontSize:12, color:BOOKS.muted }}>no videos linked to these expenses yet.</div>
        )}
        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
          {vids.map((v) => (
            <div key={v.platform + ':' + v.video_id}
              style={{ display:'flex', alignItems:'center', gap:8, background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:6 }}>
              {v.thumbnail ? <img src={v.thumbnail} alt="" style={{ width:44, height:44, objectFit:'cover', borderRadius:6, flexShrink:0 }} /> : null}
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:11, fontWeight:600, color:BOOKS.ink, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{v.title || '(untitled)'}</div>
                <div style={{ fontSize:10, color:BOOKS.muted }}>{v.platform}</div>
              </div>
              {v.url ? <a href={v.url} target="_blank" rel="noreferrer" style={{ fontSize:11, color:SLATE, flexShrink:0 }}>open ↗</a> : null}
            </div>
          ))}
        </div>
      </div>
      {selected && <ExpenseDetailPanel key={selected.expense_id} row={selected} deals={deals} expenses={expenses} onClose={() => setSelectedId(null)} reload={reload} showToast={showToast} />}
    </div>
  );
}

function ManualExpenseModal({ deals, expenses, onClose, reload, showToast }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    vendor: '', amount: '', currency: 'USD', category: 'Other',
    business_purpose: '', payment_method: '', linked_deal_id: '', notes: '',
    entered_by: 'paul', tax_category: 'other', tax_description: '',
  });
  const [saving, setSaving] = useState(false);
  // Duplicate detection state: null = not checked yet; array = checked, non-empty
  // means a vendor+amount+date twin exists and the user must confirm to proceed.
  const [dupMatches, setDupMatches] = useState(null);
  const [dupConfirmed, setDupConfirmed] = useState(false);

  const save = async () => {
    if (!form.vendor || !form.amount || !form.date) { alert('Vendor, amount, and date are required.'); return; }
    // Duplicate check against existing expenses (vendor + amount + date).
    if (!dupConfirmed) {
      const key = expenseDupKey({ vendor: form.vendor, amount: form.amount, date: form.date });
      const matches = key ? (expenses || []).filter((r) => expenseDupKey(r) === key) : [];
      if (matches.length > 0) { setDupMatches(matches); return; }
    }
    setSaving(true);
    try {
      const j = await booksApi('manual-expense', { method:'POST', body: form });
      // Manual entries land reviewed=TRUE, so they join the review history.
      // The tax tag is stored locally keyed by the new expense_id.
      if (j && j.expense_id) {
        persistTaxCategory(j.expense_id, form.tax_category);
        appendReviewLog({ expense_id: j.expense_id, vendor: form.vendor, amount: form.amount, date: form.date });
      }
      showToast && showToast('Added');
      setDupConfirmed(false); setDupMatches(null);
      reload(); onClose();
    } catch (e) { alert('Save failed: ' + e.message); }
    setSaving(false);
  };

  const inputStyle = { background:BOOKS.parchment, border:`1px solid ${BOOKS.border}`, borderRadius:6, padding:'7px 10px', fontSize:12, fontFamily:'inherit', color:BOOKS.ink, width:'100%' };

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background:BOOKS.parchment, borderRadius:14, padding:24, width:'min(480px, 100%)', maxHeight:'90vh', overflowY:'auto' }}>
        <div style={{ fontSize:16, fontWeight:800, color:BOOKS.ink, marginBottom:16 }}>Add expense manually</div>
        <div style={{ display:'grid', gap:10 }}>
          <Field label="Vendor"><input style={inputStyle} value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} /></Field>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8 }}>
            <Field label="Date"><input type="date" style={inputStyle} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Amount"><input type="number" step="0.01" style={inputStyle} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
            <Field label="Currency">
              <select style={inputStyle} value={form.currency || 'USD'} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
                {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Category">
            <select style={inputStyle} value={form.category} onChange={(e) => {
              const c = e.target.value;
              const prevSug = suggestTaxCategory(form.category);
              setForm({ ...form, category: c, tax_category: (!form.tax_category || form.tax_category === prevSug) ? suggestTaxCategory(c) : form.tax_category });
            }}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Tax category">
            <select style={inputStyle} value={form.tax_category || 'other'} onChange={(e) => setForm({ ...form, tax_category: e.target.value })}>
              {TAX_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Tax description">
            <input style={inputStyle} value={form.tax_description || ''} placeholder="short description for the cpa"
              onChange={(e) => setForm({ ...form, tax_description: e.target.value })} />
          </Field>
          <Field label="Business purpose">
            <textarea style={{ ...inputStyle, minHeight:60, fontFamily:'inherit' }} value={form.business_purpose} onChange={(e) => setForm({ ...form, business_purpose: e.target.value })} />
          </Field>
          <Field label="Linked deal (optional)">
            <select style={inputStyle} value={form.linked_deal_id} onChange={(e) => setForm({ ...form, linked_deal_id: e.target.value })}>
              <option value="">— No link —</option>
              {deals.map((d) => <option key={d.deal_id} value={d.deal_id}>{d.brand} ({d.status})</option>)}
            </select>
          </Field>
          <Field label="Payment method (optional)">
            <select style={inputStyle} value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
              <option value="">— Select —</option>
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>
          {dupMatches && dupMatches.length > 0 && (
            <div style={{ background:'#FFFBEB', border:'1px solid #FCD34D', borderRadius:8, padding:12 }}>
              <div style={{ fontSize:12, fontWeight:800, color:'#92400E', marginBottom:6 }}>This looks like a duplicate of:</div>
              {dupMatches.map((m) => (
                <div key={m.expense_id} style={{ fontSize:12, color:'#92400E', padding:'3px 0' }}>
                  {m.vendor} · {m.date} · {fmtMoney(m.amount, m.currency)}{m.payment_method ? ` · ${m.payment_method}` : ''}
                </div>
              ))}
              <div style={{ fontSize:11, color:'#92400E', marginTop:6 }}>If it is genuinely a separate charge, you can add it anyway.</div>
            </div>
          )}
        </div>
        <div style={{ marginTop:16, display:'flex', gap:8 }}>
          {dupMatches && dupMatches.length > 0 ? (
            <>
              <button onClick={async () => { setDupConfirmed(true); setDupMatches(null); await save(); }} disabled={saving}
                style={{ flex:1, background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'10px', fontSize:13, fontWeight:700, cursor:saving?'wait':'pointer', fontFamily:'inherit', opacity:saving?0.6:1 }}>
                {saving ? 'Saving…' : 'Add anyway'}
              </button>
              <button onClick={() => setDupMatches(null)}
                style={{ background:BOOKS.surface, color:BOOKS.ink, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'10px 16px', fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>
                Go back
              </button>
            </>
          ) : (
            <>
              <button onClick={save} disabled={saving}
                style={{ flex:1, background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'10px', fontSize:13, fontWeight:700, cursor:saving?'wait':'pointer', fontFamily:'inherit', opacity:saving?0.6:1 }}>
                {saving ? 'Saving…' : 'Add expense'}
              </button>
              <button onClick={onClose}
                style={{ background:BOOKS.surface, color:BOOKS.ink, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'10px 16px', fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CsvImportModal — bulk-import credit card statement CSV
// Splits a CSV into ~30-line chunks and POSTs each to /api/sync?action=bulk-import-csv
// so each request stays under Vercel Hobby's 10s function timeout.
// ─────────────────────────────────────────────────────────────────────────────
function CsvImportModal({ year, onClose, reload, showToast }) {
  const [text, setText]       = useState('');
  const [fileName, setFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [results, setResults] = useState(null); // { imported, skipped_duplicate, skipped_other_year, skipped_not_transaction, flagged_personal }
  const [errors, setErrors]   = useState([]);

  const handleFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => setText(String(ev.target?.result || ''));
    reader.onerror = () => alert('Failed to read file');
    reader.readAsText(file);
  };

  const runImport = async () => {
    const raw = (text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    if (!raw) { alert('Paste CSV text or choose a CSV file first.'); return; }
    const allLines = raw.split('\n').filter((l) => l.trim().length > 0);
    if (allLines.length < 2) { alert('CSV needs at least a header row and one data row.'); return; }
    const headerLine = allLines[0];
    const dataLines = allLines.slice(1);

    // Chunk ~30 lines per call (well under Anthropic + Vercel 10s timeout)
    const CHUNK = 30;
    const chunks = [];
    for (let i = 0; i < dataLines.length; i += CHUNK) {
      chunks.push(dataLines.slice(i, i + CHUNK).join('\n'));
    }

    setImporting(true);
    setResults(null);
    setErrors([]);
    setProgress({ done: 0, total: chunks.length });

    const totals = { imported: 0, skipped_duplicate: 0, skipped_other_year: 0, skipped_not_transaction: 0, flagged_personal: 0 };
    const errs = [];

    for (let i = 0; i < chunks.length; i++) {
      try {
        const j = await booksApi('bulk-import-csv', { method: 'POST', body: { csvChunk: chunks[i], headerLine, year } });
        totals.imported              += Number(j.imported || 0);
        totals.skipped_duplicate     += Number(j.skipped_duplicate || 0);
        totals.skipped_other_year    += Number(j.skipped_other_year || 0);
        totals.skipped_not_transaction += Number(j.skipped_not_transaction || 0);
        totals.flagged_personal      += Number(j.flagged_personal || 0);
      } catch (e) {
        errs.push(`Chunk ${i + 1}: ${e.message}`);
      }
      setProgress({ done: i + 1, total: chunks.length });
    }

    setResults(totals);
    setErrors(errs);
    setImporting(false);
    if (totals.imported > 0) {
      showToast && showToast(`Imported ${totals.imported}`);
      reload();
    }
  };

  const inputStyle = { background:BOOKS.parchment, border:`1px solid ${BOOKS.border}`, borderRadius:6, padding:'7px 10px', fontSize:12, fontFamily:'inherit', color:BOOKS.ink, width:'100%' };

  return (
    <div onClick={importing ? undefined : onClose}
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{ background:BOOKS.parchment, borderRadius:14, padding:24, width:'min(620px, 100%)', maxHeight:'90vh', overflowY:'auto' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
          <div>
            <div style={{ fontSize:16, fontWeight:800, color:BOOKS.ink }}>Import CSV (credit card statement)</div>
            <div style={{ fontSize:11, color:BOOKS.muted, marginTop:4 }}>
              Drops each row into Expenses. Year filter: {year}. Duplicates auto-skipped.
            </div>
          </div>
          <button onClick={importing ? undefined : onClose}
            style={{ background:'none', border:'none', fontSize:20, cursor: importing?'wait':'pointer', color:BOOKS.muted }}>×</button>
        </div>

        {!results && (
          <>
            <Field label="Upload .csv file">
              <input type="file" accept=".csv,text/csv" onChange={handleFile} disabled={importing}
                style={{ ...inputStyle, padding:'6px', cursor: importing?'wait':'pointer' }} />
              {fileName && <div style={{ fontSize:11, color:BOOKS.muted, marginTop:4 }}>{fileName}</div>}
            </Field>

            <div style={{ fontSize:11, color:BOOKS.muted, textAlign:'center', margin:'10px 0' }}>— or paste CSV text below —</div>

            <Field label="CSV text">
              <textarea
                style={{ ...inputStyle, minHeight:140, fontFamily:'monospace', fontSize:11 }}
                placeholder="Date,Description,Amount&#10;2026-03-04,Adobe Inc.,54.99&#10;2026-03-05,Delta Air Lines,412.18"
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={importing}
              />
            </Field>

            <div style={{ background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'10px 12px', fontSize:11, color:BOOKS.muted, marginTop:10, lineHeight:1.5 }}>
              Claude reads each row, cleans the vendor name, picks a category, flags anything that looks personal, and tries to auto-link to a deal based on shoot dates.
            </div>

            {importing && (
              <div style={{ marginTop:12 }}>
                <div style={{ fontSize:12, color:BOOKS.ink, marginBottom:6 }}>
                  Processing chunk {progress.done} of {progress.total}…
                </div>
                <div style={{ background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:6, height:8, overflow:'hidden' }}>
                  <div style={{ background:BOOKS.ink, height:'100%', width: progress.total ? `${(progress.done / progress.total) * 100}%` : '0%', transition:'width 0.3s' }} />
                </div>
              </div>
            )}

            <div style={{ marginTop:18, display:'flex', gap:8 }}>
              <button onClick={runImport} disabled={importing || !text.trim()}
                style={{ flex:1, background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'10px', fontSize:13, fontWeight:700, cursor: (importing || !text.trim()) ? 'not-allowed' : 'pointer', fontFamily:'inherit', opacity: (importing || !text.trim()) ? 0.6 : 1 }}>
                {importing ? 'Importing…' : 'Start import'}
              </button>
              <button onClick={onClose} disabled={importing}
                style={{ background:BOOKS.surface, color:BOOKS.ink, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'10px 16px', fontSize:13, cursor: importing?'wait':'pointer', fontFamily:'inherit' }}>
                Cancel
              </button>
            </div>
          </>
        )}

        {results && (
          <div>
            <div style={{ background:'#DCFCE7', border:'1px solid #86EFAC', borderRadius:8, padding:'14px 16px', marginBottom:12 }}>
              <div style={{ fontSize:14, fontWeight:800, color:'#166534', marginBottom:6 }}>Import complete</div>
              <div style={{ fontSize:12, color:'#166534', lineHeight:1.6 }}>
                <div>Imported: <strong>{results.imported}</strong></div>
                <div>Skipped (duplicates): {results.skipped_duplicate}</div>
                <div>Skipped (outside {year}): {results.skipped_other_year}</div>
                <div>Skipped (header / payment / non-transaction): {results.skipped_not_transaction}</div>
                <div>Flagged as possibly personal: {results.flagged_personal}</div>
              </div>
            </div>
            {errors.length > 0 && (
              <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', borderRadius:8, padding:'12px 14px', marginBottom:12, fontSize:12, color:'#991B1B' }}>
                <div style={{ fontWeight:700, marginBottom:6 }}>{errors.length} chunk{errors.length === 1 ? '' : 's'} failed:</div>
                {errors.map((e, i) => <div key={i} style={{ marginTop:2 }}>{e}</div>)}
              </div>
            )}
            <div style={{ fontSize:11, color:BOOKS.muted, marginBottom:14 }}>
              Imported rows now sit in Inbox with category + business purpose suggestions — review and confirm them like any other expense.
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <button onClick={onClose}
                style={{ flex:1, background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'10px', fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                Done
              </button>
              <button onClick={() => { setResults(null); setErrors([]); setText(''); setFileName(''); }}
                style={{ background:BOOKS.surface, color:BOOKS.ink, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'10px 16px', fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>
                Import another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DealsTab — pipeline kanban
// ─────────────────────────────────────────────────────────────────────────────
function DealsTab({ data, year, pipelineTotal = 0, revenueYTD = 0, isMobile, showToast, reload }) {
  // Read-only MIRROR of the Deals tab (the single source of truth). Cards render
  // from data.deals, which BooksTab has replaced with the projected dashboard
  // store — so these are the exact same deals, same canonical stages. Editing
  // happens on the Deals tab to keep one writable copy.
  const cols = DEAL_STATUSES; // canonical 5 stages
  const allDeals = data.deals || [];
  // Campaign profitability drill-down: tapping a deal opens its profit view
  // (linked expenses + videos, total spend vs deal amount).
  const [profitDeal, setProfitDeal] = useState(null);
  useEffect(() => { setBooksUiBusy(!!profitDeal, 'profit-deals'); }, [profitDeal]);
  useEffect(() => () => setBooksUiBusy(false, 'profit-deals'), []);

  // PHASE 4 cross-check: the board's Paid column total must equal the Books
  // Revenue YTD KPI when scoped to the same paid set. Logged for proof.
  const fb = new Date().getFullYear();
  const boardPaidYTD = allDeals.reduce((s, d) =>
    (canonStage(d.status) === 'Paid' && dealYear(d.month, fb) === (year || fb)) ? s + dealAmount(d.deal_value) : s, 0);
  console.log('[books-fix] Deals board paid YTD ' + fmtMoney(boardPaidYTD) + ' (should equal Revenue YTD ' + fmtMoney(revenueYTD) + ')');
  console.log('[books-fix] Deals board: ' + allDeals.length + ' deal(s) · ' +
    cols.map((st) => st + '=' + allDeals.filter((d) => canonStage(d.status) === st).length).join(' '));

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12, flexWrap:'wrap', gap:8 }}>
        <div style={{ fontSize:13, color:BOOKS.muted }}>
          {allDeals.length} deal{allDeals.length === 1 ? '' : 's'} · Pipeline {fmtMoney(pipelineTotal)} · Revenue YTD {fmtMoney(revenueYTD)}
        </div>
        <div style={{ fontSize:11, color:BOOKS.muted, fontStyle:'italic' }}>Synced from the Deals tab · edit there</div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(5, 1fr)', gap:12 }}>
        {cols.map((status) => {
          const list = allDeals.filter((d) => canonStage(d.status) === status);
          const total = list.reduce((s, d) => s + dealAmount(d.deal_value), 0);
          return (
            <div key={status} style={{ background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:10, padding:12, minHeight:200 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
                <div style={{ fontSize:11, fontWeight:700, color:BOOKS.ink, textTransform:'uppercase', letterSpacing:'1.5px' }}>{status}</div>
                <div style={{ fontSize:10, color:BOOKS.muted, fontVariantNumeric:'tabular-nums' }}>{list.length} · {fmtMoney(total)}</div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {list.map((d) => (
                  <div key={d.deal_id} onClick={() => setProfitDeal(d)} title="view campaign profit"
                    style={{ background:BOOKS.parchment, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'10px 12px', cursor:'pointer' }}>
                    <div style={{ fontSize:13, fontWeight:700, color:BOOKS.ink }}>{d.brand}</div>
                    <div style={{ fontSize:11, color:BOOKS.muted, marginTop:3, display:'flex', justifyContent:'space-between' }}>
                      <span>{d.platform || '—'}{d.month ? ' · ' + d.month : ''}</span>
                      <span style={{ fontVariantNumeric:'tabular-nums', fontWeight:600, color:SLATE }}>{d.deal_value ? fmtMoney(d.deal_value) : 'gifted'}</span>
                    </div>
                  </div>
                ))}
                {list.length === 0 && <div style={{ fontSize:11, color:BOOKS.muted, textAlign:'center', padding:'14px 0' }}>No deals</div>}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Campaign breakdown table — same store: brand, platform, amount, stage, month ── */}
      <div style={{ marginTop:20 }}>
        <div style={{ fontSize:11, fontWeight:700, color:BOOKS.muted, letterSpacing:'1.5px', textTransform:'uppercase', marginBottom:8 }}>Campaign breakdown</div>
        <div style={{ overflowX:'auto', border:`1px solid ${BOOKS.border}`, borderRadius:10 }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
            <thead>
              <tr style={{ background:BOOKS.surface, color:BOOKS.muted, textAlign:'left' }}>
                {['Brand','Platform','Amount','Stage','Month'].map((h) => (
                  <th key={h} style={{ padding:'8px 12px', fontWeight:700, borderBottom:`1px solid ${BOOKS.border}`, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allDeals.slice().sort((a, b) => dealAmount(b.deal_value) - dealAmount(a.deal_value)).map((d) => (
                <tr key={d.deal_id} onClick={() => setProfitDeal(d)} title="view campaign profit" style={{ borderBottom:`1px solid ${BOOKS.border}`, cursor:'pointer' }}>
                  <td style={{ padding:'8px 12px', fontWeight:600, color:BOOKS.ink }}>{d.brand}</td>
                  <td style={{ padding:'8px 12px', color:BOOKS.muted }}>{d.platform || '—'}</td>
                  <td style={{ padding:'8px 12px', fontVariantNumeric:'tabular-nums', color:SLATE }}>{d.deal_value ? fmtMoney(d.deal_value) : '—'}</td>
                  <td style={{ padding:'8px 12px' }}>{canonStage(d.status)}</td>
                  <td style={{ padding:'8px 12px', color:BOOKS.muted }}>{d.month || '—'}</td>
                </tr>
              ))}
              {allDeals.length === 0 && (
                <tr><td colSpan={5} style={{ padding:'14px 12px', textAlign:'center', color:BOOKS.muted }}>No deals yet — add them on the Deals tab.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {profitDeal && (
        <DealProfitPanel deal={profitDeal} expenses={data.expenses} deals={data.deals}
          onClose={() => setProfitDeal(null)} reload={reload} showToast={showToast} />
      )}
    </div>
  );
}

// Renamed from DealModal → BooksDealModal. There used to be TWO top-level
// `function DealModal` declarations in this file (this one + the brand-deal
// Kanban modal far above). Duplicate top-level function declarations made the
// bundler rebind the `DealModal` identifier to a fresh function object on every
// render, so the main Deals tab's modal was torn down + rebuilt on every
// dashboard re-render — wiping anything you typed. Distinct names fix that.
function BooksDealModal({ deal, expenses, onClose, reload, showToast }) {
  const [form, setForm] = useState({
    deal_id: deal?.deal_id || '',
    brand: deal?.brand || '',
    deal_value: deal?.deal_value || '',
    status: deal?.status || 'Pitching',
    platform: deal?.platform || 'TikTok',
    deliverable_url: deal?.deliverable_url || '',
    invoice_url: deal?.invoice_url || '',
    shoot_start_date: deal?.shoot_start_date || '',
    shoot_end_date: deal?.shoot_end_date || '',
    usage_rights: deal?.usage_rights || '',
    paid_date: deal?.paid_date || '',
    notes: deal?.notes || '',
  });
  const [saving, setSaving] = useState(false);

  const linkedExp = deal ? expenses.filter((e) => e.linked_deal_id === deal.deal_id || e.linked_deal_id_2 === deal.deal_id) : [];
  const expensesTotal = linkedExp.reduce((s, e) => s + toUSD(e.amount, e.currency), 0);
  const profit = Number(form.deal_value || 0) - expensesTotal;

  // Show expenses in shoot window if no deal_id yet (preview)
  const previewExp = !deal && form.shoot_start_date && form.shoot_end_date
    ? expenses.filter((e) => e.date >= form.shoot_start_date && e.date <= form.shoot_end_date)
    : [];

  const save = async () => {
    if (!form.brand) { alert('Brand is required.'); return; }
    if (form.status === 'Paid' && !form.deliverable_url) {
      if (!confirm('Status is Paid but no deliverable URL. Save anyway?')) return;
    }
    setSaving(true);
    try {
      await booksApi('upsert-deal', { method:'POST', body: form });
      showToast && showToast(deal ? 'Deal updated' : 'Deal added');
      reload(); onClose();
    } catch (e) { alert('Save failed: ' + e.message); }
    setSaving(false);
  };

  const inputStyle = { background:BOOKS.parchment, border:`1px solid ${BOOKS.border}`, borderRadius:6, padding:'7px 10px', fontSize:12, fontFamily:'inherit', color:BOOKS.ink, width:'100%' };

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background:BOOKS.parchment, borderRadius:14, padding:24, width:'min(560px, 100%)', maxHeight:'90vh', overflowY:'auto' }}>
        <div style={{ fontSize:16, fontWeight:800, color:BOOKS.ink, marginBottom:16 }}>{deal ? 'Edit deal' : 'Add deal'}</div>
        <div style={{ display:'grid', gap:10 }}>
          <Field label="Brand"><input style={inputStyle} value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></Field>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
            <Field label="Status">
              <select style={inputStyle} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {DEAL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Deal value"><input type="number" step="0.01" style={inputStyle} value={form.deal_value} onChange={(e) => setForm({ ...form, deal_value: e.target.value })} /></Field>
          </div>
          <Field label="Platform">
            <select style={inputStyle} value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
              <option>TikTok</option><option>IG</option><option>YouTube</option><option>UGC</option><option>Bundle</option>
            </select>
          </Field>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
            <Field label="Shoot start"><input type="date" style={inputStyle} value={form.shoot_start_date} onChange={(e) => setForm({ ...form, shoot_start_date: e.target.value })} /></Field>
            <Field label="Shoot end"><input type="date" style={inputStyle} value={form.shoot_end_date} onChange={(e) => setForm({ ...form, shoot_end_date: e.target.value })} /></Field>
          </div>
          <Field label="Usage rights"><input style={inputStyle} placeholder="e.g. 30-day, paid social only" value={form.usage_rights} onChange={(e) => setForm({ ...form, usage_rights: e.target.value })} /></Field>
          <Field label="Deliverable URL"><input style={inputStyle} placeholder="Posted link (required when Paid)" value={form.deliverable_url} onChange={(e) => setForm({ ...form, deliverable_url: e.target.value })} /></Field>
          <Field label="Invoice URL"><input style={inputStyle} placeholder="Required from Sold In onward" value={form.invoice_url} onChange={(e) => setForm({ ...form, invoice_url: e.target.value })} /></Field>
          <Field label="Paid date"><input type="date" style={inputStyle} value={form.paid_date} onChange={(e) => setForm({ ...form, paid_date: e.target.value })} /></Field>
          <Field label="Notes">
            <textarea style={{ ...inputStyle, minHeight:50, fontFamily:'inherit' }} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
        </div>

        {(linkedExp.length > 0 || previewExp.length > 0) && (
          <div style={{ marginTop:16, padding:12, background:BOOKS.surface, borderRadius:8 }}>
            <div style={{ fontSize:11, fontWeight:700, color:BOOKS.ink, textTransform:'uppercase', letterSpacing:'1.2px', marginBottom:8 }}>
              {deal ? 'Linked expenses' : 'Expenses in shoot window (preview)'}
            </div>
            {(linkedExp.length > 0 ? linkedExp : previewExp).slice(0, 8).map((e) => (
              <div key={e.expense_id} style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:BOOKS.ink, padding:'4px 0' }}>
                <span>{e.date} · {e.vendor}</span>
                <span style={{ fontWeight:600 }}>{fmtMoney(e.amount)}</span>
              </div>
            ))}
            {deal && (
              <div style={{ marginTop:10, paddingTop:10, borderTop:`1px solid ${BOOKS.border}`, display:'flex', justifyContent:'space-between', fontSize:12, fontWeight:700, color:BOOKS.ink }}>
                <span>Profitability</span>
                <span style={{ color: profit >= 0 ? '#16A34A' : '#DC2626' }}>{fmtMoney(profit)}</span>
              </div>
            )}
          </div>
        )}

        <div style={{ marginTop:16, display:'flex', gap:8 }}>
          <button onClick={save} disabled={saving}
            style={{ flex:1, background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'10px', fontSize:13, fontWeight:700, cursor:saving?'wait':'pointer', fontFamily:'inherit', opacity:saving?0.6:1 }}>
            {saving ? 'Saving…' : (deal ? 'Save changes' : 'Add deal')}
          </button>
          <button onClick={onClose}
            style={{ background:BOOKS.surface, color:BOOKS.ink, border:`1px solid ${BOOKS.border}`, borderRadius:8, padding:'10px 16px', fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AuditTab — searchable audit cards
// ─────────────────────────────────────────────────────────────────────────────
function AuditTab({ data, isMobile }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const matches = data.expenses.filter((r) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return String(r.vendor || '').toLowerCase().includes(s)
      || String(r.business_purpose || '').toLowerCase().includes(s)
      || String(r.category || '').toLowerCase().includes(s);
  }).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const inputStyle = { background:BOOKS.parchment, border:`1px solid ${BOOKS.border}`, borderRadius:6, padding:'8px 12px', fontSize:13, fontFamily:'inherit', color:BOOKS.ink, width:'100%', maxWidth:320 };

  return (
    <div style={{ display:'grid', gridTemplateColumns: isMobile ? '1fr' : '320px 1fr', gap:16 }}>
      <div>
        <input placeholder="Search vendor / purpose / category…" value={search} onChange={(e) => setSearch(e.target.value)} style={inputStyle} />
        <div style={{ marginTop:12, maxHeight: isMobile ? 240 : 600, overflowY:'auto', border:`1px solid ${BOOKS.border}`, borderRadius:8 }}>
          {matches.map((r) => (
            <div key={r.expense_id} onClick={() => setSelected(r)}
              style={{
                padding:'10px 12px', borderBottom:`1px solid ${BOOKS.border}`, cursor:'pointer',
                background: selected?.expense_id === r.expense_id ? BOOKS.surface : 'transparent',
              }}>
              <div style={{ fontSize:12, fontWeight:600, color:BOOKS.ink }}>{r.vendor || '(no vendor)'}</div>
              <div style={{ fontSize:11, color:BOOKS.muted, display:'flex', justifyContent:'space-between', marginTop:2 }}>
                <span>{fmtDate(r.date)}</span>
                <span>{fmtMoney(r.amount, r.currency)}</span>
              </div>
            </div>
          ))}
          {matches.length === 0 && <div style={{ padding:'30px 12px', textAlign:'center', color:BOOKS.muted, fontSize:12 }}>No matches.</div>}
        </div>
      </div>
      {selected
        ? <AuditCard row={selected} deals={data.deals} />
        : <div style={{ padding:30, textAlign:'center', color:BOOKS.muted, fontSize:13 }}>Pick an expense to view its audit card.</div>}
    </div>
  );
}

function AuditCard({ row, deals }) {
  const linked = row.linked_deal_id ? deals.find((d) => d.deal_id === row.linked_deal_id) : null;
  const linked2 = row.linked_deal_id_2 ? deals.find((d) => d.deal_id === row.linked_deal_id_2) : null;

  const printPdf = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`
      <html><head><title>Audit Card — ${row.vendor || row.expense_id}</title>
      <style>
        body { font-family: -apple-system, system-ui, sans-serif; padding: 32px; max-width: 720px; margin: 0 auto; color: #1A2744; }
        h1 { font-size: 20px; margin: 0 0 4px; }
        .meta { color: #94A3B8; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
        td { padding: 6px 8px; border-bottom: 1px solid #E1E5EE; vertical-align: top; font-size: 12px; }
        td:first-child { font-weight: 700; width: 35%; color: #2E4A66; }
        .deal { background: #F7F9FC; padding: 14px; border-radius: 8px; margin-top: 14px; font-size: 12px; }
        img { max-width: 100%; border: 1px solid #E1E5EE; border-radius: 6px; margin: 12px 0; }
      </style></head><body>
      <h1>${row.vendor || '(no vendor)'} — ${fmtMoney(row.amount, row.currency)}</h1>
      <div class="meta">RGG Media · Expense ${row.expense_id} · ${row.date}</div>
      <table>
        <tr><td>Date</td><td>${row.date || '—'}</td></tr>
        <tr><td>Vendor</td><td>${row.vendor || '—'}</td></tr>
        <tr><td>Amount</td><td>${fmtMoney(row.amount, row.currency)}</td></tr>
        <tr><td>Category</td><td>${row.category || '—'}</td></tr>
        <tr><td>Payment method</td><td>${row.payment_method || '—'}</td></tr>
        <tr><td>Business purpose</td><td>${row.business_purpose || '—'}</td></tr>
        <tr><td>Receipt</td><td>${row.receipt_url ? `<a href="${row.receipt_url}">Drive link</a>` : '—'}</td></tr>
        <tr><td>Confidence</td><td>${row.extraction_confidence || '—'}</td></tr>
        <tr><td>Source</td><td>${row.entered_by} · extracted ${row.extracted_at}</td></tr>
      </table>
      ${linked ? `<div class="deal"><strong>Linked deal: ${linked.brand}</strong><br/>Value: ${fmtMoney(linked.deal_value)} · Status: ${linked.status} · Platform: ${linked.platform || '—'}<br/>Shoot: ${linked.shoot_start_date || '?'} → ${linked.shoot_end_date || '?'}<br/>${linked.deliverable_url ? `Deliverable: <a href="${linked.deliverable_url}">${linked.deliverable_url}</a>` : ''}</div>` : ''}
      ${linked2 ? `<div class="deal"><strong>Secondary linked deal: ${linked2.brand}</strong><br/>Value: ${fmtMoney(linked2.deal_value)} · Status: ${linked2.status}</div>` : ''}
      </body></html>
    `);
    w.document.close();
    setTimeout(() => w.print(), 300);
  };

  return (
    <div style={{ background:BOOKS.parchment, border:`1px solid ${BOOKS.border}`, borderRadius:12, padding:20 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12, flexWrap:'wrap', gap:8 }}>
        <div>
          <div style={{ fontSize:18, fontWeight:800, color:BOOKS.ink }}>{row.vendor || '(no vendor)'}</div>
          <div style={{ fontSize:11, color:BOOKS.muted, fontFamily:'monospace', marginTop:2 }}>{row.expense_id}</div>
        </div>
        <button onClick={printPdf}
          style={{ background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'8px 14px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
          Print to PDF
        </button>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'150px 1fr', gap:'8px 16px', fontSize:12, color:BOOKS.ink }}>
        <strong style={{ color:SLATE }}>Date</strong>            <span>{row.date || '—'}</span>
        <strong style={{ color:SLATE }}>Amount</strong>          <span style={{ fontWeight:700 }}>{fmtMoney(row.amount, row.currency)}</span>
        <strong style={{ color:SLATE }}>Category</strong>        <span>{row.category || '—'}</span>
        <strong style={{ color:SLATE }}>Payment method</strong>  <span>{row.payment_method || '—'}</span>
        <strong style={{ color:SLATE }}>Business purpose</strong><span>{row.business_purpose || <em style={{ color:BOOKS.muted }}>missing — required for audit</em>}</span>
        <strong style={{ color:SLATE }}>Receipt</strong>         <span>{row.receipt_url ? <a href={row.receipt_url} target="_blank" rel="noreferrer" style={{ color:SLATE, fontWeight:600 }}>View in Drive ↗</a> : '—'}</span>
        <strong style={{ color:SLATE }}>Confidence</strong>      <span>{row.extraction_confidence || '—'}</span>
        <strong style={{ color:SLATE }}>Source</strong>          <span>{row.entered_by} · {row.extracted_at}</span>
      </div>

      {linked && (
        <div style={{ marginTop:16, padding:14, background:BOOKS.surface, borderRadius:8 }}>
          <div style={{ fontSize:11, fontWeight:700, color:BOOKS.muted, textTransform:'uppercase', letterSpacing:'1.2px', marginBottom:6 }}>Linked deal</div>
          <div style={{ fontSize:14, fontWeight:700, color:BOOKS.ink }}>{linked.brand}</div>
          <div style={{ fontSize:12, color:BOOKS.ink, marginTop:4 }}>
            {fmtMoney(linked.deal_value)} · {linked.status} · {linked.platform || '—'}
          </div>
          {(linked.shoot_start_date || linked.shoot_end_date) && (
            <div style={{ fontSize:11, color:BOOKS.muted, marginTop:3 }}>Shoot: {linked.shoot_start_date || '?'} → {linked.shoot_end_date || '?'}</div>
          )}
          {linked.deliverable_url && <div style={{ fontSize:11, marginTop:4 }}><a href={linked.deliverable_url} target="_blank" rel="noreferrer" style={{ color:SLATE }}>Deliverable ↗</a></div>}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ExportTab — CSV + audit binder
// ─────────────────────────────────────────────────────────────────────────────
function ExportTab({ data, year }) {
  const [busy, setBusy] = useState(null);

  const downloadCsv = async () => {
    setBusy('csv');
    try {
      const r = await fetch(`${BOOKS_API}?action=year-export&kind=csv&year=${year}`, { headers: { ...authHeaders() } });
      if (r.status === 401) { handleAuthFailure(); throw new Error('Session expired — please log in again.'); }
      const text = await r.text();
      const blob = new Blob([text], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `RGG_Media_Expenses_${year}_for_George.csv`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { alert('Export failed: ' + e.message); }
    setBusy(null);
  };

  // Tax-ready CSV (child-3): built entirely in the browser from the same data
  // the tabs render — income rows from Paid deals + expense rows with tax
  // categories and receipt flags. No new dependencies (CSV only). A BOM and
  // \r\n line endings make it open cleanly in Excel and Sheets.
  const downloadTaxCsv = () => {
    setBusy('tax');
    try {
      const rows = [];
      (data.expenses || []).filter((r) => withinYear(r, year)).forEach((r) => {
        const hasReceipt = Boolean(r.receipt_url || getReceiptPhoto(r.expense_id));
        rows.push({
          type: 'expense',
          date: r.date || '',
          vendor: r.vendor || '',
          category: r.category || '',
          tax_category: getTaxCategory(r),
          amount_usd: toUSD(r.amount, r.currency).toFixed(2),
          amount_original: r.amount || '',
          currency: r.currency || 'USD',
          notes: [r.business_purpose, r.notes].filter(Boolean).join(' | '),
          receipt_attached: hasReceipt ? 'yes' : 'no',
        });
      });
      (data.deals || [])
        .filter((d) => canonStage(d.status) === 'Paid' && dealYear(d.paid_date || d.month, year) === year)
        .forEach((d) => {
          rows.push({
            type: 'income',
            date: d.paid_date || '',
            vendor: d.brand || '',
            category: 'brand income',
            tax_category: 'n/a',
            amount_usd: dealAmount(d.deal_value).toFixed(2),
            amount_original: d.deal_value || '',
            currency: 'USD',
            notes: [d.platform, d.month].filter(Boolean).join(' · '),
            receipt_attached: d.invoice_url ? 'yes' : 'n/a',
          });
        });
      rows.sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.type === b.type ? 0 : a.type === 'expense' ? -1 : 1));
      const head = ['type','date','vendor','category','tax_category','amount_usd','amount_original','currency','notes','receipt_attached'];
      const lines = [head.join(',')];
      rows.forEach((r) => lines.push(head.map((h) => csvCell(r[h])).join(',')));
      const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `RGG_Media_TaxExport_${year}.csv`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { alert('Export failed: ' + e.message); }
    setBusy(null);
  };

  const printBinder = () => {
    const expenses = [...data.expenses]
      .filter((r) => withinYear(r, year))
      .sort((a, b) => (a.category || '').localeCompare(b.category || '') || (a.date || '').localeCompare(b.date || ''));
    const byCat = {};
    expenses.forEach((r) => { (byCat[r.category || 'Uncategorized'] ||= []).push(r); });
    const dealsById = {};
    data.deals.forEach((d) => { dealsById[d.deal_id] = d; });

    const w = window.open('', '_blank');
    if (!w) return;
    let toc = '<ul style="font-size:13px; line-height:1.9;">';
    Object.keys(byCat).sort().forEach((c) => {
      // Convert each expense to USD before summing — foreign-currency amounts
      // must not be added as raw dollars (2026-10-04 fix).
      const total = byCat[c].reduce((s, r) => s + toUSD(r.amount, r.currency), 0);
      toc += `<li><strong>${c}</strong> — ${byCat[c].length} expense${byCat[c].length===1?'':'s'} · ${fmtMoney(total)} USD</li>`;
    });
    toc += '</ul>';

    let cards = '';
    Object.keys(byCat).sort().forEach((c) => {
      cards += `<h2 style="margin-top:32px; padding-bottom:8px; border-bottom:2px solid #1A2744;">${c}</h2>`;
      byCat[c].forEach((r) => {
        const linked = r.linked_deal_id ? dealsById[r.linked_deal_id] : null;
        cards += `
          <div class="card">
            <div class="hdr">${r.vendor || '(no vendor)'} — ${fmtMoney(r.amount, r.currency)}</div>
            <div class="meta">${r.date} · ${r.expense_id}</div>
            <table>
              <tr><td>Date</td><td>${r.date || '—'}</td></tr>
              <tr><td>Vendor</td><td>${r.vendor || '—'}</td></tr>
              <tr><td>Amount</td><td>${fmtMoney(r.amount, r.currency)}</td></tr>
              <tr><td>Payment method</td><td>${r.payment_method || '—'}</td></tr>
              <tr><td>Business purpose</td><td>${r.business_purpose || '<em>missing</em>'}</td></tr>
              <tr><td>Receipt</td><td>${r.receipt_url ? `<a href="${r.receipt_url}">Drive link</a>` : '—'}</td></tr>
              <tr><td>Confidence</td><td>${r.extraction_confidence || '—'}</td></tr>
            </table>
            ${linked ? `<div class="deal"><strong>${linked.brand}</strong> — ${fmtMoney(linked.deal_value)} · ${linked.status}<br/>Shoot: ${linked.shoot_start_date || '?'} → ${linked.shoot_end_date || '?'}</div>` : ''}
          </div>
        `;
      });
    });

    w.document.write(`
      <html><head><title>RGG Media ${year} — Audit Binder</title>
      <style>
        body { font-family: -apple-system, system-ui, sans-serif; padding: 36px; max-width: 760px; margin: 0 auto; color: #1A2744; }
        h1 { font-size: 22px; margin: 0 0 6px; } h2 { font-size: 16px; }
        .card { page-break-inside: avoid; margin-bottom: 22px; padding: 14px; border: 1px solid #E1E5EE; border-radius: 8px; }
        .hdr { font-size: 14px; font-weight: 800; }
        .meta { color:#94A3B8; font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; margin: 3px 0 10px; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 5px 6px; border-bottom: 1px solid #F0F2F8; font-size: 11px; vertical-align: top; }
        td:first-child { font-weight: 700; width: 35%; color:#2E4A66; }
        .deal { margin-top: 10px; padding: 10px; background: #F7F9FC; border-radius: 6px; font-size: 11px; }
      </style></head><body>
      <h1>RGG Media LLC — ${year} Audit Binder</h1>
      <div style="color:#94A3B8; font-size:11px; letter-spacing:1.5px; text-transform:uppercase; margin-bottom:24px;">Generated ${new Date().toISOString().slice(0,10)} · Total: ${fmtMoney(expenses.reduce((s,r)=>s+toUSD(r.amount,r.currency),0))} USD</div>
      <h2>Contents</h2>${toc}${cards}
      </body></html>
    `);
    w.document.close();
    setTimeout(() => w.print(), 400);
  };

  return (
    <div style={{ display:'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap:16 }}>
      <div style={{ background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:12, padding:20 }}>
        <div style={{ fontSize:14, fontWeight:800, color:BOOKS.ink, marginBottom:6 }}>CSV for CPA</div>
        <div style={{ fontSize:12, color:BOOKS.muted, marginBottom:14 }}>
          Flat export with category totals, sorted by category then date. Send to George Dimov.
        </div>
        <button onClick={downloadCsv} disabled={busy === 'csv'}
          style={{ background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'10px 16px', fontSize:13, fontWeight:700, cursor: busy?'wait':'pointer', fontFamily:'inherit', opacity: busy === 'csv' ? 0.6 : 1 }}>
          {busy === 'csv' ? 'Generating…' : 'Download CSV'}
        </button>
      </div>
      <div style={{ background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:12, padding:20 }}>
        <div style={{ fontSize:14, fontWeight:800, color:BOOKS.ink, marginBottom:6 }}>Audit Binder PDF</div>
        <div style={{ fontSize:12, color:BOOKS.muted, marginBottom:14 }}>
          One audit card per expense, sorted by category then date, with table of contents. Print-to-PDF from the new window.
        </div>
        <button onClick={printBinder}
          style={{ background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'10px 16px', fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
          Generate audit binder
        </button>
      </div>
      <div style={{ background:BOOKS.surface, border:`1px solid ${BOOKS.border}`, borderRadius:12, padding:20 }}>
        <div style={{ fontSize:14, fontWeight:800, color:BOOKS.ink, marginBottom:6 }}>Tax-ready CSV</div>
        <div style={{ fontSize:12, color:BOOKS.muted, marginBottom:14 }}>
          Income + expenses with tax categories and receipt flags, built in your browser. Opens cleanly in Excel or Sheets.
        </div>
        <button onClick={downloadTaxCsv} disabled={busy === 'tax'}
          style={{ background:BOOKS.ink, color:'#FFFFFF', border:'none', borderRadius:8, padding:'10px 16px', fontSize:13, fontWeight:700, cursor: busy?'wait':'pointer', fontFamily:'inherit', opacity: busy === 'tax' ? 0.6 : 1 }}>
          {busy === 'tax' ? 'Generating…' : 'Download tax CSV'}
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// END BOOKS TAB
// ═══════════════════════════════════════════════════════════════════════════
  const TABS = [['overview','Overview'],['analytics','Analytics'],['audience','Audience'],['revenue','Revenue'],['books','Books'],['deals','Deals'],['proposals','Proposals'],['content-intel','Content Intel'],['discovery','Discovery'],['crm','CRM'],['deliverables','Deliverables'],['brand','Brand Guidelines'],['formats','Formats'],['reality-casting','Reality TV Casting']];

  return (
    <div style={{ background:BG, minHeight:'100vh', color:TEXT, fontFamily:"'Poppins', system-ui, -apple-system, sans-serif" }}>

      {/* Toast */}
      {toast && (
        <div style={{ position:'fixed',top:isMobile?'auto':20,bottom:isMobile?20:'auto',left:isMobile?16:'auto',right:isMobile?16:20,zIndex:9999,background:'#1A1A2E',color:'#FFFFFF',padding:'12px 20px',borderRadius:12,fontWeight:700,fontSize:13,boxShadow:'0 2px 8px rgba(42,74,94,0.08)',textAlign:'center' }}>
          {toast}
        </div>
      )}

      {/* Modals */}
      {dealModal && <DealModal initial={dealModal} onSave={saveDeal} onDelete={deleteDeal} onClose={() => setDealModal(null)} isMobile={isMobile} />}
      {selectedYtVideo && <VideoModal video={selectedYtVideo} avgViews={ytAnalytics?.aggregates?.avgViews || 0} avgEngRate={ytAnalytics?.aggregates?.avgEngRate || 0} onClose={() => setSelectedYtVideo(null)} isMobile={isMobile} />}

      {/* ── Deal → CRM prompt ─────────────────────────────────── */}
      {pendingCrmBrand && (
        <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:9999,display:'flex',alignItems:'center',justifyContent:'center' }}
          onClick={e => { if (e.target===e.currentTarget) setPendingCrmBrand(null); }}>
          <div style={{ background:'#FFFFFF',border:`1px solid ${OCEAN}88`,borderRadius:18,padding:'28px 28px 24px',width:360,maxWidth:'90vw' }}
            onClick={e=>e.stopPropagation()}>
            <div style={{ fontSize:18,fontWeight:800,marginBottom:8 }}>Add to CRM?</div>
            <div style={{ fontSize:13,color:SLATE,marginBottom:20,lineHeight:1.6 }}>
              <strong style={{ color:TEXT }}>{pendingCrmBrand.b}</strong> isn't in your CRM yet. Add them now so you can track this relationship long-term?
            </div>
            <div style={{ display:'flex',gap:10 }}>
              <button
                onClick={() => {
                  addCrm({ b: pendingCrmBrand.b, dealValue: pendingCrmBrand.v, note: pendingCrmBrand.del ? `Deal: ${pendingCrmBrand.del}` : '' });
                  setPendingCrmBrand(null);
                  setTab('crm');
                  showToast('Added to CRM — fill in the details!');
                }}
                style={{ flex:1,background:BLUE,color:TEXT,border:'none',borderRadius:10,padding:'12px',fontWeight:800,fontSize:13,cursor:'pointer',fontFamily:'inherit' }}>
                ✓ Add to CRM
              </button>
              <button onClick={() => setPendingCrmBrand(null)}
                style={{ background:'#FFFFFF',color:'#6E6E6E',border:`1px solid ${BDR}`,borderRadius:10,padding:'12px 16px',fontSize:13,cursor:'pointer',fontFamily:'inherit' }}>
                Skip
              </button>
            </div>
          </div>
        </div>
      )}
      {followerEdit && (
        <FollowerModal label={followerEdit.label} current={followerEdit.val} isMobile={isMobile}
          onSave={n => { if (followerEdit.key==='ig') setIgFollowers(n); if (followerEdit.key==='tt') setTtFollowers(n); if (followerEdit.key==='yt') setYtSubs(n); setFollowerEdit(null); showToast('Updated!'); }}
          onClose={() => setFollowerEdit(null)} />
      )}

      {/* Header */}
      <div style={{ background:'#2A4A5E',borderBottom:'1px solid #1F3A4D',padding:isMobile?'12px 16px':'14px 28px',display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,zIndex:100,boxShadow:'0 1px 3px rgba(0,0,0,0.06)' }}>
        <div style={{ display:'flex',alignItems:'center',gap:12 }}>
          <img src="/assets/brand/pf-logo.png?v=2" alt="PF" style={{ width:isMobile?36:44,height:isMobile?36:44,borderRadius:'50%',display:'block' }} />
          <div>
            <div style={{ fontSize:isMobile?15:18,fontWeight:800,letterSpacing:'-0.5px',color:'#FFFFFF' }}>paul_ferrante</div>
            <div style={{ fontSize:9,color:BLUE,letterSpacing:'3px',textTransform:'uppercase',marginTop:1,fontWeight:700 }}>command center</div>
          </div>
        </div>
        <div style={{ display:'flex',alignItems:'center',gap:isMobile?10:16 }}>
          {!isMobile && (
            <div style={{ display:'flex',gap:10 }}>
              {[['YouTube',ytConnected],['Instagram',igConnected],['TikTok',ttConnected]].map(([p,conn]) => (
                <div key={p} style={{ display:'flex',alignItems:'center',gap:5,fontSize:10 }}>
                  <div style={{ width:5,height:5,borderRadius:'50%',background:conn?'#22c55e':'#CBD5E1' }} />
                  <span style={{ color:conn?'#4ade80':'#C9D6E2' }}>{p}</span>
                </div>
              ))}
            </div>
          )}
          <div style={{ display:'flex',alignItems:'center',gap:6,fontSize:11,color:'#4ade80' }}>
            <div style={{ width:6,height:6,borderRadius:'50%',background:'#22c55e',animation:'livePulse 2s infinite' }} />
            {!isMobile && 'live'}
          </div>
          <div style={{ fontSize:10,color:syncStatus==='saved'?'#16a34a':syncStatus==='syncing'?'#D97706':syncStatus==='error'?'#f87171':'#C9D6E2',display:'flex',alignItems:'center',gap:4 }}>
            {syncStatus==='syncing' && <span style={{ animation:'livePulse 1s infinite' }}>↑</span>}
            {syncStatus==='saved'   && '✓ synced'}
            {syncStatus==='error'   && '⚠ offline'}
          </div>
        </div>
      </div>

      {/* Main layout — sidebar + content */}
      <div style={{ display:'flex',minHeight:'calc(100vh - 56px)' }}>

        {/* Sidebar (desktop) */}
        {!isMobile && (
          <div style={{ width:200,background:'#2A4A5E',padding:'24px 0',flexShrink:0,borderRight:'1px solid #1F3A4D',position:'sticky',top:56,height:'calc(100vh - 56px)',overflowY:'auto' }}>
            <div style={{ padding:'0 20px 14px',fontSize:9,color:'#88EAF6',letterSpacing:'2.5px',textTransform:'uppercase',fontWeight:700 }}>Menu</div>
            {TABS.map(([id,lbl]) => (
              <button key={id} onClick={() => setTab(id)} style={{
                display:'block',width:'100%',textAlign:'left',
                background:tab===id?'#88EAF6':'none',
                border:'none',cursor:'pointer',fontFamily:'inherit',
                color:tab===id?'#0A0A0A':'#C9D6E2',
                padding:'7px 16px',margin:'1px 8px',width:'calc(100% - 16px)',
                fontSize:13,fontWeight:tab===id?600:400,
                borderRadius:5,
                transition:'all 0.12s',
              }}
              onMouseEnter={e=>{if(tab!==id){e.target.style.background='rgba(136,234,246,0.1)';e.target.style.color='#FFFFFF';}}}
              onMouseLeave={e=>{if(tab!==id){e.target.style.background='none';e.target.style.color='#C9D6E2';}}}
              >{lbl}</button>
            ))}
          </div>
        )}

        {/* Mobile bottom nav */}
        {isMobile && (
          <div style={{ position:'fixed',bottom:0,left:0,right:0,background:'#2A4A5E',borderTop:'1px solid #1F3A4D',display:'flex',overflowX:'auto',WebkitOverflowScrolling:'touch',zIndex:90,boxShadow:'0 -2px 8px rgba(0,0,0,0.10)' }}>
            {TABS.map(([id,lbl]) => (
              <button key={id} onClick={() => setTab(id)} style={{
                background:'none',border:'none',cursor:'pointer',fontFamily:'inherit',
                color:tab===id?'#0A0A0A':'#C9D6E2',padding:'12px 14px',minHeight:48,
                fontSize:10,fontWeight:tab===id?700:400,
                background:tab===id?'#88EAF6':'none',
                borderTop:'none',
                whiteSpace:'nowrap',flexShrink:0,
              }}>{lbl}</button>
            ))}
          </div>
        )}

        {/* Content area */}
        <div style={{ flex:1,padding:isMobile?'16px 16px 80px':'28px 32px',overflowY:'auto',background:'#FAF7EC' }}>

        {/* ══ OVERVIEW ══════════════════════════════════════════ */}
        {tab === 'overview' && (() => {
          // ── overview sections: collapsible + reorderable (order/collapsed persisted) ──
          const OV_IDS = ['trends', 'revenue', 'milestones', 'deals'];
          const ovOrderSafe = (Array.isArray(ovOrder) ? ovOrder.filter(id => OV_IDS.includes(id)) : []);
          OV_IDS.forEach(id => { if (!ovOrderSafe.includes(id)) ovOrderSafe.push(id); });
          const ovC = ovCollapsed || {};
          const toggleSec = id => { const n = { ...ovC, [id]: !ovC[id] }; setOvCollapsed(n); save('ovCollapsed', n); };
          const moveSec = (i, dir) => {
            const n = [...ovOrderSafe]; const j = i + dir;
            if (j < 0 || j >= n.length) return;
            const t = n[i]; n[i] = n[j]; n[j] = t;
            setOvOrder(n); save('ovOrder', n);
          };
          const mkCtl = (id, i) => (
            <SecCtl collapsed={!!ovC[id]} onToggle={() => toggleSec(id)} onMove={dir => moveSec(i, dir)}
              isFirst={i === 0} isLast={i === ovOrderSafe.length - 1} />
          );
          // 2026 monthly revenue for the glance sparkline + MoM delta
          const idx26 = rev2026Idx(REVENUE_MONTHS);
          const vals26 = idx26.map(i => (revenueByMonth[i] || {}).r || 0);
          const momAbs = vals26.length >= 2 ? vals26[vals26.length - 1] - vals26[vals26.length - 2] : null;
          const momLbl = idx26.length >= 2 ? `${(revenueByMonth[idx26[idx26.length - 1]] || {}).m} vs ${(revenueByMonth[idx26[idx26.length - 2]] || {}).m}` : '';

          const secBody = (id, i) => {
            const ctl = mkCtl(id, i);
            if (id === 'trends') return (
              <OverviewDeltaLayer
                snapshots={snapshots}
                igFollowers={igFollowers} ttFollowers={ttFollowers} ytSubs={ytSubs}
                igAnalytics={igAnalytics} ttAnalytics={ttAnalytics} ytAnalytics={ytAnalytics}
                igConnected={igConnected} ttConnected={ttConnected} ytConnected={ytConnected}
                flash={flash} setFollowerEdit={setFollowerEdit}
                analyticsWindow={analyticsWindow} setAnalyticsWindow={setAnalyticsWindow}
                followerEvents={followerEvents} isMobile={isMobile} setTab={setTab}
                secCtl={ctl} collapsed={!!ovC[id]}
                revenueByMonth={revenueByMonth} revenueMonths={REVENUE_MONTHS} />
            );
            if (id === 'revenue') return (
              <div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                  <div style={{ fontSize:10, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'2.5px', fontWeight:700 }}>revenue</div>
                  {ctl}
                </div>
                {!ovC[id] && (
                <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'1fr 1fr 1fr',gap:gutter }}>
                  <DeepCard tab="revenue" setTab={setTab} title="open revenue breakdown" onOpen={() => openRevenueDrill('paid')} style={{ borderLeft:`3px solid ${BLUE}` }}>
                    <div style={{ fontSize:10,color:'#2A4A5E',textTransform:'uppercase',letterSpacing:'2px',marginBottom:10,fontWeight:600 }}>Total Earned (2026)</div>
                    <div style={{ fontSize:isMobile?24:36,fontWeight:800,color:TEXT }}>{usd(totalRevenue2026)}</div>
                    <div style={{ fontSize:11,color:'#6E6E6E',marginTop:6 }}>{paidDeals2026.length} deals</div>
                    {momAbs != null && (
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:8, flexWrap:'wrap' }}>
                        <span style={{ fontSize:11, fontWeight:800, color: momAbs >= 0 ? '#16A34A' : '#DC2626' }}>
                          {momAbs >= 0 ? '▲ +' : '▼ '}{usd(Math.abs(momAbs))}
                        </span>
                        <span style={{ fontSize:10, color:'#6E6E6E' }}>{momLbl} mom</span>
                        <Sparkline values={vals26} up={momAbs >= 0} />
                      </div>
                    )}
                  </DeepCard>
                  <DeepCard tab="revenue" setTab={setTab} title="open pipeline breakdown" onOpen={() => openRevenueDrill('pipeline')} style={{ borderLeft:`3px solid ${YELL}` }}>
                    <div style={{ fontSize:10,color:'#2A4A5E',textTransform:'uppercase',letterSpacing:'2px',marginBottom:10,fontWeight:600 }}>Pipeline</div>
                    <div style={{ fontSize:isMobile?24:36,fontWeight:800,color:TEXT }}>{usd(pipelineValue)}</div>
                    <div style={{ fontSize:11,color:'#6E6E6E',marginTop:6 }}>{pipelineDeals.length} open deals</div>
                  </DeepCard>
                  {!isMobile && (
                    <DeepCard tab="deals" setTab={setTab} title="open deal" onOpen={() => { if (biggestDeal) setDealModal({ ...biggestDeal }); }} style={{ borderLeft:'3px solid #5DBF8A' }}>
                      <div style={{ fontSize:10,color:'#2A4A5E',textTransform:'uppercase',letterSpacing:'2px',marginBottom:10,fontWeight:600 }}>Biggest Deal</div>
                      <div style={{ fontSize:36,fontWeight:800,color:'#0A0A0A' }}>{biggestDeal ? usd(biggestDeal.v) : '$0'}</div>
                      <div style={{ fontSize:11,color:SLATE,marginTop:6 }}>{biggestDeal ? biggestDeal.b : 'no paid deals yet'}</div>
                    </DeepCard>
                  )}
                </div>
                )}
              </div>
            );

            if (id === 'milestones') return (
              <Card>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <Label>milestones 🏆</Label>
                  {ctl}
                </div>
                {!ovC[id] && (
                <div>

                {/* Completed milestones — full-width banners stacked at top */}
                {liveMilestones.filter(m => m.done).map(m => (
                  <div key={m.id} style={{
                    background:'#DCFCE7', border:'0.5px solid #86EFAC', borderRadius:8,
                    padding:12, marginBottom:8,
                    display:'flex', justifyContent:'space-between', alignItems:'center', gap:8,
                  }}>
                    <div style={{ fontSize:12, color:'#166534', fontWeight:500, lineHeight:1.4 }}>
                      <span style={{ marginRight:6 }}>{m.e}</span>{m.t}
                    </div>
                    <span style={{
                      background:'#166534', color:'#FFFFFF', fontSize:11, fontWeight:500,
                      padding:'4px 12px', borderRadius:999,
                      display:'inline-flex', alignItems:'center', gap:4, flexShrink:0,
                    }}>
                      <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:12, height:12 }}>
                        <svg viewBox="0 0 12 12" width="12" height="12" fill="none">
                          <path d="M2.5 6.2L5 8.7L9.5 4" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      Done
                    </span>
                  </div>
                ))}

                {/* In-progress milestones — 2-column tile grid */}
                <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:8, marginTop: liveMilestones.some(m=>m.done) ? 4 : 0 }}>
                  {liveMilestones.filter(m => !m.done).map(m => {
                    const label    = (m.t || '').split(':')[0];
                    const ringLen  = 94.2; // 2 * π * 15
                    const ringFill = ((m.pct || 0) / 100) * ringLen;
                    return (
                      <div key={m.id} style={{
                        background:'#FFFFFF', border:'0.5px solid #E5E7EB', borderRadius:8,
                        padding:14,
                        display:'flex', alignItems:'center', justifyContent:'space-between', gap:10,
                      }}>
                        <div style={{ display:'flex', flexDirection:'column', flex:1, minWidth:0 }}>
                          <div style={{ fontSize:12, color:'#6E6E6E', fontWeight:500, marginBottom:2, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                            <span style={{ marginRight:5 }}>{m.e}</span>{label}
                          </div>
                          {editMsId === m.id ? (
                            <div style={{ display:'flex', gap:6, alignItems:'center', marginBottom:2 }}>
                              <input autoFocus value={editMsVal} onChange={e => setEditMsVal(e.target.value)}
                                onKeyDown={e => { if(e.key==='Enter') saveMs(); if(e.key==='Escape') setEditMsId(null); }}
                                style={{ width:90, background:'#FFFFFF', border:`1px solid ${BLUE}`, borderRadius:5, padding:'3px 7px', color:TEXT, fontSize:18, fontWeight:500, fontFamily:'inherit', outline:'none' }} />
                              <button onClick={saveMs} style={{ fontSize:14, color:BLUE, background:'none', border:'none', cursor:'pointer', fontFamily:'inherit', padding:0 }}>✓</button>
                              <button onClick={() => setEditMsId(null)} style={{ fontSize:14, color:'#6E6E6E', background:'none', border:'none', cursor:'pointer', fontFamily:'inherit', padding:0 }}>✕</button>
                            </div>
                          ) : (
                            <div onClick={() => startEditMs(m)} title="Click to update"
                              style={{ fontSize:22, fontWeight:500, color:TEXT, lineHeight:1.1, cursor:'pointer', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                              {m.cur}
                            </div>
                          )}
                          <div style={{ fontSize:11, color:'#6E6E6E', marginTop:2 }}>goal {m.goal}</div>
                        </div>
                        <svg viewBox="0 0 36 36" style={{ width:88, height:88, flexShrink:0 }}>
                          <circle cx={18} cy={18} r={15} fill="none" stroke="rgba(120,120,120,0.15)" strokeWidth={3} />
                          <circle cx={18} cy={18} r={15} fill="none" stroke="#88EAF6" strokeWidth={3} strokeLinecap="round"
                            strokeDasharray={`${ringFill} ${ringLen}`}
                            transform="rotate(-90 18 18)" />
                          <text x={18} y={18} textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="500" fill={TEXT}>
                            {m.pct}%
                          </text>
                        </svg>
                      </div>
                    );
                  })}
                </div>

                {/* Posts this week — auto-counted across IG + TikTok + YouTube, deduped by day (cross-posts = 1) */}
                {(() => {
                  const ringLen  = 94.2;
                  const wkPct    = Math.min(100, Math.round((weeklyAutoCount / 4) * 100));
                  const ringFill = (wkPct / 100) * ringLen;
                  return (
                    <div style={{
                      background:'#FFFFFF', border:'0.5px solid #E5E7EB', borderRadius:8,
                      padding:14, marginTop:8,
                      display:'flex', alignItems:'center', justifyContent:'space-between', gap:10,
                    }}>
                      <div style={{ display:'flex', flexDirection:'column', flex:1, minWidth:0 }}>
                        <div style={{ fontSize:12, color:'#6E6E6E', fontWeight:500, marginBottom:2 }}>
                          <span style={{ marginRight:5 }}>📅</span>Posts this week
                        </div>
                        <div style={{ fontSize:22, fontWeight:500, color:TEXT, lineHeight:1.1 }}>
                          {weeklyAutoCount}
                        </div>
                        <div style={{ fontSize:11, color:'#6E6E6E', marginTop:2 }}>goal 4 · auto-tracked</div>
                      </div>
                      <svg viewBox="0 0 36 36" style={{ width:88, height:88, flexShrink:0 }}>
                        <circle cx={18} cy={18} r={15} fill="none" stroke="rgba(120,120,120,0.15)" strokeWidth={3} />
                        <circle cx={18} cy={18} r={15} fill="none" stroke="#88EAF6" strokeWidth={3} strokeLinecap="round"
                          strokeDasharray={`${ringFill} ${ringLen}`}
                          transform="rotate(-90 18 18)" />
                        <text x={18} y={18} textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="500" fill={TEXT}>
                          {wkPct}%
                        </text>
                      </svg>
                    </div>
                  );
                })()}
                </div>
                )}
              </Card>
            );
            if (id === 'deals') return (
              <Card>
                <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <span onClick={() => setTab('deals')} title="open deals" style={{ fontSize:10, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'2.5px', fontWeight:700, cursor:'pointer' }}>active deals</span>
                    {ctl}
                  </div>
                  <button onClick={() => setDealModal({ ...EMPTY_DEAL })} style={{ background:'none',border:`1px solid ${BLUE}44`,color:BLUE,borderRadius:8,padding:'6px 14px',fontSize:11,cursor:'pointer',fontFamily:'inherit',fontWeight:600 }}>
                    + New Deal
                  </button>
                </div>
                {!ovC[id] && (
              <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)',gap:isMobile?10:12 }}>
                {deals.filter(d=>['Pitching','Awaiting Approval'].includes(d.s)).slice(0,isMobile?4:8).map(d => (
                  <div key={d.id} onClick={() => setDealModal({ ...d })}
                    style={{ background:`${OCEAN}33`,borderRadius:10,padding:isMobile?'12px':14,border:`1px solid ${BDR}`,borderTop:`3px solid ${d.col}`,cursor:'pointer' }}>
                    <div style={{ fontSize:12,fontWeight:700,marginBottom:6 }}>{d.b}</div>
                    <div style={{ fontSize:isMobile?18:24,fontWeight:800,color:TEXT,marginBottom:4 }}>{usd(d.v)}</div>
                    <Tag color={statusColor(d.s)}>{d.s}</Tag>
                  </div>
                ))}
                </div>
                )}
              </Card>
            );
            return null;
          };
          return (
            <div style={{ display:'flex',flexDirection:'column',gap:gutter }}>
              {ovOrderSafe.map((id, i) => <div key={id}>{secBody(id, i)}</div>)}
            </div>
          );
        })()}

        {/* ══ BRAND DEALS ═══════════════════════════════════════ */}
        {tab === 'deals' && (
          <div>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16 }}>
              <Label>brand deal pipeline — 2026</Label>
              <button onClick={() => setDealModal({ ...EMPTY_DEAL })} style={{ background:BLUE,color:TEXT,border:'none',borderRadius:10,padding:'9px 18px',fontWeight:800,fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>
                + New Deal
              </button>
            </div>

            {/* Search + filters (stage counts stay based on all deals) */}
            <div style={{ display:'flex',gap:8,marginBottom:14,flexWrap:'wrap' }}>
              <input value={dealSearch} onChange={e => setDealSearch(e.target.value)} placeholder="Search brand…"
                style={{ background:'#fff',border:`1px solid ${BDR}`,borderRadius:8,padding:'8px 12px',fontSize:12,flex:'1 1 160px',fontFamily:'inherit',color:TEXT,outline:'none' }} />
              <select value={dealPlatform} onChange={e => setDealPlatform(e.target.value)}
                style={{ background:'#fff',border:`1px solid ${BDR}`,borderRadius:8,padding:'8px 10px',fontSize:12,fontFamily:'inherit',color:TEXT,outline:'none',cursor:'pointer' }}>
                {dealPlatforms.map(p => <option key={p} value={p}>{p === 'All' ? 'All platforms' : p}</option>)}
              </select>
              {!isMobile && (
                <select value={dealStage} onChange={e => setDealStage(e.target.value)}
                  style={{ background:'#fff',border:`1px solid ${BDR}`,borderRadius:8,padding:'8px 10px',fontSize:12,fontFamily:'inherit',color:TEXT,outline:'none',cursor:'pointer' }}>
                  <option value="All">All stages</option>
                  {STAGE_COLS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              )}
            </div>

            {/* Board / Calendar toggle */}
            <div style={{ display:'flex',gap:8,marginBottom:12,alignItems:'center',flexWrap:'wrap' }}>
              <div style={{ display:'flex',background:'#FFFFFF',border:`1px solid ${BDR}`,borderRadius:8,overflow:'hidden' }}>
                {[['board','board'],['calendar','calendar']].map(([v,lbl]) => (
                  <button key={v} onClick={() => setDealView(v)}
                    style={{ padding:'7px 14px',border:'none',cursor:'pointer',fontFamily:'inherit',fontWeight:700,fontSize:11,
                      background:dealView===v?BLUE:'transparent',color:dealView===v?TEXT:'#888',transition:'all 0.15s' }}>{lbl}</button>
                ))}
              </div>
              {dealView === 'calendar' && (
                <div style={{ display:'flex',gap:6,alignItems:'center' }}>
                  <button onClick={() => setCalCursor(c => c.m === 0 ? { y:c.y-1, m:11 } : { y:c.y, m:c.m-1 })}
                    style={{ background:'#FFFFFF',border:`1px solid ${BDR}`,borderRadius:8,padding:'6px 12px',fontSize:12,cursor:'pointer',fontFamily:'inherit',color:TEXT }}>‹</button>
                  <div style={{ fontSize:12,fontWeight:800,minWidth:130,textAlign:'center' }}>
                    {new Date(calCursor.y, calCursor.m, 1).toLocaleDateString('en-US',{month:'long',year:'numeric'})}
                  </div>
                  <button onClick={() => setCalCursor(c => c.m === 11 ? { y:c.y+1, m:0 } : { y:c.y, m:c.m+1 })}
                    style={{ background:'#FFFFFF',border:`1px solid ${BDR}`,borderRadius:8,padding:'6px 12px',fontSize:12,cursor:'pointer',fontFamily:'inherit',color:TEXT }}>›</button>
                  <button onClick={() => { const d = new Date(); setCalCursor({ y:d.getFullYear(), m:d.getMonth() }); }}
                    style={{ background:'none',border:'none',fontSize:11,color:BLUE,cursor:'pointer',fontFamily:'inherit',fontWeight:700 }}>today</button>
                </div>
              )}
            </div>

            {/* Bulk actions bar */}
            {selDeals.length > 0 && (
              <div style={{ display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',background:`${BLUE}11`,border:`1px solid ${BLUE}44`,borderRadius:10,padding:'10px 12px',marginBottom:12 }}>
                <div style={{ fontSize:12,fontWeight:800 }}>{selDeals.length} selected</div>
                <select value={bulkStage} onChange={e => setBulkStage(e.target.value)}
                  style={{ background:'#fff',border:`1px solid ${BDR}`,borderRadius:8,padding:'7px 10px',fontSize:11,fontFamily:'inherit',color:TEXT,outline:'none',cursor:'pointer' }}>
                  <option value="">move to stage…</option>
                  {STAGE_COLS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button disabled={!bulkStage} onClick={() => { setDeals(prev => prev.map(d => selDeals.includes(d.id) ? { ...d, s:bulkStage } : d)); showToast(`Moved ${selDeals.length} to ${bulkStage}`); setSelDeals([]); setBulkStage(''); }}
                  style={{ background:!bulkStage?'#FFFFFF':BLUE,color:!bulkStage?'#6E6E6E':TEXT,border:`1px solid ${BDR}`,borderRadius:8,padding:'7px 12px',fontSize:11,fontWeight:700,cursor:!bulkStage?'default':'pointer',fontFamily:'inherit' }}>move</button>
                <input type="date" value={bulkDate} onChange={e => setBulkDate(e.target.value)}
                  style={{ background:'#fff',border:`1px solid ${BDR}`,borderRadius:8,padding:'6px 10px',fontSize:11,fontFamily:'inherit',color:TEXT,outline:'none',colorScheme:'light',cursor:'pointer' }} />
                <button disabled={!bulkDate} onClick={() => { setDeals(prev => prev.map(d => selDeals.includes(d.id) ? { ...d, remindDate:bulkDate } : d)); showToast(`Follow-up date set on ${selDeals.length}`); setSelDeals([]); setBulkDate(''); }}
                  style={{ background:!bulkDate?'#FFFFFF':BLUE,color:!bulkDate?'#6E6E6E':TEXT,border:`1px solid ${BDR}`,borderRadius:8,padding:'7px 12px',fontSize:11,fontWeight:700,cursor:!bulkDate?'default':'pointer',fontFamily:'inherit' }}>set follow-up</button>
                <button onClick={() => { if (!window.confirm(`Archive ${selDeals.length} deal${selDeals.length > 1 ? 's' : ''} (move to Declined)?`)) return; setDeals(prev => prev.map(d => selDeals.includes(d.id) ? { ...d, s:'Declined' } : d)); showToast('Archived to Declined'); setSelDeals([]); }}
                  style={{ background:'#fff',border:`1px solid #f8717166`,borderRadius:8,padding:'7px 12px',fontSize:11,fontWeight:700,cursor:'pointer',fontFamily:'inherit',color:'#A32D2D' }}>archive</button>
                <button onClick={() => setSelDeals([])}
                  style={{ background:'none',border:'none',fontSize:11,color:SLATE,cursor:'pointer',fontFamily:'inherit',fontWeight:600 }}>clear</button>
              </div>
            )}

            {dealView === 'calendar' ? (
              /* Calendar: month grid plotting deals by reminder + task due dates */
              (() => {
                const { y, m } = calCursor;
                const todayLA = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
                const startDay = new Date(y, m, 1).getDay();
                const daysInMonth = new Date(y, m + 1, 0).getDate();
                const cells = [];
                for (let i = 0; i < startDay; i++) cells.push(null);
                for (let dd = 1; dd <= daysInMonth; dd++) cells.push(dd);
                const dayKey = dd => `${y}-${String(m + 1).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
                const itemsFor = dd => {
                  const k = dayKey(dd);
                  return deals.filter(d => dealMatchesQuery(d) && (d.remindDate === k || (d.tasks || []).some(t => t.due === k)));
                };
                return (
                  <div>
                    <div style={{ display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:4,marginBottom:4 }}>
                      {['sun','mon','tue','wed','thu','fri','sat'].map(w => (
                        <div key={w} style={{ fontSize:9,color:SLATE,textTransform:'uppercase',letterSpacing:'1px',textAlign:'center',fontWeight:700 }}>{w}</div>
                      ))}
                    </div>
                    <div style={{ display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:4 }}>
                      {cells.map((dd, i) => {
                        if (!dd) return <div key={'e' + i} style={{ minHeight:64 }} />;
                        const k = dayKey(dd);
                        const items = itemsFor(dd);
                        const isToday = k === todayLA;
                        return (
                          <div key={k} style={{ minHeight:64,background:CARD,border:`1px solid ${isToday ? BLUE : BDR}`,borderRadius:8,padding:6,overflow:'hidden' }}>
                            <div style={{ fontSize:10,fontWeight:isToday ? 800 : 400,color:isToday ? BLUE : '#888',marginBottom:4 }}>{dd}</div>
                            {items.slice(0, 3).map(d => {
                              const overdue = (d.remindDate === k && d.remindDate < todayLA)
                                || (d.tasks || []).some(t => !t.done && t.due === k && t.due < todayLA);
                              return (
                                <button key={d.id} onClick={() => setDealModal({ ...d })} title={`${d.b} — open deal`}
                                  style={{ display:'block',width:'100%',textAlign:'left',fontSize:9,fontWeight:700,padding:'2px 5px',marginBottom:3,
                                    borderRadius:5,cursor:'pointer',fontFamily:'inherit',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',
                                    background:overdue ? '#FDEAEA' : `${OCEAN}33`,border:`1px solid ${overdue ? '#f8717166' : OCEAN}`,
                                    color:overdue ? '#A32D2D' : '#0A0A0A' }}>
                                  {d.b}
                                </button>
                              );
                            })}
                            {items.length > 3 && <div style={{ fontSize:8,color:SLATE }}>+{items.length - 3} more</div>}
                          </div>
                        );
                      })}
                    </div>
                    <div style={{ fontSize:10,color:SLATE,marginTop:8 }}>plotted by follow-up reminder date + task due dates · red = overdue · respects search + platform filter</div>
                  </div>
                );
              })()
            ) : isMobile ? (
              /* Mobile: stacked stage sections — stage total up top, first 3 deals, expand for the rest (Option A layout, approved 2026-10-25) */
              <div>
                {STAGE_COLS.map(status => {
                  const stageAll = deals.filter(d => d.s === status);
                  const stageDeals = stageAll.filter(dealMatchesQuery).sort((a, b) => dealDateVal(b) - dealDateVal(a));
                  const filtering = !!(dealSearch.trim() || dealPlatform !== 'All');
                  if (filtering && stageDeals.length === 0) return null;
                  const total = stageAll.reduce((s, d) => s + dealAmount(d.v), 0);
                  const giftedN = stageAll.filter(d => dealAmount(d.v) <= 0).length;
                  const expanded = !!expandedStages[status];
                  const visible = expanded ? stageDeals : stageDeals.slice(0, 3);
                  return (
                    <div key={status} style={{ marginBottom:18 }}>
                      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-end',borderBottom:`2px solid ${YELL}`,paddingBottom:8,marginBottom:10 }}>
                        <div>
                          <div style={{ fontSize:14,fontWeight:800,color:'#2A4A5E' }}>{status}</div>
                          <div style={{ fontSize:11,color:SLATE }}>{stageAll.length} deal{stageAll.length === 1 ? '' : 's'}{giftedN ? ` · ${giftedN} gifted` : ''}</div>
                        </div>
                        <div style={{ textAlign:'right' }}>
                          <div style={{ fontSize:9,fontWeight:700,letterSpacing:'1px',color:SLATE,textTransform:'uppercase' }}>total in stage</div>
                          <div style={{ fontSize:19,fontWeight:800,fontVariantNumeric:'tabular-nums',color:TEXT }}>{usd(total)}</div>
                        </div>
                      </div>
                      <div style={{ display:'flex',flexDirection:'column',gap:10 }}>
                        {visible.map(d => (
                    <div key={d.id} style={{ background:CARD,border:`1px solid ${BDR}`,borderLeft:`4px solid ${d.col}`,borderRadius:10,padding:16 }}>
                      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8 }}>
                        <div style={{ display:'flex',alignItems:'flex-start',gap:8,minWidth:0 }}>
                          <input type="checkbox" checked={selDeals.includes(d.id)} title="select for bulk actions"
                            onChange={() => setSelDeals(p => p.includes(d.id) ? p.filter(x => x !== d.id) : [...p, d.id])}
                            style={{ marginTop:3,cursor:'pointer',accentColor:BLUE,flexShrink:0 }} />
                          <div style={{ fontSize:15,fontWeight:700 }}>{d.b}</div>
                        </div>
                        <button onClick={() => setDealModal({ ...d })} style={{ background:'none',border:`1px solid ${BDR}`,borderRadius:6,padding:'4px 10px',color:'#6E6E6E',fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>✏</button>
                      </div>
                      <div style={{ fontSize:22,fontWeight:800,color:d.s==='Paid'?'#4ade80':BLUE,marginBottom:8 }}>{d.v ? usd(d.v) : 'gifted'}</div>
                      <div style={{ display:'flex',gap:8,flexWrap:'wrap' }}>
                        <Tag color="#666">{d.p}</Tag>
                        {d.d && d.d!=='TBC' && <Tag color={YELL}>{d.d}</Tag>}
                        {d.del && <span style={{ fontSize:10,color:'#6E6E6E' }}>{d.del}</span>}
                      </div>
                      {/* per-deal tasks */}
                      <div style={{ marginTop:10,borderTop:`1px solid ${OCEAN}66`,paddingTop:8 }}>
                        <button onClick={() => setOpenTasks(p => ({ ...p, [d.id]:!p[d.id] }))}
                          style={{ background:'none',border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:11,color:BLUE,fontWeight:700,padding:0 }}>
                          {(() => { const open = (d.tasks || []).filter(t => !t.done).length;
                            return open ? `☑ ${open} open task${open > 1 ? 's' : ''}` : '＋ add task'; })()}
                        </button>
                        {openTasks[d.id] && (
                          <div style={{ marginTop:6 }}>
                            {(d.tasks || []).map(t => (
                              <div key={t.id} style={{ display:'flex',alignItems:'center',gap:6,padding:'5px 0' }}>
                                <input type="checkbox" checked={!!t.done}
                                  onChange={() => setDeals(prev => prev.map(x => x.id === d.id ? { ...x, tasks:(x.tasks || []).map(y => y.id === t.id ? { ...y, done:!y.done } : y) } : x))}
                                  style={{ cursor:'pointer',accentColor:BLUE,flexShrink:0 }} />
                                <span style={{ flex:1,fontSize:12,color:t.done ? '#6E6E6E' : '#0A0A0A',textDecoration:t.done ? 'line-through' : 'none' }}>{t.text}</span>
                                {t.due && <span style={{ fontSize:10,whiteSpace:'nowrap',
                                  color:(!t.done && t.due < new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date())) ? '#A32D2D' : '#888',
                                  fontWeight:(!t.done && t.due < new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date())) ? 700 : 400 }}>{t.due}</span>}
                                <button onClick={() => setDeals(prev => prev.map(x => x.id === d.id ? { ...x, tasks:(x.tasks || []).filter(y => y.id !== t.id) } : x))}
                                  title="delete task" style={{ background:'none',border:'none',color:'#6E6E6E',cursor:'pointer',fontSize:11,padding:0,flexShrink:0 }}>✕</button>
                              </div>
                            ))}
                            <div style={{ display:'flex',gap:4,marginTop:4 }}>
                              <input value={(taskInputs[d.id] || {}).text || ''} placeholder="new task…"
                                onChange={e => setTaskInputs(p => ({ ...p, [d.id]:{ ...(p[d.id] || {}), text:e.target.value } }))}
                                style={{ flex:1,minWidth:0,fontSize:12,padding:'6px 8px',border:`1px solid ${BDR}`,borderRadius:6,fontFamily:'inherit',outline:'none' }} />
                              <input type="date" value={(taskInputs[d.id] || {}).due || ''}
                                onChange={e => setTaskInputs(p => ({ ...p, [d.id]:{ ...(p[d.id] || {}), due:e.target.value } }))}
                                style={{ fontSize:12,padding:'5px 6px',border:`1px solid ${BDR}`,borderRadius:6,fontFamily:'inherit',colorScheme:'light' }} />
                              <button onClick={() => { const ti = taskInputs[d.id] || {}; if (!ti.text?.trim()) return;
                                  const nt = { id:Date.now(), text:ti.text.trim(), due:ti.due || '', done:false };
                                  setDeals(prev => prev.map(x => x.id === d.id ? { ...x, tasks:[...(x.tasks || []), nt] } : x));
                                  setTaskInputs(p => ({ ...p, [d.id]:{ text:'', due:'' } })); }}
                                style={{ fontSize:12,background:BLUE,color:TEXT,border:'none',borderRadius:6,padding:'6px 12px',cursor:'pointer',fontFamily:'inherit',fontWeight:700,flexShrink:0 }}>add</button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                        ))}
                        {stageDeals.length === 0 && (
                          <div style={{ padding:'18px',textAlign:'center',fontSize:12,color:'#6E6E6E',borderRadius:10,border:`1px dashed ${BDR}` }}>No deals in this stage</div>
                        )}
                      </div>
                      {stageDeals.length > 3 && (
                        <button onClick={() => setExpandedStages(p => ({ ...p, [status]:!p[status] }))}
                          style={{ background:'none',border:'none',color:'#2A4A5E',fontSize:12,fontWeight:700,cursor:'pointer',fontFamily:'inherit',padding:'8px 0 0' }}>
                          {expanded ? 'show less \u2212' : `show all ${stageDeals.length} ${status.toLowerCase()} +`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Desktop: drag-and-drop columns */
              <div style={{ display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:12 }}>
                {STAGE_COLS.map(status => (
                  <div key={status}
                    onDragOver={e => { e.preventDefault(); setDragOver(status); }}
                    onDragLeave={() => setDragOver(null)}
                    onDrop={() => handleDrop(status)}
                    style={{ minHeight:120,borderRadius:12,padding:'8px 6px',background:dragOver===status?`${STAGE_COLORS[status]}15`:'transparent',border:`2px dashed ${dragOver===status?STAGE_COLORS[status]:'transparent'}`,transition:'all 0.15s' }}>
                    <div style={{ fontSize:10,color:STAGE_COLORS[status],fontWeight:700,marginBottom:10,textTransform:'uppercase',letterSpacing:'1.5px',padding:'0 6px' }}>
                      {status} ({deals.filter(d=>d.s===status).length})
                      {(() => {
                        const sa = deals.filter(d => d.s === status);
                        const tot = sa.reduce((s, d) => s + dealAmount(d.v), 0);
                        const giftedN = sa.filter(d => dealAmount(d.v) <= 0).length;
                        return <div style={{ textTransform:'none',letterSpacing:'0',fontWeight:700,fontSize:11,color:TEXT,marginTop:3 }}>
                          {usd(tot)} total{giftedN ? <span style={{ fontWeight:400,fontSize:9,color:SLATE }}> · {giftedN} gifted</span> : null}</div>;
                      })()}
                    </div>
                    {dealsForColumn(status).sort((a,b)=>dealDateVal(b)-dealDateVal(a)).map(d => (
                      <div key={d.id} draggable onDragStart={() => setDragId(d.id)} onDragEnd={() => { setDragId(null); setDragOver(null); }}
                        style={{ background:CARD,border:`1px solid ${BDR}`,borderTop:`3px solid ${d.col}`,borderRadius:10,padding:14,marginBottom:10,opacity:dragId===d.id?0.4:1,userSelect:'none',cursor:'grab' }}>
                        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:4 }}>
                          <div style={{ display:'flex',alignItems:'flex-start',gap:6,minWidth:0 }}>
                            <input type="checkbox" checked={selDeals.includes(d.id)} title="select for bulk actions"
                              onDragStart={e => e.stopPropagation()}
                              onChange={() => setSelDeals(p => p.includes(d.id) ? p.filter(x => x !== d.id) : [...p, d.id])}
                              style={{ marginTop:2,cursor:'pointer',accentColor:BLUE,flexShrink:0 }} />
                            <div style={{ fontSize:13,fontWeight:700 }}>{d.b}</div>
                          </div>
                          <button onClick={e => { e.stopPropagation(); setDealModal({ ...d }); }}
                            style={{ background:'none',border:`1px solid ${BDR}`,borderRadius:6,padding:'3px 8px',color:'#6E6E6E',fontSize:11,cursor:'pointer',fontFamily:'inherit',flexShrink:0,marginLeft:6 }}>✏</button>
                        </div>
                        <div style={{ fontSize:10,color:'#6E6E6E',marginBottom:8 }}>{d.p}</div>
                        <div style={{ fontSize:d.v?18:12,fontWeight:800,color:d.s==='Paid'?'#4ade80':d.v?BLUE:'#888',marginBottom:6 }}>{d.v ? usd(d.v) : 'gifted'}</div>
                        {d.d && d.d!=='TBC' && <div style={{ fontSize:11,color:'#8A6A10',marginBottom:4 }}>{d.d}</div>}
                        {d.del && <div style={{ fontSize:10,color:'#6E6E6E' }}>{d.del}</div>}
                        {canonStage(d.s) !== 'Paid' && d.nextStep && <div style={{ fontSize:10,color:BLUE,marginTop:6,borderTop:`1px solid ${OCEAN}66`,paddingTop:6 }}>→ {d.nextStep}</div>}
                        {canonStage(d.s) !== 'Paid' && d.remindDate && <div style={{ fontSize:9,color:YELL,marginTop:3 }}>🔔 {d.remindDate}</div>}
                        {(d.videoLink || d.invoiceUrl) && (
                          <div style={{ display:'flex',gap:8,marginTop:6,borderTop:`1px solid ${OCEAN}66`,paddingTop:6 }}>
                            {d.videoLink && <a href={d.videoLink} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()} style={{ fontSize:10,color:'#88EAF6',textDecoration:'none',fontWeight:600 }}>📹 Video</a>}
                            {d.invoiceUrl && <a href={d.invoiceUrl} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()} style={{ fontSize:10,color:'#E1D9AE',textDecoration:'none',fontWeight:600 }}>🧾 Invoice</a>}
                          </div>
                        )}
                        {/* per-deal tasks — structured next steps with due dates */}
                        <div onDragStart={e => e.stopPropagation()} style={{ marginTop:6,borderTop:`1px solid ${OCEAN}66`,paddingTop:6 }}>
                          <button onClick={() => setOpenTasks(p => ({ ...p, [d.id]:!p[d.id] }))}
                            style={{ background:'none',border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:10,color:BLUE,fontWeight:700,padding:0 }}>
                            {(() => { const open = (d.tasks || []).filter(t => !t.done).length;
                              return open ? `☑ ${open} open task${open > 1 ? 's' : ''}` : '＋ add task'; })()}
                          </button>
                          {openTasks[d.id] && (
                            <div style={{ marginTop:6 }}>
                              {(d.tasks || []).map(t => (
                                <div key={t.id} style={{ display:'flex',alignItems:'center',gap:6,padding:'4px 0' }}>
                                  <input type="checkbox" checked={!!t.done}
                                    onChange={() => setDeals(prev => prev.map(x => x.id === d.id ? { ...x, tasks:(x.tasks || []).map(y => y.id === t.id ? { ...y, done:!y.done } : y) } : x))}
                                    style={{ cursor:'pointer',accentColor:BLUE,flexShrink:0 }} />
                                  <span style={{ flex:1,fontSize:11,color:t.done ? '#6E6E6E' : '#0A0A0A',textDecoration:t.done ? 'line-through' : 'none' }}>{t.text}</span>
                                  {t.due && <span style={{ fontSize:9,whiteSpace:'nowrap',
                                    color:(!t.done && t.due < new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date())) ? '#A32D2D' : '#888',
                                    fontWeight:(!t.done && t.due < new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date())) ? 700 : 400 }}>{t.due}</span>}
                                  <button onClick={() => setDeals(prev => prev.map(x => x.id === d.id ? { ...x, tasks:(x.tasks || []).filter(y => y.id !== t.id) } : x))}
                                    title="delete task" style={{ background:'none',border:'none',color:'#6E6E6E',cursor:'pointer',fontSize:10,padding:0,flexShrink:0 }}>✕</button>
                                </div>
                              ))}
                              <div style={{ display:'flex',gap:4,marginTop:4 }}>
                                <input value={(taskInputs[d.id] || {}).text || ''} placeholder="new task…"
                                  onChange={e => setTaskInputs(p => ({ ...p, [d.id]:{ ...(p[d.id] || {}), text:e.target.value } }))}
                                  onKeyDown={e => { if (e.key === 'Enter') { const ti = taskInputs[d.id] || {}; if (!ti.text?.trim()) return;
                                    const nt = { id:Date.now(), text:ti.text.trim(), due:ti.due || '', done:false };
                                    setDeals(prev => prev.map(x => x.id === d.id ? { ...x, tasks:[...(x.tasks || []), nt] } : x));
                                    setTaskInputs(p => ({ ...p, [d.id]:{ text:'', due:'' } })); } }}
                                  style={{ flex:1,minWidth:0,fontSize:11,padding:'5px 8px',border:`1px solid ${BDR}`,borderRadius:6,fontFamily:'inherit',outline:'none' }} />
                                <input type="date" value={(taskInputs[d.id] || {}).due || ''}
                                  onChange={e => setTaskInputs(p => ({ ...p, [d.id]:{ ...(p[d.id] || {}), due:e.target.value } }))}
                                  style={{ fontSize:11,padding:'4px 6px',border:`1px solid ${BDR}`,borderRadius:6,fontFamily:'inherit',colorScheme:'light' }} />
                                <button onClick={() => { const ti = taskInputs[d.id] || {}; if (!ti.text?.trim()) return;
                                    const nt = { id:Date.now(), text:ti.text.trim(), due:ti.due || '', done:false };
                                    setDeals(prev => prev.map(x => x.id === d.id ? { ...x, tasks:[...(x.tasks || []), nt] } : x));
                                    setTaskInputs(p => ({ ...p, [d.id]:{ text:'', due:'' } })); }}
                                  style={{ fontSize:11,background:BLUE,color:TEXT,border:'none',borderRadius:6,padding:'5px 10px',cursor:'pointer',fontFamily:'inherit',fontWeight:700,flexShrink:0 }}>add</button>
                              </div>
                            </div>
                          )}
                        </div>
                        <div style={{ marginTop:8,fontSize:9,color:'#6E6E6E',textAlign:'right' }}>drag to move</div>
                      </div>
                    ))}
                    {dealsForColumn(status).length === 0 && (
                      <div style={{ padding:'20px 10px',textAlign:'center',fontSize:11,color:'#6E6E6E',borderRadius:8,border:`1px dashed #222` }}>drop here</div>
                    )}
                  </div>
                ))}
              </div>
            )}
            {/* Follow-ups — below the board, aligned grid rows (Option A layout, approved 2026-10-25) */}
            {(() => {
              const todayLA = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
              const items = [];
              deals.forEach(d => {
                if (['Paid','Declined'].includes(canonStage(d.s))) return;
                (d.tasks || []).forEach(t => {
                  if (!t.done && t.due && t.due < todayLA) items.push({ deal:d, kind:'task', text:t.text, due:t.due, tid:t.id });
                });
                if (d.nextStep && d.remindDate && d.remindDate < todayLA)
                  items.push({ deal:d, kind:'reminder', text:d.nextStep, due:d.remindDate, tid:null });
              });
              items.sort((a, b) => a.due < b.due ? -1 : 1);
              if (!items.length) return null;
              const fmtDue = k => new Date(k + 'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
              return (
                <div style={{ background:'#FFFFFF',border:`1px solid ${BDR}`,borderTop:'4px solid #A32D2D',borderRadius:12,padding:'12px 14px',marginTop:14 }}>
                  <div style={{ fontSize:12,fontWeight:800,color:'#A32D2D',marginBottom:2 }}>overdue follow-ups ({items.length})</div>
                  {items.map((it, i) => (
                    <div key={it.kind + '-' + (it.tid || it.deal.id) + '-' + i}
                      style={{ display:'grid',gridTemplateColumns:'88px 1fr 76px',gap:10,padding:'9px 0',borderTop:i ? `1px solid ${BDR}` : 'none',alignItems:'start' }}>
                      <span style={{ fontWeight:700,fontSize:12 }}>{it.deal.b}</span>
                      <span style={{ color:'#4A4A4A',fontSize:12,lineHeight:1.45 }}>{it.kind === 'reminder' && <span style={{ fontSize:9,color:'#8A6A10',fontWeight:700,marginRight:4 }}>reminder</span>}{it.text}</span>
                      <span style={{ textAlign:'right' }}>
                        <span style={{ display:'block',color:'#A32D2D',fontSize:10,fontWeight:700,whiteSpace:'nowrap',marginBottom:5 }}>due {fmtDue(it.due)}</span>
                        {it.kind === 'task'
                          ? <button onClick={() => { setDeals(prev => prev.map(x => x.id === it.deal.id ? { ...x, tasks:(x.tasks || []).map(t => t.id === it.tid ? { ...t, done:true } : t) } : x)); showToast('Task done!'); }}
                              style={{ background:'#FFFFFF',border:'1px solid #1A7A40',borderRadius:999,padding:'4px 12px',fontSize:10,fontWeight:700,cursor:'pointer',fontFamily:'inherit',color:'#1A7A40' }}>\u2713 done</button>
                          : <button onClick={() => setDealModal({ ...it.deal })}
                              style={{ background:BLUE,border:'none',borderRadius:999,padding:'4px 12px',fontSize:10,fontWeight:700,cursor:'pointer',fontFamily:'inherit',color:TEXT }}>open</button>}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* ══ REVENUE ═══════════════════════════════════════════ */}
        {tab === 'revenue' && (() => {
          // ── honest year framing: KPIs + chart scoped to 2026; 2025 shown only as labeled context ──
          const yr = new Date().getFullYear();
          const idx26r = rev2026Idx(REVENUE_MONTHS);
          const rev26 = idx26r.map(i => revenueByMonth[i]);
          let bestI = 0;
          rev26.forEach((d, i) => { if (((d || {}).r || 0) > ((rev26[bestI] || {}).r || 0)) bestI = i; });
          const best26 = rev26[bestI] || { m:'—', r:0 };
          // Best-month drill target: YYYY-MM key matching the deal month grouping.
          const bestYM = REVENUE_MONTHS[idx26r[bestI]] || { y:2026, m:0 };
          const bestMonthKey = bestYM.y + '-' + String(bestYM.m + 1).padStart(2, '0');
          const bestMonthLabel = MONTH_ABBR[bestYM.m] + ' ' + bestYM.y;
          // chart rows: 2026 solid; dashed overlay = prior 4-month period aligned by index
          const revRows = idx26r.map((ri, k) => ({
            m: (revenueByMonth[ri] || {}).m || '',
            r: (revenueByMonth[ri] || {}).r || 0,
            prev: (revenueByMonth[k] || {}).r || 0,
          }));
          const nov25 = (revenueByMonth[0] || {}).r || 0;
          const dec25 = (revenueByMonth[1] || {}).r || 0;
          const paid2025 = paidDeals.filter(d => dealYear(d.d, yr) === 2025);
          // accounts receivable: delivered / awaiting approval with a value
          const arDeals = deals
            .filter(d => ['Delivered', 'Awaiting Approval'].includes(canonStage(d.s)) && dealAmount(d.v) > 0)
            .sort((a, b) => dealAmount(b.v) - dealAmount(a.v));
          const arTotal = arDeals.reduce((s, d) => s + dealAmount(d.v), 0);
          const compDeals = paidDeals2026.filter(d =>
            (revPlatform === 'All' || d.p === revPlatform) &&
            (!revBrandQ.trim() || (d.b || '').toLowerCase().includes(revBrandQ.trim().toLowerCase())));
          const filtStyle = { background:'#fff', border:`1px solid ${BDR}`, borderRadius:8, padding:'8px 10px', fontSize:12, fontFamily:'inherit', color:TEXT, outline:'none' };
          return (
          <div style={{ display:'flex',flexDirection:'column',gap:gutter }}>
            {revDrill ? (() => {
              const isPipe = revDrill.scope === 'pipeline';
              const list = isPipe ? pipelineDeals : paidDeals2026;
              const headline = isPipe ? usd(pipelineValue) : usd(totalRevenue2026);
              const sub = isPipe ? `${pipelineDeals.length} open deals` : `${paidDeals2026.length} paid deals · 2026`;
              return revDrill.view === 'cats' ? (
                <DealBreakdown deals={list} title={isPipe ? 'pipeline breakdown' : 'revenue breakdown'}
                  headline={headline} sub={sub}
                  onPick={(mode, key, label) => setRevDrill({ view:'list', scope: revDrill.scope, mode, key, label })}
                  onBack={() => setRevDrill(null)} backLabel="revenue" isMobile={isMobile}
                  key={isPipe ? 'pipe' : 'paid'}
                  storageKey={isPipe ? "revenue_drill_mode_pipeline" : "revenue_drill_mode_paid"}
                  defaultMode={isPipe ? "stage" : "brand"} />
              ) : (
                <DealDrillList deals={list} mode={revDrill.mode} groupKey={revDrill.key} label={revDrill.label}
                  onBack={() => (revDrill.entry === 'cards' ? setRevDrill(null) : setRevDrill({ view:'cats', scope: revDrill.scope }))}
                  onOpenDeal={(d) => setDealModal({ ...d })}
                  isMobile={isMobile} />
              );
            })() : (
            <>
            <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'1fr 1fr 1fr 1fr',gap:gutter }}>
              {[
                { lbl:'Total Earned (2026)',  val:usd(totalRevenue2026),           color:BLUE,      sub:`${paidDeals2026.length} paid deals`,
                  onClick:() => setRevDrill({ view:'cats', scope:'paid' }), hint:'tap for deal breakdown' },
                { lbl:'Active Pipeline',      val:usd(pipelineValue),             color:YELL,      sub:`${pipelineDeals.length} open deals`,
                  onClick:() => setRevDrill({ view:'cats', scope:'pipeline' }), hint:'tap for deal breakdown' },
                { lbl:'Avg Deal Value',       val:usd(totalRevenue2026/Math.max(paidDeals2026.length,1)), color:'#a78bfa', sub:'paid deals only' },
                { lbl:'Best Month (2026)',    val:usd(best26.r),                  color:'#4ade80', sub:`${best26.m} 2026`,
                  onClick:() => setRevDrill({ view:'list', scope:'paid', mode:'month', key:bestMonthKey, label:bestMonthLabel, entry:'cards' }), hint:'tap to see deals' },
              ].map(({ lbl, val, color, sub, onClick, hint }) => (
                <Card key={lbl} onClick={onClick} style={{ background:`${OCEAN}55`, borderLeft:`3px solid ${color}` }}>
                  <div style={{ fontSize:9,color:'#2A4A5E',textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:10 }}>{lbl}</div>
                  <div style={{ fontSize:isMobile?20:26,fontWeight:800,color:TEXT }}>{val}</div>
                  {sub && <div style={{ fontSize:11,color:SLATE,marginTop:6 }}>{sub}</div>}
                  {hint && <div style={{ fontSize:10,color:'#6E6E6E',marginTop:4 }}>{hint}</div>}
                </Card>
              ))}
            </div>
            <Card>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8 }}>
                <Label>monthly revenue (2026)</Label>
                <div style={{ display:'flex', gap:14, fontSize:10, color:SLATE, marginBottom:14, flexWrap:'wrap' }}>
                  <span><span style={{ display:'inline-block', width:14, height:3, background:BLUE, borderRadius:2, marginRight:5, verticalAlign:'middle' }} />2026</span>
                  <span><span style={{ display:'inline-block', width:14, borderTop:`2px dashed ${SLATE}`, marginRight:5, verticalAlign:'middle' }} />prior period</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={isMobile?170:230}>
                <AreaChart data={revRows} margin={{ top:4, right:8, bottom:20, left:4 }}>
                  <defs>
                    <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={BLUE} stopOpacity={0.28} />
                      <stop offset="100%" stopColor={BLUE} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={BDR} />
                  <XAxis dataKey="m" stroke="#333" tick={{ fill:'#555',fontSize:11 }}
                    label={{ value:'month', position:'insideBottom', offset:-4, fontSize:10, fill:'#6E6E6E' }} />
                  <YAxis stroke="#333" tick={{ fill:'#555',fontSize:11 }} tickFormatter={v=>`$${v}`} width={44} />
                  <Tooltip contentStyle={{ background:CARD,border:`1px solid ${BDR}`,borderRadius:8,fontSize:12 }}
                    formatter={(v, name) => [usd(v), name === 'prev' ? 'prior period (nov 2025 – feb 2026)' : '2026']} />
                  <Area type="monotone" dataKey="prev" name="prev" stroke={SLATE} strokeWidth={1.5} strokeDasharray="5 4" fill="none" />
                  <Area type="monotone" dataKey="r" name="r" stroke={BLUE} strokeWidth={2} fill="url(#rg)" />
                </AreaChart>
              </ResponsiveContainer>
              <div style={{ fontSize:10, color:'#6E6E6E', marginTop:6 }}>dashed line: prior 4-month period (nov 2025 – feb 2026), aligned by month index</div>
            </Card>
            <Card>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', flexWrap:'wrap', gap:8 }}>
                <Label>accounts receivable</Label>
                <div style={{ fontSize:18, fontWeight:800, color:TEXT, marginBottom:14 }}>{usd(arTotal)}</div>
              </div>
              <div style={{ fontSize:11, color:SLATE, marginTop:-8, marginBottom:10 }}>delivered or awaiting approval · not yet paid</div>
              {arDeals.length === 0 && <div style={{ fontSize:12, color:'#6E6E6E' }}>nothing outstanding — nice.</div>}
              {arDeals.map(d => (
                <div key={d.id} onClick={() => setDealModal({ ...d })}
                  style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 0',borderBottom:`1px solid ${BDR}`,cursor:'pointer' }}>
                  <div style={{ minWidth:0 }}>
                    <div style={{ fontSize:isMobile?13:14,fontWeight:600,marginBottom:4 }}>{d.b}</div>
                    <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                      <Tag color={statusColor(d.s)}>{d.s}</Tag>
                      {d.invoiceUrl && <a href={d.invoiceUrl} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()} style={{ fontSize:10,color:'#E1D9AE',textDecoration:'none',fontWeight:600 }}>🧾 invoice</a>}
                    </div>
                  </div>
                  <div style={{ fontSize:isMobile?16:20,fontWeight:800,color:TEXT,flexShrink:0,marginLeft:12 }}>{usd(dealAmount(d.v))}</div>
                </div>
              ))}
            </Card>
            <Card>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8 }}>
                <Label>completed deals (2026)</Label>
                <div style={{ display:'flex', gap:8, marginBottom:14, flexWrap:'wrap' }}>
                  <input value={revBrandQ} onChange={e => setRevBrandQ(e.target.value)} placeholder="filter brand…"
                    style={{ ...filtStyle, flex:'1 1 140px' }} />
                  <select value={revPlatform} onChange={e => setRevPlatform(e.target.value)}
                    style={{ ...filtStyle, cursor:'pointer' }}>
                    {dealPlatforms.map(p => <option key={p} value={p}>{p === 'All' ? 'all platforms' : p}</option>)}
                  </select>
                </div>
              </div>
              {compDeals.length === 0 && <div style={{ fontSize:12, color:'#6E6E6E' }}>no completed deals match the current filters.</div>}
              {compDeals.map(d => (
                <div key={d.id} onClick={() => setDealModal({ ...d })}
                  style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'14px 0',borderBottom:`1px solid ${BDR}`,cursor:'pointer' }}>
                  <div>
                    <div style={{ fontSize:isMobile?13:14,fontWeight:600,marginBottom:4 }}>{d.b}</div>
                    <div style={{ fontSize:11,color:'#6E6E6E' }}>{d.p}{d.d ? ` · paid ${d.d}` : ''}</div>
                  </div>
                  <div style={{ textAlign:'right',flexShrink:0,marginLeft:12 }}>
                    <div style={{ fontSize:isMobile?16:20,fontWeight:800,color:'#4ade80' }}>{usd(d.v)}</div>
                    <Tag color="#4ade80">Paid ✓</Tag>
                  </div>
                </div>
              ))}
            </Card>
            <Card style={{ background:'#FAF7EC' }}>
              <Label>prior-year context</Label>
              <div style={{ fontSize:11, color:SLATE, marginBottom:10 }}>nov 2025 income is shown here for context only — it is not counted in any 2026 total.</div>
              <div style={{ display:'flex', gap:24, flexWrap:'wrap', marginBottom: paid2025.length ? 10 : 0 }}>
                <div>
                  <div style={{ fontSize:10, color:'#6E6E6E', textTransform:'uppercase', letterSpacing:'1px', marginBottom:2 }}>nov 2025</div>
                  <div style={{ fontSize:18, fontWeight:800, color:TEXT }}>{usd(nov25)}</div>
                </div>
                <div>
                  <div style={{ fontSize:10, color:'#6E6E6E', textTransform:'uppercase', letterSpacing:'1px', marginBottom:2 }}>dec 2025</div>
                  <div style={{ fontSize:18, fontWeight:800, color:TEXT }}>{usd(dec25)}</div>
                </div>
              </div>
              {paid2025.map(d => (
                <div key={d.id} onClick={() => setDealModal({ ...d })}
                  style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 0',borderBottom:`1px solid ${BDR}`,cursor:'pointer' }}>
                  <div>
                    <div style={{ fontSize:13,fontWeight:600,marginBottom:2 }}>{d.b}</div>
                    <div style={{ fontSize:11,color:'#6E6E6E' }}>{d.p}{d.d ? ` · paid ${d.d}` : ''}</div>
                  </div>
                  <div style={{ fontSize:16,fontWeight:800,color:'#4ade80',flexShrink:0,marginLeft:12 }}>{usd(d.v)}</div>
                </div>
              ))}
            </Card>
              </>
            )}
          </div>
          );
        })()}



        {/* ══ CRM ═══════════════════════════════════════════════ */}
        {tab === 'crm' && (() => {
          // ── Filtered list ────────────────────────────────────
          const { search, status, type, country, niche } = crmFilter;
          const filteredCrm = crm.filter(c => {
            if (status  !== 'All' && c.s       !== status)  return false;
            if (type    !== 'All' && c.type     !== type)    return false;
            if (country !== 'All' && c.country  !== country) return false;
            if (niche   !== 'All' && !(c.niche||[]).includes(niche)) return false;
            if (search) {
              const q = search.toLowerCase();
              if (!c.b.toLowerCase().includes(q) && !(c.n||'').toLowerCase().includes(q) && !(c.note||'').toLowerCase().includes(q) && !(c.brands||'').toLowerCase().includes(q)) return false;
            }
            return true;
          });
          // ── Smart outreach (top 4) ───────────────────────────
          const topOutreach = [...filteredCrm]
            .map(c => ({ ...c, _score: crmScore(c) }))
            .filter(c => c._score > 0)
            .sort((a, b) => b._score - a._score)
            .slice(0, 4);
          const activeCount  = crm.filter(c => c.s === 'Active Partner').length;
          const warmCount    = crm.filter(c => c.s === 'Warm Lead').length;
          const paidCount    = crm.filter(c => c.paidDeal).length;
          // ── Re-engagement nudges (child-6) ─────────────────
          // Last touch is derived from the existing c.lastDate field (no new
          // field added; null = unknown). Cooldowns: 30d for partners and past
          // respondents, 45d for unanswered pitches. Declined contacts never nudge.
          const tinyBtn = { background:'none', border:`1px solid ${BDR}`, borderRadius:6, padding:'3px 8px', fontSize:10, color:SLATE, cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap' };
          const daysSince = iso => { if (!iso) return null; const t = new Date(iso); if (isNaN(t)) return null; return Math.floor((Date.now() - t.getTime()) / 86400000); };
          const nudgeTier = c => c.s === 'Declined' ? null : (c.s === 'Active Partner' || c.paidDeal) ? 'partner' : c.s === 'Warm Lead' ? 'respondent' : 'pitch';
          const nudgeInfo = c => {
            const tier = nudgeTier(c);
            if (!tier) return null;
            const cooldown = tier === 'pitch' ? 45 : 30;
            const days = daysSince(c.lastDate);
            if (days === null) return tier === 'pitch' ? null : { tier, cooldown, days:null, due:true, unknown:true };
            return { tier, cooldown, days, due: days >= cooldown, unknown:false };
          };
          const dueNudges = crm.map(c => ({ c, n: nudgeInfo(c) }))
            .filter(x => x.n && x.n.due)
            .sort((a, b) => {
              const rank = { partner:0, respondent:1, pitch:2 };
              const r = rank[a.n.tier] - rank[b.n.tier];
              if (r !== 0) return r;
              const da = a.n.days === null ? -1 : a.n.days, db = b.n.days === null ? -1 : b.n.days;
              return db - da;
            });
          const nudgeWhy = (c, n) => {
            const bits = [];
            if (n.tier === 'partner') bits.push(c.paidDeal ? 'past paid partner' : 'active partner');
            else if (n.tier === 'respondent') bits.push('warm lead - they replied before');
            else bits.push('unanswered pitch');
            if (c.dealValue > 0) bits.push(`$${c.dealValue.toLocaleString()} potential`);
            bits.push(n.unknown ? 'last touch unknown' : `${n.days}d since last touch (cooldown ${n.cooldown}d)`);
            return bits.join(' · ');
          };
          const markTouched = c => {
            const today = new Date().toISOString().slice(0,10);
            const label = new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
            setCrm(prev => prev.map(x => x.id === c.id ? { ...x, lastDate: today, last: label } : x));
            showToast('marked as touched today');
          };
          // ── Email verification affordance (child-6) ────────
          // Manual toggle only. No external verification API is called; the
          // state is stored per contact as c.emailOk ('verified' | 'flagged').
          const hasUsableEmail = c => !!(c.e && c.e.includes('@'));
          const emailFlaggedNote = c => /wrong email|may not be correct/i.test(c.note || '');
          const setEmailOk = (c, v) => {
            setCrm(prev => prev.map(x => x.id === c.id ? { ...x, emailOk: v } : x));
            showToast(v === 'verified' ? 'marked verified - manual check only' : v === 'flagged' ? 'flagged as wrong email' : 'email check cleared');
          };
          const emailCheckCtl = c => (
            <div style={{ marginTop:4, display:'flex', alignItems:'center', gap:6, flexWrap:'wrap' }} title="manual check only - no automated verification is performed">
              {c.emailOk === 'verified' && <Tag color="#96C9AA">✓ verified</Tag>}
              {c.emailOk === 'flagged' && <Tag color="#C9A0A0">⚠ flagged wrong</Tag>}
              {c.emailOk !== 'verified' && <button onClick={() => setEmailOk(c, 'verified')} style={tinyBtn}>mark verified</button>}
              {c.emailOk !== 'flagged' && <button onClick={() => setEmailOk(c, 'flagged')} style={tinyBtn}>flag wrong</button>}
              {c.emailOk && <button onClick={() => setEmailOk(c, null)} style={tinyBtn}>clear</button>}
            </div>
          );
          // ── Email templates + draft composer (child-6) ─────
          // UI + logging only. Nothing here sends email, ever. The mailto: link
          // opens Paul's own email app; "log draft" only records the draft below.
          const EMAIL_TEMPLATES = [
            { key:'partner', label:'partner check-in (value-first)',
              subject:'an idea for {{brand}}',
              body:'hi {{name}},\n\nwas thinking about {{brand}} this week and had a fun idea i wanted to run by you. i just wrapped something my audience loved and i think there is a version of it with {{brand}} that could really work.\n\nopen to a quick chat next week?\n\npaul' },
            { key:'warm', label:'warm lead follow-up',
              subject:'following up',
              body:'hi {{name}},\n\ncircling back on my last note. no pressure at all, just wanted to share one quick thought: {{idea}}.\n\nhappy to send over a couple examples of similar stuff i have done if helpful.\n\npaul' },
            { key:'cold', label:'cold re-pitch (45d+)',
              subject:'quick intro',
              body:'hi {{name}},\n\ni am paul, a travel and lifestyle creator who makes comedy content (skits about everyday life). i have been loving what {{brand}} has been up to lately.\n\nwould love to know if you are open to a potential brand partnership. here are a few examples of my content, to give you a feel for it: {{links}}\n\nmy website: https://paulferrante-media-kit.vercel.app/\n\npaul' },
            { key:'timely', label:'timely hook / congrats',
              subject:'loved what {{brand}} just did',
              body:'hi {{name}},\n\nsaw {{brand}} in the news this week and it got me thinking about a fun angle with my audience that i think you would like.\n\nwant me to send over a quick one pager?\n\npaul' },
          ];
          const fillTpl = (tpl, c) => {
            const name = (c.n && c.n !== '—') ? String(c.n).split(' ')[0] : 'there';
            const sub = s => String(s).replace(/{{name}}/g, name).replace(/{{brand}}/g, c.b || '');
            return { subject: sub(tpl.subject), body: sub(tpl.body) };
          };
          const openDraft = (c, tplKey) => {
            const tier = nudgeTier(c);
            const def = { partner:'partner', respondent:'warm', pitch:'cold' }[tier] || 'cold';
            const tpl = EMAIL_TEMPLATES.find(t => t.key === (tplKey || def)) || EMAIL_TEMPLATES[0];
            const f = fillTpl(tpl, c);
            setDraftComposer({ contactId: c.id, template: tpl.key, subject: f.subject, body: f.body, showHistory:false });
            setTimeout(() => { const el = document.getElementById('crm-draft-composer'); if (el) el.scrollIntoView({ behavior:'smooth', block:'start' }); }, 80);
          };
          const logDraft = () => {
            if (!draftComposer) return;
            const c = crm.find(x => x.id === draftComposer.contactId) || {};
            const entry = {
              id: Date.now(), ts: new Date().toISOString(),
              to: hasUsableEmail(c) ? c.e : `${(c.n && c.n !== '—' ? c.n + ' - ' : '')}${c.b || ''}`,
              brand: c.b || '', contactId: draftComposer.contactId, template: draftComposer.template,
              subject: draftComposer.subject || '', body: draftComposer.body || '',
            };
            const next = [entry, ...(crmDraftLog || [])];
            setCrmDraftLog(next); save('pf_crm_draft_log', next);
            showToast('draft logged - nothing was sent');
          };
          const deleteLoggedDraft = id => {
            const next = (crmDraftLog || []).filter(d => d.id !== id);
            setCrmDraftLog(next); save('pf_crm_draft_log', next);
          };
          // EditForm hoisted to a stable top-level component (CrmEditForm) so it
          // is NOT recreated on every render — that recreation was remounting the
          // inputs and dropping focus after each keystroke.
          return (
            <div>
              {/* ── Email draft composer (child-6): UI + logging only, never sends ── */}
              {draftComposer && (() => {
                const c = crm.find(x => x.id === draftComposer.contactId) || {};
                const usable = hasUsableEmail(c);
                const href = usable ? `mailto:${c.e}?subject=${encodeURIComponent(draftComposer.subject||'')}&body=${encodeURIComponent(draftComposer.body||'')}` : null;
                const lbl = { fontSize:10, color:SLATE, marginBottom:4, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700 };
                return (
                  <div id="crm-draft-composer">
                    <Card style={{ marginBottom:gutter, border:`1px solid ${BLUE}55` }}>
                      <div style={{ fontSize:10, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:4 }}>✉ email draft - manual send only</div>
                      <div style={{ fontSize:11, color:SLATE, marginBottom:12 }}>nothing is sent automatically. logging only records the draft below; you send it yourself from your email app.</div>
                      <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center', marginBottom:10 }}>
                        <div style={{ fontSize:12 }}><span style={{ color:SLATE }}>to: </span><span style={{ fontWeight:700 }}>{usable ? c.e : 'no email on file'}</span>{c.b && <span style={{ color:SLATE }}> · {(c.n && c.n !== '—') ? `${c.n} · ` : ''}{c.b}</span>}</div>
                        {c.emailOk === 'flagged' && <Tag color="#C9A0A0">⚠ email flagged as wrong - double-check before sending</Tag>}
                        {c.emailOk === 'verified' && <Tag color="#96C9AA">✓ verified (manual check)</Tag>}
                      </div>
                      <div style={{ marginBottom:10 }}>
                        <div style={lbl}>template</div>
                        <select value={draftComposer.template}
                          onChange={e => { const tpl = EMAIL_TEMPLATES.find(t => t.key === e.target.value); const f = fillTpl(tpl, c); setDraftComposer(p => ({ ...p, template: tpl.key, subject: f.subject, body: f.body })); }}
                          style={{ width:'100%', background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:8, padding:'9px 12px', color:TEXT, fontSize:13, fontFamily:'inherit', outline:'none' }}>
                          {EMAIL_TEMPLATES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                        </select>
                      </div>
                      <div style={{ marginBottom:10 }}>
                        <div style={lbl}>subject</div>
                        <Inp value={draftComposer.subject||''} onChange={v => setDraftComposer(p => ({ ...p, subject: v }))} />
                      </div>
                      <div style={{ marginBottom:10 }}>
                        <div style={lbl}>body</div>
                        <textarea value={draftComposer.body||''} onChange={e => setDraftComposer(p => ({ ...p, body: e.target.value }))} rows={9}
                          style={{ width:'100%', background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:8, padding:'9px 12px', color:TEXT, fontSize:13, fontFamily:'inherit', outline:'none', resize:'vertical', lineHeight:1.6 }} />
                      </div>
                      <div style={{ background:'#FAF7EC', border:`1px solid ${BDR}`, borderRadius:8, padding:'12px 14px', marginBottom:12 }}>
                        <div style={{ fontSize:10, color:SLATE, textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:8, fontWeight:700 }}>preview - exact send copy</div>
                        <div style={{ fontSize:12, marginBottom:4 }}><span style={{ color:SLATE }}>to: </span>{usable ? c.e : 'no email on file'}</div>
                        <div style={{ fontSize:12, marginBottom:8 }}><span style={{ color:SLATE }}>subject: </span>{draftComposer.subject}</div>
                        <div style={{ fontSize:12, whiteSpace:'pre-wrap', lineHeight:1.6 }}>{draftComposer.body}</div>
                      </div>
                      <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center' }}>
                        <button onClick={logDraft} style={{ background:BLUE, color:TEXT, border:'none', borderRadius:8, padding:'9px 18px', fontWeight:700, fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>log draft</button>
                        {href && <a href={href} style={{ background:'#FFFFFF', color:TEXT, border:`1px solid ${BDR}`, borderRadius:8, padding:'9px 18px', fontSize:12, fontWeight:700, textDecoration:'none', fontFamily:'inherit' }}>open in email app →</a>}
                        {!href && <span style={{ fontSize:11, color:SLATE }}>add an email to the contact to use the mailto shortcut</span>}
                        <button onClick={() => setDraftComposer(null)} style={{ background:'none', border:`1px solid ${BDR}`, borderRadius:8, padding:'9px 14px', color:SLATE, fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>close</button>
                      </div>
                      <div style={{ marginTop:14 }}>
                        <button onClick={() => setDraftComposer(p => ({ ...p, showHistory: !p.showHistory }))} style={tinyBtn}>
                          logged drafts ({(crmDraftLog||[]).length}) {draftComposer.showHistory ? '▾' : '▸'}
                        </button>
                        {draftComposer.showHistory && (
                          <div style={{ marginTop:8 }}>
                            {(crmDraftLog||[]).length === 0 && <div style={{ fontSize:11, color:SLATE }}>no drafts logged yet.</div>}
                            {(crmDraftLog||[]).map(d => (
                              <div key={d.id} style={{ border:`1px solid ${BDR}`, borderRadius:8, padding:'8px 12px', marginBottom:6 }}>
                                <div style={{ display:'flex', justifyContent:'space-between', gap:8, alignItems:'center' }}>
                                  <div style={{ fontSize:11 }}><span style={{ fontWeight:700 }}>{d.subject}</span> <span style={{ color:SLATE }}>· to {d.to}</span></div>
                                  <button onClick={() => deleteLoggedDraft(d.id)} style={tinyBtn}>delete</button>
                                </div>
                                <div style={{ fontSize:10, color:SLATE, marginTop:2 }}>{new Date(d.ts).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})} · {d.brand} · template: {d.template}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>
                );
              })()}

              {/* ── Header ── */}
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16 }}>
                <div>
                  <Label style={{ margin:0 }}>brand crm</Label>
                  <div style={{ fontSize:11,color:SLATE,marginTop:3 }}>{crm.length} contacts · {activeCount} active · {warmCount} warm leads · {paidCount} paid history</div>
                </div>
                <button onClick={() => addCrm()} style={{ background:BLUE,color:TEXT,border:'none',borderRadius:10,padding:'9px 18px',fontWeight:800,fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>+ Add Brand</button>
              </div>

              {/* ── Smart Outreach ── */}
              <Card style={{ marginBottom:gutter }}>
                <div style={{ fontSize:10,color:BLUE,textTransform:'uppercase',letterSpacing:'2px',fontWeight:700,marginBottom:12 }}>🎯 Smart Outreach — Top Contacts to Re-engage</div>
                <div style={{ display:'grid',gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)',gap:10 }}>
                  {topOutreach.map(c => (
                    <div key={c.id} onClick={() => { setTab('crm'); setTimeout(()=>startEditCrm(c),50); }} style={{ background:`${OCEAN}33`,borderRadius:10,padding:'12px 14px',cursor:'pointer',border:`1px solid ${statusColor(c.s)}44`,transition:'background 0.12s' }}
                      onMouseEnter={e=>e.currentTarget.style.background=`${OCEAN}55`}
                      onMouseLeave={e=>e.currentTarget.style.background=`${OCEAN}33`}>
                      <div style={{ fontSize:12,fontWeight:800,marginBottom:4,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis' }}>{c.b}</div>
                      <Tag color={statusColor(c.s)} style={{ marginBottom:6 }}>{c.s}</Tag>
                      <div style={{ fontSize:10,color:SLATE,lineHeight:1.5,marginTop:4 }}>{crmWhy(c)}</div>
                      {c.e && c.e !== 'TikTok DM' && c.e !== 'n/a' && <div style={{ fontSize:10,color:BLUE,marginTop:6 }}>{c.e}</div>}
                      <button onClick={e => { e.stopPropagation(); openDraft(c); }} style={{ marginTop:8,width:'100%',background:'none',border:`1px solid ${BLUE}66`,borderRadius:7,padding:'6px 8px',color:BLUE,fontSize:11,fontWeight:700,cursor:'pointer',fontFamily:'inherit' }}>✉ draft follow-up</button>
                    </div>
                  ))}
                </div>
              </Card>

              {/* ── Re-engagement nudges (child-6) ── */}
              {dueNudges.length > 0 && (
                <Card style={{ marginBottom:gutter }}>
                  <div style={{ fontSize:10, color:YELL, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:4 }}>⏰ re-engagement nudges - {dueNudges.length} due</div>
                  <div style={{ fontSize:11, color:SLATE, marginBottom:12 }}>30-day cooldown for partners and past respondents · 45-day for unanswered pitches · keep every touch value-first</div>
                  <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                    {dueNudges.slice(0, 10).map(({ c, n }) => (
                      <div key={c.id} style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap', border:`1px solid ${BDR}`, borderRadius:8, padding:'10px 14px', background:`${OCEAN}22` }}>
                        <div style={{ flex:1, minWidth:180 }}>
                          <div style={{ fontSize:13, fontWeight:800 }}>{c.b}{(c.n && c.n !== '—') ? <span style={{ fontWeight:400, color:SLATE }}> · {c.n}</span> : null}</div>
                          <div style={{ fontSize:11, color:SLATE, marginTop:2 }}>{nudgeWhy(c, n)}</div>
                        </div>
                        <Tag color={n.tier === 'partner' ? '#96C9AA' : n.tier === 'respondent' ? YELL : SLATE}>{n.unknown ? 'last touch unknown' : `${n.days}d since touch`}</Tag>
                        <button onClick={() => openDraft(c)} style={{ background:BLUE, color:TEXT, border:'none', borderRadius:8, padding:'7px 12px', fontWeight:700, fontSize:11, cursor:'pointer', fontFamily:'inherit' }}>✉ draft follow-up</button>
                        <button onClick={() => markTouched(c)} style={tinyBtn}>mark touched</button>
                      </div>
                    ))}
                  </div>
                  {dueNudges.length > 10 && <div style={{ fontSize:11, color:SLATE, marginTop:8 }}>+{dueNudges.length - 10} more past cooldown</div>}
                </Card>
              )}

              {/* ── Filter bar ── */}
              <div style={{ display:'flex',flexWrap:'wrap',gap:8,marginBottom:14,alignItems:'center' }}>
                <input
                  value={crmFilter.search}
                  onChange={e => setCrmFilter(p=>({...p,search:e.target.value}))}
                  placeholder="Search brand, contact, note…"
                  style={{ background:'#FFFFFF',border:`1px solid ${BDR}`,borderRadius:8,padding:'8px 12px',color:TEXT,fontSize:12,fontFamily:'inherit',flex:1,minWidth:160,outline:'none' }}
                />
                {[
                  ['status',  ['All','Active Partner','Warm Lead','Cold','Declined']],
                  ['type',    ['All',...CRM_TYPES]],
                  ['country', ['All',...CRM_COUNTRIES]],
                  ['niche',   ['All',...CRM_NICHES]],
                ].map(([key, opts]) => (
                  <select key={key} value={crmFilter[key]} onChange={e=>setCrmFilter(p=>({...p,[key]:e.target.value}))}
                    style={{ background:'#FFFFFF',border:`1px solid ${BDR}`,borderRadius:8,padding:'7px 10px',color:crmFilter[key]==='All'?SLATE:'#fff',fontSize:11,fontFamily:'inherit',cursor:'pointer',outline:'none' }}>
                    {opts.map(o => <option key={o} value={o}>{key==='status'&&o==='All'?'All Statuses':key==='type'&&o==='All'?'All Types':key==='country'&&o==='All'?'All Countries':key==='niche'&&o==='All'?'All Niches':o}</option>)}
                  </select>
                ))}
                {(crmFilter.search||crmFilter.status!=='All'||crmFilter.type!=='All'||crmFilter.country!=='All'||crmFilter.niche!=='All') && (
                  <button onClick={()=>setCrmFilter({search:'',status:'All',type:'All',country:'All',niche:'All'})} style={{ background:'none',border:`1px solid #555`,borderRadius:8,padding:'7px 12px',color:'#6E6E6E',fontSize:11,cursor:'pointer',fontFamily:'inherit' }}>✕ Clear</button>
                )}
                <div style={{ fontSize:11,color:SLATE,whiteSpace:'nowrap' }}>{filteredCrm.length} of {crm.length}</div>
              </div>

              {/* ── Contact list ── */}
              {isMobile ? (
                <div style={{ display:'flex',flexDirection:'column',gap:10 }}>
                  {filteredCrm.map(c => (
                    editCrmId === c.id
                      ? <Card key={c.id} style={{ border:`1px solid ${BLUE}44` }}><CrmEditForm c={c} crmBuf={crmBuf} setCrmBuf={setCrmBuf} saveCrm={saveCrm} onCancel={() => setEditCrmId(null)} deleteCrm={deleteCrm} isMobile={isMobile} /></Card>
                      : (
                        <Card key={c.id}>
                          <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8 }}>
                            <div style={{ flex:1,minWidth:0 }}>
                              <div style={{ fontSize:14,fontWeight:800,marginBottom:4 }}>{c.b}</div>
                              <div style={{ display:'flex',gap:6,flexWrap:'wrap',marginBottom:6 }}>
                                <Tag color={statusColor(c.s)}>{c.s}</Tag>
                                <Tag color={OCEAN}>{c.type?.replace(' Agency','')?.replace(' Portal','')}</Tag>
                                {c.paidDeal && <Tag color='#96C9AA'>💰 Paid</Tag>}
                              </div>
                            </div>
                            <button onClick={() => startEditCrm(c)} style={{ background:'none',border:`1px solid #0A0A0A`,borderRadius:7,padding:'5px 10px',color:'#6E6E6E',fontSize:12,cursor:'pointer',fontFamily:'inherit',flexShrink:0 }}>✏</button>
                          </div>
                          {c.n && c.n !== '—' && <div style={{ fontSize:11,color:'#6E6E6E',marginBottom:3 }}>👤 {c.n}</div>}
                          {c.e && c.e !== '—' && c.e !== 'TikTok DM' && c.e !== 'n/a' && <div style={{ fontSize:11,color:BLUE,marginBottom:3 }}>{c.e}</div>}
                          {(hasUsableEmail(c) || emailFlaggedNote(c)) && <div style={{ marginBottom:6 }}>{emailCheckCtl(c)}</div>}
                          <div style={{ display:'flex',gap:10,flexWrap:'wrap',marginBottom:6 }}>
                            {(c.niche||[]).slice(0,3).map(n=><Tag key={n} color={SLATE}>{n}</Tag>)}
                            {c.dealValue > 0 && <Tag color='#D9D0A0'>${c.dealValue.toLocaleString()}</Tag>}
                            <div style={{ fontSize:10,color:'#6E6E6E' }}>{c.country}</div>
                          </div>
                          <div style={{ fontSize:11,color:'#6E6E6E',lineHeight:1.5 }}>{c.last && `Last: ${c.last} · `}{c.note}</div>
                          {(() => { const n = nudgeInfo(c); return n && n.due ? <div style={{ fontSize:10, color:'#C9A0A0', fontWeight:700, marginTop:4 }}>due for re-engagement</div> : null; })()}
                        </Card>
                      )
                  ))}
                </div>
              ) : (
                <div style={{ background:CARD,border:`1px solid ${BDR}`,borderRadius:14,overflow:'hidden' }}>
                  <div style={{ display:'grid',gridTemplateColumns:'1.2fr 0.9fr 0.8fr 0.7fr 1fr 0.8fr 1.5fr 0.3fr',padding:'10px 16px',fontSize:9,color:'#6E6E6E',textTransform:'uppercase',letterSpacing:'2px',fontWeight:600,borderBottom:`1px solid ${BDR}`,background:'#F0F4F8' }}>
                    {['Brand','Type','Status','Country','Niche','Last Contact','Notes / Email',''].map(h=><div key={h}>{h}</div>)}
                  </div>
                  {filteredCrm.map((c,i) => (
                    editCrmId === c.id
                      ? <div key={c.id}><CrmEditForm c={c} crmBuf={crmBuf} setCrmBuf={setCrmBuf} saveCrm={saveCrm} onCancel={() => setEditCrmId(null)} deleteCrm={deleteCrm} isMobile={isMobile} /></div>
                      : (
                        <div key={c.id} style={{ display:'grid',gridTemplateColumns:'1.2fr 0.9fr 0.8fr 0.7fr 1fr 0.8fr 1.5fr 0.3fr',padding:'12px 16px',borderBottom:`1px solid ${OCEAN}22`,background:i%2===0?`${OCEAN}11`:'transparent',alignItems:'center',gap:4 }}>
                          <div>
                            <div style={{ fontSize:12,fontWeight:700 }}>{c.b}</div>
                            {c.paidDeal && <div style={{ fontSize:9,color:'#96C9AA',marginTop:2 }}>💰 Paid history</div>}
                          </div>
                          <div style={{ fontSize:10,color:SLATE }}>{c.type}</div>
                          <Tag color={statusColor(c.s)}>{c.s}</Tag>
                          <div style={{ fontSize:10,color:SLATE }}>{c.country}</div>
                          <div style={{ display:'flex',flexWrap:'wrap',gap:3 }}>{(c.niche||[]).slice(0,2).map(n=><Tag key={n} color={OCEAN} style={{fontSize:9,padding:'2px 6px'}}>{n}</Tag>)}</div>
                          <div>
                            <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                              {c.lastDate && (() => {
                                const days = Math.floor((Date.now() - new Date(c.lastDate)) / 86400000);
                                const dot = days >= 60
                                  ? { bg:'#A32D2D', msg:`${days} days since last contact — consider following up` }
                                  : days >= 30
                                  ? { bg:'#C8A84B', msg:`${days} days since last contact — consider following up` }
                                  : null;
                                return dot ? <div title={dot.msg} style={{ width:7, height:7, borderRadius:'50%', background:dot.bg, flexShrink:0, cursor:'help' }} /> : null;
                              })()}
                              <div style={{ fontSize:10, color:'#6E6E6E' }}>{c.last||'—'}</div>
                            </div>
                            {(() => { const n = nudgeInfo(c); return n && n.due ? <div style={{ fontSize:9, color:'#C9A0A0', fontWeight:700, marginTop:2 }}>due for re-engagement</div> : null; })()}
                            {c.dealValue > 0 && <div style={{ fontSize:9,color:'#D9D0A0',marginTop:2 }}>${c.dealValue.toLocaleString()}</div>}
                          </div>
                          <div style={{ fontSize:10,color:'#6E6E6E',lineHeight:1.5,overflow:'hidden' }}>
                            {c.e && c.e !== '—' && c.e !== 'TikTok DM' && c.e !== 'n/a' && <div style={{ color:BLUE,marginBottom:2 }}>{c.e}</div>}
                            {(hasUsableEmail(c) || emailFlaggedNote(c)) && emailCheckCtl(c)}
                            <div style={{ overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{c.note}</div>
                          </div>
                          <button onClick={()=>startEditCrm(c)} style={{ background:'none',border:`1px solid #0A0A0A`,borderRadius:7,padding:'5px 8px',color:'#6E6E6E',fontSize:11,cursor:'pointer',fontFamily:'inherit' }}>✏</button>
                        </div>
                      )
                  ))}
                  {filteredCrm.length === 0 && (
                    <div style={{ textAlign:'center',padding:'40px 20px',color:SLATE,fontSize:12 }}>No contacts match your filters.</div>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* ══ DELIVERABLES ══════════════════════════════════════ */}
        {tab === 'deliverables' && (() => {
          // ── Deliverables helpers (child-6) ─────────────────
          const tinyBtn = { background:'none', border:`1px solid ${BDR}`, borderRadius:6, padding:'4px 9px', fontSize:10, color:SLATE, cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap' };
          const TERMINAL_D = ['Paid','Not Paid','Declined'];
          // due-date parsing: ISO day precision, or 'Apr' / 'Apr 2026' month precision, else null
          const parseDue = raw => {
            if (!raw) return null;
            const s = String(raw).trim();
            if (!s || s.toUpperCase() === 'TBC') return null;
            let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            if (m) return { date:new Date(+m[1], +m[2]-1, +m[3]), precision:'day', label:s };
            const M = { jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11 };
            m = s.match(/^([A-Za-z]{3,9})(?:\s+(\d{4}))?$/);
            if (m) {
              const mo = M[m[1].slice(0,3).toLowerCase()];
              if (mo == null) return null;
              const yr = m[2] ? +m[2] : new Date().getFullYear();
              return { date:new Date(yr, mo, 1), precision:'month', label:s };
            }
            return null;
          };
          const dueState = d => {
            const p = parseDue(d.d);
            if (!p) return { key:'nodate', p:null };
            const now = new Date(); now.setHours(0,0,0,0);
            const t = new Date(p.date); t.setHours(0,0,0,0);
            if (p.precision === 'month') {
              const ym = t.getFullYear()*12 + t.getMonth(), cm = now.getFullYear()*12 + now.getMonth();
              if (ym < cm) return { key:'overdue', p, days:null };
              if (ym === cm) return { key:'thismonth', p, days:null };
              return { key:'upcoming', p, days:null };
            }
            const diff = Math.round((t - now) / 86400000);
            if (diff < 0) return { key:'overdue', p, days:-diff };
            if (diff <= 7) return { key:'week', p, days:diff };
            return { key:'upcoming', p, days:diff };
          };
          const dueLabel = d => {
            const ds = dueState(d);
            if (ds.key === 'nodate') return 'tbc';
            if (ds.key === 'overdue') return ds.days != null ? `${ds.days}d overdue` : `overdue (${ds.p.label})`;
            if (ds.key === 'week') return ds.days === 0 ? 'due today' : `due in ${ds.days}d`;
            if (ds.key === 'thismonth') return `due ${ds.p.label}`;
            return ds.p.label;
          };
          // auto-populate from deals: keyed by deal id so re-renders never duplicate
          const dealDelivs = (deals || []).filter(x => x && x.del && String(x.del).trim()).map(x => ({
            id:`deal-${x.id}`, key:`deal-${x.id}`, b:x.b, sc:x.del, d:x.d || 'TBC',
            s: DELIV_STATUSES.includes(x.s) ? x.s : 'Pitching',
            pl:x.p || '', pay: typeof x.v === 'number' ? '$' + x.v.toLocaleString() : (x.v || ''),
            src:'deal',
          }));
          const allDelivs = [...(delivs || []).map(x => ({ ...x, key:String(x.id), src:'manual' })), ...dealDelivs];
          // status automation nudges: suggest/flag only, never mutate user data
          const delivNudges = [];
          allDelivs.forEach(dd => {
            if (TERMINAL_D.includes(dd.s)) return;
            const ds = dueState(dd);
            if (ds.key === 'overdue') delivNudges.push({ d:dd, level:'high', text:`overdue${ds.days != null ? ` by ${ds.days}d` : ` (${ds.p.label})`} - follow up with the brand or update the date` });
            else if (ds.key === 'week' || ds.key === 'thismonth') delivNudges.push({ d:dd, level:'med', text:`due ${ds.p ? ds.p.label : 'soon'} - confirm the delivery plan` });
            else if (dd.s === 'Awaiting Approval') delivNudges.push({ d:dd, level:'low', text:'awaiting approval - nudge the brand if it has been quiet' });
          });
          // file uploads + version history (data URLs in localStorage, size-guarded)
          const MAX_MB = 2;
          const filesFor = key => ((delivFiles || {})[key] || []);
          const fmtSize = b => b >= 1048576 ? (b/1048576).toFixed(1) + 'mb' : Math.max(1, Math.round(b/1024)) + 'kb';
          const fmtTs = iso => { try { const t = new Date(iso); return t.toLocaleDateString('en-US',{month:'short',day:'numeric'}) + ' ' + t.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}); } catch(e) { return ''; } };
          const addDelivFile = (key, file) => {
            if (!file) return;
            if (file.size > MAX_MB * 1024 * 1024) { showToast(`too large - keep files under ${MAX_MB}mb so the dashboard stays fast`); return; }
            const rd = new FileReader();
            rd.onload = () => {
              const cur = filesFor(key);
              const ver = { v:cur.length + 1, name:file.name, size:file.size, ts:new Date().toISOString(), dataUrl:rd.result };
              const next = { ...(delivFiles || {}), [key]:[...cur, ver] };
              try { localStorage.setItem('pf_deliv_files', JSON.stringify(next)); setDelivFiles(next); showToast(`saved v${ver.v} - ${file.name}`); }
              catch(e) { showToast('not saved - browser storage is full. delete an old version first.'); }
            };
            rd.onerror = () => showToast('could not read that file.');
            rd.readAsDataURL(file);
          };
          const removeDelivFile = (key, v) => {
            const rest = filesFor(key).filter(f => f.v !== v);
            const next = { ...(delivFiles || {}) };
            if (rest.length) next[key] = rest; else delete next[key];
            try { localStorage.setItem('pf_deliv_files', JSON.stringify(next)); } catch(e) {}
            setDelivFiles(next); showToast('version removed');
          };
          const filesPanel = dd => {
            const fs = filesFor(dd.key);
            return (
              <div style={{ padding:'10px 20px 14px', background:`${OCEAN}22`, borderBottom:`1px solid ${BDR}` }}>
                <div style={{ fontSize:10, color:SLATE, marginBottom:8, textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700 }}>versions ({fs.length})</div>
                {fs.map(f => (
                  <div key={f.v} style={{ display:'flex', alignItems:'center', gap:10, fontSize:11, marginBottom:6, flexWrap:'wrap' }}>
                    <Tag color={BLUE}>v{f.v}</Tag>
                    <span style={{ color:TEXT }}>{f.name}</span>
                    <span style={{ color:SLATE }}>{fmtSize(f.size)} · {fmtTs(f.ts)}</span>
                    <a href={f.dataUrl} download={f.name} style={{ color:BLUE, fontSize:11 }}>download</a>
                    <button onClick={() => removeDelivFile(dd.key, f.v)} style={tinyBtn}>remove</button>
                  </div>
                ))}
                {fs.length === 0 && <div style={{ fontSize:11, color:SLATE, marginBottom:6 }}>no files yet.</div>}
                <label style={{ display:'inline-block', marginTop:4, background:'#FFFFFF', border:`1px solid ${BDR}`, borderRadius:8, padding:'8px 14px', fontSize:12, cursor:'pointer', color:TEXT, fontFamily:'inherit' }}>
                  + upload new version
                  <input type="file" style={{ display:'none' }} onChange={e => { addDelivFile(dd.key, e.target.files[0]); e.target.value = ''; }} />
                </label>
                <div style={{ fontSize:10, color:SLATE, marginTop:6 }}>files stay in this browser only (max {MAX_MB}mb each). oversized files are rejected with a message, never saved silently.</div>
              </div>
            );
          };
          // timeline buckets (chronological)
          const buckets = [
            { key:'overdue',  label:'overdue',     items:[] },
            { key:'soon',     label:'due soon',    items:[] },
            { key:'upcoming', label:'upcoming',    items:[] },
            { key:'nodate',   label:'no date yet', items:[] },
          ];
          allDelivs.forEach(dd => {
            const ds = dueState(dd), term = TERMINAL_D.includes(dd.s);
            if (ds.key === 'overdue' && !term) buckets[0].items.push(dd);
            else if ((ds.key === 'week' || ds.key === 'thismonth') && !term) buckets[1].items.push(dd);
            else if (ds.key === 'nodate') buckets[3].items.push(dd);
            else buckets[2].items.push(dd);
          });
          buckets.forEach(b => b.items.sort((a, b2) => { const pa = parseDue(a.d), pb = parseDue(b2.d); if (!pa && !pb) return 0; if (!pa) return 1; if (!pb) return -1; return pa.date - pb.date; }));
          const nudgeFor = dd => delivNudges.find(x => x.d.key === dd.key);
          return (
          <div>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14 }}>
              <Label>deliverables hub</Label>
              <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                <div style={{ display:'flex', border:`1px solid ${BDR}`, borderRadius:8, overflow:'hidden' }}>
                  {['list','timeline'].map(v => (
                    <button key={v} onClick={() => setDelivView(v)} style={{ background: delivView === v ? BLUE : 'transparent', color: delivView === v ? TEXT : SLATE, border:'none', padding:'8px 14px', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>{v}</button>
                  ))}
                </div>
                <button onClick={addDeliv} style={{ background:BLUE,color:TEXT,border:'none',borderRadius:10,padding:'9px 18px',fontWeight:800,fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>
                  + Add
                </button>
              </div>
            </div>

            {/* ── Automation nudges: suggestions only, nothing changes automatically ── */}
            {delivNudges.length > 0 && (
              <Card style={{ marginBottom:gutter }}>
                <div style={{ fontSize:10, color:YELL, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:4 }}>⚠ automation nudges - suggestions only</div>
                <div style={{ fontSize:11, color:SLATE, marginBottom:10 }}>nothing is changed automatically. review and act yourself.</div>
                {delivNudges.slice(0, 8).map((n, i) => (
                  <div key={i} style={{ display:'flex', gap:8, alignItems:'baseline', fontSize:12, marginBottom:6 }}>
                    <Tag color={n.level === 'high' ? '#C9A0A0' : n.level === 'med' ? YELL : SLATE}>{n.level === 'high' ? 'overdue' : n.level === 'med' ? 'due soon' : 'fyi'}</Tag>
                    <div><span style={{ fontWeight:700 }}>{n.d.b}</span><span style={{ color:SLATE }}> - {n.text}</span></div>
                  </div>
                ))}
                {delivNudges.length > 8 && <div style={{ fontSize:11, color:SLATE }}>+{delivNudges.length - 8} more</div>}
              </Card>
            )}

            {delivView === 'timeline' ? (
              /* Timeline view: chronological buckets with overdue flags */
              <div>
                {buckets.map(b => b.items.length > 0 && (
                  <div key={b.key} style={{ marginBottom:18 }}>
                    <div style={{ fontSize:10, color: b.key === 'overdue' ? '#C9A0A0' : SLATE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:8 }}>{b.key === 'overdue' ? '⚠ ' : ''}{b.label} ({b.items.length})</div>
                    <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                      {b.items.map(d => {
                        const n = nudgeFor(d);
                        const od = dueState(d).key === 'overdue';
                        return (
                          <div key={d.key}>
                            <Card style={{ padding:'12px 16px' }}>
                              <div style={{ display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
                                <div style={{ minWidth:100 }}>
                                  <div style={{ fontSize:12, fontWeight:800, color: od ? '#C9A0A0' : TEXT }}>{dueLabel(d)}</div>
                                  {od && <div style={{ marginTop:3 }}><Tag color="#C9A0A0">overdue</Tag></div>}
                                </div>
                                <div style={{ flex:1, minWidth:160 }}>
                                  <div style={{ fontSize:13, fontWeight:700 }}>{d.b}</div>
                                  <div style={{ fontSize:11, color:'#6E6E6E' }}>{d.sc}</div>
                                  {n && <div style={{ fontSize:11, color:YELL, marginTop:3 }}>⚠ {n.text}</div>}
                                </div>
                                <Tag color={statusColor(d.s)}>{d.s}</Tag>
                                <Tag color={d.src === 'deal' ? OCEAN : SLATE}>{d.src === 'deal' ? 'from deal' : 'manual'}</Tag>
                                <button onClick={() => setExpandedDeliv(expandedDeliv === d.key ? null : d.key)} style={tinyBtn} title="files and versions">📎 files{filesFor(d.key).length > 0 ? ` (${filesFor(d.key).length})` : ''}</button>
                              </div>
                            </Card>
                            {expandedDeliv === d.key && filesPanel(d)}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : isMobile ? (
              /* Mobile: card layout */
              <div style={{ display:'flex',flexDirection:'column',gap:12 }}>
                {allDelivs.map(d => (
                  editDelivId === d.id ? (
                    <Card key={d.id} style={{ border:`1px solid ${BLUE}44` }}>
                      <div style={{ display:'flex',flexDirection:'column',gap:10,marginBottom:12 }}>
                        <Inp value={delivBuf.b||''} onChange={v=>setDelivBuf(p=>({...p,b:v}))} placeholder="Brand" />
                        <Inp value={delivBuf.sc||''} onChange={v=>setDelivBuf(p=>({...p,sc:v}))} placeholder="Notes" />
                        <Inp value={delivBuf.d||''} onChange={v=>setDelivBuf(p=>({...p,d:v}))} placeholder="Due date" />
                        <Sel value={delivBuf.s||'Pitching'} onChange={v=>setDelivBuf(p=>({...p,s:v}))} options={DELIV_STATUSES} />
                        <Inp value={delivBuf.pl||''} onChange={v=>setDelivBuf(p=>({...p,pl:v}))} placeholder="Platform" />
                        <Inp value={delivBuf.pay||''} onChange={v=>setDelivBuf(p=>({...p,pay:v}))} placeholder="Rate" />
                      </div>
                      <div style={{ display:'flex',gap:8 }}>
                        <button onClick={saveDeliv} style={{ flex:1,background:BLUE,color:TEXT,border:'none',borderRadius:8,padding:'10px',fontWeight:700,fontSize:13,cursor:'pointer',fontFamily:'inherit' }}>Save</button>
                        <button onClick={() => setEditDelivId(null)} style={{ background:'#FFFFFF',color:TEXT,border:`1px solid ${BDR}`,borderRadius:8,padding:'10px 14px',fontSize:13,cursor:'pointer',fontFamily:'inherit' }}>Cancel</button>
                        <button onClick={() => { if(window.confirm(`Remove?`)) deleteDeliv(d.id); }} style={{ background:'none',color:'#f87171',border:`1px solid #f8717144`,borderRadius:8,padding:'10px 14px',fontSize:13,cursor:'pointer',fontFamily:'inherit' }}>Del</button>
                      </div>
                    </Card>
                  ) : (
                    <div key={d.key}>
                      <Card>
                        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10 }}>
                          <div>
                            <div style={{ fontSize:15,fontWeight:700,marginBottom:6 }}>{d.b}</div>
                            <div style={{ display:'flex',gap:8,flexWrap:'wrap' }}>
                              <Tag color={statusColor(d.s)}>{d.s}</Tag>
                              <Tag color="#666">{d.pl}</Tag>
                              <Tag color={d.src === 'deal' ? OCEAN : SLATE}>{d.src === 'deal' ? 'from deal' : 'manual'}</Tag>
                            </div>
                          </div>
                          <div style={{ display:'flex', gap:4, flexShrink:0 }}>
                            <button onClick={() => setExpandedDeliv(expandedDeliv === d.key ? null : d.key)} title="files and versions" style={{ background:'none',border:`1px solid #0A0A0A`,borderRadius:7,padding:'5px 10px',color:'#6E6E6E',fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>📎{filesFor(d.key).length > 0 ? ` ${filesFor(d.key).length}` : ''}</button>
                            {d.src === 'manual' && <button onClick={() => startEditDeliv(d)} style={{ background:'none',border:`1px solid #0A0A0A`,borderRadius:7,padding:'5px 10px',color:'#6E6E6E',fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>✏</button>}
                          </div>
                        </div>
                        <div style={{ fontSize:12,color:'#6E6E6E',marginBottom:6 }}>{d.sc}</div>
                        {d.src === 'deal' && <div style={{ fontSize:10, color:SLATE, marginBottom:6 }}>edit this on the deals board</div>}
                        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center' }}>
                          <div style={{ fontSize:12,color:'#8A6A10' }}>{d.d !== 'TBC' ? `Due: ${d.d}` : 'TBC'}{dueState(d).key === 'overdue' && !TERMINAL_D.includes(d.s) ? <span style={{ color:'#C9A0A0', fontWeight:700 }}> · OVERDUE</span> : null}</div>
                          <div style={{ fontSize:16,fontWeight:800,color:TEXT }}>{d.pay}</div>
                        </div>
                      </Card>
                      {expandedDeliv === d.key && filesPanel(d)}
                    </div>
                  )
                ))}
              </div>
            ) : (
              /* Desktop: table */
              <div style={{ background:CARD,border:`1px solid ${BDR}`,borderRadius:14,overflow:'hidden' }}>
                <div style={{ display:'grid',gridTemplateColumns:'1fr 1.5fr 0.6fr 1.2fr 1.2fr 0.8fr 0.5fr',padding:'10px 20px',fontSize:9,color:'#6E6E6E',textTransform:'uppercase',letterSpacing:'2px',fontWeight:600,borderBottom:`1px solid ${BDR}`,background:'#F0F4F8' }}>
                  {['Brand','Notes / Script','Due','Status','Platform','Rate',''].map(h => <div key={h}>{h}</div>)}
                </div>
                {allDelivs.map((d, i) => (
                  editDelivId === d.id ? (
                    <div key={d.id} style={{ padding:'14px 20px',borderBottom:`1px solid ${BDR}`,background:`${OCEAN}55` }}>
                      <div style={{ display:'grid',gridTemplateColumns:'1fr 1.5fr 0.6fr 1.2fr 1.2fr 0.8fr',gap:8,marginBottom:10 }}>
                        <Inp value={delivBuf.b||''} onChange={v=>setDelivBuf(p=>({...p,b:v}))} placeholder="Brand" />
                        <Inp value={delivBuf.sc||''} onChange={v=>setDelivBuf(p=>({...p,sc:v}))} placeholder="Notes" />
                        <Inp value={delivBuf.d||''} onChange={v=>setDelivBuf(p=>({...p,d:v}))} placeholder="Due" />
                        <Sel value={delivBuf.s||'Pitching'} onChange={v=>setDelivBuf(p=>({...p,s:v}))} options={DELIV_STATUSES} />
                        <Inp value={delivBuf.pl||''} onChange={v=>setDelivBuf(p=>({...p,pl:v}))} placeholder="Platform" />
                        <Inp value={delivBuf.pay||''} onChange={v=>setDelivBuf(p=>({...p,pay:v}))} placeholder="Rate" />
                      </div>
                      <div style={{ display:'flex',gap:8 }}>
                        <button onClick={saveDeliv} style={{ background:BLUE,color:TEXT,border:'none',borderRadius:8,padding:'8px 18px',fontWeight:700,fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>Save</button>
                        <button onClick={() => setEditDelivId(null)} style={{ background:'#FFFFFF',color:TEXT,border:`1px solid ${BDR}`,borderRadius:8,padding:'8px 14px',fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>Cancel</button>
                        <button onClick={() => { if(window.confirm(`Remove ${d.b}?`)) deleteDeliv(d.id); }} style={{ background:'none',color:'#f87171',border:`1px solid #f8717144`,borderRadius:8,padding:'8px 14px',fontSize:12,cursor:'pointer',fontFamily:'inherit' }}>Delete</button>
                      </div>
                    </div>
                  ) : (
                    <div key={d.key}>
                      <div style={{ display:'grid',gridTemplateColumns:'1fr 1.5fr 0.6fr 1.2fr 1.2fr 0.8fr 0.5fr',padding:'16px 20px',borderBottom:`1px solid ${OCEAN}44`,background:i%2===0?`${OCEAN}22`:'transparent',alignItems:'center' }}>
                        <div>
                          <div style={{ fontSize:13,fontWeight:700 }}>{d.b}</div>
                          <div style={{ marginTop:4 }}><Tag color={d.src === 'deal' ? OCEAN : SLATE}>{d.src === 'deal' ? 'from deal' : 'manual'}</Tag></div>
                        </div>
                        <div style={{ fontSize:11,color:'#6E6E6E' }}>{d.sc}{d.src === 'deal' && <div style={{ fontSize:9, color:SLATE, marginTop:2 }}>edit on the deals board</div>}</div>
                        <div style={{ fontSize:12,color:'#8A6A10',fontWeight:600 }}>{d.d}{dueState(d).key === 'overdue' && !TERMINAL_D.includes(d.s) ? <div style={{ marginTop:3 }}><Tag color="#C9A0A0">overdue</Tag></div> : null}</div>
                        <Tag color={statusColor(d.s)}>{d.s}</Tag>
                        <div style={{ fontSize:12,color:'#6E6E6E' }}>{d.pl}</div>
                        <div style={{ fontSize:12,color:BLUE,fontWeight:700 }}>{d.pay}</div>
                        <div style={{ display:'flex', gap:4 }}>
                          <button onClick={() => setExpandedDeliv(expandedDeliv === d.key ? null : d.key)} title="files and versions" style={{ background:'none',border:`1px solid #0A0A0A`,borderRadius:7,padding:'5px 9px',color:'#6E6E6E',fontSize:11,cursor:'pointer',fontFamily:'inherit' }}>📎{filesFor(d.key).length > 0 ? ` ${filesFor(d.key).length}` : ''}</button>
                          {d.src === 'manual' && <button onClick={() => startEditDeliv(d)} style={{ background:'none',border:`1px solid #0A0A0A`,borderRadius:7,padding:'5px 9px',color:'#6E6E6E',fontSize:11,cursor:'pointer',fontFamily:'inherit' }}>✏</button>}
                        </div>
                      </div>
                      {expandedDeliv === d.key && filesPanel(d)}
                    </div>
                  )
                ))}
              </div>
            )}
          </div>
          );
        })()}

        {/* ══ AUDIENCE ════════════════════════════════════════ */}
        {tab === 'audience' && (() => {
          // ── Static audience data (from Audience Deep Dive PDF + platform analytics) ──
          const TIKTOK_AGE  = [{ label:'25–34', pct:42 },{ label:'35–44', pct:31 },{ label:'45–54', pct:12 },{ label:'18–24', pct:8 },{ label:'55+', pct:7 }];
          const TIKTOK_GEO  = [{ label:'Australia', pct:45, flag:'🇦🇺' },{ label:'United States', pct:35, flag:'🇺🇸' },{ label:'Canada', pct:12, flag:'🇨🇦' },{ label:'United Kingdom', pct:8, flag:'🇬🇧' }];
          const IG_AGE      = [{ label:'25–34', pct:38 },{ label:'35–44', pct:29 },{ label:'18–24', pct:16 },{ label:'45–54', pct:11 },{ label:'55+', pct:6 }];
          const IG_GEO      = [{ label:'Australia', pct:41, flag:'🇦🇺' },{ label:'United States', pct:38, flag:'🇺🇸' },{ label:'Canada', pct:11, flag:'🇨🇦' },{ label:'United Kingdom', pct:10, flag:'🇬🇧' }];
          const YT_AGE      = [{ label:'25–34', pct:36 },{ label:'35–44', pct:28 },{ label:'18–24', pct:18 },{ label:'45–54', pct:13 },{ label:'55+', pct:5 }];
          const YT_GEO      = [{ label:'United States', pct:44, flag:'🇺🇸' },{ label:'Australia', pct:28, flag:'🇦🇺' },{ label:'Canada', pct:14, flag:'🇨🇦' },{ label:'United Kingdom', pct:14, flag:'🇬🇧' }];
          const COMBINED_AGE= [{ label:'25–34', pct:39 },{ label:'35–44', pct:29 },{ label:'18–24', pct:14 },{ label:'45–54', pct:12 },{ label:'55+', pct:6 }];
          const COMBINED_GEO= [{ label:'United States', pct:39, flag:'🇺🇸' },{ label:'Australia', pct:38, flag:'🇦🇺' },{ label:'Canada', pct:13, flag:'🇨🇦' },{ label:'United Kingdom', pct:10, flag:'🇬🇧' }];

          const SHOWCASE_CREATORS = [
            { name:'Jordan Worobe',     handle:'@jordanworobe',     platform:'TikTok/YT',  niche:'Budget Travel',         why:'Deadpan cost-breakdown style mirrors your format exactly. AU/US audience overlap.',            url:'https://www.tiktok.com/@jordanworobe' },
            { name:'Kara and Nate',     handle:'@karaandnate',      platform:'YouTube',    niche:'Long-term Travel',      why:'Proves your 35–44 demo follows creators who show real logistics + costs, not highlight reels.',  url:'https://www.youtube.com/@karaandnate' },
            { name:'Lost LeBlancs',     handle:'@lostleblancs',     platform:'YouTube/IG', niche:'Travel Lifestyle',      why:'Same AU/US geography split. Their audience trusts them like a friend, not a brand.',             url:'https://www.youtube.com/@lostleblancs' },
            { name:'Drew Binsky',       handle:'@drewbinsky',       platform:'TikTok/YT',  niche:'Country Deep-Dives',    why:'Specificity-first storytelling. "X country costs $Y" format your audience craves.',             url:'https://www.tiktok.com/@drewbinsky' },
            { name:'Nas Daily',         handle:'@nasdaily',         platform:'TikTok/YT',  niche:'Punchy Edu Travel',     why:'1-min format + one concrete insight per video. Perfect model for your Educational Travel pillar.',url:'https://www.tiktok.com/@nasdaily' },
            { name:'Yes Theory',        handle:'@yestheory',        platform:'YouTube',    niche:'Lifestyle/Adventure',   why:'Resonates with the "permission to do things differently" desire your audience has deeply.',       url:'https://www.youtube.com/@yestheory' },
            { name:'Hamish Blake',      handle:'@hamishblake',      platform:'Instagram',  niche:'Aus Humour/Life',       why:'Deadpan AU humour that doesn\'t try too hard. Your audience respects this tone.',               url:'https://www.instagram.com/hamishblake' },
            { name:'Zach King',         handle:'@zachking',         platform:'TikTok',     niche:'Creative Storytelling', why:'Hooks in the first 2 sec. Your 25–44 demo are extremely hook-trained — study his structure.',    url:'https://www.tiktok.com/@zachking' },
          ];

          const FRUSTRATIONS = [
            { icon:'💸', title:'Cost of living anxiety',    desc:'Navigating expensive cities in AU and US. They respond to cost transparency above anything else.' },
            { icon:'😔', title:'Feeling behind',            desc:'Career, money, travel, relationships — like everyone else figured it out already.' },
            { icon:'🌀', title:'Decision paralysis',        desc:'Too many options, too little clarity on what\'s actually worth doing, spending, or visiting.' },
            { icon:'🚩', title:'Bad recommendations',       desc:'Burned by products and destinations that didn\'t deliver. They\'re skeptical — and they should be.' },
            { icon:'🤖', title:'AI slop & over-polish',     desc:'They can smell a pitch in the first frame and immediately scroll. They want a person, not a brand.' },
            { icon:'⏰', title:'Getting older with no map', desc:'Still figuring out the basics. Content that validates non-traditional choices hits hard.' },
          ];
          const DESIRES = [
            { icon:'🧾', title:'Shortcuts with receipts',        desc:'"Here\'s exactly what I did and what it cost." Not tips — evidence. A number makes it real.' },
            { icon:'🗝️', title:'Permission to be different',      desc:'Travel hacks, unconventional choices, non-traditional lifestyle validated by someone who lived it.' },
            { icon:'😌', title:'Feel seen, not preached at',      desc:'Deadpan and dry humor works because they\'re over sincerity-performance. Trust feels unscripted.' },
            { icon:'🎉', title:'Fun AND useful',                  desc:'43% value fun, 29% informative. Your deadpan + useful format is almost perfectly calibrated.' },
            { icon:'🏆', title:'Feel like the smartest in the room', desc:'Content they can share at dinner. Something they know that others don\'t.' },
          ];
          const TRUST_KILLERS = [
            'Opening with "okay so" and saying nothing for 5 seconds',
            'Generic hooks that could apply to anyone ("this changed my life")',
            'Advice without evidence — tips need receipts',
            'Anything that feels written for a brand brief, not a person',
            'Listing things without telling them what to DO with the information',
            'Ending without a scroll loop — they need a reason to stay',
          ];
          const PILLARS = [
            { icon:'✈️', name:'Educational Travel',    hook:'"I spent 2 weeks in [country] on $X. Here\'s the actual breakdown nobody tells you."', why:'The word "actual" signals you\'re cutting through BS. Your AU audience responds to cost transparency because Australian travel prices are punishing. Lead with a number. Always.', stop:'Specificity + cost + the promise you won\'t waste their time with vibes-only content.' },
            { icon:'🐶', name:'Pet Experiments',       hook:'"I let my dog decide [X] and the results were not okay."',                              why:'Fear + curiosity + humor. 25–44 is peak pet parent age. They anthropomorphize their animals and feel guilty. The phrase "not okay" does comedic and emotional work simultaneously.',        stop:'The absurdity of the premise + the guilt hook for anyone who\'s ever wondered if their dog is judging them.' },
            { icon:'🎙️', name:'Personal Storytimes',  hook:'"I didn\'t tell anyone about this for [X months] because…"',                           why:'Secrecy hook creates immediate intimacy. Your deadpan delivery makes confessional content feel trustworthy, not performative. They feel like you chose to tell them.',               stop:'The implication they\'re about to hear something real that most people don\'t share.' },
            { icon:'💡', name:'Relatable/Actionable', hook:'"The thing that actually [fixed/changed] my [X] cost $12."',                            why:'Specificity + low barrier. "Actually" + a price point signals real experience. This pillar underperforms when generic — the fix is always specificity with a number.',                stop:'The price creates instant curiosity. "Actually" signals this isn\'t another listicle.' },
          ];

          // Bar chart helper
          const BarChart = ({ data, color }) => (
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {data.map(({ label, pct, flag }) => (
                <div key={label}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4, fontSize:11 }}>
                    <span style={{ color:'#6E6E6E' }}>{flag ? `${flag} ${label}` : label}</span>
                    <span style={{ color, fontWeight:700 }}>{pct}%</span>
                  </div>
                  <div style={{ background:'#E9E2C8', borderRadius:4, height:6, overflow:'hidden' }}>
                    <div style={{ height:'100%', borderRadius:4, background:color, width:`${pct}%`, transition:'width 0.6s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          );

          const GenderBar = ({ male, female }) => (
            <div>
              <div style={{ display:'flex', borderRadius:8, overflow:'hidden', height:28, marginBottom:8 }}>
                <div style={{ width:`${male}%`, background:'#88EAF6', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:800, color:'#0A0A0A' }}>{male}%</div>
                <div style={{ width:`${female}%`, background:'#E1306C', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:800, color:TEXT }}>{female}%</div>
              </div>
              <div style={{ display:'flex', gap:16, fontSize:10, color:SLATE }}>
                <span style={{ color:'#88EAF6' }}>■ Male {male}%</span>
                <span style={{ color:'#E1306C' }}>■ Female {female}%</span>
              </div>
            </div>
          );

          const PlatformDemoCard = ({ logo: Logo, name, color, ageData, geoData, maleP, femaleP, followers, note }) => (
            <Card>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
                <Logo size={20} />
                <Label style={{ margin:0 }}>{name}</Label>
                <Tag color={color}>~{fmtFull(followers)} followers</Tag>
                {note && <Tag color={SLATE}>{note}</Tag>}
              </div>
              <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:16 }}>
                <div>
                  <div style={{ fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:10 }}>Age Breakdown</div>
                  <BarChart data={ageData} color={color} />
                </div>
                <div>
                  <div style={{ fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:10 }}>Top Markets</div>
                  <BarChart data={geoData} color={color} />
                  <div style={{ marginTop:14 }}>
                    <div style={{ fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:8 }}>Gender Split</div>
                    <GenderBar male={maleP} female={femaleP} />
                  </div>
                </div>
              </div>
            </Card>
          );

          const ytVidsTop  = (ytAnalytics?.videos  || []).slice(0, 4);
          const igPostsTop = (igAnalytics?.posts    || []).sort((a,b) => (b.reach||0)-(a.reach||0)).slice(0, 4);
          const ttVidsTop  = (ttAnalytics?.videos   || []).slice(0, 4);

          // ── Persona: timestamp + live fields ──
          // "as of" uses the newest live platform-data timestamp available in App
          // state; the static deep-dive snapshot has no recorded date, so when no
          // live data exists we label it as the static snapshot (never invented).
          const personaAsOfTs = ytAnalytics?._cachedAt || null;
          const personaAsOfLabel = personaAsOfTs
            ? new Date(personaAsOfTs).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
            : 'audience deep-dive snapshot (static data)';
          // Platform path regenerated from live follower counts (largest first)
          const platformPath = [
            { name:'TT', n: ttFollowers || 0 },
            { name:'IG', n: igFollowers || 0 },
            { name:'YT', n: ytSubs || 0 },
          ].sort((a,b) => b.n - a.n).map(p => p.name).join(' → ');
          const personaReach = `${fmtFull((ytSubs||0)+(igFollowers||0)+(ttFollowers||0))}+`;

          // ── Trust-killer evidence: detectable patterns in his own video data ──
          // Hook classification prefers the transcribed in-video hook over caption/title.
          const libVids = [
            ...(ytVidsTop || []).map(v => ({ title: v.title, eng: v.engagementRate, hook: detectHookType(hookTextFor(hookTextMap, 'yt', v.id) || v.title) })),
            ...(igPostsTop || []).map(p => ({ title: p.caption || `(${p.mediaType})`, eng: p.engagementRate || 0, hook: detectHookType(hookTextFor(hookTextMap, 'ig', p.id) || p.caption || '') })),
            ...(ttVidsTop || []).map(v => ({ title: v.title, eng: v.engagementRate, hook: detectHookType(hookTextFor(hookTextMap, 'tt', v.id) || v.title) })),
          ];
          const worstMatching = (pred) => {
            const hits = libVids.filter(pred);
            if (!hits.length) return null;
            return hits.reduce((a, b) => (parseFloat(b.eng) || 0) < (parseFloat(a.eng) || 0) ? b : a);
          };
          // One entry per TRUST_KILLERS item; null = no metadata-level signal
          // exists for that pattern, so no evidence is linked (never invented).
          const TRUST_EVIDENCE = [
            null, // cold-open pacing needs transcript data — not available
            worstMatching(v => v.hook === 'Standard'), // generic hooks
            worstMatching(v => v.hook !== 'Number' && /\b(tips?|hacks?|how to|advice|secrets?|mistakes?)\b/i.test(v.title || '')), // advice without evidence
            null, // "brand brief" feel is qualitative — no metadata signal
            worstMatching(v => v.hook === 'Listicle'), // list without a takeaway
            null, // missing scroll loop needs retention data — not available
          ];

          return (
            <div style={{ display:'flex', flexDirection:'column', gap:12, padding:isMobile?'0 12px 24px':'0 0 24px' }}>

              {/* ── Header ── */}
              <div style={{ background:'#FFFFFF', borderRadius:10, padding:'24px 28px', border:'1px solid #E3DCC3', marginBottom:4 }}>
                <div style={{ fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'3px', fontWeight:700, marginBottom:8 }}>Audience Intelligence</div>
                <div style={{ fontSize:isMobile?22:28, fontWeight:900, lineHeight:1.2, marginBottom:10, color:'#0A0A0A' }}>Who's Actually Watching</div>
                <div style={{ fontSize:13, color:'#6E6E6E', lineHeight:1.7, maxWidth:640 }}>
                  Elder millennials and younger Gen X — ages 28–42 — juggling real life with real money and real decision fatigue. They don't discover content. They let it find them. Your hook has 2 seconds to earn the rest of their time.
                </div>
                <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:16 }}>
                  {[
                    { label:'Combined Reach', val:`${fmtFull((ytSubs||0)+(igFollowers||0)+(ttFollowers||0))}+` },
                    { label:'Core Age', val:'25–44' },
                    { label:'Top Market', val:'US + AU' },
                    { label:'Trust Signal', val:'60% creator > ad' },
                  ].map(({ label, val }) => (
                    <div key={label} style={{ background:'#F1ECDA', border:'1px solid #88EAF6', borderRadius:8, padding:'10px 14px', textAlign:'center', minWidth:100 }}>
                      <div style={{ fontSize:9, color:'#2A4A5E', textTransform:'uppercase', letterSpacing:'1px', fontWeight:700, marginBottom:4 }}>{label}</div>
                      <div style={{ fontSize:16, fontWeight:900, color:'#0A0A0A' }}>{val}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Persona Card ── */}
              <Card>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
                  <div style={{ width:36, height:36, borderRadius:'50%', background:'#2A4A5E', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>👤</div>
                  <div>
                    <Label style={{ margin:0 }}>Meet Your Audience</Label>
                    <div style={{ fontSize:11, color:SLATE }}>Composite persona · Elder Millennial / Young Gen X · generated from data as of {personaAsOfLabel}</div>
                  </div>
                </div>

                {/* Persona hero */}
                <div style={{ background:'#FFFFFF', borderRadius:8, padding:'20px 24px', border:'1px solid #E3DCC3', marginBottom:16 }}>
                  <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'2fr 1fr', gap:20 }}>
                    <div>
                      <div style={{ fontSize:22, fontWeight:900, marginBottom:4 }}>Alex, 28–42</div>
                      <div style={{ fontSize:13, color:BLUE, fontWeight:700, marginBottom:12 }}>Elder Millennial / Young Gen X · Sydney, Melbourne, New York, or LA</div>
                      <div style={{ fontSize:13, color:'#6E6E6E', lineHeight:1.8 }}>
                        Alex has a real job, real bills, and a dog they treat like a small person. They're not broke — they're cost-conscious. They're done with aspirational content that shows them what they can't have and actively look for creators who show them what's actually possible, what it actually costs, and whether it's actually worth it.
                        <br/><br/>
                        They spend ~40 minutes on TikTok daily, mostly passive. They don't comment often, but when something hits — they save it, share it, and follow. What hooks them on TikTok they'll follow to Instagram. What they trust there, they'll subscribe to on YouTube.
                      </div>
                    </div>
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                      {[
                        { label:'Daily TikTok', val:'~40 min' },
                        { label:'Creator trust', val:'60% > ads' },
                        { label:'Content pref', val:'Fun 43% · Info 29%' },
                        { label:'Platform path', val: platformPath },
                        { label:'Combined reach', val: personaReach },
                        { label:'Spending mode', val:'Cost-conscious' },
                        { label:'Household', val:'Often has a pet' },
                      ].map(({ label, val }) => (
                        <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'8px 12px', background:'#F1ECDA', borderRadius:6 }}>
                          <span style={{ fontSize:11, color:'#0A0A0A' }}>{label}</span>
                          <span style={{ fontSize:11, fontWeight:700, color:BLUE }}>{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Frustrations + Desires */}
                <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:12, marginBottom:16 }}>
                  <div>
                    <div style={{ fontSize:9, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:10 }}>😤 What Frustrates Them</div>
                    <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                      {FRUSTRATIONS.map(({ icon, title, desc }) => (
                        <div key={title} style={{ background:'#FFFFFF', border:'1px solid #E3DCC3', borderRadius:0, padding:'10px 12px', borderLeft:'3px solid #D85A30' }}>
                          <div style={{ fontSize:12, fontWeight:600, color:'#0A0A0A', marginBottom:3 }}>{icon} {title}</div>
                          <div style={{ fontSize:11, color:'#6E6E6E', lineHeight:1.5 }}>{desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize:9, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:10 }}>💭 What They Actually Want</div>
                    <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                      {DESIRES.map(({ icon, title, desc }) => (
                        <div key={title} style={{ background:'#FFFFFF', border:'1px solid #E3DCC3', borderRadius:0, padding:'10px 12px', borderLeft:'3px solid #88EAF6' }}>
                          <div style={{ fontSize:12, fontWeight:600, color:'#0A0A0A', marginBottom:3 }}>{icon} {title}</div>
                          <div style={{ fontSize:11, color:'#6E6E6E', lineHeight:1.5 }}>{desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Trust formula */}
                <div style={{ background:'#F1ECDA', borderRadius:8, padding:'16px 18px', border:'1px solid #E3DCC3' }}>
                  <div style={{ fontSize:11, fontWeight:800, color:'#0A0A0A', marginBottom:8 }}>🔑 The Trust Formula That Works On This Audience</div>
                  <div style={{ fontSize:13, color:'#6E6E6E', lineHeight:1.7 }}>
                    <strong style={{ color:BLUE }}>Real experience framing</strong> ("I noticed," "my score was") + <strong style={{ color:BLUE }}>one specific data point</strong> (a number, a cost, a date) + <strong style={{ color:BLUE }}>a reaction that feels unscripted</strong> = comment section opens up.
                  </div>
                  <div style={{ marginTop:12, fontSize:11, color:SLATE, lineHeight:1.6 }}>
                    They don't trust polish. They trust specificity + personality + evidence. Your "best friend on the couch" tone is the right container — the job is making sure every video has one concrete thing they can't get from a Google search.
                  </div>
                </div>
              </Card>

              {/* ── Cross-platform combined demographics ── */}
              <Card>
                <Label>Cross-Platform Combined Demographics</Label>
                <div style={{ fontSize:11, color:SLATE, marginBottom:16 }}>Combined, follower-weighted average across YouTube · Instagram · TikTok</div>
                <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:20 }}>
                  <div>
                    <div style={{ fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:10 }}>Age Breakdown</div>
                    <BarChart data={COMBINED_AGE} color={BLUE} />
                  </div>
                  <div>
                    <div style={{ fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:10 }}>Top Markets</div>
                    <BarChart data={COMBINED_GEO} color={YELL} />
                    <div style={{ marginTop:14 }}>
                      <div style={{ fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:8 }}>Combined Gender Split</div>
                      <GenderBar male={53} female={47} />
                    </div>
                  </div>
                </div>
              </Card>

              {/* ── Per-platform demographics ── */}
              <div style={{ fontSize:10, color:SLATE, fontWeight:700, textTransform:'uppercase', letterSpacing:'2px', padding:'4px 0 2px' }}>Platform Breakdowns <span style={{ fontWeight:400, letterSpacing:'0', textTransform:'none' }}>(per-platform splits, not weighted)</span></div>

              <PlatformDemoCard logo={YTLogo}  name="YouTube"   color='#FF0000' ageData={YT_AGE}  geoData={YT_GEO}  maleP={56} femaleP={44} followers={ytSubs||51000}    />
              <PlatformDemoCard logo={IGLogo}  name="Instagram" color='#E1306C' ageData={IG_AGE}  geoData={IG_GEO}  maleP={51} femaleP={49} followers={igFollowers||50100} note={igAnalytics?'Live':'token refresh needed'} />
              <PlatformDemoCard logo={TTLogo}  name="TikTok"    color='#69C9D0' ageData={TIKTOK_AGE} geoData={TIKTOK_GEO} maleP={53} femaleP={47} followers={ttFollowers||50900} note={ttAnalytics?'Live':'PDF data'} />

              {/* ── What They're Watching ── */}
              <Card>
                <Label>What They're Watching — Your Top Content By Platform</Label>
                <div style={{ fontSize:11, color:SLATE, marginBottom:16 }}>Your audience's proven favourites — use these as creative benchmarks for what to make more of</div>

                {/* YouTube */}
                {ytVidsTop.length > 0 && (
                  <div style={{ marginBottom:20 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                      <YTLogo size={16} />
                      <div style={{ fontSize:10, color:'#FF0000', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>YouTube — Top Videos</div>
                    </div>
                    <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:10 }}>
                      {ytVidsTop.map(v => {
                        const spokenHook = hookTextFor(hookTextMap, 'yt', v.id);
                        const hook = detectHookType(spokenHook || v.title);
                        return (
                          <div key={v.id} onClick={() => setSelectedYtVideo(v)} style={{ background:'#FFFFFF', borderRadius:8, padding:'12px 14px', border:'1px solid #E3DCC3', cursor:'pointer', transition:'background 0.12s' }}
                            onMouseEnter={e => e.currentTarget.style.background='#F1ECDA'}
                            onMouseLeave={e => e.currentTarget.style.background='#FFFFFF'}>
                            <div style={{ display:'flex', gap:10, alignItems:'flex-start' }}>
                              {v.thumbnail && <img src={v.thumbnail} alt="" style={{ width:64, height:36, borderRadius:4, objectFit:'cover', flexShrink:0 }} />}
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ fontSize:12, fontWeight:600, lineHeight:1.4, marginBottom:6 }}>{v.title.length>65?v.title.slice(0,65)+'…':v.title}</div>
                                {spokenHook && <div style={{ fontSize:11, color:'#2A4A5E', fontStyle:'italic', lineHeight:1.4, marginBottom:6 }}>"{spokenHook.length>100?spokenHook.slice(0,100)+'…':spokenHook}" <span style={{ fontStyle:'normal', fontSize:10, color:SLATE }}>— in-video hook</span></div>}
                                <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center' }}>
                                  <span style={{ fontSize:11, color:TEXT, fontWeight:700 }}>▶ {fmtViews(v.viewCount)}</span>
                                  <span style={{ fontSize:11, color:YELL }}>♥ {fmtViews(v.likeCount)}</span>
                                  <span style={{ fontSize:11, color:SLATE }}>{v.engagementRate}% eng</span>
                                  <HookTag hook={hook} />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {ytVidsTop.length === 0 && (
                  <div style={{ background:'#FFFFFF', borderRadius:8, padding:'12px 16px', marginBottom:16, fontSize:12, color:'#6E6E6E' }}>
                    <YTLogo size={14} style={{ display:'inline', marginRight:6 }} /> YouTube analytics loading — go to Analytics tab to fetch data first.
                  </div>
                )}

                {/* Instagram */}
                {igPostsTop.length > 0 && (
                  <div style={{ marginBottom:20 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                      <IGLogo size={16} />
                      <div style={{ fontSize:10, color:'#E1306C', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>Instagram — Top Posts by Reach</div>
                    </div>
                    <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:10 }}>
                      {igPostsTop.map(p => {
                        const spokenHook = hookTextFor(hookTextMap, 'ig', p.id);
                        const hook = detectHookType(spokenHook || p.caption||'');
                        return (
                          <a key={p.id} href={p.permalink} target="_blank" rel="noopener noreferrer" style={{ background:'#FFFFFF', borderRadius:8, padding:'12px 14px', border:'1px solid #E3DCC3', textDecoration:'none', color:'inherit', display:'block', transition:'background 0.12s' }}
                            onMouseEnter={e => e.currentTarget.style.background='#F1ECDA'}
                            onMouseLeave={e => e.currentTarget.style.background='#FFFFFF'}>
                            <div style={{ display:'flex', gap:10, alignItems:'flex-start' }}>
                              {p.thumbnail && <img src={p.thumbnail} alt="" style={{ width:44, height:44, borderRadius:6, objectFit:'cover', flexShrink:0 }} />}
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ fontSize:12, fontWeight:600, lineHeight:1.4, marginBottom:6 }}>{(p.caption||`(${p.mediaType})`).slice(0,65)}{(p.caption||'').length>65?'…':''}</div>
                                {spokenHook && <div style={{ fontSize:11, color:'#2A4A5E', fontStyle:'italic', lineHeight:1.4, marginBottom:6 }}>"{spokenHook.length>100?spokenHook.slice(0,100)+'…':spokenHook}" <span style={{ fontStyle:'normal', fontSize:10, color:SLATE }}>— in-video hook</span></div>}
                                <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center' }}>
                                  <span style={{ fontSize:11, color:TEXT, fontWeight:700 }}>👁 {fmtViews(p.reach||0)}</span>
                                  <span style={{ fontSize:11, color:YELL }}>♥ {fmtViews(p.likeCount)}</span>
                                  <span style={{ fontSize:11, color:SLATE }}>{p.computedEngRate||p.engagementRate||0}% eng</span>
                                  <HookTag hook={hook} />
                                </div>
                              </div>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
                {igPostsTop.length === 0 && (
                  <div style={{ background:'#FFFFFF', borderRadius:8, padding:'12px 16px', marginBottom:16, fontSize:12, color:'#6E6E6E' }}>
                    <IGLogo size={14} style={{ display:'inline', marginRight:6 }} /> Instagram token needs refreshing — fix in Analytics tab first, then come back here.
                  </div>
                )}

                {/* TikTok */}
                {ttVidsTop.length > 0 && (
                  <div>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                      <TTLogo size={16} />
                      <div style={{ fontSize:10, color:'#69C9D0', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>TikTok — Top Videos by Views</div>
                    </div>
                    <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:10 }}>
                      {ttVidsTop.map(v => {
                        const spokenHook = hookTextFor(hookTextMap, 'tt', v.id);
                        const hook = detectHookType(spokenHook || v.title);
                        return (
                          <div key={v.id} style={{ background:'#0a1a1a', borderRadius:10, padding:'12px 14px', border:'1px solid #69C9D033' }}>
                            <div style={{ fontSize:12, fontWeight:600, lineHeight:1.4, marginBottom:6 }}>{v.title.length>70?v.title.slice(0,70)+'…':v.title}</div>
                            {spokenHook && <div style={{ fontSize:11, color:'#9FD8E8', fontStyle:'italic', lineHeight:1.4, marginBottom:6 }}>"{spokenHook.length>100?spokenHook.slice(0,100)+'…':spokenHook}" <span style={{ fontStyle:'normal', fontSize:10, color:SLATE }}>— in-video hook</span></div>}
                            <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center' }}>
                              <span style={{ fontSize:11, color:TEXT, fontWeight:700 }}>▶ {fmtViews(v.viewCount)}</span>
                              <span style={{ fontSize:11, color:YELL }}>♥ {fmtViews(v.likeCount)}</span>
                              <span style={{ fontSize:11, color:SLATE }}>{v.engagementRate}% eng</span>
                              <HookTag hook={hook} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {ttVidsTop.length === 0 && (
                  <div style={{ background:'#0a1a1a', borderRadius:10, padding:'12px 16px', fontSize:12, color:SLATE }}>
                    <TTLogo size={14} style={{ display:'inline', marginRight:6 }} /> TikTok not connected yet — set up credentials in Analytics tab to unlock this section.
                  </div>
                )}
              </Card>

              {/* ── Showcase Creators ── */}
              <Card>
                <Label>Showcase Creators — Who Your Audience Also Watches</Label>
                <div style={{ fontSize:11, color:SLATE, marginBottom:16 }}>Creators making content your audience engages with. Study their hooks, formats, and tone for inspiration.</div>
                <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':' repeat(2, 1fr)', gap:10 }}>
                  {SHOWCASE_CREATORS.map(({ name, handle, platform, niche, why, url }) => (
                    <a key={name} href={url} target="_blank" rel="noopener noreferrer"
                      style={{ background:`${OCEAN}18`, borderRadius:12, padding:'14px 16px', border:`1px solid ${OCEAN}44`, textDecoration:'none', color:'inherit', display:'block', transition:'background 0.12s, border-color 0.12s' }}
                      onMouseEnter={e => { e.currentTarget.style.background=`${OCEAN}33`; e.currentTarget.style.borderColor=BLUE+'66'; }}
                      onMouseLeave={e => { e.currentTarget.style.background=`${OCEAN}18`; e.currentTarget.style.borderColor=`${OCEAN}44`; }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6 }}>
                        <div>
                          <div style={{ fontSize:13, fontWeight:800 }}>{name}</div>
                          <div style={{ fontSize:11, color:BLUE }}>{handle}</div>
                        </div>
                        <div style={{ display:'flex', flexDirection:'column', gap:4, alignItems:'flex-end' }}>
                          <Tag color={OCEAN}>{platform}</Tag>
                          <Tag color='#D9D0A0'>{niche}</Tag>
                        </div>
                      </div>
                      <div style={{ fontSize:11, color:SLATE, lineHeight:1.6 }}>{why}</div>
                    </a>
                  ))}
                </div>
              </Card>

              {/* ── Messaging by content pillar ── */}
              <Card>
                <Label>Messaging Angles — By Content Pillar</Label>
                <div style={{ fontSize:11, color:SLATE, marginBottom:16 }}>Proven hooks and why they work for your specific demographic</div>
                <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                  {PILLARS.map(({ icon, name, hook, why, stop }) => (
                    <div key={name} style={{ background:`${OCEAN}18`, borderRadius:12, padding:'16px 18px', border:`1px solid ${OCEAN}44` }}>
                      <div style={{ fontSize:13, fontWeight:800, marginBottom:8 }}>{icon} {name}</div>
                      <div style={{ background:'#FAF7EC', borderRadius:8, padding:'10px 14px', borderLeft:`3px solid ${BLUE}`, marginBottom:10, fontSize:12, fontStyle:'italic', color:'#6E6E6E', lineHeight:1.6 }}>
                        {hook}
                      </div>
                      <div style={{ fontSize:12, color:'#6E6E6E', lineHeight:1.7, marginBottom:8 }}>{why}</div>
                      <div style={{ fontSize:11, color:YELL, lineHeight:1.6 }}>
                        <strong>Scroll-stopper:</strong> {stop}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* ── What kills trust ── */}
              <Card>
                <Label>🚫 What Kills Trust With This Audience</Label>
                <div style={{ fontSize:11, color:SLATE, marginBottom:14 }}>Patterns that cause your 25–44 demographic to immediately scroll · evidence lines show your own lowest-engagement video matching each detectable pattern</div>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {TRUST_KILLERS.map((item, i) => {
                    const ev = TRUST_EVIDENCE[i];
                    return (
                      <div key={i} style={{ display:'flex', gap:12, alignItems:'flex-start', padding:'10px 14px', background:'#1a0a0a', borderRadius:10, borderLeft:'3px solid #f87171' }}>
                        <div style={{ width:20, height:20, borderRadius:'50%', background:'#f8717133', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, color:'#f87171', flexShrink:0, marginTop:1 }}>{i+1}</div>
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:12, color:'#6E6E6E', lineHeight:1.6 }}>{item}</div>
                          {ev && (
                            <div style={{ fontSize:10, color:'#8A6A5E', marginTop:6, lineHeight:1.5, borderTop:'1px dashed #f8717144', paddingTop:6 }}>
                              <span style={{ fontWeight:700, color:'#A32D2D' }}>your own example:</span> "{(ev.title||'').length > 70 ? (ev.title||'').slice(0,70)+'…' : (ev.title||'')} · {ev.hook} hook · {ev.eng || 0}% eng (lowest-engagement match in your loaded videos)
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

            </div>
          );
        })()}

        {/* ══ ANALYTICS ═══════════════════════════════════════ */}
        {tab === 'analytics' && (() => {
          const bench = ytBenchmark(ytSubs);
          const vids  = ytAnalytics?.videos || [];
          const agg   = ytAnalytics?.aggregates || {};
          const ch    = ytAnalytics?.channel || {};

          // ── Cumulative all-platform summary ──
          const cumYtAud = ch.subscriberCount || ytSubs || 0;
          const cumIgAud = igAnalytics?.profile?.followersCount || igFollowers || 0;
          const cumTtAud = ttAnalytics?.profile?.followerCount || ttFollowers || 0;
          const cumAud = cumYtAud + cumIgAud + cumTtAud;
          const cumTtVids  = ttAnalytics?.videos || [];
          const cumIgPosts = igAnalytics?.posts || [];
          const cumViews = (ch.viewCount || 0)
            + cumTtVids.reduce((s, v) => s + (v.viewCount || 0), 0)
            + cumIgPosts.reduce((s, p) => s + (p.reach || 0), 0);
          const cumYtN = agg.totalVids || 0;
          const cumIgN = cumIgPosts.length;
          const cumTtN = cumTtVids.length;
          const cumN = cumYtN + cumIgN + cumTtN;
          const cumEngW = (agg.avgEngRate || 0) * cumYtN
            + (igAnalytics?.aggregates?.avgEngRate || 0) * cumIgN
            + (ttAnalytics?.aggregates?.avgEngRate || 0) * cumTtN;
          const cumEng = cumN > 0 ? `${(cumEngW / cumN).toFixed(2)}%` : '—';

          // Feature 1: Sorted videos
          const sortedVids = [...vids].sort((a, b) => {
            if (ytSort === 'engRate') return (b.engagementRate || 0) - (a.engagementRate || 0);
            if (ytSort === 'likes') return (b.likeCount || 0) - (a.likeCount || 0);
            if (ytSort === 'comments') return (b.commentCount || 0) - (a.commentCount || 0);
            if (ytSort === 'date') return new Date(b.publishedAt) - new Date(a.publishedAt);
            return (b.viewCount || 0) - (a.viewCount || 0);
          });

          // Content pattern: avg views by hook type (spoken in-video hook preferred over title)
          const hookMap = {};
          vids.forEach(v => {
            const spoken = hookTextFor(hookTextMap, 'yt', v.id);
            const h = detectHookType(spoken || v.title) || 'Standard';
            if (!hookMap[h]) hookMap[h] = { total: 0, count: 0 };
            hookMap[h].total += v.viewCount;
            hookMap[h].count++;
          });
          const hookStats = Object.entries(hookMap)
            .map(([h, d]) => ({ hook: h, avg: Math.round(d.total / d.count), count: d.count }))
            .sort((a, b) => b.avg - a.avg);
          const maxHookAvg = hookStats[0]?.avg || 1;

          // Best hook + insights
          const bestHook   = hookStats.find(h => h.count >= 2) || hookStats[0];
          const topVid     = vids[0];
          const topEngVid  = [...vids].sort((a, b) => b.engagementRate - a.engagementRate)[0];
          const avgViewsPerSub = ch.subscriberCount > 0 ? Math.round((agg.avgViews / ch.subscriberCount) * 100) : 0;

          const likeScore    = scoreLabel(agg.avgLikeRate, bench.likeRate);
          const commentScore = scoreLabel(agg.avgCommentRate, bench.commentRate);
          const viewSubScore = scoreLabel(avgViewsPerSub, bench.viewRatio);

          // Recommendations based on hook performance
          const recs = [];
          if (bestHook) recs.push({
            pillar: HOOK_PILLARS[bestHook.hook],
            idea: `Double down on ${bestHook.hook.toLowerCase()} hooks — they average ${fmtViews(bestHook.avg)} views vs your ${fmtViews(agg.avgViews)} channel average.`,
            n: bestHook.count,
            trigger: `your ${bestHook.count} ${bestHook.hook.toLowerCase()} hook video${bestHook.count !== 1 ? 's' : ''} average${bestHook.count !== 1 ? '' : 's'} ${agg.avgViews > 0 ? Math.round((bestHook.avg / agg.avgViews - 1) * 100) + '% more views than' : 'more views than'} your channel average`,
          });
          if (agg.avgEngRate > 0) {
            const lowEngVids = vids.filter(v => v.engagementRate < agg.avgEngRate * 0.5 && v.viewCount > agg.avgViews);
            if (lowEngVids.length > 0) recs.push({
              pillar: 'Personal Storytimes',
              idea: 'Some high-view videos have low engagement — try ending with a direct question to viewers to boost comments.',
              n: lowEngVids.length,
              trigger: `${lowEngVids.length} high-view video${lowEngVids.length !== 1 ? 's' : ''} earning under half your average engagement rate`,
            });
          }
          if (hookStats.length > 1) {
            const worstHook = [...hookStats].sort((a, b) => a.avg - b.avg)[0];
            if (worstHook.hook !== bestHook?.hook) recs.push({
              pillar: HOOK_PILLARS[worstHook.hook] || 'Content Strategy',
              idea: `"${worstHook.hook}" hooks underperform (avg ${fmtViews(worstHook.avg)} views). Try reframing those as ${bestHook?.hook?.toLowerCase() || 'question'} hooks instead.`,
              n: worstHook.count,
              trigger: `"${worstHook.hook}" is your lowest-averaging hook format across ${worstHook.count} video${worstHook.count !== 1 ? 's' : ''}`,
            });
          }
          if (recs.length < 3) recs.push({
            pillar: 'Pet Experiments',
            idea: 'Pet content consistently drives high engagement on YouTube — consider a series format to build returning viewers.',
            n: null,
            general: true,
            trigger: 'general guidance — not triggered by your data',
          });

          return (
            <div style={{ display:'flex', flexDirection:'column', gap:gutter }}>

              {/* ── Page header ── */}
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:12 }}>
                <div>
                  <div style={{ fontSize:isMobile?16:22, fontWeight:800, letterSpacing:'-0.5px' }}>Analytics</div>
                  <div style={{ fontSize:11, color:SLATE, marginTop:4 }}>
                    {[ytAnalytics && 'YouTube live', igAnalytics && 'Instagram live', ttAnalytics && 'TikTok live'].filter(Boolean).join(' · ') || 'connect a platform below'}
                    {ytAnalytics?._cachedAt && (
                      <span style={{ marginLeft:8, color:'#6E6E6E' }}>
                        · cached {Math.round((Date.now() - ytAnalytics._cachedAt) / 60000)}m ago
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* ── Loading / Error states ── */}
              {ytAnalyticsLoading && !ytAnalytics && (
                <Card style={{ textAlign:'center', padding:'48px 20px' }}>
                  <div style={{ fontSize:13, color:SLATE }}>Loading YouTube analytics…</div>
                  <div style={{ fontSize:11, color:'#6E6E6E', marginTop:8 }}>Fetching your channel &amp; video data</div>
                </Card>
              )}
              {ytAnalyticsError && !ytAnalytics && (
                <Card style={{ textAlign:'center', padding:'32px 20px', borderColor:'#f8717144' }}>
                  <div style={{ fontSize:13, color:'#f87171' }}>⚠ {ytAnalyticsError}</div>
                  <button onClick={() => loadYtAnalytics(true)} style={{ marginTop:12, background:'none', border:`1px solid ${BDR}`, borderRadius:8, color:BLUE, padding:'8px 14px', fontSize:11, cursor:'pointer', fontFamily:'inherit' }}>Retry</button>
                </Card>
              )}

              {ytAnalytics && (<>

                {/* ── All-platforms cumulative summary ── */}
                <Card>
                  <Label>All Platforms</Label>
                  <div style={{ fontSize:11, color:SLATE, marginBottom:14 }}>Combined totals across every connected platform · — means not connected yet</div>
                  <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)', gap:10 }}>
                    {[
                      { label:'Total Audience',      value: cumAud > 0 ? fmtFull(cumAud) : '—',     sub:'subs + followers' },
                      { label:'Total Views & Reach', value: cumViews > 0 ? fmtViews(cumViews) : '—', sub:'YT all-time + recent TT/IG' },
                      { label:'Content Analyzed',    value: cumN > 0 ? cumN : '—',                   sub:'videos + posts' },
                      { label:'Avg Engagement',      value: cumEng,                                   sub:'weighted by content' },
                    ].map(({ label, value, sub }) => (
                      <div key={label} style={{ background:`${OCEAN}22`, borderRadius:10, padding:'14px 12px', textAlign:'center' }}>
                        <div style={{ fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:6 }}>{label}</div>
                        <div style={{ fontSize:22, fontWeight:900, letterSpacing:'-0.5px' }}>{value}</div>
                        <div style={{ fontSize:9, color:SLATE, marginTop:4 }}>{sub}</div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* ── YouTube section ── */}
                <Card>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <YTLogo size={22}/>
                      <Label style={{ margin:0 }}>YouTube</Label>
                      {ytAnalytics && <Tag color='#FF0000'>Live</Tag>}
                      {!ytAnalytics && !ytAnalyticsLoading && <Tag color={SLATE}>Not connected</Tag>}
                    </div>
                    <button onClick={() => { setYtAnalytics(null); loadYtAnalytics(true); }} disabled={ytAnalyticsLoading} style={{ background:'none', border:`1px solid ${OCEAN}`, borderRadius:8, color:BLUE, padding:'6px 12px', fontSize:11, fontWeight:700, cursor:ytAnalyticsLoading?'default':'pointer', fontFamily:'inherit', opacity:ytAnalyticsLoading?0.5:1 }}>
                      {ytAnalyticsLoading ? '⟳ Loading…' : '↺ Refresh'}
                    </button>
                  </div>

                  <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)', gap:10, marginBottom:16 }}>
                    {[
                      { label:'Subscribers',  value:fmtFull(ch.subscriberCount) },
                      { label:'Videos',       value:agg.totalVids },
                      { label:'Avg Views',    value:fmtViews(agg.avgViews) },
                      { label:'Avg Eng Rate', value:`${agg.avgEngRate}%` },
                    ].map(({ label, value }) => (
                      <div key={label} style={{ background:`${OCEAN}22`, borderRadius:10, padding:'12px', textAlign:'center' }}>
                        <div style={{ fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:6 }}>{label}</div>
                        <div style={{ fontSize:20, fontWeight:900 }}>{value}</div>
                      </div>
                    ))}
                  </div>

                {/* ── Benchmark comparison ── */}
                <div style={{ background:`${OCEAN}18`, borderRadius:12, padding:'16px 18px', marginBottom:16, border:`1px solid ${OCEAN}44` }}>
                  <div style={{ fontSize:10, color:'#FF0000', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:14 }}>
                    vs. Creators Your Size ({fmtFull(ch.subscriberCount)} subscribers)
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'repeat(3,1fr)', gap:isMobile?16:24 }}>
                    {[
                      { label:'Like Rate',          val:agg.avgLikeRate,    score:likeScore,    bench:bench.likeRate,   unit:'%', tip:'likes ÷ views' },
                      { label:'Comment Rate',        val:agg.avgCommentRate, score:commentScore, bench:bench.commentRate,unit:'%', tip:'comments ÷ views' },
                      { label:'Views / Subscriber',  val:avgViewsPerSub,     score:viewSubScore, bench:bench.viewRatio,  unit:'%', tip:'avg views ÷ subs' },
                    ].map(({ label, val, score, bench: bv, unit, tip }) => (
                      <div key={label}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:6 }}>
                          <div style={{ fontSize:12, fontWeight:700 }}>{label}</div>
                          <span style={{ fontSize:9, color:SLATE }}>{tip}</span>
                        </div>
                        <div style={{ display:'flex', alignItems:'baseline', gap:8, marginBottom:8 }}>
                          <div style={{ fontSize:28, fontWeight:900, letterSpacing:'-1px', color:score.color }}>{val}{unit}</div>
                          <Tag color={score.color}>{score.label}</Tag>
                        </div>
                        <div style={{ background:'#E9E2C8', borderRadius:4, height:6, overflow:'hidden' }}>
                          <div style={{ height:'100%', borderRadius:4, background:score.color, width:`${Math.min(100, (val / (bv * 2)) * 100)}%`, transition:'width 0.6s ease' }} />
                        </div>
                        <div style={{ fontSize:10, color:SLATE, marginTop:4 }}>Benchmark: {bv}{unit}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── Top performing videos ── */}
                {/* Sort control bar */}
                {!isMobile && vids.length > 0 && (
                  <div style={{ display:'flex', gap:8, marginBottom:12, flexWrap:'wrap' }}>
                    {[
                      { key:'views', label:'Views' },
                      { key:'engRate', label:'Engagement Rate' },
                      { key:'likes', label:'Likes' },
                      { key:'comments', label:'Comments' },
                      { key:'date', label:'Date' },
                    ].map(({ key, label }) => (
                      <button key={key} onClick={() => setYtSort(key)} style={{
                        background: ytSort === key ? '#88EAF6' : '#FAF7EC',
                        color: ytSort === key ? '#0A0A0A' : '#6E6E6E',
                        border: ytSort === key ? 'none' : '1px solid #E3DCC3',
                        borderRadius: 20,
                        padding: '5px 14px',
                        fontSize: 11,
                        fontWeight: ytSort === key ? 600 : 400,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        transition: 'all 0.12s',
                      }}>{label}</button>
                    ))}
                  </div>
                )}
                <div style={{ marginBottom:16 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
                    <div style={{ fontSize:10, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>Top Performing Videos</div>
                    <span style={{ fontSize:10, color:SLATE }}>sort by →</span>
                  </div>
                  {isMobile ? (
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                      {sortedVids.slice(0, showAllYtVids ? 10 : 5).map((v, i) => {
                        const hook = detectHookType(v.title);
                        const aboveAvg = v.viewCount > agg.avgViews * 1.5;
                        return (
                          <div key={v.id} onClick={() => setSelectedYtVideo(v)} style={{ background:`${OCEAN}22`, borderRadius:10, padding:'12px 14px', border:`1px solid ${aboveAvg ? BLUE + '44' : OCEAN + '44'}`, cursor:'pointer', transition:'border-color 0.15s, background 0.15s' }}
                          onMouseEnter={e => { e.currentTarget.style.background=`${OCEAN}44`; e.currentTarget.style.borderColor=BLUE+'88'; }}
                          onMouseLeave={e => { e.currentTarget.style.background=`${OCEAN}22`; e.currentTarget.style.borderColor=aboveAvg?BLUE+'44':OCEAN+'44'; }}>
                            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8, marginBottom:8 }}>
                              <div style={{ fontSize:11, fontWeight:700, lineHeight:1.4, flex:1 }}>{v.title}</div>
                              <span style={{ fontSize:9, color:BLUE, fontWeight:700, whiteSpace:'nowrap' }}>{aboveAvg ? '★ Top' : '▶ View'}</span>
                            </div>
                            <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
                              <span style={{ fontSize:11, color:TEXT }}>👁 {fmtViews(v.viewCount)}</span>
                              <span style={{ fontSize:11, color:YELL }}>♥ {fmtViews(v.likeCount)}</span>
                              <span style={{ fontSize:11, color:SLATE }}>💬 {fmtViews(v.commentCount)}</span>
                              <span style={{ fontSize:11, color:SLATE }}>Eng {v.engagementRate}%</span>
                              <HookTag hook={hook}/>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div style={{ overflow:'hidden', borderRadius:10, border:`1px solid ${BDR}` }}>
                      <div style={{ display:'grid', gridTemplateColumns:'28px 1fr 90px 70px 70px 80px 100px', padding:'9px 16px', fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', background:`${OCEAN}55`, borderBottom:`1px solid ${OCEAN}66` }}>
                        {['#','Title','Views','Likes','Comments','Eng Rate','Hook'].map(h => <div key={h}>{h}</div>)}
                      </div>
                      {sortedVids.slice(0, showAllYtVids ? 15 : 5).map((v, i) => {
                        const hook = detectHookType(v.title);
                        const aboveAvg = v.viewCount > agg.avgViews * 1.5;
                        return (
                          <div key={v.id} onClick={() => setSelectedYtVideo(v)} style={{ display:'grid', gridTemplateColumns:'28px 1fr 90px 70px 70px 80px 100px', padding:'13px 16px', borderBottom:`1px solid ${OCEAN}33`, background:i%2===0?`${OCEAN}18`:'transparent', alignItems:'center', cursor:'pointer', transition:'background 0.12s' }}
                              onMouseEnter={e => e.currentTarget.style.background=`${OCEAN}44`}
                              onMouseLeave={e => e.currentTarget.style.background=i%2===0?`${OCEAN}18`:'transparent'}>
                            <div style={{ fontSize:11, color:SLATE, fontWeight:700 }}>{i + 1}</div>
                            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                              {v.thumbnail && <img src={v.thumbnail} alt="" style={{ width:48, height:27, borderRadius:4, objectFit:'cover', flexShrink:0 }} />}
                              <div>
                                <div style={{ fontSize:12, fontWeight:600, lineHeight:1.35, maxWidth:280 }}>{(v.title||'').length > 55 ? (v.title||'').slice(0,55)+'…' : (v.title||'(untitled)')}</div>
                                <div style={{ fontSize:10, color:SLATE, marginTop:2 }}>{new Date(v.publishedAt).toLocaleDateString('en-US',{month:'short',year:'numeric'})} · {v.duration}</div>
                              </div>
                            </div>
                            <div style={{ fontSize:13, fontWeight:700 }}>{fmtViews(v.viewCount)}{aboveAvg && <span style={{ marginLeft:4, fontSize:9, color:BLUE }}>★</span>}</div>
                            <div style={{ fontSize:12, color:YELL }}>{fmtViews(v.likeCount)}</div>
                            <div style={{ fontSize:12, color:SLATE }}>{fmtViews(v.commentCount)}</div>
                            <div style={{ fontSize:12, color:v.engagementRate > agg.avgEngRate ? '#96C9AA' : SLATE, fontWeight: v.engagementRate > agg.avgEngRate ? 700 : 400 }}>{v.engagementRate}%</div>
                            <HookTag hook={hook}/>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {sortedVids.length > 5 && (
                    <button onClick={() => setShowAllYtVids(s => !s)} style={{ marginTop:12, background:'none', border:`1px solid ${BDR}`, borderRadius:8, color:BLUE, padding:'8px 14px', fontSize:11, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                      {showAllYtVids ? 'show less' : `show more (${Math.min(sortedVids.length, isMobile ? 10 : 15) - 5} more)`}
                    </button>
                  )}
                </div>

                {/* ── Content patterns + insights ── */}
                <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:12 }}>

                  {/* Hook type performance */}
                  <div style={{ background:`${OCEAN}18`, borderRadius:12, padding:'16px 18px', border:`1px solid ${OCEAN}44` }}>
                    <div style={{ fontSize:10, color:'#FF0000', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:4 }}>Hook Format Performance</div>
                    <div style={{ fontSize:10, color:SLATE, marginBottom:14, fontStyle:'italic' }}>tap a hook to see your videos using it, ranked by views</div>
                    <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                      {hookStats.map(({ hook, avg, count }) => {
                        const open = expandedHook === hook;
                        const hookOf = (v) => detectHookType(hookTextFor(hookTextMap, 'yt', v.id) || v.title) || 'Standard';
                        const examples = vids
                          .filter(v => hookOf(v) === hook)
                          .sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
                          .slice(0, 5);
                        return (
                          <div key={hook}>
                            <div onClick={() => setExpandedHook(open ? null : hook)} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:5, cursor:'pointer' }}>
                              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                                <HookTag hook={hook}/>
                                <span style={{ fontSize:10, color:SLATE }}>{count} video{count !== 1 ? 's' : ''}</span>
                                <span style={{ fontSize:10, color:SLATE }}>{open ? '▾' : '▸'}</span>
                              </div>
                              <span style={{ fontSize:12, fontWeight:700, color: avg > agg.avgViews ? '#96C9AA' : SLATE }}>{fmtViews(avg)} avg</span>
                            </div>
                            <div style={{ background:`${OCEAN}44`, borderRadius:4, height:5, overflow:'hidden' }}>
                              <div style={{ height:'100%', borderRadius:4, background:HOOK_COLORS[hook] || SLATE, width:`${Math.round((avg / maxHookAvg) * 100)}%`, transition:'width 0.6s ease' }} />
                            </div>
                            {open && (
                              <div style={{ marginTop:8, display:'flex', flexDirection:'column', gap:6 }}>
                                {examples.map((v, i) => (
                                  <div key={v.id || i} style={{ display:'flex', justifyContent:'space-between', gap:10, alignItems:'baseline', background:`${OCEAN}22`, borderRadius:8, padding:'8px 10px' }}>
                                    <div style={{ fontSize:11, color:'#6E6E6E', flex:1, minWidth:0 }}>
                                      {i === 0 && <span style={{ color:'#E1306C', fontWeight:800, marginRight:6 }}>★</span>}
                                      {(() => { const spoken = hookTextFor(hookTextMap, 'yt', v.id); return spoken ? (
                                        <span><span style={{ fontStyle:'italic' }}>"{(spoken.length>80?spoken.slice(0,80)+'…':spoken)}"</span>
                                        <span style={{ color:SLATE, fontSize:10 }}> — in-video hook</span></span>
                                      ) : (
                                        <span style={{ whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', display:'inline-block', maxWidth:'100%', verticalAlign:'bottom' }}>{(v.title || '(untitled)').slice(0, 70)}{(v.title || '').length > 70 ? '…' : ''}<span style={{ color:SLATE, fontSize:10 }}> — title (no transcript yet)</span></span>
                                      ); })()}
                                    </div>
                                    <div style={{ fontSize:10, color:SLATE, whiteSpace:'nowrap' }}>{fmtViews(v.viewCount)} views · {v.engagementRate}% eng</div>
                                  </div>
                                ))}
                                {examples.length === 0 && <div style={{ fontSize:11, color:SLATE }}>No videos found for this hook.</div>}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {hookStats.length === 0 && <div style={{ fontSize:12, color:SLATE }}>No pattern data yet — needs at least a few videos</div>}
                    </div>
                  </div>

                  {/* Key insights */}
                  <div style={{ background:`${OCEAN}18`, borderRadius:12, padding:'16px 18px', border:`1px solid ${OCEAN}44` }}>
                    <div style={{ fontSize:10, color:'#FF0000', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:14 }}>Key Insights</div>
                    <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                      {bestHook && (
                        <div style={{ background:`${OCEAN}33`, borderRadius:10, padding:'12px 14px', borderLeft:`3px solid ${BLUE}` }}>
                          <div style={{ fontSize:11, fontWeight:700, color:BLUE, marginBottom:4 }}>🎯 Strongest format</div>
                          <div style={{ fontSize:12, color:'#6E6E6E', lineHeight:1.5 }}>
                            <strong>{bestHook.hook}</strong> hooks average <strong>{fmtViews(bestHook.avg)}</strong> views
                            {agg.avgViews > 0 && ` — ${Math.round((bestHook.avg / agg.avgViews - 1) * 100)}% above your channel average`}.
                          </div>
                          <div style={{ fontSize:10, color:'#6E6E6E', marginTop:6, fontStyle:'italic', lineHeight:1.5 }}>
                            why you're seeing this: {bestHook.hook} has the highest average views of any hook format in your {vids.length} analysed videos (based on n={bestHook.count})
                          </div>
                        </div>
                      )}
                      {topVid && (
                        <div style={{ background:`${OCEAN}33`, borderRadius:10, padding:'12px 14px', borderLeft:`3px solid ${YELL}` }}>
                          <div style={{ fontSize:11, fontWeight:700, color:YELL, marginBottom:4 }}>🏆 Top video</div>
                          <div style={{ fontSize:12, color:'#6E6E6E', lineHeight:1.5 }}>
                            "{(topVid.title||'').slice(0,60)}{(topVid.title||'').length>60?'…':''}" leads with <strong>{fmtViews(topVid.viewCount)}</strong> views and <strong>{topVid.engagementRate}%</strong> engagement.
                          </div>
                        </div>
                      )}
                      {topEngVid && topEngVid.id !== topVid?.id && (
                        <div style={{ background:`${OCEAN}33`, borderRadius:10, padding:'12px 14px', borderLeft:`3px solid #C4A8D8` }}>
                          <div style={{ fontSize:11, fontWeight:700, color:'#C4A8D8', marginBottom:4 }}>💬 Most engaging</div>
                          <div style={{ fontSize:12, color:'#6E6E6E', lineHeight:1.5 }}>
                            "{topEngVid.title.slice(0,55)}{topEngVid.title.length>55?'…':''}" drives the most interaction at <strong>{topEngVid.engagementRate}%</strong> eng rate.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* ── Recommendations ── */}
                <div style={{ background:`${OCEAN}18`, borderRadius:12, padding:'16px 18px', border:`1px solid ${OCEAN}44` }}>
                  <div style={{ fontSize:10, color:'#FF0000', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:4 }}>Content Recommendations — based on your data</div>
                  <div style={{ fontSize:10, color:SLATE, marginBottom:12, fontStyle:'italic' }}>
                    why you're seeing this: these fired from your hook-format averages across {vids.length} video{vids.length !== 1 ? 's' : ''}{bestHook ? ` · ${bestHook.hook} leads (n=${bestHook.count})` : ''}
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'repeat(3,1fr)', gap:12 }}>
                    {recs.slice(0,3).map((r, i) => (
                      <div key={i} style={{ background:`${OCEAN}22`, borderRadius:10, padding:'16px', border:`1px solid ${BDR}` }}>
                        <div style={{ fontSize:10, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:8, lineHeight:1.4 }}>{r.pillar.split('—')[0].trim()}</div>
                        <div style={{ fontSize:12, color:'#6E6E6E', lineHeight:1.6 }}>{r.idea}</div>
                        <div style={{ fontSize:10, color:SLATE, marginTop:10, fontWeight:700 }}>
                          {r.general ? 'general guidance, not from your video data' : `based on n=${r.n}`}
                        </div>
                        {r.trigger && (
                          <div style={{ fontSize:10, color:'#6E6E6E', marginTop:4, fontStyle:'italic', lineHeight:1.5 }}>
                            why you're seeing this: {r.trigger}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                </Card>

                {/* ── Instagram section ── */}
                <Card>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <IGLogo size={22}/>
                      <Label style={{ margin:0 }}>Instagram</Label>
                      {igAnalytics && <Tag color='#E1306C'>Live</Tag>}
                      {!igAnalytics && !igAnalyticsLoading && <Tag color={SLATE}>Not connected</Tag>}
                    </div>
                    {igAnalytics && (
                      <button onClick={() => { setIgAnalytics(null); loadIgAnalytics(true); }} style={{ background:'none', border:`1px solid ${OCEAN}`, borderRadius:8, color:BLUE, padding:'6px 12px', fontSize:11, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>↺ Refresh</button>
                    )}
                  </div>
                  {igAnalyticsLoading && <div style={{ fontSize:12, color:SLATE, padding:'16px 0' }}>Loading Instagram data…</div>}
                  {igAnalyticsError && (
                    <div style={{ background:'#1a1010', borderRadius:10, padding:'14px 16px', borderLeft:'3px solid #f87171' }}>
                      <div style={{ fontSize:12, color:'#f87171', marginBottom:4 }}>⚠ {igAnalyticsError}</div>
                      <div style={{ fontSize:11, color:SLATE }}>Make sure IG_ACCESS_TOKEN and IG_USER_ID are set in Vercel environment variables.</div>
                    </div>
                  )}
                  {!igAnalytics && !igAnalyticsLoading && !igAnalyticsError && (
                    <div style={{ background:`${OCEAN}22`, borderRadius:10, padding:'16px', borderStyle:'dashed', borderColor:`${OCEAN}66`, borderWidth:1 }}>
                      <div style={{ fontSize:13, fontWeight:700, marginBottom:8 }}>Set up Instagram API</div>
                      <div style={{ fontSize:12, color:SLATE, lineHeight:1.7 }}>
                        Follow the steps below to connect your Creator account and unlock per-post reach, saves, and Reels performance data.
                      </div>
                    </div>
                  )}
                  {igAnalytics && (() => {
                    const { profile: igP = {}, posts = [], aggregates: igAgg = {} } = igAnalytics;
                    const reachAvailable = igAgg.avgReach > 0;
                    // Per-post: if reach is 0, compute eng rate from followers as fallback
                    const enrichedPosts = posts.map(p => {
                      const totalInt = p.likeCount + (p.commentCount || 0) + p.saveCount;
                      const engRate = p.reach > 0 ? p.engagementRate
                        : (igP.followersCount > 0 ? parseFloat((totalInt / igP.followersCount * 100).toFixed(2)) : 0);
                      return { ...p, computedEngRate: engRate };
                    });
                    const sortedPosts = reachAvailable
                      ? enrichedPosts
                      : [...enrichedPosts].sort((a, b) => b.likeCount - a.likeCount);
                    const avgEngRate = igAgg.avgEngRate > 0 ? igAgg.avgEngRate
                      : (enrichedPosts.length > 0
                          ? parseFloat((enrichedPosts.reduce((s, p) => s + p.computedEngRate, 0) / enrichedPosts.length).toFixed(2))
                          : 0);
                    const avgEngRef = enrichedPosts.length > 0 ? avgEngRate : 0;
                    const igBench = igBenchmark(igP.followersCount);
                    const divisor = reachAvailable ? igAgg.avgReach : (igP.followersCount || 1);
                    const avgLikeRate    = enrichedPosts.length > 0
                      ? parseFloat((enrichedPosts.reduce((s,p)=>s+p.likeCount,0) / enrichedPosts.length / divisor * 100).toFixed(2)) : 0;
                    const avgCommentRate = enrichedPosts.length > 0
                      ? parseFloat((enrichedPosts.reduce((s,p)=>s+(p.commentCount||0),0) / enrichedPosts.length / divisor * 100).toFixed(2)) : 0;
                    const avgSaveRate    = enrichedPosts.length > 0
                      ? parseFloat((enrichedPosts.reduce((s,p)=>s+p.saveCount,0) / enrichedPosts.length / divisor * 100).toFixed(2)) : 0;
                    const igLikeScore    = scoreLabel(avgLikeRate,    igBench.likeRate);
                    const igCommentScore = scoreLabel(avgCommentRate,  igBench.commentRate);
                    const igSaveScore    = scoreLabel(avgSaveRate,     igBench.saveRate);
                    return (
                      <div>
                        <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)', gap:10, marginBottom:16 }}>
                          {[
                            { label:'Followers',    value:fmtFull(igP.followersCount) },
                            { label:'Posts',        value:igP.mediaCount },
                            { label:'Avg Reach',    value: reachAvailable ? fmtViews(igAgg.avgReach) : '—' },
                            { label:'Avg Eng Rate', value:`${avgEngRate}%` },
                          ].map(({ label, value }) => (
                            <div key={label} style={{ background:`${OCEAN}22`, borderRadius:10, padding:'12px', textAlign:'center' }}>
                              <div style={{ fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:6 }}>{label}</div>
                              <div style={{ fontSize:20, fontWeight:900 }}>{value}</div>
                            </div>
                          ))}
                        </div>

                        {/* ── Benchmark comparison ── */}
                        <div style={{ background:`${OCEAN}18`, borderRadius:12, padding:'16px 18px', marginBottom:16, border:`1px solid ${OCEAN}44` }}>
                          <div style={{ fontSize:10, color:'#E1306C', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:14 }}>
                            vs. Creators Your Size ({fmtFull(igP.followersCount)} followers)
                          </div>
                          <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'repeat(3,1fr)', gap:isMobile?16:24 }}>
                            {[
                              { label:'Like Rate',    val:avgLikeRate,    score:igLikeScore,    bench:igBench.likeRate,    unit:'%', tip:`likes ÷ ${reachAvailable?'reach':'followers'}` },
                              { label:'Comment Rate', val:avgCommentRate, score:igCommentScore, bench:igBench.commentRate, unit:'%', tip:`comments ÷ ${reachAvailable?'reach':'followers'}` },
                              { label:'Save Rate',    val:avgSaveRate,    score:igSaveScore,    bench:igBench.saveRate,    unit:'%', tip:`saves ÷ ${reachAvailable?'reach':'followers'}` },
                            ].map(({ label, val, score, bench: bv, unit, tip }) => (
                              <div key={label}>
                                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:6 }}>
                                  <div style={{ fontSize:12, fontWeight:700 }}>{label}</div>
                                  <span style={{ fontSize:9, color:SLATE }}>{tip}</span>
                                </div>
                                <div style={{ display:'flex', alignItems:'baseline', gap:8, marginBottom:8 }}>
                                  <div style={{ fontSize:28, fontWeight:900, letterSpacing:'-1px', color:score.color }}>{val}{unit}</div>
                                  <Tag color={score.color}>{score.label}</Tag>
                                </div>
                                <div style={{ background:'#E9E2C8', borderRadius:4, height:6, overflow:'hidden' }}>
                                  <div style={{ height:'100%', borderRadius:4, background:score.color, width:`${Math.min(100,(val/(bv*2))*100)}%`, transition:'width 0.6s ease' }} />
                                </div>
                                <div style={{ fontSize:10, color:SLATE, marginTop:4 }}>Benchmark: {bv}{unit}</div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div style={{ fontSize:10, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:10 }}>
                          {reachAvailable ? 'Top Posts by Reach' : 'Top Posts by Engagement'}
                        </div>
                        {isMobile ? (
                          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                            {sortedPosts.slice(0, showAllIgPosts ? 10 : 5).map((p,i) => {
                              const hook = detectHookType(p.caption || '');
                              const aboveAvg = reachAvailable ? p.reach > igAgg.avgReach * 1.3 : p.computedEngRate > avgEngRef * 1.3;
                              return (
                                <a key={p.id} href={p.permalink} target="_blank" rel="noopener noreferrer"
                                  style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', background:`${OCEAN}22`, borderRadius:10, border:`1px solid ${aboveAvg?'#E1306C44':OCEAN+'44'}`, textDecoration:'none', color:'inherit' }}>
                                  {p.thumbnail && <img src={p.thumbnail} alt="" style={{ width:44, height:44, borderRadius:6, objectFit:'cover', flexShrink:0 }} />}
                                  <div style={{ flex:1, minWidth:0 }}>
                                    <div style={{ fontSize:11, fontWeight:600, lineHeight:1.4, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                                      {p.caption ? p.caption.slice(0,70)+(p.caption.length>70?'…':'') : `(${p.mediaType})`}
                                    </div>
                                    <div style={{ display:'flex', gap:10, marginTop:4, flexWrap:'wrap' }}>
                                      {reachAvailable && <span style={{ fontSize:10, color:'#6E6E6E' }}>👁 {fmtViews(p.reach)}</span>}
                                      <span style={{ fontSize:10, color:YELL }}>♥ {fmtViews(p.likeCount)}</span>
                                      <span style={{ fontSize:10, color:SLATE }}>💬 {fmtViews(p.commentCount)}</span>
                                      <span style={{ fontSize:10, color:SLATE }}>Eng {p.computedEngRate}%</span>
                                      <HookTag hook={hook}/>
                                    </div>
                                  </div>
                                  {aboveAvg && <span style={{ fontSize:9, color:'#E1306C', fontWeight:700 }}>★</span>}
                                </a>
                              );
                            })}
                          </div>
                        ) : (
                          <div style={{ overflow:'hidden', borderRadius:10, border:`1px solid ${BDR}` }}>
                            <div style={{ display:'grid', gridTemplateColumns:'28px 1fr 90px 70px 80px 80px 110px', padding:'9px 16px', fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', background:`${OCEAN}55`, borderBottom:`1px solid ${OCEAN}66` }}>
                              {['#','Post','Reach','Likes','Comments','Eng Rate','Hook'].map(h => <div key={h}>{h}</div>)}
                            </div>
                            {sortedPosts.slice(0, showAllIgPosts ? 15 : 5).map((p,i) => {
                              const hook = detectHookType(p.caption || '');
                              const aboveAvg = reachAvailable ? p.reach > igAgg.avgReach * 1.3 : p.computedEngRate > avgEngRef * 1.3;
                              return (
                                <a key={p.id} href={p.permalink} target="_blank" rel="noopener noreferrer"
                                  style={{ display:'grid', gridTemplateColumns:'28px 1fr 90px 70px 80px 80px 110px', padding:'13px 16px', borderBottom:`1px solid ${OCEAN}33`, background:i%2===0?`${OCEAN}18`:'transparent', alignItems:'center', textDecoration:'none', color:'inherit', transition:'background 0.12s' }}
                                  onMouseEnter={e => e.currentTarget.style.background=`${OCEAN}44`}
                                  onMouseLeave={e => e.currentTarget.style.background=i%2===0?`${OCEAN}18`:'transparent'}>
                                  <div style={{ fontSize:11, color:SLATE, fontWeight:700 }}>{i+1}</div>
                                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                                    {p.thumbnail && <img src={p.thumbnail} alt="" style={{ width:44, height:44, borderRadius:6, objectFit:'cover', flexShrink:0 }} />}
                                    <div>
                                      <div style={{ fontSize:12, fontWeight:600, lineHeight:1.35, maxWidth:260 }}>
                                        {(p.caption||`(${p.mediaType})`).slice(0,60) + ((p.caption||'').length>60?'…':'')}
                                      </div>
                                      <div style={{ fontSize:10, color:SLATE, marginTop:2 }}>
                                        {new Date(p.timestamp).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})} · <Tag color={p.mediaType==='REEL'?'#E1306C':p.mediaType==='VIDEO'?YELL:SLATE}>{p.mediaType}</Tag>
                                      </div>
                                    </div>
                                  </div>
                                  <div style={{ fontSize:13, fontWeight:700 }}>{reachAvailable ? fmtViews(p.reach) : '—'}{aboveAvg && <span style={{ marginLeft:4, fontSize:9, color:'#E1306C' }}>★</span>}</div>
                                  <div style={{ fontSize:12, color:YELL }}>{fmtViews(p.likeCount)}</div>
                                  <div style={{ fontSize:12, color:SLATE }}>{fmtViews(p.commentCount)}</div>
                                  <div style={{ fontSize:12, color:p.computedEngRate > avgEngRef ? '#96C9AA' : SLATE, fontWeight: p.computedEngRate > avgEngRef ? 700 : 400 }}>{p.computedEngRate}%</div>
                                  <HookTag hook={hook}/>
                                </a>
                              );
                            })}
                          </div>
                        )}
                        {sortedPosts.length > 5 && (
                          <button onClick={() => setShowAllIgPosts(s => !s)} style={{ marginTop:12, background:'none', border:`1px solid ${BDR}`, borderRadius:8, color:'#E1306C', padding:'8px 14px', fontSize:11, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                            {showAllIgPosts ? 'show less' : `show more (${Math.min(sortedPosts.length, isMobile ? 10 : 15) - 5} more)`}
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </Card>

                {/* ── TikTok section ── */}
                <Card>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <TTLogo size={22}/>
                      <Label style={{ margin:0 }}>TikTok</Label>
                      {ttAnalytics && <Tag color='#69C9D0'>Live</Tag>}
                      {!ttAnalytics && !ttAnalyticsLoading && <Tag color={SLATE}>Not connected</Tag>}
                    </div>
                    {ttAnalytics && (
                      <button onClick={() => { setTtAnalytics(null); loadTtAnalytics(true); }} style={{ background:'none', border:`1px solid ${OCEAN}`, borderRadius:8, color:BLUE, padding:'6px 12px', fontSize:11, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>↺ Refresh</button>
                    )}
                  </div>
                  {ttAnalyticsLoading && <div style={{ fontSize:12, color:SLATE, padding:'16px 0' }}>Loading TikTok data…</div>}
                  {ttAnalyticsError && (
                    <div style={{ background:'#1a1010', borderRadius:10, padding:'14px 16px', borderLeft:'3px solid #f87171' }}>
                      <div style={{ fontSize:12, color:'#f87171', marginBottom:4 }}>⚠ {ttAnalyticsError}</div>
                    </div>
                  )}
                  {!ttAnalytics && !ttAnalyticsLoading && !ttAnalyticsError && (
                    <div style={{ background:`${OCEAN}22`, borderRadius:10, padding:'16px', borderStyle:'dashed', borderColor:`${OCEAN}66`, borderWidth:1 }}>
                      <div style={{ fontSize:13, fontWeight:700, marginBottom:8 }}>Set up TikTok API</div>
                      <div style={{ fontSize:12, color:SLATE, lineHeight:1.7 }}>
                        Follow the steps below to connect your TikTok account and unlock live video views, engagement, and share rate data.
                      </div>
                    </div>
                  )}
                  {ttAnalytics && (() => {
                    const { profile: ttP = {}, videos: ttVids = [], aggregates: ttAgg = {} } = ttAnalytics;
                    // Compute per-video rates against views, averaged across the recent set
                    const ttBench = ttBenchmark(ttP.followerCount || 0);
                    const ttN = ttVids.length;
                    const ttAvgLikeRate = ttN > 0
                      ? parseFloat((ttVids.reduce((s,v) => s + (v.viewCount > 0 ? v.likeCount / v.viewCount * 100 : 0), 0) / ttN).toFixed(2)) : 0;
                    const ttAvgCommentRate = ttN > 0
                      ? parseFloat((ttVids.reduce((s,v) => s + (v.viewCount > 0 ? v.commentCount / v.viewCount * 100 : 0), 0) / ttN).toFixed(2)) : 0;
                    const ttAvgShareRate = ttAgg.avgShareRate ?? 0;
                    const ttEngScore     = scoreLabel(ttAgg.avgEngRate || 0, ttBench.engRate);
                    const ttLikeScore    = scoreLabel(ttAvgLikeRate,         ttBench.likeRate);
                    const ttCommentScore = scoreLabel(ttAvgCommentRate,      ttBench.commentRate);
                    const ttShareScore   = scoreLabel(ttAvgShareRate,        ttBench.shareRate);
                    return (
                      <div>
                        <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)', gap:10, marginBottom:16 }}>
                          {[
                            { label:'Followers',    value:fmtFull(ttP.followerCount) },
                            { label:'Total Likes',  value:fmtViews(ttP.likesCount) },
                            { label:'Avg Views',    value:fmtViews(ttAgg.avgViews) },
                            { label:'Avg Eng Rate', value:`${ttAgg.avgEngRate}%` },
                          ].map(({ label, value }) => (
                            <div key={label} style={{ background:`${OCEAN}22`, borderRadius:10, padding:'12px', textAlign:'center' }}>
                              <div style={{ fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:6 }}>{label}</div>
                              <div style={{ fontSize:20, fontWeight:900 }}>{value}</div>
                            </div>
                          ))}
                        </div>

                        {/* ── Benchmark comparison ── */}
                        <div style={{ background:`${OCEAN}18`, borderRadius:12, padding:'16px 18px', marginBottom:16, border:`1px solid ${OCEAN}44` }}>
                          <div style={{ fontSize:10, color:'#69C9D0', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:14 }}>
                            vs. Creators Your Size ({fmtFull(ttP.followerCount)} followers)
                          </div>
                          <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':'repeat(4,1fr)', gap:isMobile?16:20 }}>
                            {[
                              { label:'Engagement Rate', val:ttAgg.avgEngRate || 0, score:ttEngScore,     bench:ttBench.engRate,     unit:'%', tip:'likes + comments + shares ÷ views' },
                              { label:'Like Rate',       val:ttAvgLikeRate,         score:ttLikeScore,    bench:ttBench.likeRate,    unit:'%', tip:'likes ÷ views' },
                              { label:'Comment Rate',    val:ttAvgCommentRate,      score:ttCommentScore, bench:ttBench.commentRate, unit:'%', tip:'comments ÷ views' },
                              { label:'Share Rate',      val:ttAvgShareRate,        score:ttShareScore,   bench:ttBench.shareRate,   unit:'%', tip:'shares ÷ views' },
                            ].map(({ label, val, score, bench: bv, unit, tip }) => (
                              <div key={label}>
                                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:6 }}>
                                  <div style={{ fontSize:12, fontWeight:700 }}>{label}</div>
                                  <span style={{ fontSize:9, color:SLATE }}>{tip}</span>
                                </div>
                                <div style={{ display:'flex', alignItems:'baseline', gap:8, marginBottom:8 }}>
                                  <div style={{ fontSize:24, fontWeight:900, letterSpacing:'-1px', color:score.color }}>{val}{unit}</div>
                                  <Tag color={score.color}>{score.label}</Tag>
                                </div>
                                <div style={{ background:'#E9E2C8', borderRadius:4, height:6, overflow:'hidden' }}>
                                  <div style={{ height:'100%', borderRadius:4, background:score.color, width:`${Math.min(100,(val/(bv*2))*100)}%`, transition:'width 0.6s ease' }} />
                                </div>
                                <div style={{ fontSize:10, color:SLATE, marginTop:4 }}>Benchmark: {bv}{unit}</div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
                          <div style={{ fontSize:10, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', fontWeight:700 }}>Top Videos by Views</div>
                          <span style={{ fontSize:10, color:SLATE }}>sorted by views · most recent 20</span>
                        </div>
                        {isMobile ? (
                          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                            {ttVids.slice(0, showAllTtVids ? 10 : 5).map((v, i) => {
                              const hook = detectHookType(v.title);
                              const aboveAvg = v.viewCount > ttAgg.avgViews * 1.5;
                              return (
                                <div key={v.id} style={{ background:`${OCEAN}22`, borderRadius:10, padding:'12px 14px', border:`1px solid ${aboveAvg ? '#69C9D044' : OCEAN + '44'}` }}>
                                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8, marginBottom:8 }}>
                                    {v.thumbnail && <img src={v.thumbnail} alt="" loading="lazy" style={{ width:44, height:44, borderRadius:6, objectFit:'cover', flexShrink:0 }} />}
                                    <div style={{ fontSize:11, fontWeight:700, lineHeight:1.4, flex:1 }}>{v.title}</div>
                                    {aboveAvg && <span style={{ fontSize:9, color:'#69C9D0', fontWeight:700, whiteSpace:'nowrap' }}>★ Top</span>}
                                  </div>
                                  <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
                                    <span style={{ fontSize:11, color:TEXT }}>▶ {fmtViews(v.viewCount)}</span>
                                    <span style={{ fontSize:11, color:YELL }}>♥ {fmtViews(v.likeCount)}</span>
                                    <span style={{ fontSize:11, color:SLATE }}>💬 {fmtViews(v.commentCount)}</span>
                                    <span style={{ fontSize:11, color:SLATE }}>↗ {fmtViews(v.shareCount)}</span>
                                    <span style={{ fontSize:11, color:SLATE }}>Eng {v.engagementRate}%</span>
                                    <HookTag hook={hook}/>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div style={{ overflow:'hidden', borderRadius:10, border:`1px solid ${BDR}` }}>
                            <div style={{ display:'grid', gridTemplateColumns:'28px 1fr 90px 70px 80px 70px 80px 100px', padding:'9px 16px', fontSize:9, color:BLUE, textTransform:'uppercase', letterSpacing:'2px', background:`${OCEAN}55`, borderBottom:`1px solid ${OCEAN}66` }}>
                              {['#','Title','Views','Likes','Comments','Shares','Eng Rate','Hook'].map(h => <div key={h}>{h}</div>)}
                            </div>
                            {ttVids.slice(0, showAllTtVids ? 15 : 5).map((v, i) => {
                              const hook = detectHookType(v.title);
                              const aboveAvg = v.viewCount > ttAgg.avgViews * 1.5;
                              return (
                                <div key={v.id} style={{ display:'grid', gridTemplateColumns:'28px 1fr 90px 70px 80px 70px 80px 100px', padding:'13px 16px', borderBottom:`1px solid ${OCEAN}33`, background:i%2===0?`${OCEAN}18`:'transparent', alignItems:'center', transition:'background 0.12s' }}
                                  onMouseEnter={e => e.currentTarget.style.background=`${OCEAN}44`}
                                  onMouseLeave={e => e.currentTarget.style.background=i%2===0?`${OCEAN}18`:'transparent'}>
                                  <div style={{ fontSize:11, color:SLATE, fontWeight:700 }}>{i + 1}</div>
                                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                                    {v.thumbnail && <img src={v.thumbnail} alt="" loading="lazy" style={{ width:44, height:44, borderRadius:6, objectFit:'cover', flexShrink:0 }} />}
                                    <div>
                                      <div style={{ fontSize:12, fontWeight:600, lineHeight:1.35, maxWidth:280 }}>{(v.title||'').length > 60 ? (v.title||'').slice(0,60)+'…' : (v.title||'(untitled)')}</div>
                                      <div style={{ fontSize:10, color:SLATE, marginTop:2 }}>{new Date(v.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}{v.duration ? ` · ${v.duration}s` : ''}</div>
                                    </div>
                                  </div>
                                  <div style={{ fontSize:13, fontWeight:700 }}>{fmtViews(v.viewCount)}{aboveAvg && <span style={{ marginLeft:4, fontSize:9, color:'#69C9D0' }}>★</span>}</div>
                                  <div style={{ fontSize:12, color:YELL }}>{fmtViews(v.likeCount)}</div>
                                  <div style={{ fontSize:12, color:SLATE }}>{fmtViews(v.commentCount)}</div>
                                  <div style={{ fontSize:12, color:SLATE }}>{fmtViews(v.shareCount)}</div>
                                  <div style={{ fontSize:12, color:v.engagementRate > ttAgg.avgEngRate ? '#96C9AA' : SLATE, fontWeight: v.engagementRate > ttAgg.avgEngRate ? 700 : 400 }}>{v.engagementRate}%</div>
                                  <HookTag hook={hook}/>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        {ttVids.length > 5 && (
                          <button onClick={() => setShowAllTtVids(s => !s)} style={{ marginTop:12, background:'none', border:`1px solid ${BDR}`, borderRadius:8, color:'#69C9D0', padding:'8px 14px', fontSize:11, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                            {showAllTtVids ? 'show less' : `show more (${Math.min(ttVids.length, isMobile ? 10 : 15) - 5} more)`}
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </Card>

                {/* ── API Setup Instructions ── */}
                {(!igAnalytics || !ttAnalytics) && (
                  <Card>
                    <Label>API Connection Guide</Label>
                    {!igAnalytics && (
                      <div style={{ marginBottom: ttAnalytics ? 0 : 24 }}>
                        <div style={{ fontSize:13, fontWeight:800, color:'#E1306C', marginBottom:12 }}>📸 Instagram — 15 mins</div>
                        {[
                          ['1', 'Go to', 'developers.facebook.com', 'https://developers.facebook.com', '— log in with Facebook'],
                          ['2', 'Click My Apps → Create App → Consumer → Name it "Paul Dashboard" → Create App'],
                          ['3', 'Dashboard → Add Products → Instagram Graph API → Set Up'],
                          ['4', 'Top menu → Tools → Graph API Explorer → select your app'],
                          ['5', 'Generate Access Token → User Token. Check permissions: instagram_basic, instagram_manage_insights, pages_show_list, pages_read_engagement'],
                          ['6', 'Go to', 'developers.facebook.com/tools/debug/accesstoken', 'https://developers.facebook.com/tools/debug/accesstoken', '→ paste token → click Extend Access Token → copy the new token'],
                          ['7', 'In Graph API Explorer run: GET /me/accounts → find your Page → GET /{page-id}?fields=instagram_business_account → copy the id'],
                          ['8', 'Vercel dashboard → your project → Settings → Environment Variables → add IG_ACCESS_TOKEN and IG_USER_ID → Redeploy'],
                        ].map((step, i) => (
                          <div key={i} style={{ display:'flex', gap:10, padding:'8px 0', borderBottom:`1px solid ${OCEAN}22` }}>
                            <div style={{ width:20, height:20, borderRadius:'50%', background:`${OCEAN}55`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, fontWeight:700, flexShrink:0, marginTop:1 }}>{step[0]}</div>
                            <div style={{ fontSize:12, color:'#6E6E6E', lineHeight:1.6 }}>
                              {step.length === 2 ? step[1] : (<>{step[1]} <a href={step[3]} target="_blank" rel="noopener noreferrer" style={{ color:BLUE }}>{step[2]}</a> {step[4] || ''}</>)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {!ttAnalytics && (
                      <div style={{ marginTop: !igAnalytics ? 20 : 0 }}>
                        <div style={{ fontSize:13, fontWeight:800, color:'#69C9D0', marginBottom:12 }}>🎵 TikTok — 20 mins</div>
                        {[
                          ['1', 'Go to', 'developers.tiktok.com', 'https://developers.tiktok.com', '→ log in with TikTok → Manage apps → Create app'],
                          ['2', 'Add product: Login Kit → configure redirect URI: https://paulferrante-dashboard-deploy.vercel.app/api/tiktok-auth'],
                          ['3', 'Under app settings copy Client Key and Client Secret'],
                          ['4', 'Vercel → Settings → Environment Variables → add TT_CLIENT_KEY and TT_CLIENT_SECRET → Redeploy'],
                          ['5', 'Visit', 'paulferrante-dashboard-deploy.vercel.app/api/tiktok-connect', 'https://paulferrante-dashboard-deploy.vercel.app/api/tiktok-connect', '→ authorize with TikTok → see "TikTok Connected!" ✓'],
                        ].map((step, i) => (
                          <div key={i} style={{ display:'flex', gap:10, padding:'8px 0', borderBottom:`1px solid ${OCEAN}22` }}>
                            <div style={{ width:20, height:20, borderRadius:'50%', background:`${OCEAN}55`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, fontWeight:700, flexShrink:0, marginTop:1 }}>{step[0]}</div>
                            <div style={{ fontSize:12, color:'#6E6E6E', lineHeight:1.6 }}>
                              {step.length === 2 ? step[1] : (<>{step[1]} <a href={step[3]} target="_blank" rel="noopener noreferrer" style={{ color:BLUE }}>{step[2]}</a> {step[4] || ''}</>)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                )}

              </>)}
            </div>
          );
        })()}


        {/* ══ PROPOSALS ══════════════════════════════════════ */}
        {tab === 'proposals' && (
          <ProposalsTab
            crm={crm}
            setDeals={setDeals}
            setCrm={setCrm}
            deals={deals}
            igFollowers={igFollowers}
            ttFollowers={ttFollowers}
            ytSubs={ytSubs}
            ytAnalytics={ytAnalytics}
            igAnalytics={igAnalytics}
            ttAnalytics={ttAnalytics}
            showToast={showToast}
            isMobile={isMobile}
          />
        )}

        {/* ══ CONTENT INTEL ════════════════════════════════════════ */}
        {tab === 'content-intel' && (() => {
          const SentimentBadge = ({ s }) => {
            const map = { frustrated:['#FDEAEA','#A32D2D'], excited:['#E6F8EF','#1A7A40'], confused:['#FFF3D0','#8A6A10'], 'seeking advice':['#F1ECDA','#2A4A5E'], discussing:['#FAF7EC','#6E6E6E'] };
            const [bg, color] = map[s?.toLowerCase()] || ['#FAF7EC','#6E6E6E'];
            return <span style={{ background:bg, color, borderRadius:20, padding:'2px 8px', fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px' }}>{s}</span>;
          };

          const HookTag = ({ pattern }) => {
            const colors = { 'Cost breakdown':['#F1ECDA','#2A4A5E'], 'Consequence-first':['#FDEAEA','#A32D2D'], 'Curiosity gap':['#FFF3D0','#8A6A10'], 'Contrarian take':['#F0E8F5','#6B2A8B'], 'Before/after':['#E6F8EF','#1A7A40'], 'Day-in-life':['#E8F0E8','#2A6B2A'], 'Listicle':['#F5F0E8','#6B5A2A'] };
            const [bg, color] = colors[pattern] || ['#FAF7EC','#6E6E6E'];
            return <span style={{ background:bg, color, borderRadius:20, padding:'2px 8px', fontSize:9, fontWeight:700 }}>{pattern}</span>;
          };

          const PulsingCard = ({ height=80 }) => (
            <div style={{ background:'#E8EDF4', borderRadius:8, height, marginBottom:10, animation:'ciPulse 1.5s ease-in-out infinite' }} />
          );

          const SectionHeader = ({ title, fetchedAt, onRefresh, loading, cachedNote }) => (
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
              <div>
                <div style={{ fontSize:11, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'2px', fontWeight:600 }}>{title}</div>
                {fetchedAt && (
                  <div style={{ fontSize:11, color:'#6E6E6E', marginTop:2 }}>
                    Last refreshed: {new Date(fetchedAt).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})}
                    {' · '}
                    {new Date(fetchedAt).toLocaleDateString('en-US',{month:'short',day:'numeric'})}
                    {' · updated '}{ci7TimeAgo(fetchedAt)}
                    {cachedNote && <span style={{ color:'#2A4A5E', fontWeight:700 }}> · {cachedNote}</span>}
                  </div>
                )}
              </div>
              <button onClick={onRefresh} disabled={loading} style={{ border:'1px solid #E3DCC3', background:'#FFFFFF', color:'#0A0A0A', borderRadius:8, padding:'6px 14px', fontSize:11, cursor:loading?'default':'pointer', fontFamily:'inherit', opacity:loading?0.6:1 }}>
                {loading ? '↻ Loading…' : '↻ Refresh'}
              </button>
            </div>
          );

          const CreatorCard = ({ creator, isFav, onToggle, onSave, alerts = [] }) => {
            const initials = creator.avatar_initials || (creator.name || '??').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
            const avatarColor = creator.avatar_color || '#88EAF6';
            const alertHit = alerts.length > 0;
            return (
              <div style={{ background:'#FFFFFF', border:`1px solid ${alertHit ? '#F5A623' : isFav ? '#88EAF6' : '#E3DCC3'}`, borderRadius:8, padding:'12px 14px', ...(alertHit ? { boxShadow:'0 0 0 2px #F5A62333' } : {}) }}>
                {/* Top row: avatar + name + star */}
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                  <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                    <div style={{ width:36, height:36, borderRadius:'50%', background:avatarColor, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:800, color:'#0A0A0A', flexShrink:0 }}>
                      {initials}
                    </div>
                    <div>
                      <div style={{ fontSize:12, fontWeight:700, color:'#0A0A0A', lineHeight:1.2 }}>{creator.name}</div>
                      <div style={{ fontSize:11, color:'#88EAF6' }}>{creator.handle}</div>
                    </div>
                  </div>
                  <button onClick={onToggle} style={{ background:'none', border:'none', cursor:'pointer', fontSize:18, padding:0, color: isFav ? '#F5A623' : '#E3DCC3', transition:'color 0.15s' }}>
                    {isFav ? '★' : '☆'}
                  </button>
                </div>
                {/* Meta row */}
                <div style={{ display:'flex', gap:6, marginBottom:8, flexWrap:'wrap', alignItems:'center' }}>
                  <span style={{ fontSize:10, background:'#FAF7EC', color:'#6E6E6E', borderRadius:20, padding:'2px 8px' }}>{creator.platform}</span>
                  <span style={{ fontSize:10, color:'#6E6E6E', fontWeight:600 }}>{creator.followers}</span>
                  {creator.engagement_rate && <span style={{ fontSize:10, color:'#1A7A40', fontWeight:600 }}>⚡ {creator.engagement_rate} ER</span>}
                  {creator.posting_cadence && <span style={{ fontSize:10, color:'#6E6E6E' }}>📅 {creator.posting_cadence}</span>}
                  {creator.is_dormant && <span style={{ fontSize:9, background:'#FFF3D0', color:'#8A6A10', borderRadius:20, padding:'2px 7px', fontWeight:700 }}>DORMANT</span>}
                </div>
                {/* Why watch */}
                {creator.why_watch && (
                  <div style={{ fontSize:11, color:'#2A4A5E', background:'#F1ECDA', borderRadius:6, padding:'6px 10px', marginBottom:8, lineHeight:1.4 }}>
                    🎯 {creator.why_watch}
                  </div>
                )}
                {/* Keyword alert badge */}
                {alerts.length > 0 && (
                  <div style={{ fontSize:10, color:'#8A6A10', background:'#FFF3D0', borderRadius:6, padding:'5px 10px', marginBottom:8, fontWeight:700, lineHeight:1.4 }}>
                    🔔 keyword alert: {alerts.join(', ')}
                  </div>
                )}
                {/* Content style */}
                <div style={{ fontSize:11, color:'#6E6E6E', lineHeight:1.5, marginBottom:8 }}>{creator.content_style}</div>
                {/* Top videos */}
                {creator.top_videos && creator.top_videos.length > 0 && (
                  <div style={{ marginBottom:8 }}>
                    <div style={{ fontSize:9, color:'#2A4A5E', textTransform:'uppercase', letterSpacing:'1px', marginBottom:5 }}>Top Videos</div>
                    {creator.top_videos.slice(0,3).map((v,vi) => (
                      <div key={vi} style={{ marginBottom:3 }}>
                        <a href={v.url} target="_blank" rel="noreferrer" style={{ fontSize:11, color:'#6E6E6E', textDecoration:'none', lineHeight:1.3 }}>
                          ▶ {v.title.length > 55 ? v.title.slice(0,55)+'...' : v.title}
                        </a>
                      </div>
                    ))}
                  </div>
                )}
                {/* Action buttons */}
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  <button onClick={onSave} style={{ fontSize:10, color:'#1A7A40', background:'#E6F8EF', border:'1px solid #A8D5B5', borderRadius:6, padding:'5px 10px', cursor:'pointer', fontFamily:'inherit', fontWeight:600 }}>
                    💡 Save to ideas
                  </button>
                  {creator.profile_url && (
                    <a href={creator.profile_url} target="_blank" rel="noreferrer" style={{ fontSize:10, color:'#6E6E6E', textDecoration:'none', padding:'5px 4px' }}>
                      ↗ View profile
                    </a>
                  )}
                </div>
              </div>
            );
          };

          const totalIdeas = ciIdeas.saved.length + ciIdeas.prioritized.length + ciIdeas.created.length;
          const thisWeekCreated = ciIdeas.created.filter(i => i.createdAt && (Date.now() - new Date(i.createdAt).getTime()) < 7*24*60*60*1000).length;

          const starredCreators = ciFavorites;
          const discoveryCreators = (ciCreators.data || []).filter(c => !ciFavorites.some(f => f.handle === c.handle));

          // ── Child-7: swipe file, hook bank, keyword alerts ──
          const saveToSwipe = (item) => {
            if (ciSwipe.some(s => (s.url && item.url && s.url === item.url) || s.title === item.title)) { saveIdeaToast('already in swipe file'); return; }
            const updated = [{ ...item, savedAt: new Date().toISOString() }, ...ciSwipe];
            setCiSwipe(updated); save('pf_ci_swipe', updated);
            saveIdeaToast('📁 Saved to swipe file!');
          };
          const removeFromSwipe = (savedAt) => {
            const updated = ciSwipe.filter(s => s.savedAt !== savedAt);
            setCiSwipe(updated); save('pf_ci_swipe', updated);
          };
          const saveToHookBank = (v) => {
            const entry = { hook: v.hook, hook_pattern: v.hook_pattern, title: v.title, creator: v.creator, platform: v.platform, url: v.platform_url, savedAt: new Date().toISOString() };
            if (ciHookBank.some(h => h.title === entry.title && h.hook === entry.hook)) { saveIdeaToast('already in hook bank'); return; }
            const updated = [entry, ...ciHookBank];
            setCiHookBank(updated); save('pf_ci_hookbank', updated);
            saveIdeaToast('🪝 Saved to hook bank!');
          };
          const removeFromHookBank = (savedAt) => {
            const updated = ciHookBank.filter(h => h.savedAt !== savedAt);
            setCiHookBank(updated); save('pf_ci_hookbank', updated);
          };
          const addKeyword = () => {
            const kw = (ciKeywordInput || '').trim().toLowerCase();
            if (!kw) return;
            if (!ciKeywords.includes(kw)) {
              const updated = [...ciKeywords, kw];
              setCiKeywords(updated); save('pf_ci_keywords', updated);
            }
            setCiKeywordInput('');
          };
          const removeKeyword = (kw) => {
            const updated = ciKeywords.filter(k => k !== kw);
            setCiKeywords(updated); save('pf_ci_keywords', updated);
          };
          const creatorKeywordHits = (creator) => {
            if (!ciKeywords.length) return [];
            const hay = [creator.name, creator.handle, creator.why_watch, creator.content_style, ...((creator.top_videos || []).map(x => x.title))].filter(Boolean).join(' ').toLowerCase();
            return ciKeywords.filter(kw => kw && hay.includes(kw));
          };

          // Write-through client cache for trending videos (idempotent per render)
          maybeCacheTrendingVideos();

          return (
            <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
              <style>{`
                @keyframes ciPulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
                .ci-card-hover:hover { background:#F0F4FA !important; cursor:pointer; }
                .ci-idea-col { min-height:120px; }
              `}</style>

              {/* Toast */}
              {ciToast && (
                <div style={{ position:'fixed', bottom:32, right:32, background:'#2A4A5E', color:'#FFFFFF', borderRadius:10, padding:'12px 20px', fontSize:13, fontWeight:600, zIndex:9999, boxShadow:'0 4px 12px rgba(42,74,94,0.12)', animation:'fadeIn 0.2s ease' }}>
                  {ciToast}
                </div>
              )}

              {/* ── SECTION A: Reddit Pulse ── */}
              <Card>
                <SectionHeader title="Reddit Pulse" fetchedAt={ciReddit.fetchedAt} onRefresh={() => { setCiReddit({ data:null, loading:false, error:null, fetchedAt:null }); fetchCI('reddit'); }} loading={ciReddit.loading} />
                {ciReddit.error && <div style={{ color:'#A32D2D', fontSize:12, padding:'12px 0' }}>Error: {ciReddit.error}</div>}
                {ciReddit.loading && [1,2,3,4].map(i => <PulsingCard key={i} height={120} />)}
                {!ciReddit.loading && ciReddit.data && ciReddit.data.length > 0 && (() => {
                  const subs = [...new Set(ciReddit.data.map(x => x.subreddit).filter(Boolean))];
                  if (subs.length < 2) return null;
                  return (
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
                      <span style={{ fontSize:11, color:'#6E6E6E' }}>subreddit:</span>
                      <select value={ciRedditSub} onChange={e => setCiRedditSub(e.target.value)} style={{ fontSize:11, color:'#0A0A0A', border:'1px solid #E3DCC3', borderRadius:6, padding:'5px 8px', fontFamily:'inherit', background:'#FFFFFF' }}>
                        <option value="all">all ({ciReddit.data.length})</option>
                        {subs.map(s => <option key={s} value={s}>{s} ({ciReddit.data.filter(x => x.subreddit === s).length})</option>)}
                      </select>
                    </div>
                  );
                })()}
                {!ciReddit.loading && ciReddit.data && ciReddit.data.length > 0 && (
                  <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:12 }}>
                    {ciReddit.data.filter(i => ciRedditSub === 'all' || i.subreddit === ciRedditSub).length === 0 && (
                      <div style={{ textAlign:'center', padding:'24px 0', color:'#6E6E6E', fontSize:12, gridColumn:'1 / -1' }}>no posts in this subreddit for the current pull</div>
                    )}
                    {ciReddit.data.filter(i => ciRedditSub === 'all' || i.subreddit === ciRedditSub).map((item, i) => {
                      const [pillarLabel, pillarBg, pillarColor] = getPillarTag((item.post_title || '') + ' ' + (item.content_angle || ''));
                      return (
                        <div key={i} style={{ background:'#FFFFFF', border:'1px solid #E3DCC3', borderRadius:8, padding:'14px 16px', transition:'background 0.15s' }}
                          className="ci-card-hover">
                          {/* Header row */}
                          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                            <div style={{ display:'flex', gap:6, alignItems:'center', flexWrap:'wrap' }}>
                              <span style={{ fontSize:10, color:'#88EAF6', fontWeight:700 }}>{item.subreddit}</span>
                              <span style={{ background:pillarBg, color:pillarColor, borderRadius:20, padding:'2px 7px', fontSize:9, fontWeight:700 }}>{pillarLabel}</span>
                            </div>
                            <SentimentBadge s={item.sentiment} />
                          </div>
                          {/* Title */}
                          <div style={{ fontSize:13, fontWeight:700, color:'#0A0A0A', marginBottom:6, lineHeight:1.4 }}>{item.post_title || item.pain_point}</div>
                          {/* Content angle */}
                          <div style={{ fontSize:12, color:'#6E6E6E', fontStyle:'italic', marginBottom:10, lineHeight:1.5 }}>{item.content_angle}</div>
                          {/* Metadata row */}
                          {(item.upvotes || item.comments) && (
                            <div style={{ fontSize:11, color:'#2A4A5E', marginBottom:8, display:'flex', gap:10 }}>
                              {item.upvotes && <span>▲ {typeof item.upvotes === 'number' ? item.upvotes.toLocaleString() : item.upvotes}</span>}
                              {item.comments && <span>💬 {typeof item.comments === 'number' ? item.comments.toLocaleString() : item.comments}</span>}
                            </div>
                          )}
                          {/* Action buttons */}
                          <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center' }}>
                            <button onClick={(e) => { e.stopPropagation(); navigator.clipboard?.writeText(item.content_angle); saveIdeaToast('📋 Copied!'); }}
                              style={{ fontSize:10, color:'#0A0A0A', background:'#F1ECDA', border:'1px solid #88EAF6', borderRadius:6, padding:'5px 10px', cursor:'pointer', fontFamily:'inherit', fontWeight:600 }}>
                              📋 Copy angle
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); saveIdea({ source:'Reddit', title: item.post_title || item.pain_point, angle: item.content_angle, url: item.url, subreddit: item.subreddit }); }}
                              style={{ fontSize:10, color:'#1A7A40', background:'#E6F8EF', border:'1px solid #A8D5B5', borderRadius:6, padding:'5px 10px', cursor:'pointer', fontFamily:'inherit', fontWeight:600 }}>
                              💡 Save to ideas
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); saveToSwipe({ source:'Reddit', title: item.post_title || item.pain_point, angle: item.content_angle, url: item.url, subreddit: item.subreddit }); }}
                              style={{ fontSize:10, color:'#2A4A5E', background:'#F1ECDA', border:'1px solid #88EAF6', borderRadius:6, padding:'5px 10px', cursor:'pointer', fontFamily:'inherit', fontWeight:600 }}>
                              📁 Swipe file
                            </button>
                            {item.url && (
                              <a href={item.url} target="_blank" rel="noreferrer"
                                style={{ fontSize:10, color:'#6E6E6E', textDecoration:'none', padding:'5px 4px' }}
                                onClick={e => e.stopPropagation()}>
                                ↗ View thread
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {!ciReddit.loading && (!ciReddit.data || ciReddit.data.length === 0) && !ciReddit.error && (
                  <div style={{ textAlign:'center', padding:'32px 0', color:'#6E6E6E', fontSize:13 }}>Click Refresh to load this week's top Reddit posts</div>
                )}
                {ciSwipe.length > 0 && (
                  <div style={{ marginTop:16, borderTop:'1px solid #E3DCC3', paddingTop:12 }}>
                    <button onClick={() => setCiSwipeOpen(o => !o)} style={{ background:'none', border:'none', fontSize:11, fontWeight:700, color:'#0A0A0A', cursor:'pointer', fontFamily:'inherit', padding:0 }}>
                      {ciSwipeOpen ? '▾' : '▸'} swipe file ({ciSwipe.length})
                    </button>
                    {ciSwipeOpen && (
                      <div style={{ display:'flex', flexDirection:'column', gap:8, marginTop:10 }}>
                        {ciSwipe.map(s => (
                          <div key={(s.savedAt || '') + (s.title || '')} style={{ background:'#FFFFFF', border:'1px solid #E3DCC3', borderRadius:6, padding:'8px 12px' }}>
                            <div style={{ display:'flex', justifyContent:'space-between', gap:8, alignItems:'flex-start' }}>
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ fontSize:12, fontWeight:600, color:'#0A0A0A', lineHeight:1.3 }}>{s.title}</div>
                                {s.angle && <div style={{ fontSize:11, color:'#6E6E6E', fontStyle:'italic', marginTop:2, lineHeight:1.4 }}>{s.angle.slice(0,120)}{s.angle.length > 120 ? '…' : ''}</div>}
                                <div style={{ fontSize:10, color:'#2A4A5E', marginTop:4 }}>{s.subreddit || s.source || 'reddit'} · saved {ci7TimeAgo(s.savedAt)}</div>
                              </div>
                              <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                                {s.url && <a href={s.url} target="_blank" rel="noreferrer" style={{ fontSize:10, color:'#6E6E6E', textDecoration:'none', padding:'3px 4px' }}>↗</a>}
                                <button onClick={() => removeFromSwipe(s.savedAt)} style={{ fontSize:10, color:'#A32D2D', background:'#FDEAEA', border:'1px solid #F5C6C6', borderRadius:5, padding:'3px 8px', cursor:'pointer', fontFamily:'inherit', fontWeight:700 }}>✕</button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Card>

              {/* ── SECTION B: Trending Videos ── */}
              <Card>
                <SectionHeader title="Trending Videos — Why It Works" fetchedAt={ciVideos.fetchedAt} onRefresh={() => refreshTrendingVideos(false)} loading={ciVideos.loading} cachedNote={ciVideos.fromCache ? 'served from cache' : null} />
                {ciVideos.error && <div style={{ color:'#A32D2D', fontSize:12, padding:'12px 0' }}>Error: {ciVideos.error}</div>}
                {ciVideos.loading && [1,2,3].map(i => <PulsingCard key={i} height={160} />)}
                {!ciVideos.loading && ciVideos.fromCache && ciVideos.data && ciVideos.data.length > 0 && (
                  <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12, background:'#F1ECDA', border:'1px solid #88EAF6', borderRadius:8, padding:'8px 12px' }}>
                    <span style={{ fontSize:11, color:'#2A4A5E' }}>showing cached results from {ci7TimeAgo(ciVideos.fetchedAt)} — refreshes automatically after 6h</span>
                    <button onClick={() => refreshTrendingVideos(true)} style={{ fontSize:10, color:'#0A0A0A', background:'#FFFFFF', border:'1px solid #88EAF6', borderRadius:6, padding:'4px 10px', cursor:'pointer', fontFamily:'inherit', fontWeight:700 }}>fetch live</button>
                  </div>
                )}
                {!ciVideos.loading && (!ciVideos.data || ciVideos.data.length === 0) && !ciVideos.error && (() => {
                  const c = readTrendingCache();
                  if (!c) return <div style={{ textAlign:'center', padding:'32px 0', color:'#6E6E6E', fontSize:13 }}>Click Refresh to load trending video formats</div>;
                  return (
                    <div style={{ textAlign:'center', padding:'24px 0', border:'1px dashed #E3DCC3', borderRadius:8 }}>
                      <div style={{ fontSize:12, color:'#6E6E6E', marginBottom:10 }}>cached results from {ci7TimeAgo(c.fetchedAt)} are available</div>
                      <button onClick={() => refreshTrendingVideos(false)} style={{ fontSize:11, color:'#0A0A0A', background:'#F1ECDA', border:'1px solid #88EAF6', borderRadius:6, padding:'7px 14px', cursor:'pointer', fontFamily:'inherit', fontWeight:700 }}>load cached results</button>
                      <div style={{ fontSize:10, color:'#2A4A5E', marginTop:8 }}>or hit refresh for a live pull</div>
                    </div>
                  );
                })()}
                {!ciVideos.loading && ciVideos.data && ciVideos.data.length > 0 && (
                  <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                    {ciVideos.data.map((v, i) => (
                      <div key={i} style={{ background:'#FFFFFF', border:'1px solid #E3DCC3', borderRadius:8, overflow:'hidden' }}>
                        {/* Top section */}
                        <div style={{ padding:'14px 16px' }}>
                          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6 }}>
                            <div style={{ flex:1 }}>
                              <div style={{ fontSize:13, fontWeight:700, color:'#0A0A0A', marginBottom:5 }}>{v.title}</div>
                              {/* Meta row */}
                              <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap', marginBottom:6 }}>
                                <span style={{ fontSize:11, color:'#88EAF6', fontWeight:600 }}>{v.creator}</span>
                                <span style={{ fontSize:10, background:'#FAF7EC', color:'#6E6E6E', borderRadius:20, padding:'2px 8px', fontWeight:600 }}>{v.platform}</span>
                                {v.views && <span style={{ fontSize:11, color:'#6E6E6E', fontWeight:700 }}>👁 {v.views}</span>}
                                {v.engagement_rate && <span style={{ fontSize:11, color:'#1A7A40', fontWeight:700 }}>⚡ {v.engagement_rate} ER</span>}
                                {v.video_length && (
                                  <span style={{ fontSize:10, background: v.in_target_range === false ? '#FFF3D0' : v.in_target_range === true ? '#E6F8EF' : '#FAF7EC', color: v.in_target_range === false ? '#8A6A10' : v.in_target_range === true ? '#1A7A40' : '#6E6E6E', borderRadius:20, padding:'2px 8px', fontWeight:600 }}>
                                    {v.in_target_range === false ? '⚠️' : '✓'} {v.video_length}
                                  </span>
                                )}
                                {v.hook_pattern && <HookTag pattern={v.hook_pattern} />}
                              </div>
                            </div>
                            <button onClick={() => setCiExpandedVideo(ciExpandedVideo === i ? null : i)}
                              style={{ background:'none', border:'1px solid #E3DCC3', borderRadius:6, padding:'5px 10px', color:'#6E6E6E', fontSize:11, cursor:'pointer', fontFamily:'inherit', flexShrink:0, marginLeft:12 }}>
                              {ciExpandedVideo === i ? '▲ Collapse' : '▼ Expand'}
                            </button>
                          </div>
                          {/* Hook box */}
                          <div style={{ background:'#F1ECDA', border:'1px solid #88EAF6', borderRadius:6, padding:'8px 12px', marginBottom:10 }}>
                            <div style={{ fontSize:9, color:'#2A4A5E', textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700, marginBottom:4 }}>Hook (first 3 sec)</div>
                            <div style={{ fontSize:12, color:'#2A4A5E', lineHeight:1.4 }}>{v.hook}</div>
                          </div>
                          {/* Top comment */}
                          {v.top_comment && (
                            <div style={{ fontSize:11, color:'#6A7A8A', fontStyle:'italic', marginBottom:10, lineHeight:1.4, borderLeft:'2px solid #E3DCC3', paddingLeft:10 }}>
                              "{v.top_comment.length > 100 ? v.top_comment.slice(0,100)+'...' : v.top_comment}"
                            </div>
                          )}
                          {/* Action buttons */}
                          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                            <button onClick={() => saveIdea({ source:'Trending Video', title: v.title, angle: v.copy_framework || v.why_it_worked, url: v.platform_url, hook: v.hook, hook_pattern: v.hook_pattern })}
                              style={{ fontSize:10, color:'#1A7A40', background:'#E6F8EF', border:'1px solid #A8D5B5', borderRadius:6, padding:'5px 10px', cursor:'pointer', fontFamily:'inherit', fontWeight:600 }}>
                              💡 Save to ideas
                            </button>
                            <button onClick={() => saveToHookBank(v)}
                              style={{ fontSize:10, color:'#2A4A5E', background:'#F1ECDA', border:'1px solid #88EAF6', borderRadius:6, padding:'5px 10px', cursor:'pointer', fontFamily:'inherit', fontWeight:600 }}>
                              🪝 Save to hook bank
                            </button>
                            {v.platform_url && (
                              <a href={v.platform_url} target="_blank" rel="noreferrer"
                                style={{ fontSize:10, color:'#6E6E6E', textDecoration:'none', padding:'5px 4px' }}>
                                ↗ Watch on {v.platform}
                              </a>
                            )}
                          </div>
                        </div>
                        {/* Expanded section */}
                        {ciExpandedVideo === i && (
                          <div style={{ padding:'14px 16px', borderTop:'1px solid #E3DCC3', background:'#FFFFFF' }}>
                            <div style={{ fontSize:9, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700, marginBottom:6 }}>Why It Worked</div>
                            <div style={{ fontSize:12, color:'#6E6E6E', lineHeight:1.6, marginBottom:14 }}>{v.why_it_worked}</div>
                            <div style={{ background:'#FFFFFF', borderLeft:'3px solid #88EAF6', borderRadius:4, padding:'10px 14px', marginBottom:12 }}>
                              <div style={{ fontSize:9, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700, marginBottom:6 }}>Copy This For Your Channel</div>
                              <div style={{ fontSize:12, color:'#0A0A0A', lineHeight:1.6 }}>{v.copy_framework}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {ciHookBank.length > 0 && (
                  <div style={{ marginTop:16, borderTop:'1px solid #E3DCC3', paddingTop:12 }}>
                    <button onClick={() => setCiHookBankOpen(o => !o)} style={{ background:'none', border:'none', fontSize:11, fontWeight:700, color:'#0A0A0A', cursor:'pointer', fontFamily:'inherit', padding:0 }}>
                      {ciHookBankOpen ? '▾' : '▸'} hook bank ({ciHookBank.length})
                    </button>
                    {ciHookBankOpen && (
                      <div style={{ display:'flex', flexDirection:'column', gap:8, marginTop:10 }}>
                        {ciHookBank.map(h => (
                          <div key={(h.savedAt || '') + (h.title || '')} style={{ background:'#FFFFFF', border:'1px solid #E3DCC3', borderRadius:6, padding:'8px 12px' }}>
                            <div style={{ display:'flex', justifyContent:'space-between', gap:8, alignItems:'flex-start' }}>
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ display:'flex', gap:6, alignItems:'center', flexWrap:'wrap', marginBottom:3 }}>
                                  {h.hook_pattern && <HookTag pattern={h.hook_pattern} />}
                                  <span style={{ fontSize:10, color:'#2A4A5E' }}>{h.creator} · {h.platform}</span>
                                </div>
                                <div style={{ fontSize:12, color:'#2A4A5E', lineHeight:1.4 }}>{h.hook}</div>
                                <div style={{ fontSize:10, color:'#2A4A5E', marginTop:3 }}>saved {ci7TimeAgo(h.savedAt)}</div>
                              </div>
                              <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                                {h.url && <a href={h.url} target="_blank" rel="noreferrer" style={{ fontSize:10, color:'#6E6E6E', textDecoration:'none', padding:'3px 4px' }}>↗</a>}
                                <button onClick={() => removeFromHookBank(h.savedAt)} style={{ fontSize:10, color:'#A32D2D', background:'#FDEAEA', border:'1px solid #F5C6C6', borderRadius:5, padding:'3px 8px', cursor:'pointer', fontFamily:'inherit', fontWeight:700 }}>✕</button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Card>

              {/* ── SECTION C: Creator Watch ── */}
              <Card>
                <SectionHeader title="Creator Watch" fetchedAt={ciCreators.fetchedAt} onRefresh={() => { setCiCreators({ data:null, loading:false, error:null, fetchedAt:null }); fetchCI('creators'); }} loading={ciCreators.loading} />

                {/* Keyword alerts */}
                <div style={{ background:'#FFFFFF', border:'1px solid #E3DCC3', borderRadius:8, padding:'12px 14px', marginBottom:16 }}>
                  <div style={{ fontSize:10, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'2px', fontWeight:700, marginBottom:8 }}>🔔 keyword alerts</div>
                  <div style={{ display:'flex', gap:8, marginBottom:8 }}>
                    <input value={ciKeywordInput} onChange={e => setCiKeywordInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addKeyword(); }} placeholder="add a keyword, e.g. budget travel" style={{ flex:1, fontSize:11, color:'#0A0A0A', border:'1px solid #E3DCC3', borderRadius:6, padding:'7px 10px', fontFamily:'inherit' }} />
                    <button onClick={addKeyword} style={{ fontSize:11, color:'#0A0A0A', background:'#F1ECDA', border:'1px solid #88EAF6', borderRadius:6, padding:'7px 14px', cursor:'pointer', fontFamily:'inherit', fontWeight:700 }}>add</button>
                  </div>
                  {ciKeywords.length > 0 ? (
                    <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                      {ciKeywords.map(kw => (
                        <span key={kw} style={{ fontSize:10, background:'#FFF3D0', color:'#8A6A10', borderRadius:20, padding:'3px 6px 3px 10px', fontWeight:700 }}>
                          {kw} <button onClick={() => removeKeyword(kw)} style={{ background:'none', border:'none', color:'#8A6A10', cursor:'pointer', fontSize:10, fontWeight:700, padding:'0 2px' }}>✕</button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize:11, color:'#2A4A5E' }}>no keywords yet — matching creators get highlighted below</div>
                  )}
                </div>

                {/* Starred creators pinned at top */}
                {starredCreators.length > 0 && (
                  <div style={{ marginBottom:20 }}>
                    <div style={{ fontSize:9, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'2.5px', fontWeight:700, marginBottom:10 }}>⭐ Starred Creators</div>
                    <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr 1fr', gap:10 }}>
                      {starredCreators.map((creator, i) => (
                        <CreatorCard key={i} creator={creator} isFav={true} alerts={creatorKeywordHits(creator)} onToggle={() => toggleFavorite(creator)} onSave={() => saveIdea({ source:'Creator', title: creator.name, angle: creator.why_watch || creator.content_style, url: creator.profile_url || `https://tiktok.com/${creator.handle}` })} />
                      ))}
                    </div>
                    <div style={{ height:1, background:'#E3DCC3', margin:'16px 0' }} />
                  </div>
                )}

                <div style={{ fontSize:9, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'2.5px', fontWeight:700, marginBottom:10 }}>🔍 Discover</div>
                {ciCreators.error && <div style={{ color:'#A32D2D', fontSize:12, padding:'12px 0' }}>Error: {ciCreators.error}</div>}
                {ciCreators.loading && [1,2,3,4,5,6].map(i => <PulsingCard key={i} height={120} />)}
                {!ciCreators.loading && discoveryCreators.length > 0 && (
                  <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr 1fr', gap:10 }}>
                    {discoveryCreators.map((creator, i) => (
                      <CreatorCard key={i} creator={creator} isFav={false} alerts={creatorKeywordHits(creator)} onToggle={() => toggleFavorite(creator)} onSave={() => saveIdea({ source:'Creator', title: creator.name, angle: creator.why_watch || creator.content_style, url: creator.profile_url || `https://tiktok.com/${creator.handle}` })} />
                    ))}
                  </div>
                )}
                {!ciCreators.loading && (!ciCreators.data || ciCreators.data.length === 0) && !ciCreators.error && (
                  <div style={{ textAlign:'center', padding:'32px 0', color:'#6E6E6E', fontSize:13 }}>Click Refresh to load creator recommendations</div>
                )}
              </Card>

              {/* ── SECTION D: Ideas Kanban ── */}
              <Card>
                <div style={{ marginBottom:20 }}>
                  <div style={{ fontSize:11, color:'#0A0A0A', textTransform:'uppercase', letterSpacing:'2px', fontWeight:600, marginBottom:12 }}>💡 Ideas Board</div>
                  {/* Stats bar */}
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:10, marginBottom:4 }}>
                    {[
                      { label:'Total Saved', value: totalIdeas, highlight:false },
                      { label:'Prioritized', value: ciIdeas.prioritized.length, highlight:false },
                      { label:'This Week', value: thisWeekCreated, highlight:false },
                      { label:'Videos Created', value: ciIdeas.created.length, highlight:true },
                    ].map(({ label, value, highlight }) => (
                      <div key={label} style={{ background: highlight ? '#2A4A5E' : '#FFFFFF', borderRadius:8, padding:'12px 14px', textAlign:'center', border:`1px solid ${highlight ? '#2A4A5E' : '#E3DCC3'}` }}>
                        <div style={{ fontSize: highlight ? 24 : 20, fontWeight:800, color: highlight ? '#88EAF6' : '#0A0A0A', lineHeight:1 }}>{value}</div>
                        <div style={{ fontSize:10, color: highlight ? '#C9D6E2' : '#6E6E6E', marginTop:4, textTransform:'uppercase', letterSpacing:'1px' }}>{label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Kanban columns */}
                <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr 1fr', gap:14 }}>
                  {[
                    { key:'saved', label:'📥 Saved', color:'#6E6E6E' },
                    { key:'prioritized', label:'🎯 Prioritized', color:'#2A4A5E' },
                    { key:'created', label:'✅ Created', color:'#1A7A40' },
                  ].map(({ key, label, color }) => (
                    <div key={key} style={{ background:'#FFFFFF', borderRadius:8, padding:'12px', border:'1px solid #E3DCC3' }}>
                      <div style={{ fontSize:11, fontWeight:700, color, marginBottom:10, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <span>{label}</span>
                        <span style={{ background:'#FFFFFF', border:'1px solid #E3DCC3', borderRadius:20, padding:'1px 8px', fontSize:10, color:'#6E6E6E', fontWeight:600 }}>{ciIdeas[key].length}</span>
                      </div>
                      <div className="ci-idea-col" style={{ display:'flex', flexDirection:'column', gap:8 }}>
                        {ciIdeas[key].length === 0 && (
                          <div style={{ textAlign:'center', padding:'20px 0', color:'#2A4A5E', fontSize:12 }}>
                            {key === 'saved' ? 'Save ideas from above' : key === 'prioritized' ? 'Promote ideas here' : 'Mark ideas as done'}
                          </div>
                        )}
                        {ciIdeas[key].map(idea => (
                          <div key={idea.id} style={{ background:'#FFFFFF', borderRadius:6, padding:'10px 12px', border:'1px solid #E3DCC3' }}>
                            <div style={{ fontSize:10, color:'#88EAF6', fontWeight:700, marginBottom:4 }}>{idea.source}</div>
                            <div style={{ fontSize:12, fontWeight:600, color:'#0A0A0A', marginBottom:4, lineHeight:1.3 }}>{idea.title}</div>
                            {idea.angle && <div style={{ fontSize:11, color:'#6E6E6E', marginBottom:8, lineHeight:1.4, fontStyle:'italic' }}>{idea.angle.slice(0,100)}{idea.angle.length > 100 ? '...' : ''}</div>}
                            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                              {key === 'saved' && <button onClick={() => moveIdea(idea.id, 'saved', 'prioritized')} style={{ fontSize:9, color:'#2A4A5E', background:'#F1ECDA', border:'1px solid #88EAF6', borderRadius:5, padding:'3px 8px', cursor:'pointer', fontFamily:'inherit', fontWeight:700 }}>🎯 Prioritize</button>}
                              {key === 'prioritized' && <button onClick={() => moveIdea(idea.id, 'prioritized', 'created')} style={{ fontSize:9, color:'#1A7A40', background:'#E6F8EF', border:'1px solid #A8D5B5', borderRadius:5, padding:'3px 8px', cursor:'pointer', fontFamily:'inherit', fontWeight:700 }}>✅ Mark created</button>}
                              {key !== 'created' && key !== 'prioritized' && null}
                              {key === 'created' && <span style={{ fontSize:9, color:'#1A7A40', fontWeight:700 }}>🎉 Done!</span>}
                              {idea.url && <a href={idea.url} target="_blank" rel="noreferrer" style={{ fontSize:9, color:'#6E6E6E', padding:'3px 4px', textDecoration:'none' }}>↗ Source</a>}
                              <button onClick={() => deleteIdea(idea.id, key)} style={{ fontSize:9, color:'#A32D2D', background:'#FDEAEA', border:'1px solid #F5C6C6', borderRadius:5, padding:'3px 8px', cursor:'pointer', fontFamily:'inherit', fontWeight:700 }}>✕</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

            </div>
          );
        })()}

        {/* ══ REALITY TV CASTING ══════════════════════════════════ */}
        {tab === 'reality-casting' && <RealityCastingTab />}
        {tab === 'books' && <BooksTab isMobile={isMobile} showToast={showToast} dashboardDeals={deals} dashboardPaidDeals={paidDeals} dashboardTotalRevenue={totalRevenue} onOpenDeal={(d) => setDealModal({ ...d })} />}
        {/* ══ DISCOVERY ════════════════════════════════ */}
        {tab === 'discovery' && <DiscoveryTab crm={crm} deals={deals} showToast={showToast} isMobile={isMobile} />}
        {tab === 'brand' && <BrandGuidelinesTab onOpenFormat={openFormat} />}
        {tab === 'formats' && <FormatsTab sel={fmtSel} onSelect={setFmtSel} onBack={() => setTab('brand')} />}

        </div>
      </div>
      <style>{`
        @keyframes livePulse { 0%,100%{opacity:1} 50%{opacity:0.25} }
        * { box-sizing:border-box; }
        ::-webkit-scrollbar { width:4px; height:4px; }
        ::-webkit-scrollbar-thumb { background:#CBD5E1; border-radius:2px; }
        input[type=number]::-webkit-inner-spin-button { display:none; }
        select option { background:#fff; color:#1A1A2E; }
        body { background:#FFFFFF; }
      `}</style>
    </div>
  );
}
