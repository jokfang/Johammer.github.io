import { describe, expect, it } from "vitest";
import {
  fetchCommonRulesDictionary,
  fetchCommonWeaponsDictionary,
  getFactionData,
  getCommonRuleTranslations,
  getCommonRulesDictionary,
  getCommonSpellTranslations,
  getCommonSpellsDictionary,
  getCommonWeaponTranslations,
  getCommonWeaponsDictionary,
  pickTranslationDescription,
} from "../src/services/common-rules-api";

describe("common-rules-api", () => {
  it("returns the dictionary content transparently", async () => {
    const rules = getCommonRulesDictionary();
    const spells = getCommonSpellsDictionary();
    const firstSpell = Object.values(spells.en)[0];

    expect(rules.en.Hero.title).toBe("Hero");
    expect(firstSpell?.title).toBeDefined();
    expect(getCommonRuleTranslations("fr-FR")).toBe(rules.fr);
    expect(getCommonSpellTranslations("es-ES")).toBe(spells.en);
    await expect(fetchCommonRulesDictionary()).resolves.toBe(rules);
  });

  it("returns weapon names with language fallback", async () => {
    const weapons = getCommonWeaponsDictionary();

    expect(Object.keys(weapons.en)).toHaveLength(5675);
    expect(Object.keys(weapons.fr).sort()).toEqual(Object.keys(weapons.en).sort());
    expect(weapons.fr["Holy Flame Blast"].title).toBe("Décharge de flammes sacrées");
    expect(weapons.fr["Crushing Jaws"].title).toBe("Mâchoires écrasantes");
    expect(weapons.fr["Dual Iron Axes"].title).toBe("Deux haches de fer");
    expect(weapons.fr["Spider-Rig Claws"].title).toBe(
      "Griffes de la plate-forme d'araignée"
    );
    expect(weapons.en["Acid Launcher"].title).toBe("Acid Launcher");
    expect(weapons.fr["Acid Launcher"].title).toBe("Lanceur d'Acide");
    expect(weapons.fr["Hit & Run Fighter"].title).toBe("Combattant Éclair");
    expect(weapons.fr["Khīkhī the Spore"].title).toBe("Khīkhī la Spore");
    expect(weapons.fr["Tyrant’s Sabre"].title).toBe("Sabre du tyran");
    expect(getCommonWeaponTranslations("fr-FR")).toBe(weapons.fr);
    expect(getCommonWeaponTranslations("es-ES")).toBe(weapons.en);
    await expect(fetchCommonWeaponsDictionary()).resolves.toBe(weapons);
  });

  it("includes the core 3.6.0 special rules", () => {
    const rules = getCommonRulesDictionary();
    const gfRules = getCommonRulesDictionary("GF");
    const aofRules = getCommonRulesDictionary("AOF");

    expect(rules.fr.Assault.title).toBe("Assaut");
    expect(rules.fr["Spell Amplifier"].title).toBe("Amplificateur de sort");
    expect(rules.fr.Brace.title).toBe("Pied-ferme");
    expect(rules.fr.Parry.title).toBe("Parade");
    expect(rules.fr.Cumbersome.title).toBe("Encombrant");
    expect(rules.fr.Unstoppable.title).toBe("Imparable");
    expect(gfRules.en.Assault).toBeDefined();
    expect(gfRules.en["Spell Amplifier"]).toBeDefined();
    expect(gfRules.en.Brace).toBeUndefined();
    expect(gfRules.en.Parry).toBeUndefined();
    expect(aofRules.en.Brace).toBeDefined();
    expect(aofRules.en.Parry).toBeDefined();
  });

  it("filters entries by an exact, case-insensitive system tag", () => {
    const rules = getCommonRulesDictionary();
    const spells = getCommonSpellsDictionary();
    const filteredRules = getCommonRulesDictionary(" gf ");
    const filteredSpells = getCommonSpellTranslations("en", "AoF");

    expect(Object.keys(filteredRules.en).length).toBeGreaterThan(0);
    expect(Object.keys(filteredRules.en).length).toBeLessThan(Object.keys(rules.en).length);
    expect(Object.keys(filteredSpells).length).toBeGreaterThan(0);
    expect(Object.keys(filteredSpells).length).toBeLessThan(Object.keys(spells.en).length);
    expect(Object.keys(getCommonRulesDictionary("G").en)).toHaveLength(0);
    expect(Object.keys(getCommonSpellTranslations("en", "unknown"))).toHaveLength(0);
    expect(filteredRules.en["Hive Bond"].description[0].system).toBe("gf");
    expect(
      filteredRules.en["Hive Bond"].description.filter(
        (description) => description.system === "gf"
      )
    ).toHaveLength(1);
    expect(
      filteredRules.en["Hive Bond"].description.find(
        (description) => description.system === "all"
      )?.text
    ).toBe("Units where all models have this rule get +1 to morale test rolls.");
    expect(filteredSpells["Animate Spirit"].description[0].system).toBe("all");
    expect(
      filteredSpells["Lightning Bolt"].description.some(
        (description) => description.system === "AoF"
      )
    ).toBe(true);
    expect(
      Object.values(filteredRules.en).every((entry) =>
        entry.description.some(
          (description) =>
            description.system === "all" ||
            description.system
              .split("/")
              .some((tag) => tag.trim().toLowerCase() === "gf")
        )
      )
    ).toBe(true);
    expect(
      Object.values(filteredSpells).every((entry) =>
        entry.description.some(
          (description) =>
            description.system === "all" ||
            description.system
              .split("/")
              .some((tag) => tag.trim().toLowerCase() === "aof")
        )
      )
    ).toBe(true);
  });

  it("includes the missing AOFS translations and faction data", () => {
    const rules = getCommonRulesDictionary("AOFS");
    const spells = getCommonSpellsDictionary("AOFS");
    const factions = getFactionData("AOFS");

    expect(rules.en.Courageous.title).toBe("Courageous");
    expect(rules.fr.Courageous.title).toBe("Courageux");
    expect(spells.en["Clan Spirit"].description[0].cost).toBe(3);
    expect(spells.fr["Clan Spirit"].title).toBe("Esprit du Clan");
    expect(factions.en.some((entry) => entry.armyName === "Beastmen")).toBe(true);
    expect(factions.en.some((entry) => entry.armyName === "Brute Clans")).toBe(true);
  });

  it("serves the reviewed GF 3.6.0 rules, spells and faction variants", () => {
    const rules = getCommonRulesDictionary("GF");
    const spells = getCommonSpellsDictionary("GF");
    const factions = getFactionData("GF");

    expect(rules.en["Hive Bond"].description[0].text).toContain(
      "hasn't activated yet or activated but didn't move during its activation"
    );
    expect(rules.fr["Hive Bond"].description[0].text).toContain(
      "ne s'est pas encore activée ou s'est activée sans se déplacer"
    );
    expect(rules.en.Defense.description[0].text).toBe(
      "Counts as having Defense X+."
    );
    expect(rules.fr.Defense.description[0].text).toBe(
      "Cette figurine compte comme ayant une Défense X+."
    );
    expect(rules.en.Precise.description[0].text).toBe(
      "Gets +1 to hit rolls when attacking."
    );
    expect(rules.fr.Precise.description[0].text).toBe(
      "Obtient +1 aux jets de touche lors d'une attaque."
    );
    expect(rules.en["Brutal Gunner"].description[0].text).toContain(
      "shoots the closest valid target"
    );
    expect(rules.fr["Brutal Gunner"].title).toBe("Tireur brutal");
    expect(rules.fr["Enhanced Brutal Gunner"].title).toBe(
      "Tireur brutal amélioré"
    );
    expect(rules.en["Anti-Cover"].description[0].text).toBe(
      "This weapon ignores Cover."
    );
    expect(rules.fr["Anti-Cover"].description[0].text).toBe(
      "Cette arme ignore le couvert."
    );
    expect(spells.en["Deceleration Rune"].description[0].cost).toBe(1);

    const deepHypnosis = pickTranslationDescription(
      spells.en["Deep Hypnosis"].description,
      "GF"
    );
    expect(deepHypnosis?.text).toContain(
      "Each unit may only be moved once per round in this way."
    );

    const battleBrothersAmmo = pickTranslationDescription(
      spells.en["Blessed Ammo"].description,
      "GF",
      "Battle Brothers"
    );
    const watchBrothersAmmo = pickTranslationDescription(
      spells.en["Blessed Ammo"].description,
      "GF",
      "Watch Brothers"
    );
    expect(battleBrothersAmmo?.text).toContain("Shred");
    expect(watchBrothersAmmo?.text).toContain("Enhanced Watchborn");

    for (const armyName of [
      "Daemons of Change",
      "Daemons of Lust",
      "Daemons of Plague",
      "Daemons of War",
      "Saurian Starhosts",
      "Voidspace Stalkers",
    ]) {
      expect(
        factions.en.some((entry) => entry.armyName === armyName),
        armyName
      ).toBe(true);
    }
  });

  it("serves the revised GFF rules and spell descriptions", () => {
    const rules = getCommonRulesDictionary("GFF");
    const spells = getCommonSpellsDictionary();

    expect(rules.en["Safety Gear"].description[0].text).toContain(
      "hasn't activated yet or activated but didn't move during its activation"
    );
    expect(rules.fr["Safety Gear"].description[0].text).toContain(
      "ne s'est pas encore activée ou s'est activée sans se déplacer"
    );
    expect(rules.en.Defense.description[0].text).toBe(
      "Counts as having Defense X+."
    );

    for (const name of ["Wave of Discord", "Psychic Onslaught"]) {
      expect(pickTranslationDescription(spells.en[name].description, "GFF")?.text).toBe(
        'Pick one enemy unit within 6", which takes 3 hits with AP (1) and Reap.'
      );
      expect(pickTranslationDescription(spells.fr[name].description, "GFF")?.text).toBe(
        'Choisissez une unité ennemie à moins de 6", qui subit 3 coups avec PA (1) et Fauchage.'
      );
      expect(pickTranslationDescription(spells.en[name].description, "GF")?.text).toContain(
        "Roll as many dice as hits"
      );
    }
  });

  it.each(["AOF", "AOFR", "AOFS"])("serves the revised %s descriptions", (system) => {
    const rules = getCommonRulesDictionary(system);
    const spells = getCommonSpellsDictionary(system);

    expect(rules.en.Precise.description[0].text).toBe(
      "Gets +1 to hit rolls when attacking."
    );
    expect(rules.fr["Angelic Blessing"].description[0].text).toContain(
      "ne s'est pas encore activée ou s'est activée sans se déplacer"
    );
    expect(spells.fr["Reaping Terror"].description[0].text).toBe(
      'Choisissez une unité ennemie à moins de 6", qui subit 3 coups avec PA (1) et Fauchage.'
    );
  });

  it("selects Rapid Putrefaction by faction in AOFR", () => {
    const spells = getCommonSpellsDictionary("AOFR");
    const en = spells.en["Rapid Putrefaction"].description;
    const fr = spells.fr["Rapid Putrefaction"].description;

    for (const faction of ["Daemons of Plague", "Rift Daemons of Plague"]) {
      expect(pickTranslationDescription(en, "AOFR", faction)?.text).toBe(
        'Pick one enemy unit within 12" in line of sight in any direction, which takes 3 hits with Decimate.'
      );
      expect(pickTranslationDescription(fr, "AOFR", faction)?.text).toContain(
        "subit 3 touches avec Décimation."
      );
    }

    for (const faction of [undefined, "Plague Disciples", "Giant Tribes Plague Disciples"]) {
      expect(pickTranslationDescription(en, "AOFR", faction)?.text).toContain(
        "takes 2 hits with AP (1) and Decimate."
      );
      expect(pickTranslationDescription(fr, "AOFR", faction)?.text).toContain(
        "subit 2 touches avec PA (1) et Décimation."
      );
    }
  });

  it("includes complete lore translations for the new GFF and AOFR factions", () => {
    const factions = getFactionData();
    const expectedFactions = [
      ["GFF", "Badland Nomads"],
      ["GFF", "Berserker Clans"],
      ["GFF", "Brute Coalitions"],
      ["GFF", "City Runners"],
      ["GFF", "Gangs of New Eden"],
      ["GFF", "Mega-Corps"],
      ["GFF", "Psycho Cults"],
      ["GFF", "Security Forces"],
      ["GFF", "Shadow Leagues"],
      ["GFF", "Shortling Federations"],
      ["GFF", "Worker Unions"],
      ["GFF", "Wormhole Daemons"],
      ["AOFR", "Giant Tribes Change Disciples"],
      ["AOFR", "Giant Tribes Lust Disciples"],
      ["AOFR", "Giant Tribes Plague Disciples"],
      ["AOFR", "Giant Tribes War Disciples"],
      ["AOFR", "Rift Daemons"],
    ];

    for (const [systemCode, armyName] of expectedFactions) {
      const index = factions.en.findIndex(
        (entry) => entry.systemCode === systemCode && entry.armyName === armyName
      );
      expect(index, `${systemCode}/${armyName}`).toBeGreaterThanOrEqual(0);
      expect(factions.en[index].introduction.trim()).not.toBe("");
      expect(factions.en[index].backgroundStory.trim()).not.toBe("");
      expect(factions.fr[index].introduction.trim()).not.toBe("");
      expect(factions.fr[index].backgroundStory.trim()).not.toBe("");
    }
  });

  it("keeps distinct AOFS rule and spell descriptions", () => {
    const rules = getCommonRulesDictionary("AOFS");
    const spells = getCommonSpellsDictionary("AOFS");
    const allRules = getCommonRulesDictionary();
    const allSpells = getCommonSpellsDictionary();

    const ambushAuraEn = rules.en["Ambush Aura"].description.find(
      (description) => description.system === "AOFS"
    );
    const ambushAuraFr = rules.fr["Ambush Aura"].description.find(
      (description) => description.system === "AOFS"
    );
    const surgeOfPowerEn = spells.en["Surge of Power"].description.find(
      (description) => description.system === "AOFS"
    );
    const surgeOfPowerFr = spells.fr["Surge of Power"].description.find(
      (description) => description.system === "AOFS"
    );

    expect(ambushAuraEn?.text).toContain("up to 2 friendly units");
    expect(ambushAuraFr?.text).toContain("jusqu'à 2 unités amies");
    expect(surgeOfPowerEn?.text).toContain("up to two friendly units");
    expect(surgeOfPowerFr?.text).toContain("jusqu'à deux unités amies");

    expect(
      Object.values(allRules.en).filter((entry) =>
        entry.description.some((description) => description.system === "AOFS")
      )
    ).toHaveLength(389);
    expect(
      Object.values(allSpells.en).filter((entry) =>
        entry.description.some((description) => description.system === "AOFS")
      )
    ).toHaveLength(244);
  });

  it("selects ambiguous AOFS spells by faction", () => {
    const spells = getCommonSpellsDictionary("AOFS");

    const kingdomBolt = pickTranslationDescription(
      spells.en["Lightning Bolt"].description,
      "AOFS",
      "Kingdom of Angels"
    );
    const wardensBolt = pickTranslationDescription(
      spells.en["Lightning Bolt"].description,
      "aofs",
      "eternal wardens"
    );
    const dragonWind = pickTranslationDescription(
      spells.en["Spirit Wind"].description,
      "AOFS",
      "Dragon Empire"
    );
    const shortlingWind = pickTranslationDescription(
      spells.en["Spirit Wind"].description,
      "AOFS",
      "Shortling Alliances"
    );
    const humanFireBall = pickTranslationDescription(
      spells.fr["Fire Ball"].description,
      "AOFS",
      "Human Empire"
    );
    const mercenaryFireBall = pickTranslationDescription(
      spells.fr["Fire Ball"].description,
      "AOFS",
      "Mercenaries"
    );
    const humanAura = pickTranslationDescription(
      spells.fr["Aura of Heroism"].description,
      "AOFS",
      "Human Empire"
    );
    const mercenaryAura = pickTranslationDescription(
      spells.fr["Aura of Heroism"].description,
      "AOFS",
      "Mercenaries"
    );

    expect(kingdomBolt?.cost).toBe(3);
    expect(kingdomBolt?.text).toContain("Shatter");
    expect(wardensBolt?.cost).toBe(3);
    expect(wardensBolt?.text).toContain("Shred");
    expect(dragonWind?.cost).toBe(1);
    expect(dragonWind?.text).toContain("Rapid Rush");
    expect(shortlingWind?.cost).toBe(2);
    expect(shortlingWind?.text).toContain("up to two friendly units");
    expect(humanFireBall?.text).toContain("Fracture");
    expect(mercenaryFireBall?.text).toContain("Surcharge");
    expect(humanAura?.text).toContain("Maintien de la ligne amélioré");
    expect(mercenaryAura?.text).toContain("+1 aux jets de moral");
  });
});
