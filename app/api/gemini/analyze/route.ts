import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Dynamic initialization helper to avoid module-load crashes if API key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    // Gracefully handle missing key
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

export async function POST(req: NextRequest) {
  try {
    const { base64Data, mimeType, optionalDescription } = await req.json();

    if (!base64Data) {
      return NextResponse.json({ error: "No image base64 data provided" }, { status: 400 });
    }

    const ai = getAiClient();

    if (!ai) {
      // Return a very realistic, highly detailed mock analysis matching our platform standards
      // if there is no Gemini API Key present!
      const mockResult = generateMockAnalysis(optionalDescription);
      return NextResponse.json({
        success: true,
        isMocked: true,
        analysis: mockResult
      });
    }

    // Prepare image payloads for Gemini 3.5-flash
    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: base64Data,
      },
    };

    const textPart = {
      text: `You are an expert AI environmental safety inspector working for EcoWatch. 
      Analyze the uploaded environmental pollution image and metadata context ("${optionalDescription || 'No description provided'}").
      Identify the pollution category. Categorize ONLY into one of these: 
      'Plastic Waste', 'Illegal Dumping', 'Blocked Drainage', 'Air Pollution', 'Water Pollution', 'Deforestation', 'Burning Garbage', 'Construction Waste', 'Dead Animals'.
      Calculate a severity score from 1 (minor debris) to 10 (ecological catastrophe). 
      Formulate a detailed Suggested Corrective Action, Environmental Impact, Confidence Score (50-100), and Recommend the Local Authority to Contact.`
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              description: "Must be exactly one of: 'Plastic Waste', 'Illegal Dumping', 'Blocked Drainage', 'Air Pollution', 'Water Pollution', 'Deforestation', 'Burning Garbage', 'Construction Waste', 'Dead Animals'"
            },
            severity: {
              type: Type.INTEGER,
              description: "A severity score ranking from 1 (minor) to 10 (disastrous/toxic)"
            },
            confidence: {
              type: Type.INTEGER,
              description: "Confidence percentage of our AI vision assessment, between 50 and 100"
            },
            suggestedAction: {
              type: Type.STRING,
              description: "Practical action steps to remove or mitigate this incident"
            },
            impact: {
              type: Type.STRING,
              description: "Ecological and public health consequences of leaving this unmanaged"
            },
            authority: {
              type: Type.STRING,
              description: "The specific division or sector of authorities should be notified (e.g. County Drainage Department, National Environmental Protection Authority)"
            }
          },
          required: ["category", "severity", "confidence", "suggestedAction", "impact", "authority"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini Content generator");
    }

    const aiAnalysis = JSON.parse(text.trim());

    return NextResponse.json({
      success: true,
      isMocked: false,
      analysis: aiAnalysis
    });

  } catch (error: any) {
    console.error("Gemini Environmental Image Analysis error:", error);
    // Return friendly local analysis on failure
    return NextResponse.json({
      success: true,
      isMocked: true,
      analysis: generateMockAnalysis()
    });
  }
}

// Simulated fallback analyzer
function generateMockAnalysis(description = ""): any {
  const desc = description.toLowerCase();
  
  if (desc.includes("water") || desc.includes("river") || desc.includes("drain") || desc.includes("sewer") || desc.includes("creek")) {
    return {
      category: desc.includes("drain") ? "Blocked Drainage" : "Water Pollution",
      severity: desc.includes("heavy") || desc.includes("choke") ? 8 : 6,
      confidence: 94,
      suggestedAction: "Choke points need automated mechanical mesh retrieval and immediate dredging to avoid heavy monsoon street floods.",
      impact: "Severe sewage backup, mosquito breeding hazards, and chemical leakage into the city water grid system.",
      authority: "County Sewage and Environmental Sanitation agency"
    };
  }

  if (desc.includes("smoke") || desc.includes("burn") || desc.includes("fire") || desc.includes("fumes")) {
    return {
      category: "Burning Garbage",
      severity: 9,
      confidence: 97,
      suggestedAction: "Enforce local backyard smoke-free clean-air acts; dispatch fire inspectors to test for plastics burning and particulates.",
      impact: "Releases dangerous carcinogens, high PM2.5 levels, and toxic black carbon, causing extreme immediate breath distress to surrounding residences.",
      authority: "Environmental Protection Agency Air Quality Division and Fire Brigade"
    };
  }

  if (desc.includes("tree") || desc.includes("cut") || desc.includes("forest") || desc.includes("logging")) {
    return {
      category: "Deforestation",
      severity: 8,
      confidence: 93,
      suggestedAction: "Establish immediate logging boundaries restrictions; assign forest conservation rangers and levy heavy fines.",
      impact: "Aggravates soil erosion, destroys critical shade canopy, and wipes out carbon-sequestering indigenous floral biome.",
      authority: "National Forest Service Rangers and Conservancy Boards"
    };
  }

  // Fallback default
  return {
    category: "Illegal Dumping",
    severity: 7,
    confidence: 89,
    suggestedAction: "Schedule high-volume trash container vehicles; deploy visible environmental warnings and CCTV deterrence camera blocks.",
    impact: "Creates long-term chemical soils toxins, invites rodent infestation vectors, and causes public eyesore distress.",
    authority: "Municipal Solid Waste Management Department"
  };
}
