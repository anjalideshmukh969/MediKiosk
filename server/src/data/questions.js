// The questions the KIOSK asks the PATIENT. English + Hindi.
// NOTE: the medical wording should be reviewed by a doctor or your guide.
//
// type: text | single_choice | multi_choice | yes_no | number
// redFlag: true = an answer here can raise an emergency flag

const o = (code, en, hi) => ({ code, label: { en, hi } });
const YES_NO = [o("yes", "Yes", "हाँ"), o("no", "No", "नहीं")];
const NONE = o("none", "None", "कोई नहीं");

export const questions = [
  // ---- basic ----
  { id: "chief_complaint", section: "basic", type: "text",
    text: { en: "What is your main health problem?", hi: "आपकी मुख्य स्वास्थ्य समस्या क्या है?" } },
  { id: "duration", section: "basic", type: "single_choice",
    text: { en: "Since when do you have this problem?", hi: "यह समस्या कब से है?" },
    options: [o("lt_1d", "Less than 1 day", "1 दिन से कम"), o("d1_7", "1 to 7 days", "1 से 7 दिन"),
              o("w1_4", "1 to 4 weeks", "1 से 4 सप्ताह"), o("gt_1m", "More than 1 month", "1 महीने से अधिक")] },
  { id: "severity", section: "basic", type: "single_choice",
    text: { en: "How severe is it?", hi: "यह कितनी गंभीर है?" },
    options: [o("mild", "Mild", "हल्की"), o("moderate", "Moderate", "मध्यम"), o("severe", "Severe", "गंभीर")] },

  // ---- red-flag questions ----
  { id: "chest_pain_now", section: "emergency", type: "yes_no", redFlag: true,
    text: { en: "Do you have chest pain right now?", hi: "क्या अभी आपके सीने में दर्द है?" }, options: YES_NO },
  { id: "breathless", section: "emergency", type: "single_choice", redFlag: true,
    text: { en: "Do you have difficulty in breathing?", hi: "क्या आपको सांस लेने में तकलीफ है?" },
    options: [o("none", "No", "नहीं"), o("exertion", "Only when I walk or climb", "केवल चलने या सीढ़ियाँ चढ़ने पर"),
              o("rest", "Even while resting", "आराम करते समय भी")] },
  { id: "fainting", section: "emergency", type: "yes_no", redFlag: true,
    text: { en: "Have you fainted or nearly fainted recently?", hi: "क्या हाल ही में आपको बेहोशी आई या बेहोशी जैसा लगा?" }, options: YES_NO },
  { id: "bleeding", section: "emergency", type: "yes_no", redFlag: true,
    text: { en: "Are you bleeding heavily, or vomiting or coughing blood?", hi: "क्या आपको तेज़ रक्तस्राव है, या खून की उल्टी या खांसी में खून आ रहा है?" }, options: YES_NO },
  { id: "stroke_signs", section: "emergency", type: "yes_no", redFlag: true,
    text: { en: "Do you have sudden weakness in the face, arm or leg, or trouble speaking?", hi: "क्या अचानक चेहरे, हाथ या पैर में कमज़ोरी या बोलने में परेशानी हुई है?" }, options: YES_NO },

  // ---- history ----
  { id: "past_conditions", section: "history", type: "multi_choice",
    text: { en: "Do you have any of these conditions?", hi: "क्या आपको इनमें से कोई समस्या है?" },
    options: [o("diabetes", "Diabetes", "मधुमेह"), o("hypertension", "High blood pressure", "उच्च रक्तचाप"),
              o("asthma", "Asthma", "अस्थमा"), o("heart", "Heart disease", "हृदय रोग"),
              o("thyroid", "Thyroid problem", "थायरॉइड की समस्या"), NONE] },
  { id: "current_medicines", section: "history", type: "text",
    text: { en: "Which medicines do you take now? Write 'none' if no medicines.", hi: "आप अभी कौन सी दवाइयाँ लेते हैं? यदि नहीं, तो 'कोई नहीं' लिखें।" } },
  { id: "allergies", section: "history", type: "text",
    text: { en: "Do you have any allergies (medicine, food, dust)? Write 'none' if no.", hi: "क्या आपको किसी चीज़ से एलर्जी है (दवा, भोजन, धूल)? नहीं तो 'कोई नहीं' लिखें।" } },
  { id: "family_history", section: "history", type: "multi_choice",
    text: { en: "Does anyone in your family have these?", hi: "क्या आपके परिवार में किसी को ये समस्याएँ हैं?" },
    options: [o("diabetes", "Diabetes", "मधुमेह"), o("hypertension", "High blood pressure", "उच्च रक्तचाप"),
              o("heart", "Heart disease", "हृदय रोग"), o("cancer", "Cancer", "कैंसर"), NONE] },

  // ---- lifestyle and Ayurveda ----
  { id: "diet", section: "lifestyle", type: "single_choice",
    text: { en: "What is your diet?", hi: "आपका भोजन कैसा है?" },
    options: [o("veg", "Vegetarian", "शाकाहारी"), o("nonveg", "Non-vegetarian", "मांसाहारी"), o("mixed", "Both", "दोनों")] },
  { id: "sleep", section: "lifestyle", type: "single_choice",
    text: { en: "How is your sleep?", hi: "आपकी नींद कैसी है?" },
    options: [o("good", "Good", "अच्छी"), o("disturbed", "Disturbed", "बीच-बीच में टूटती है"), o("little", "Too little", "बहुत कम")] },
  { id: "appetite", section: "ayush", type: "single_choice",
    text: { en: "How is your appetite?", hi: "आपकी भूख कैसी है?" },
    options: [o("normal", "Normal", "सामान्य"), o("low", "Low", "कम"), o("high", "High", "ज़्यादा")] },
  { id: "digestion", section: "ayush", type: "single_choice",
    text: { en: "How is your digestion usually?", hi: "आपका पाचन आमतौर पर कैसा रहता है?" },
    options: [o("regular", "Regular", "नियमित"), o("constipation", "Constipation", "कब्ज़"),
              o("loose", "Loose motions", "दस्त"), o("acidity", "Acidity or burning", "एसिडिटी या जलन")] },
  { id: "body_temp", section: "ayush", type: "single_choice",
    text: { en: "In general, how does your body feel?", hi: "आमतौर पर आपका शरीर कैसा महसूस करता है?" },
    options: [o("cold", "I feel cold easily", "जल्दी ठंड लगती है"), o("hot", "I feel hot easily", "जल्दी गर्मी लगती है"),
              o("balanced", "Neither", "सामान्य")] },
];

