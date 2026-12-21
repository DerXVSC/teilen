/* Teilen – Kernlogik: Kassenbon-Parser und Abrechnung (Beträge in Cent) */
(function (root) {
  'use strict';

  /* ---------- Hilfen ---------- */
  function toCents(str) {
    if (str == null) return NaN;
    let s = String(str).trim().replace(/\s+/g, '').replace(/[€]|EUR/gi, '');
    let neg = false;
    if (/^-/.test(s) || /-$/.test(s)) neg = true;
    s = s.replace(/-/g, '');
    // 1.234,56 oder 1,234.56 oder 12,34 / 12.34
    const m = s.match(/^(\d{1,3}(?:[.,]\d{3})*|\d+)[.,](\d{2})$/);
    if (!m) {
      if (/^\d+$/.test(s)) return (neg ? -1 : 1) * parseInt(s, 10) * 100;
      return NaN;
    }
    const whole = parseInt(m[1].replace(/[.,]/g, ''), 10);
    const c = whole * 100 + parseInt(m[2], 10);
    return neg ? -c : c;
  }

  function fmt(c, withSign) {
    const v = (Math.abs(c) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const sign = c < 0 ? '−' : (withSign && c > 0 ? '+' : '');
    return sign + v + ' €';
  }

  function titleCase(s) {
    const letters = s.replace(/[^A-Za-zÄÖÜäöüß]/g, '');
    if (!letters) return s;
    const upper = letters.replace(/[^A-ZÄÖÜ]/g, '').length;
    if (upper / letters.length < 0.7) return s;
    return s.toLowerCase().replace(/(^|[\s\-/(.])([a-zäöüß])/g, (m, a, b) => a + b.toUpperCase());
  }

  /* ---------- Kassenbon-Parser ---------- */
  const RE_TOTAL = /(zu\s*zahlen|summe|gesamt(?:betrag|summe)?|endbetrag|total|zahlbetrag|rechnungsbetrag|betrag\s*eur|^\s*betrag)/i;
  const RE_SUBTOTAL = /zwischen\s*summe|\bnetto\b|\bbrutto\b|mwst|ust|\bsteuer|tax/i;
  const RE_SKIP = /(\bmwst|m\.w\.st|ust\b|ust-|steuer|netto|brutto|\bbar\b|gegeben|r[üu]ckgeld|wechselgeld|ec[\s-]?karte|girocard|kreditkarte|visa|mastercard|maestro|v\s?pay|apple\s?pay|google\s?pay|kartenzahlung|karte\b|\bpaypal|\btse\b|transaktion|terminal|\bbeleg\b|bon[\s-]?nr|\bkasse\b|kassierer|bediener|\bdatum\b|uhrzeit|\buhr\b|\btel\b\.?|telefon|steuer-?nr|st\.?-?nr|ust-?id|www\.|http|danke|vielen dank|öffnungszeiten|kundenbeleg|haendlerbeleg|händlerbeleg|genehmigung|autorisierung|trace|aid\b|pan\b|vu-?nr|payback|punkte|sie sparen|ersparnis|gesamtersparnis|rundung|anzahl artikel|artikelanzahl|\bposten\b|seriennr|signatur|\bzahlung\b|bezahlt|tisch\s*\d|bedienung|\bgast\b|rechnung\s*nr|rechnungsnummer|\bsaldo\b)/i;
  const RE_PRICE_END = /(-?\s?\d{1,4}(?:[.,]\d{3})*[.,]\s?\d{2})\s*(-)?\s*(?:€|eur|e)?\s*(?:[*#]?\s?[a-d12])?\s*[*]?\s*$/i;
  const RE_QTY_LINE = /^\s*(\d+(?:[.,]\d{1,3})?)\s*(?:x|×|\*|stk\.?|st\.?|kg|g)\s*(?:x|×|\*)?\s*(\d+[.,]\d{2})(?:\s*(?:€|eur))?(?:\s*\/\s*(?:kg|stk|st))?\s*$/i;
  const RE_QTY_WITH_TOTAL = /^\s*(\d+(?:[.,]\d{1,3})?)\s*(?:x|×|\*|stk\.?|st\.?)\s*(\d+[.,]\d{2})\s+(-?\d+[.,]\d{2})/i;
  const RE_DATE = /\b(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4}|\d{2})\b/;

  function cleanLine(l) {
    return l
      .replace(/[|]/g, ' ')
      .replace(/(\d)\s*[;:]\s*,?\s*(\d{2})\b/g, '$1,$2')
      .replace(/(\d),[;:.,]?(\d{2})\b/g, '$1,$2')
      .replace(/(\d[.,]\d{2})[.,]\s*([A-D])\s*$/i, '$1 $2')
      .replace(/(\s\d{1,4}[.,]\d{2})([12])\s*$/, '$1 $2')
      .replace(/^\s*[Zz](?=\s+[A-ZÄÖÜ])/, '2')
      .replace(/^\s*(?:1l|l1|Il|I1|1I|ll|I|l)(?=\s+[A-ZÄÖÜ])/, '1')
      .replace(/^\s*[0O](?=[A-ZÄÖÜ][a-zäöü]{2})/, '')
      .replace(/(\d)\s*,\s*(\d{2})\b/g, '$1,$2')
      .replace(/(\d)\s*\.\s*(\d{2})\b/g, '$1.$2')
      .replace(/(\d)[oO](?=\d|[.,]\d)/g, '$10')
      .replace(/[oO](?=[.,]\d{2}\b)/g, '0')
      .replace(/\s{2,}/g, '  ')
      .trim();
  }

  function cleanName(n) {
    let s = n
      .replace(/^\s*\d{5,}\s+/, '')         // Artikelnummer
      .replace(/^[\s*#.:=\-_]+/, '')
      .replace(/[\s*#.:=\-_]+$/, '')
      .replace(/\s+\d{1,2}(?:[.,]\d)?\s*%\s*$/, (m) => m) // 3,5% behalten
      .replace(/\s{2,}/g, ' ')
      .trim();
    return titleCase(s);
  }

  function parseDate(text) {
    const lines = text.split(/\r?\n/);
    for (const l of lines) {
      const m = l.match(RE_DATE);
      if (m) {
        let d = +m[1], mo = +m[2], y = +m[3];
        if (y < 100) y += 2000;
        if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12 && y >= 2000 && y <= 2100) {
          return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        }
      }
    }
    return null;
  }

  function parseStore(lines) {
    for (const raw of lines.slice(0, 6)) {
      const l = raw.trim();
      const letters = l.replace(/[^A-Za-zÄÖÜäöüß]/g, '');
      if (letters.length < 3) continue;
      if (/\d{5}\s+\w|str(\.|asse|aße)|tel|www|\d{3,}[\s/-]\d{3,}|uid|steuer|filiale|markt\s*nr/i.test(l)) continue;
      if (RE_PRICE_END.test(l)) continue;
      return titleCase(l.replace(/[^A-Za-zÄÖÜäöüß0-9&+'. -]/g, '').replace(/\s{2,}/g, ' ').trim()).slice(0, 40);
    }
    return '';
  }

  function totalRank(l) {
    if (/zu\s*zahlen|zahlbetrag|endbetrag|rechnungsbetrag/i.test(l)) return 4;
    if (/summe/i.test(l) && !/zwischen/i.test(l)) return 3;
    if (/gesamt/i.test(l)) return 2;
    if (/total|betrag/i.test(l)) return 1;
    return 0;
  }

  // Typischer OCR-Fehler: 0 wird als 9 gelesen. Wenn bis zu zwei solche
  // Korrekturen die Artikelsumme exakt auf die Bonsumme bringen, anwenden.
  function variants(c) {
    const s = String(Math.abs(c)), out = [];
    for (let i = 0; i < s.length; i++) if (s[i] === '9') {
      const v = parseInt(s.slice(0, i) + '0' + s.slice(i + 1), 10);
      out.push((c < 0 ? -1 : 1) * v);
    }
    return out;
  }
  function reconcile(items, total) {
    const sum = items.reduce((a, b) => a + b.price, 0);
    let diff = sum - total;
    if (diff === 0 || items.length > 60) return;
    const opts = items.map((it, i) => variants(it.price).map((v) => ({ i, v, d: it.price - v })));
    const flat = [].concat.apply([], opts);
    const sols = [];
    for (const o of flat) if (o.d === diff) sols.push([o]);
    if (!sols.length) for (let x = 0; x < flat.length; x++) for (let y = x + 1; y < flat.length; y++)
      if (flat[x].i !== flat[y].i && flat[x].d + flat[y].d === diff) sols.push([flat[x], flat[y]]);
    // Nur eindeutige Korrekturen anwenden
    const key = (sol) => sol.map((o) => o.i + ':' + o.v).sort().join(',');
    const uniq = Array.from(new Set(sols.map(key)));
    if (uniq.length === 1) sols[0].forEach((o) => { items[o.i].price = o.v; items[o.i].fixed = true; });
  }

  function parseReceipt(text) {
    const lines = String(text || '').split(/\r?\n/).map(cleanLine).filter((l) => l.length > 0);
    const items = [];
    let total = null, totalR = 0, totalIdx = -1;
    let pendingQty = null; // Mengenzeile vor dem Artikel

    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      const low = l.toLowerCase();

      // Summe
      const tr = totalRank(l);
      if (tr && !/zwischen/i.test(l) && !/mwst|steuer|netto|ust\b/i.test(l)) {
        const pm = l.match(RE_PRICE_END) || (lines[i + 1] || '').match(/^\s*(?:eur|€)?\s*(-?\d+[.,]\d{2})\s*(?:eur|€)?\s*$/i);
        if (pm) {
          const c = toCents(pm[1]);
          if (!isNaN(c) && c > 0 && (tr > totalR || (tr === totalR && total == null))) {
            total = c; totalR = tr; totalIdx = i;
          }
          continue;
        }
      }
      if (totalIdx >= 0 && i > totalIdx) continue; // nach der Summe nur noch Zahlungsinfos
      if (/zwischen\s*summe/i.test(l)) continue;

      // Mengenzeile mit eigenem Gesamtpreis ("2 x 1,29  2,58")
      const qt = l.match(RE_QTY_WITH_TOTAL);
      // Reine Mengenzeile ("2 Stk x 1,29" / "0,834 kg x 2,99 EUR/kg")
      const qm = l.match(RE_QTY_LINE);
      if (qm && !qt) {
        const qty = parseFloat(qm[1].replace(',', '.'));
        const unit = toCents(qm[2]);
        const prev = items[items.length - 1];
        const isKg = /kg|\bg\b/i.test(l);
        if (prev && !prev._qtySet && Math.abs(Math.round(qty * unit) - prev.price) <= 2) {
          if (!isKg && Number.isInteger(qty)) prev.qty = qty;
          else prev.note = (qm[1] + ' kg × ' + fmt(unit)).trim();
          prev._qtySet = true;
        } else {
          pendingQty = { qty, unit, isKg, raw: qm[1] };
        }
        continue;
      }

      if (RE_SKIP.test(low)) continue;

      const pm = l.match(RE_PRICE_END);
      if (!pm) {
        continue;
      }
      let price = toCents(pm[1]);
      if (pm[2] === '-') price = -Math.abs(price);
      if (isNaN(price) || price === 0) continue;
      if (Math.abs(price) > 500000) continue;
      let name = l.slice(0, pm.index);
      let qty = 1;
      if (qt) {
        const q = parseFloat(qt[1].replace(',', '.'));
        if (Number.isInteger(q)) qty = q;
        name = l.slice(0, l.indexOf(qt[0])) || (items.length ? '' : '');
        if (!name.trim()) {
          // Menge×Preis ohne Namen → gehört zum vorherigen Artikel ohne Preis? Dann als eigener Posten mit vorigem Namen
          name = lines[i - 1] && !RE_PRICE_END.test(lines[i - 1]) ? lines[i - 1] : 'Artikel';
        }
      }
      // Führende Menge "2 Pizza" / "2x Cola"
      const lq = name.match(/^\s*(\d{1,2})\s*(?:x|×|\*)?\s+(?=[A-Za-zÄÖÜäöü])/i);
      if (lq && !/^\s*\d{1,2}\s*(?:%|cl|ml|l\b|kg|g\b)/i.test(name)) {
        const q = parseInt(lq[1], 10);
        if (q > 0 && q < 50) { qty = q; name = name.slice(lq[0].length); }
      }
      // Rest einer "x Einzelpreis" Angabe im Namen entfernen
      name = name.replace(/\s+\d+(?:[.,]\d+)?\s*(?:x|×)\s*\d+[.,]\d{2}\s*$/i, '');
      name = cleanName(name);
      const letters = name.replace(/[^A-Za-zÄÖÜäöüß]/g, '');
      if (letters.length < 2) {
        // Preis ohne sinnvollen Namen: Name aus Vorzeile nehmen, falls dort keiner hatte
        const prevLine = lines[i - 1] || '';
        if (prevLine && !RE_PRICE_END.test(prevLine) && !RE_SKIP.test(prevLine) && prevLine.replace(/[^A-Za-zÄÖÜäöüß]/g, '').length >= 2) {
          name = cleanName(prevLine);
        } else continue;
      }
      if (pendingQty && Math.abs(Math.round(pendingQty.qty * pendingQty.unit) - Math.abs(price)) <= 2) {
        if (!pendingQty.isKg && Number.isInteger(pendingQty.qty)) qty = pendingQty.qty;
      }
      pendingQty = null;
      const isDiscount = price < 0 || /rabatt|coupon|gutschein|nachlass|preisvorteil|aktion|leergut|pfandr[üu]ck/i.test(name);
      if (isDiscount && price > 0 && /rabatt|coupon|gutschein|nachlass|preisvorteil|leergut|pfandr[üu]ck/i.test(name)) price = -price;
      items.push({ name: name.slice(0, 60), price, qty, _qtySet: qty !== 1 });
    }

    items.forEach((it) => delete it._qtySet);
    if (total != null) reconcile(items, total);
    const sum = items.reduce((a, b) => a + b.price, 0);
    // Plausibilität: Summe gefunden, aber Artikel deutlich daneben → Summe behalten
    return {
      store: parseStore(lines),
      date: parseDate(text),
      total: total != null ? total : (items.length ? sum : null),
      totalFound: total != null,
      items,
      itemsSum: sum,
    };
  }

  /* ---------- Abrechnung (beliebig viele Personen) ---------- */
  // Verteilt cents nach Gewichten exakt (größter Rest), Summe bleibt cents
  function distribute(cents, weights) {
    const n = weights.length;
    if (!n) return [];
    let w = weights.map((x) => Math.max(0, Number(x) || 0));
    let W = w.reduce((a, b) => a + b, 0);
    if (W <= 0) { w = w.map(() => 1); W = n; }
    const sign = cents < 0 ? -1 : 1, abs = Math.abs(cents);
    const raw = w.map((x) => (abs * x) / W);
    const out = raw.map(Math.floor);
    let rest = abs - out.reduce((a, b) => a + b, 0);
    const order = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    for (let k = 0; k < order.length && rest > 0; k++, rest--) out[order[k][1]]++;
    return out.map((x) => x * sign);
  }

  function itemsSum(bill) {
    return (bill.items || []).reduce((s, it) => s + (Number(it.price) || 0), 0);
  }

  function billTotal(bill) {
    if (bill.totalManual || !(bill.items && bill.items.length)) return Number(bill.total) || 0;
    return itemsSum(bill);
  }

  // Liefert {shares: {personId: cents}, total}
  function billShares(bill) {
    const total = billTotal(bill);
    const parts = (bill.participants && bill.participants.length) ? bill.participants.slice() : [bill.payer];
    const shares = {}; parts.forEach((p) => (shares[p] = 0));
    const weightsOf = (ids) => ids.map((id) => (bill.mode === 'custom' && bill.weights ? (Number(bill.weights[id]) || 0) : 1));
    if (bill.mode !== 'items' || !(bill.items && bill.items.length)) {
      const d = distribute(total, weightsOf(parts));
      parts.forEach((p, i) => (shares[p] += d[i]));
      return { shares, total };
    }
    for (const it of bill.items) {
      const p = Number(it.price) || 0;
      let who = (it.who && it.who.length) ? it.who.filter((x) => parts.includes(x)) : [];
      if (!who.length) who = parts;
      const d = distribute(p, who.map(() => 1));
      who.forEach((id, i) => (shares[id] += d[i]));
    }
    const assigned = Object.values(shares).reduce((a, b) => a + b, 0);
    const extra = total - assigned; // Trinkgeld/Rabatt auf die ganze Rechnung → anteilig
    if (extra !== 0) {
      const base = parts.map((id) => Math.max(0, shares[id]));
      const d = distribute(extra, base.some((x) => x > 0) ? base : parts.map(() => 1));
      parts.forEach((id, i) => (shares[id] += d[i]));
    }
    return { shares, total };
  }

  // Paarweise Schulden: ledger["x|y"] > 0 heißt x schuldet y
  function ledger(bills, payments) {
    const L = {};
    const add = (debtor, creditor, c) => {
      if (!c || debtor === creditor) return;
      const [a, b] = debtor < creditor ? [debtor, creditor] : [creditor, debtor];
      const k = a + '|' + b;
      L[k] = (L[k] || 0) + (debtor === a ? c : -c);
    };
    for (const bl of bills) {
      if (bl.deleted) continue;
      const { shares } = billShares(bl);
      for (const id in shares) add(id, bl.payer, shares[id]);
    }
    for (const p of payments) {
      if (p.deleted) continue;
      add(p.to, p.from, Number(p.amount) || 0); // Zahlung von→an verringert Schuld von bei an
    }
    return L;
  }

  // Wie viel schuldet x an y (negativ: y schuldet x)
  function owes(L, x, y) {
    if (x === y) return 0;
    const [a, b] = x < y ? [x, y] : [y, x];
    const v = L[a + '|' + b] || 0;
    return x === a ? v : -v;
  }

  // Alle offenen Paare als Liste {from, to, amount>0}
  function debts(L) {
    const out = [];
    for (const k in L) {
      const v = L[k];
      if (Math.abs(v) < 1) continue;
      const [a, b] = k.split('|');
      out.push(v > 0 ? { from: a, to: b, amount: v } : { from: b, to: a, amount: -v });
    }
    return out.sort((x, y) => y.amount - x.amount);
  }

  const api = { toCents, fmt, parseReceipt, billShares, billTotal, itemsSum, distribute, ledger, owes, debts, titleCase };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Lib = api;
})(typeof self !== 'undefined' ? self : this);
