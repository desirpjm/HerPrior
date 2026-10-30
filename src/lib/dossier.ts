export type ConditionKey = "endo" | "pots";

export type Dossier = {
  condition: string;
  code: string;
  match: number;
  delay: string;
  terms: string[];
  questions: string[];
};

export const DOSSIERS: Record<ConditionKey, Dossier> = {
  endo: {
    condition: "Endometriosis",
    code: "N80.0",
    match: 98,
    delay: "8.0",
    terms: ["Dysmenorrhea", "Pelvic Pain", "Dyspareunia", "Gastrointestinal Distress"],
    questions: [
      "Could my symptoms indicate deep infiltrating endometriosis?",
      "Would a transvaginal ultrasound or MRI by an endometriosis specialist be appropriate?",
      "Should we consider diagnostic laparoscopy?",
      "Could my bowel symptoms be related to endometrial lesions?",
    ],
  },
  pots: {
    condition: "POTS / Dysautonomia",
    code: "G90.A",
    match: 94,
    delay: "5.9",
    terms: ["Orthostatic Tachycardia", "Presyncope", "Exercise Intolerance", "Chronic Fatigue"],
    questions: [
      "Could we perform an active stand test or tilt table test?",
      "Should we check for hypermobility or autoimmune causes?",
      "Would increased salt and fluid intake be safe for me?",
      "Should I be referred to an autonomic specialist?",
    ],
  },
};

/** Counts how many condition keywords appear in the narrative; ties go to endo. */
export function pickCondition(narrative: string): ConditionKey {
  const t = narrative.toLowerCase();
  const score = (words: string[]) => words.reduce((n, w) => n + (t.includes(w) ? 1 : 0), 0);
  const endo = score(["period", "cramp", "sex", "intercourse", "bowel", "bloat", "nausea", "pelvic", "cycle", "menstrual"]);
  const pots = score(["dizzy", "dizz", "faint", "heart rac", "tachy", "lighthead", "standing up", "exercise", "showers"]);
  return pots > endo ? "pots" : "endo";
}
