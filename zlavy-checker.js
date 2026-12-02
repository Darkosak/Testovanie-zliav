// ============================================================
// Kontrola zliav v e-shopoch - bookmarklet
// Pouzitie: na stranke produktu oznac mysou text, v ktorom je
// povodna cena, zlavnena cena a vyska zlavy, a klikni na zalozku.
// Ak skript nenajde vsetky hodnoty, opyta sa na ne cez prompt.
// ============================================================
(function () {
  // Prevod textu na cislo - zvlada formaty: 1 299,99 / 1.299,99 / 1,299.99 / 29.90
  function parseNumber(text) {
    text = text.replace(/[\s  ]/g, "");
    // ak su na konci 1-2 cifry za bodkou/ciarkou, je to desatinna cast
    const m = text.match(/^(.*)[.,](\d{1,2})$/);
    if (m) {
      return parseFloat(m[1].replace(/[.,]/g, "") + "." + m[2]);
    }
    // inak su bodky/ciarky len oddelovace tisicov
    return parseFloat(text.replace(/[.,]/g, ""));
  }

  // Prve cislo z textu, ktory zada pouzivatel do promptu
  function numberFromInput(text) {
    const m = text.match(/\d+(?:[   .,]\d{3})*(?:[.,]\d{1,2})?(?!\d)/);
    if (m === null) {
      return NaN;
    }
    return parseNumber(m[0]);
  }

  // Zaokruhlenie na 2 desatinne miesta (kvoli chybam pri pocitani s desatinnymi cislami)
  function round2(x) {
    return Math.round(x * 100) / 100;
  }

  // Formatovanie cisla na slovensky zapis: 1299.5 -> "1299,50"
  function money(x) {
    return x.toFixed(2).replace(".", ",");
  }

  function percent(x) {
    return x.toFixed(2).replace(".", ",") + " %";
  }

  // ---------- 1. Nacitanie oznaceneho textu ----------
  const selected = window.getSelection().toString().trim();

  // ---------- 2. Vytiahnutie cisel z textu ----------
  // cislo moze mat oddelovac tisicov (medzera, bodka, ciarka) a 1-2 desatinne miesta
  const numberRegex = /\d+(?:[   .,]\d{3})*(?:[.,]\d{1,2})?(?!\d)/g;
  const prices = [];
  const percents = [];
  const amounts = [];
  let lastEnd = 0;
  let match;

  while ((match = numberRegex.exec(selected)) !== null) {
    const value = parseNumber(match[0]);
    // text medzi predchadzajucim cislom a tymto cislom
    const before = selected.slice(lastEnd, match.index);
    // text za cislom
    const after = selected.slice(match.index + match[0].length);
    lastEnd = match.index + match[0].length;

    if (/^\s*%/.test(after)) {
      // za cislom je % -> zlava v percentach (napr. -20 %)
      percents.push(value);
    } else if (/[-−–]\s*$/.test(before) || /(ušetr|ušetř|usetr|zľava|zlava|sleva|save)/i.test(before)) {
      // pred cislom je minus alebo slovo "usetrite/zlava" -> zlava v eurach (napr. -50 €)
      amounts.push(value);
    } else {
      // inak je to cena
      prices.push(value);
    }
  }

  let original = NaN;
  let final = NaN;
  let statedPercent = null;
  let statedAmount = null;

  // ---------- 3. Urcenie, co je co ----------
  if (prices.length === 2 && percents.length + amounts.length <= 1) {
    // vyssia cena je povodna, nizsia je zlavnena
    if (prices[0] > prices[1]) {
      original = prices[0];
      final = prices[1];
    } else {
      original = prices[1];
      final = prices[0];
    }
    if (percents.length === 1) {
      statedPercent = percents[0];
    }
    if (amounts.length === 1) {
      statedAmount = amounts[0];
    }
  } else {
    // automaticke rozpoznanie zlyhalo -> opytame sa pouzivatela (s predvyplnenymi odhadmi)
    let guessOriginal = "";
    let guessFinal = "";
    let guessDiscount = "";
    if (prices.length > 0) {
      guessOriginal = String(Math.max.apply(null, prices)).replace(".", ",");
      guessFinal = String(Math.min.apply(null, prices)).replace(".", ",");
    }
    if (percents.length > 0) {
      guessDiscount = String(percents[0]).replace(".", ",") + " %";
    } else if (amounts.length > 0) {
      guessDiscount = String(amounts[0]).replace(".", ",");
    }

    let info = "";
    if (selected === "") {
      info = "Neoznacil si ziadny text. ";
    } else {
      info = "Nepodarilo sa jednoznacne rozpoznat hodnoty. ";
    }

    const inOriginal = prompt(info + "Zadaj POVODNU cenu (pred zlavou):", guessOriginal);
    if (inOriginal === null) {
      return;
    }
    const inFinal = prompt("Zadaj ZLAVNENU cenu:", guessFinal);
    if (inFinal === null) {
      return;
    }
    const inDiscount = prompt("Zadaj zlavu uvedenu e-shopom (napr. 20 % alebo 50). Ak nie je uvedena, nechaj prazdne:", guessDiscount);
    if (inDiscount === null) {
      return;
    }

    original = numberFromInput(inOriginal);
    final = numberFromInput(inFinal);
    if (inDiscount.trim() !== "") {
      if (inDiscount.indexOf("%") !== -1) {
        statedPercent = numberFromInput(inDiscount);
      } else {
        statedAmount = numberFromInput(inDiscount);
      }
    }
  }

  if (isNaN(original) || isNaN(final) || original <= 0) {
    alert("Chyba: nepodarilo sa nacitat ceny. Skus oznacit text znova alebo zadat hodnoty rucne.");
    return;
  }

  // ---------- 4. Prepocet ----------
  const realAmount = round2(original - final);
  const realPercent = (realAmount / original) * 100;

  const lines = [];
  lines.push("KONTROLA ZLAVY");
  lines.push("------------------------------");
  if (selected !== "") {
    let shortText = selected.replace(/\s+/g, " ");
    if (shortText.length > 100) {
      shortText = shortText.slice(0, 100) + "...";
    }
    lines.push("Oznaceny text: " + shortText);
  }
  lines.push("Povodna cena: " + money(original));
  lines.push("Zlavnena cena: " + money(final));
  lines.push("Skutocna zlava: " + money(realAmount) + " (" + percent(realPercent) + ")");

  let verdict = "";

  // ---------- 5. Vyhodnotenie ----------
  if (final > original) {
    verdict = "CHYBA: zlavnena cena je VYSSIA ako povodna!";
  } else if (statedPercent !== null) {
    lines.push("Uvedena zlava: " + percent(statedPercent));
    const diff = statedPercent - realPercent;
    if (diff > 0.5) {
      // e-shop tvrdi vacsiu zlavu, nez v skutocnosti je
      verdict = "ZAVADZAJUCE: e-shop uvadza o " + diff.toFixed(2).replace(".", ",") + " p.b. VACSIU zlavu, nez je skutocna!";
    } else if (diff < -1) {
      verdict = "NESPRAVNE: skutocna zlava je o " + (-diff).toFixed(2).replace(".", ",") + " p.b. vacsia, nez uvadza e-shop.";
    } else {
      verdict = "OK: zlava v percentach je vypocitana spravne (rozdiel do zaokruhlenia).";
    }
  } else if (statedAmount !== null) {
    lines.push("Uvedena zlava: " + money(statedAmount));
    const diffAmount = round2(statedAmount - realAmount);
    if (diffAmount > 0.01) {
      verdict = "ZAVADZAJUCE: e-shop uvadza o " + money(diffAmount) + " VACSIU zlavu, nez je skutocna!";
    } else if (diffAmount < -0.01) {
      verdict = "NESPRAVNE: skutocna zlava je o " + money(-diffAmount) + " vacsia, nez uvadza e-shop.";
    } else {
      verdict = "OK: zlava v sume je vypocitana spravne.";
    }
  } else {
    verdict = "INFO: e-shop zlavu neuvadza, zobrazena je len vypocitana zlava.";
  }

  lines.push("------------------------------");
  lines.push("Vysledok: " + verdict);

  const report = lines.join("\n");
  console.log(report);
  alert(report);
})();
