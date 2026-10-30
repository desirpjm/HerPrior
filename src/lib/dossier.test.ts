import { DOSSIERS, type Dossier, pickCondition } from "./dossier";

describe("pickCondition", () => {
  it("routes the endometriosis narrative to the Endometriosis dossier (N80.0)", () => {
    const narrative =
      "Every period I get cramps so bad I can't stand up, and painkillers barely help. It hurts during sex, and around my cycle I get bloating, nausea and painful bowel movements. This has been going on since I was a teenager.";
    expect(pickCondition(narrative)).toBe("endo");
    expect(DOSSIERS[pickCondition(narrative)].code).toBe("N80.0");
  });

  it("routes the POTS narrative to the POTS/Dysautonomia dossier (G90.A)", () => {
    const narrative =
      "When I stand up my heart races and I feel dizzy, like I'm about to faint. I'm exhausted all the time, showers make it worse, and I can't exercise without feeling awful for days.";
    expect(pickCondition(narrative)).toBe("pots");
    expect(DOSSIERS[pickCondition(narrative)].code).toBe("G90.A");
  });
});
