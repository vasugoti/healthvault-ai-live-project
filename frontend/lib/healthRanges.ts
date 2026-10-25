/**
 * Health Vault AI - Standard Health Metric Parameters & Clinical Guidelines Engine
 * Standard clinical reference ranges, risk zones (Safe, Moderate, Danger),
 * sudden shift detection, and actionable health guidance.
 */

export type HealthZone = "safe" | "moderate" | "danger";

export interface ZoneResult {
  zone: HealthZone;
  label: string;             // e.g. "Safe / Normal", "Moderate / Pre-stage", "Danger / Critical"
  badgeColor: string;        // Hex or CSS color
  bgColor: string;           // Background color
  borderColor: string;       // Border color
  textColor: string;         // Text color
  description: string;       // Concise explanation of current zone
  rangeText: string;         // Standard safe range text
  actionTip: string;         // Standard clinical guidance on what to do
  refLow?: number;
  refHigh?: number;
}

export interface SuddenChangeAlert {
  isSuddenChange: boolean;
  changeType: "spike" | "drop" | "zone_jump" | "none";
  diff: number;
  pctChange: number;
  previousValue: number;
  previousDate: string;
  message: string;
  urgency: "warning" | "critical" | "info";
}

interface MetricRule {
  names: string[];
  unitMatches: string[];
  safeMin?: number;
  safeMax?: number;
  modMin?: number;
  modMax?: number;
  rangeText: string;
  evaluate: (value: number) => {
    zone: HealthZone;
    label: string;
    description: string;
    actionTip: string;
  };
}

