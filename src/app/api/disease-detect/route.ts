// ============================
// Disease Detection API Route
// Returns demo disease analysis
// Real analysis done client-side with TensorFlow.js
// ============================

import { NextResponse } from "next/server";
import { DISEASE_DATABASE } from "@/lib/soilKnowledge";
import type { DiseaseDetection, AffectedZone } from "@/types";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json() as {
      imageBase64?: string;
      plantType?: "rice" | "tree" | "general";
    };

    const { plantType = "general" } = body;

    // Filter diseases relevant to plant type
    const relevantDiseases = DISEASE_DATABASE.filter(d =>
      plantType === "rice"
        ? d.affectsPlants.some(p => p.toLowerCase().includes("rice"))
        : plantType === "tree"
        ? d.affectsPlants.some(p => !["Rice", "Wheat"].includes(p))
        : true
    );

    // Simulate detection result (real detection done client-side with loaded model)
    const numDetected = Math.floor(Math.random() * 2);
    const diseases = relevantDiseases.slice(0, numDetected).map(d => ({
      name: d.name,
      nameBn: d.nameBn,
      confidence: parseFloat((60 + Math.random() * 35).toFixed(1)),
      severity: d.severity,
      affectedArea: parseFloat((5 + Math.random() * 30).toFixed(1)),
      treatment: d.treatment,
      treatmentBn: d.treatmentBn,
      preventionTips: d.prevention,
      medicines: d.medicines,
    }));

    const affectedZones: AffectedZone[] = diseases.map((d, i) => ({
      x: 10 + i * 30 + Math.random() * 20,
      y: 10 + Math.random() * 40,
      width: 15 + Math.random() * 20,
      height: 10 + Math.random() * 15,
      disease: d.name,
      severity: d.severity,
    }));

    const healthyPct = diseases.length === 0 ? 95 + Math.random() * 5 : 100 - diseases.reduce((a, d) => a + d.affectedArea, 0);

    const result: DiseaseDetection = {
      detected: diseases.length > 0,
      diseases,
      healthyPercentage: Math.max(0, parseFloat(healthyPct.toFixed(1))),
      affectedZones,
      timestamp: new Date(),
    };

    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json({ success: false, error: "Detection failed" }, { status: 500 });
  }
}
