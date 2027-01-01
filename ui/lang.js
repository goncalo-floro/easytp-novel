"use strict";
// As outras línguas da interface. O português e o inglês estão no sítio onde se usam, em L("português", "inglês").
// Português: [espanhol, francês, alemão]. Falta uma? Aparece em inglês, e node making/lang.mjs diz qual é.
globalThis.LANGS = ["es", "fr", "de"];
globalThis.TEXTS = {
};
/** Um texto na língua pedida. vars troca {n} e {name} pelo que valem. */
globalThis.textIn = (lang, pt, en, vars) => {
  const text = lang === "pt" ? pt : (TEXTS[`${pt}|${en}`] ?? TEXTS[pt])?.[LANGS.indexOf(lang)] ?? en;
  return vars ? text.replace(/\{(\w+)\}/g, (all, name) => vars[name] ?? all) : text;
};