const STANDARD_RULES: MetricRule[] = [
  // 1. Fasting Blood Glucose
  {
    names: ["fasting blood glucose", "fasting glucose", "fasting blood sugar", "fbs"],
    unitMatches: ["mg/dl", "mg/100ml"],
    safeMin: 70,
    safeMax: 99,
    rangeText: "70 – 99 mg/dL",
    evaluate: (val) => {
      if (val >= 70 && val <= 99) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Normal fasting blood sugar levels.",
          actionTip: "Excellent fasting glucose. Maintain your balanced diet, hydration, and regular active routine.",
        };
      } else if (val >= 100 && val <= 125) {
        return {
          zone: "moderate",
          label: "Moderate / Pre-Diabetes",
          description: "Impaired fasting glucose (Prediabetes zone).",
          actionTip: "Prediabetes range (100–125 mg/dL). Reduce refined sugars and processed carbs, increase daily walking (30 mins), and re-check in 1 to 3 months.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / High Risk",
          description: val < 70 ? "Hypoglycemia (Low Blood Sugar)." : "Elevated Fasting Glucose (Diabetes threshold).",
          actionTip: val < 70
            ? "Low blood sugar (<70 mg/dL). Consume 15g fast-acting carbs (fruit juice or glucose tablets) and re-check in 15 mins. Consult your physician."
            : "Elevated fasting sugar (≥126 mg/dL). Schedule a clinical evaluation with your doctor to confirm with an HbA1c test.",
        };
      }
    },
  },

  // 2. Post Prandial Blood Glucose
  {
    names: ["post prandial glucose", "post prandial blood sugar", "ppbs", "postprandial glucose", "2hr post glucose"],
    unitMatches: ["mg/dl", "mg/100ml"],
    safeMax: 139,
    rangeText: "< 140 mg/dL",
    evaluate: (val) => {
      if (val < 140) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Normal post-meal sugar response.",
          actionTip: "Healthy sugar handling after meals. Continue eating fiber-rich whole foods.",
        };
      } else if (val >= 140 && val <= 199) {
        return {
          zone: "moderate",
          label: "Moderate / Pre-Diabetes",
          description: "Impaired Glucose Tolerance.",
          actionTip: "Pre-diabetic post-meal response (140–199 mg/dL). Limit post-meal carb portions and take a 15-minute light walk after lunch and dinner.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / Critical",
          description: "High Post-Meal Blood Sugar.",
          actionTip: "High post-meal glucose (≥200 mg/dL). Consult your healthcare provider or endocrinologist for targeted medical management.",
        };
      }
    },
  },

  // 3. HbA1c
  {
    names: ["hba1c", "glycated hemoglobin", "hemoglobin a1c", "a1c"],
    unitMatches: ["%"],
    safeMax: 5.6,
    rangeText: "< 5.7 %",
    evaluate: (val) => {
      if (val < 5.7) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Normal 3-month average glucose control.",
          actionTip: "Optimal 3-month glycemic control. Keep up your current healthy lifestyle habits.",
        };
      } else if (val >= 5.7 && val <= 6.4) {
        return {
          zone: "moderate",
          label: "Moderate / Pre-Diabetes",
          description: "Increased risk of developing diabetes.",
          actionTip: "Prediabetes range (5.7–6.4%). Focus on body weight management, aerobic exercise, and dietary fiber intake.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / Diabetic Range",
          description: "Diabetic glycemic average level.",
          actionTip: "HbA1c is 6.5% or higher. Seek physician guidance to initiate or adjust your diabetes care plan.",
        };
      }
    },
  },

  // 4. Systolic Blood Pressure
  {
    names: ["systolic blood pressure", "systolic bp", "systolic"],
    unitMatches: ["mmhg"],
    safeMin: 90,
    safeMax: 119,
    rangeText: "90 – 119 mmHg",
    evaluate: (val) => {
      if (val >= 90 && val <= 119) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Optimal systolic blood pressure.",
          actionTip: "Optimal blood pressure. Maintain low dietary sodium and regular exercise.",
        };
      } else if (val >= 120 && val <= 139) {
        return {
          zone: "moderate",
          label: "Moderate / Elevated (Stage 1)",
          description: "Elevated Systolic Pressure / Stage 1 Pre-Hypertension.",
          actionTip: "Elevated systolic pressure (120–139 mmHg). Limit sodium intake (<2,000 mg/day), manage stress, and check weekly.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / High Risk",
          description: val < 90 ? "Hypotension (Low BP)." : "Stage 2 Hypertension or Hypertensive Crisis.",
          actionTip: val < 90
            ? "Low blood pressure (<90 mmHg). Stay hydrated, avoid sudden standing up, and consult a doctor if dizzy."
            : "High BP (≥140 mmHg). Consult your physician. If ≥180 mmHg with headache or chest pain, seek immediate emergency care.",
        };
      }
    },
  },

  // 5. Diastolic Blood Pressure
  {
    names: ["diastolic blood pressure", "diastolic bp", "diastolic"],
    unitMatches: ["mmhg"],
    safeMin: 60,
    safeMax: 79,
    rangeText: "60 – 79 mmHg",
    evaluate: (val) => {
      if (val >= 60 && val <= 79) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Normal resting diastolic pressure.",
          actionTip: "Normal diastolic pressure. Continue healthy dietary and activity patterns.",
        };
      } else if (val >= 80 && val <= 89) {
        return {
          zone: "moderate",
          label: "Moderate / Stage 1",
          description: "Stage 1 Diastolic Hypertension.",
          actionTip: "Stage 1 elevated diastolic pressure (80–89 mmHg). Practise relaxation techniques, limit caffeine and alcohol.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / High Risk",
          description: val < 60 ? "Low Diastolic Pressure." : "Stage 2 Diastolic Hypertension.",
          actionTip: "High diastolic pressure (≥90 mmHg). Schedule a clinical evaluation with your primary care provider.",
        };
      }
    },
  },

  // 6. Heart Rate / Pulse
  {
    names: ["heart rate", "pulse", "pulse rate", "resting heart rate"],
    unitMatches: ["bpm"],
    safeMin: 60,
    safeMax: 100,
    rangeText: "60 – 100 bpm",
    evaluate: (val) => {
      if (val >= 60 && val <= 100) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Normal resting heart rate.",
          actionTip: "Healthy resting pulse rate. Maintain cardio health through regular aerobic activity.",
        };
      } else if ((val >= 50 && val < 60) || (val > 100 && val <= 110)) {
        return {
          zone: "moderate",
          label: "Moderate / Borderline",
          description: val < 60 ? "Mild Bradycardia (Low pulse)." : "Mild Tachycardia (Elevated pulse).",
          actionTip: val < 60
            ? "Mildly low resting pulse (50–59 bpm). Normal for trained athletes. Ensure adequate hydration."
            : "Slightly elevated pulse (101–110 bpm). Check for dehydration, stress, or high caffeine intake.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / Alert",
          description: val < 50 ? "Severe Bradycardia." : "Tachycardia (>110 bpm).",
          actionTip: "Resting pulse out of safe boundaries (<50 or >110 bpm). Consult a medical provider if accompanied by dizziness or fatigue.",
        };
      }
    },
  },

  // 7. Total Cholesterol
  {
    names: ["total cholesterol", "cholesterol total", "serum cholesterol"],
    unitMatches: ["mg/dl"],
    safeMax: 199,
    rangeText: "< 200 mg/dL",
    evaluate: (val) => {
      if (val < 200) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Desirable total cholesterol level.",
          actionTip: "Desirable lipid profile. Maintain Mediterranean-style diet high in soluble fiber and omega-3s.",
        };
      } else if (val >= 200 && val <= 239) {
        return {
          zone: "moderate",
          label: "Moderate / Borderline High",
          description: "Borderline elevated cholesterol.",
          actionTip: "Borderline high total cholesterol (200–239 mg/dL). Reduce dietary saturated fats, avoid trans fats, and increase oats/flaxseed intake.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / High Cholesterol",
          description: "High total cholesterol level.",
          actionTip: "High total cholesterol (≥240 mg/dL). Consult doctor for a full lipid panel evaluation and cardiac risk assessment.",
        };
      }
    },
  },

  // 8. LDL Cholesterol
  {
    names: ["ldl cholesterol", "ldl", "ldl-c", "bad cholesterol"],
    unitMatches: ["mg/dl"],
    safeMax: 99,
    rangeText: "< 100 mg/dL",
    evaluate: (val) => {
      if (val < 100) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Optimal LDL level.",
          actionTip: "Optimal LDL cholesterol. Protects against plaque build-up in arteries.",
        };
      } else if (val >= 100 && val <= 159) {
        return {
          zone: "moderate",
          label: "Moderate / Above Optimal",
          description: "Near optimal / Borderline high LDL.",
          actionTip: "Above optimal LDL (100–159 mg/dL). Replace saturated fats with healthy fats (olive oil, avocados, nuts).",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / High Risk",
          description: "High LDL Cholesterol.",
          actionTip: "High LDL level (≥160 mg/dL). Seek medical advice to reduce cardiovascular disease risk.",
        };
      }
    },
  },

  // 9. HDL Cholesterol
  {
    names: ["hdl cholesterol", "hdl", "hdl-c", "good cholesterol"],
    unitMatches: ["mg/dl"],
    safeMin: 50,
    rangeText: "> 50 mg/dL",
    evaluate: (val) => {
      if (val >= 50) {
        return {
          zone: "safe",
          label: "Safe / Protective",
          description: "Protective HDL level.",
          actionTip: "Good protective HDL cholesterol level.",
        };
      } else if (val >= 40 && val <= 49) {
        return {
          zone: "moderate",
          label: "Moderate / Acceptable",
          description: "Acceptable but room for improvement.",
          actionTip: "Acceptable HDL (40–49 mg/dL). Regular aerobic cardio exercise helps boost good HDL.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / Low HDL",
          description: "Low HDL (Cardiovascular risk factor).",
          actionTip: "Low HDL level (<40 mg/dL). Increase physical activity, quit smoking if applicable, and consume healthy unsaturated fats.",
        };
      }
    },
  },

  // 10. Triglycerides
  {
    names: ["triglycerides", "triglyceride", "tg"],
    unitMatches: ["mg/dl"],
    safeMax: 149,
    rangeText: "< 150 mg/dL",
    evaluate: (val) => {
      if (val < 150) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Normal triglyceride level.",
          actionTip: "Normal triglycerides. Keep simple sugars and alcohol intake low.",
        };
      } else if (val >= 150 && val <= 199) {
        return {
          zone: "moderate",
          label: "Moderate / Borderline High",
          description: "Borderline elevated triglycerides.",
          actionTip: "Borderline high (150–199 mg/dL). Eliminate sweet beverages, limit alcohol, and increase physical activity.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / High",
          description: "High triglyceride concentration.",
          actionTip: "High triglycerides (≥200 mg/dL). Consult physician to mitigate risk of metabolic syndrome and liver fat accumulation.",
        };
      }
    },
  },

  // 11. TSH
  {
    names: ["tsh", "thyroid stimulating hormone", "tsh ultra"],
    unitMatches: ["uiuml", "uu/ml", "miu/l"],
    safeMin: 0.4,
    safeMax: 4.0,
    rangeText: "0.4 – 4.0 uIU/mL",
    evaluate: (val) => {
      if (val >= 0.4 && val <= 4.0) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Normal thyroid function.",
          actionTip: "Thyroid function within normal clinical parameters.",
        };
      } else if ((val >= 4.1 && val <= 10.0) || (val >= 0.1 && val < 0.4)) {
        return {
          zone: "moderate",
          label: "Moderate / Borderline",
          description: val > 4.0 ? "Subclinical Hypothyroidism." : "Subclinical Hyperthyroidism.",
          actionTip: "Subclinical thyroid variation (0.1–0.4 or 4.1–10 uIU/mL). Schedule follow-up panel with Free T3 & Free T4.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / Clinical Abnormality",
          description: val > 10.0 ? "Hypothyroidism Range." : "Hyperthyroidism Range.",
          actionTip: "Abnormal TSH level (<0.1 or >10.0 uIU/mL). Consult an endocrinologist for hormone evaluation.",
        };
      }
    },
  },

  // 12. Vitamin D
  {
    names: ["vitamin d", "25-hydroxy vitamin d", "vit d", "25-oh vitamin d"],
    unitMatches: ["ng/ml"],
    safeMin: 30,
    safeMax: 100,
    rangeText: "30 – 100 ng/mL",
    evaluate: (val) => {
      if (val >= 30 && val <= 100) {
        return {
          zone: "safe",
          label: "Safe / Sufficient",
          description: "Sufficient Vitamin D levels.",
          actionTip: "Optimal Vitamin D level. Supports bone mineral density and immune resilience.",
        };
      } else if (val >= 20 && val < 30) {
        return {
          zone: "moderate",
          label: "Moderate / Insufficiency",
          description: "Vitamin D Insufficiency.",
          actionTip: "Vitamin D insufficiency (20–29 ng/mL). Get 15 mins morning sunlight and consider daily Vitamin D3 dietary supplement (1,000–2,000 IU).",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / Deficiency",
          description: val < 20 ? "Vitamin D Deficiency." : "Excessive Vitamin D.",
          actionTip: val < 20
            ? "Vitamin D deficiency (<20 ng/mL). Consult doctor for therapeutic high-dose Vitamin D3 prescription."
            : "Excessive Vitamin D level (>100 ng/mL). Pause supplements and consult doctor.",
        };
      }
    },
  },

  // 13. Vitamin B12
  {
    names: ["vitamin b12", "b12", "cobalamin"],
    unitMatches: ["pg/ml"],
    safeMin: 300,
    rangeText: "> 300 pg/mL",
    evaluate: (val) => {
      if (val >= 300) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Normal Vitamin B12 level.",
          actionTip: "Sufficient Vitamin B12 for nerve function and red blood cell production.",
        };
      } else if (val >= 200 && val < 300) {
        return {
          zone: "moderate",
          label: "Moderate / Borderline Low",
          description: "Borderline low B12 level.",
          actionTip: "Borderline low B12 (200–300 pg/mL). Increase B12 intake (dairy, eggs, fortified foods) or oral supplementation.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / Deficiency",
          description: "Vitamin B12 Deficiency.",
          actionTip: "Vitamin B12 deficiency (<200 pg/mL). Consult healthcare provider to test for megaloblastic anemia or neuropathy.",
        };
      }
    },
  },

  // 14. Hemoglobin
  {
    names: ["hemoglobin", "hb", "haemoglobin"],
    unitMatches: ["g/dl", "gm/dl"],
    safeMin: 12.0,
    safeMax: 17.5,
    rangeText: "12.0 – 17.5 g/dL",
    evaluate: (val) => {
      if (val >= 12.0 && val <= 17.5) {
        return {
          zone: "safe",
          label: "Safe / Normal",
          description: "Normal hemoglobin concentration.",
          actionTip: "Normal oxygen-carrying capacity of blood.",
        };
      } else if (val >= 10.0 && val < 12.0) {
        return {
          zone: "moderate",
          label: "Moderate / Mild Anemia",
          description: "Mildly low hemoglobin.",
          actionTip: "Mildly low hemoglobin (10.0–11.9 g/dL). Include iron-rich foods (spinach, lentils, raisins, lean meat) paired with Vitamin C.",
        };
      } else {
        return {
          zone: "danger",
          label: "Danger / Anemia Risk",
          description: val < 10.0 ? "Moderate-to-Severe Anemia." : "High Hemoglobin (Polycythemia).",
          actionTip: "Low hemoglobin (<10 g/dL). Consult physician for an iron profile (ferritin, TIBC) evaluation.",
        };
      }
    },
  },
];

