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
  let optionalDescription = "";
  try {
    const { base64Data, mimeType, optionalDescription: parsedDescription } = await req.json();
    if (parsedDescription) {
      optionalDescription = parsedDescription;
    }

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
      text: `You are an expert AI environmental safety and conservation inspector working for EcoWatch. 
      Analyze the uploaded environmental pollution or conservation image and metadata context ("${optionalDescription || 'No description provided'}").
      Identify the category. Categorize ONLY into one of these: 
      Hazardous/Pollution: 'Plastic Waste', 'Illegal Dumping', 'Blocked Drainage', 'Air Pollution', 'Water Pollution', 'Deforestation', 'Burning Garbage', 'Construction Waste', 'Dead Animals'
      Conservation/Restoration: 'Tree Planting & Reforestation', 'Soil & Greenery Conservation', 'Cleanup & Waste Sorting', 'Water Management & Conservation', 'Community Composting & Organic Recycling'
      
      Calculate a score from 1 to 10:
      - For hazardous categories: this is a Severity Score (1 is minor debris, 10 is disaster).
      - For positive conservation categories: this is an Eco-Restoration Impact Score (1 is single flower seed, 10 is massive communal tree planting / forest restoration).
      
      Formulate a detailed Suggested Action (or nurturing instructions for conservation), Environmental Impact (positive feedback for conservation or distress consequence for hazards), Confidence Score (50-100), and Recommend the Local Authority/Conserving Body to partner with.`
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
              description: "Must be exactly one of: 'Plastic Waste', 'Illegal Dumping', 'Blocked Drainage', 'Air Pollution', 'Water Pollution', 'Deforestation', 'Burning Garbage', 'Construction Waste', 'Dead Animals', 'Tree Planting & Reforestation', 'Soil & Greenery Conservation', 'Cleanup & Waste Sorting', 'Water Management & Conservation', 'Community Composting & Organic Recycling'"
            },
            severity: {
              type: Type.INTEGER,
              description: "For hazards, severity level from 1 to 10. For conservation, positive impact or scale score from 1 to 10."
            },
            confidence: {
              type: Type.INTEGER,
              description: "Confidence percentage of our AI assessment, between 50 and 100"
            },
            suggestedAction: {
              type: Type.STRING,
              description: "Practical action steps to remove hazards OR nurturing/scaling steps to encourage and sustain the conservation effort"
            },
            impact: {
              type: Type.STRING,
              description: "Ecological consequences of the hazard OR the incredible positive biosphere benefits of this conservation activity"
            },
            authority: {
              type: Type.STRING,
              description: "The authority to notify for hazards, or the green trust/conservation group to register with for conservation"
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
      analysis: generateMockAnalysis(optionalDescription)
    });
  }
}

// Simulated fallback analyzer
function generateMockAnalysis(description = ""): any {
  const desc = description.toLowerCase();
  
  // Checking positive conservation keywords first to reward and support tree planting and green space conservation
  if (desc.includes("plant") || desc.includes("tree") || desc.includes("seedling") || desc.includes("afforest") || desc.includes("reforest") || desc.includes("canopy") || desc.includes("sapling") || desc.includes("forest conserving")) {
    return {
      category: "Tree Planting & Reforestation",
      severity: desc.includes("many") || desc.includes("hundred") || desc.includes("group") ? 10 : 8,
      confidence: 96,
      suggestedAction: "Nurture weekly with clean water; apply organic compost mulch around base. Encourage neighborhood planting drives to restore local avian habitats.",
      impact: "High carbon capture potential, cools regional urban heat islands, enriches groundwater tables, and restores native biodiversity.",
      authority: "National Forest Service, Tree-Growers Guild, and Green Belt Movement"
    };
  }

  if (desc.includes("compost") || desc.includes("mulch") || desc.includes("soil") || desc.includes("organic") || desc.includes("fertilizer") || desc.includes("garden")) {
    return {
      category: "Community Composting & Organic Recycling",
      severity: 8,
      confidence: 92,
      suggestedAction: "Maintain an optimal carbon-to-nitrogen ratio (browns and greens) and aerate the pile weekly to facilitate microbial growth.",
      impact: "Diverts organic kitchen garbage from high-methane landfills, captures soil nitrogen, and restores vital natural minerals without chemical fertilizers.",
      authority: "Urban Agrarian Trust, Waste Less Association"
    };
  }

  if (desc.includes("cleanup") || desc.includes("clean up") || desc.includes("beach") || desc.includes("swipe") || desc.includes("gather waste") || desc.includes("sort")) {
    return {
      category: "Cleanup & Waste Sorting",
      severity: 9,
      confidence: 95,
      suggestedAction: "Bag materials by recyclability index; route plastic polymers directly to municipal circular economy partners.",
      impact: "Immediate micro-plastics hazard reduction for sea-birds and local marine feeders; restores shoreline recreational values.",
      authority: "Marine Ecology Shield and Local Circular Economy Hubs"
    };
  }

  if (desc.includes("rainwater") || desc.includes("harvest") || desc.includes("drip") || desc.includes("conserve water") || desc.includes("irrigation")) {
    return {
      category: "Water Management & Conservation",
      severity: 8,
      confidence: 91,
      suggestedAction: "Deploy bioswales and physical storage tanks to filter silt and capture stormwater surface-runs.",
      impact: "Reduces flash flood soil erosion and provides persistent off-grid water reservoirs for hot periods.",
      authority: "Water Resources Management Authority (WARMA)"
    };
  }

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
      impact: "Releases dangerous carcinogens, high PM2.5 levels, and toxic black carbon, causing immediate breath distress to surrounding residences.",
      authority: "Environmental Protection Agency Air Quality Division and Fire Brigade"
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