export const getQuestion = (id) => questions.find((q) => q.id === id);

// Questions in one language, ready to send to the browser
export const localizeQuestions = (lang) => {
  const l = lang === "hi" ? "hi" : "en";
  return questions.map((q) => ({
    id: q.id,
    section: q.section,
    type: q.type,
    redFlag: !!q.redFlag,
    text: q.text[l],
    options: q.options?.map((op) => ({ code: op.code, label: op.label[l] })),
  }));
};

// Checks one answer against its question. Returns an error message, or null if fine.
export const checkAnswer = (q, value) => {
  const codes = q.options?.map((op) => op.code) ?? [];
  switch (q.type) {
    case "yes_no":
    case "single_choice":
      return typeof value === "string" && codes.includes(value) ? null : "Pick one of the given options";
    case "multi_choice":
      return Array.isArray(value) && value.length > 0 && value.every((v) => codes.includes(v))
        ? null : "Pick from the given options";
    case "number":
      return typeof value === "number" ? null : "A number is required";
    default: // text
      return typeof value === "string" && value.trim() ? null : "An answer is required";
  }
};

// Turns saved answers into the shape the AI service expects (docs/api-contract.md).
// Question and labels are English; free text stays in the patient's own language.
export const buildAiAnswers = (answers) =>
  answers
    .map((a) => {
      const q = getQuestion(a.questionId);
      if (!q) return null;
      const find = (code) => ({ code, label: q.options.find((op) => op.code === code)?.label.en ?? code });
      let answer = a.value;
      if (q.type === "yes_no" || q.type === "single_choice") answer = find(a.value);
      if (q.type === "multi_choice") answer = a.value.map(find);
      return { questionId: q.id, question: q.text.en, type: q.type, redFlagQuestion: !!q.redFlag, answer };
    })
    .filter(Boolean);