/**
 * Main helper to evaluate any health metric value into Safe, Moderate, or Danger zones.
 */
export function getMetricZoneInfo(
  metricName: string,
  value: number,
  unit?: string,
  refLow?: number | null,
  refHigh?: number | null
): ZoneResult {
  const normName = metricName.trim().toLowerCase();
  const normUnit = (unit || "").trim().toLowerCase();

  // 1. Try matching predefined standard clinical rules first
  for (const rule of STANDARD_RULES) {
    const nameMatch = rule.names.some((n) => normName.includes(n) || n.includes(normName));
    if (nameMatch) {
      const evalRes = rule.evaluate(value);
      return {
        zone: evalRes.zone,
        label: evalRes.label,
        description: evalRes.description,
        actionTip: evalRes.actionTip,
        rangeText: rule.rangeText,
        badgeColor: evalRes.zone === "safe" ? "#10b981" : evalRes.zone === "moderate" ? "#f59e0b" : "#ef4444",
        bgColor: evalRes.zone === "safe" ? "#ecfdf5" : evalRes.zone === "moderate" ? "#fffbeb" : "#fef2f2",
        borderColor: evalRes.zone === "safe" ? "#a7f3d0" : evalRes.zone === "moderate" ? "#fde68a" : "#fecaca",
        textColor: evalRes.zone === "safe" ? "#065f46" : evalRes.zone === "moderate" ? "#92400e" : "#991b1b",
        refLow: rule.safeMin,
        refHigh: rule.safeMax,
      };
    }
  }

  // 2. Fallback to custom report reference ranges if provided
  if (refLow !== null && refLow !== undefined && refHigh !== null && refHigh !== undefined && refHigh > refLow) {
    const rangeText = `${refLow} – ${refHigh} ${unit || ""}`;
    if (value >= refLow && value <= refHigh) {
      return {
        zone: "safe",
        label: "Safe / Normal",
        description: "Within lab reference range.",
        actionTip: `Reading is within standard lab reference boundaries (${rangeText}).`,
        rangeText,
        badgeColor: "#10b981", bgColor: "#ecfdf5", borderColor: "#a7f3d0", textColor: "#065f46",
        refLow, refHigh,
      };
    } else {
      const devPct = value < refLow
        ? ((refLow - value) / refLow) * 100
        : ((value - refHigh) / refHigh) * 100;

      const isDanger = devPct > 20;
      const zone: HealthZone = isDanger ? "danger" : "moderate";

      return {
        zone,
        label: isDanger ? "Danger / Out of Range" : "Moderate / Borderline",
        description: value < refLow ? `Below normal (${devPct.toFixed(0)}% lower).` : `Above normal (${devPct.toFixed(0)}% higher).`,
        actionTip: isDanger
          ? `Value is significantly out of lab bounds (${rangeText}). Consult your doctor.`
          : `Slightly outside typical lab bounds (${rangeText}). Monitor and retest as advised by physician.`,
        rangeText,
        badgeColor: isDanger ? "#ef4444" : "#f59e0b",
        bgColor: isDanger ? "#fef2f2" : "#fffbeb",
        borderColor: isDanger ? "#fecaca" : "#fde68a",
        textColor: isDanger ? "#991b1b" : "#92400e",
        refLow, refHigh,
      };
    }
  }

  // 3. Generic default if no range available
  return {
    zone: "safe",
    label: "Recorded Reading",
    description: "Standard health measurement.",
    actionTip: "Keep track of your health readings over time to observe personal baseline trends.",
    rangeText: "Standard range not defined",
    badgeColor: "#3b82f6", bgColor: "#eff6ff", borderColor: "#bfdbfe", textColor: "#1e40af",
  };
}

/**
 * Sudden Change & Limit Violation Detector
 * Analyzes consecutive readings to detect rapid spikes, sudden drops, or zone jumps.
 */
export function detectSuddenChange(
  currentValue: number,
  previousValue: number | null,
  previousDateStr: string | null,
  currentZone: HealthZone,
  previousZone?: HealthZone | null,
  unit?: string
): SuddenChangeAlert {
  if (previousValue === null || previousValue === undefined) {
    return {
      isSuddenChange: false,
      changeType: "none",
      diff: 0,
      pctChange: 0,
      previousValue: 0,
      previousDate: "",
      message: "",
      urgency: "info",
    };
  }

  const diff = currentValue - previousValue;
  const pctChange = previousValue !== 0 ? (diff / previousValue) * 100 : 0;
  const absPct = Math.abs(pctChange);

  // 1. Zone jump (Safe -> Danger or Moderate -> Danger)
  if (currentZone === "danger" && previousZone && previousZone !== "danger") {
    return {
      isSuddenChange: true,
      changeType: diff > 0 ? "spike" : "drop",
      diff,
      pctChange,
      previousValue,
      previousDate: previousDateStr || "previous test",
      message: `⚡ Critical Alert: Your reading entered the Danger zone (Shifted by ${diff > 0 ? "+" : ""}${diff.toFixed(1)} ${unit || ""}, ${absPct.toFixed(1)}%) compared to ${previousDateStr || "last reading"}.`,
      urgency: "critical",
    };
  }

  // 2. Rapid Jump (> 15% shift)
  if (absPct >= 15 && Math.abs(diff) >= 5) {
    const isSpike = diff > 0;
    return {
      isSuddenChange: true,
      changeType: isSpike ? "spike" : "drop",
      diff,
      pctChange,
      previousValue,
      previousDate: previousDateStr || "previous test",
      message: `⚠️ Sudden Change Detected: Reading ${isSpike ? "spiked higher" : "dropped lower"} by ${Math.abs(diff).toFixed(1)} ${unit || ""} (${absPct.toFixed(1)}%) from ${previousDateStr || "last test"}.`,
      urgency: currentZone === "danger" ? "critical" : "warning",
    };
  }

  return {
    isSuddenChange: false,
    changeType: "none",
    diff,
    pctChange,
    previousValue,
    previousDate: previousDateStr || "",
    message: "",
    urgency: "info",
  };
}
