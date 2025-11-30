
import { GoogleGenAI } from "@google/genai";
import { RenderSettings, RenderMode } from "../types";

const processFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const optimizePrompt = async (currentInput: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-2.5-flash';

  const prompt = `You are a Senior Automotive Visualization Specialist.
  Your task is to take a simple user description and rewrite it into a HIGH-FIDELITY PROMPT for an AI image generator.
  
  Focus on enhancing these elements:
  1. **Lighting**: Define specific setups (e.g., "studio three-point lighting with cool rim light", "golden hour sunlight with long shadows", "overcast softbox effect").
  2. **Materials**: Specify paint finishes (e.g., "Liquid Mercury Silver with metallic flake", "Stealth Matte Black", "Deep Multi-coat Red"), glass reflection, and metal accents.
  3. **Atmosphere/Mood**: Add adjectives like "cinematic", "moody", "futuristic", "elegant", "aggressive".
  4. **Composition**: Mention camera nuances if relevant.
  5. **Color & Tone**: Define the color palette.
  
  USER INPUT: "${currentInput || "A cool sports car"}"
  
  OUTPUT REQUIREMENT:
  - Return ONLY the enhanced prompt string.
  - Do not add conversational text.
  - Keep it concise but descriptive (under 100 words).`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    
    return response.text || currentInput;
  } catch (error) {
    console.error("Prompt Optimization Error:", error);
    return currentInput; // Fallback to original if fails
  }
};

export const generateRender = async (
  originalImageFile: File,
  settings: RenderSettings,
  locks: { perspective: boolean; proportions: boolean; details: boolean }
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const base64Image = await processFileToBase64(originalImageFile);
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Parts array starts with the Source Image
  const parts: any[] = [
    {
      inlineData: {
        data: base64Image,
        mimeType: originalImageFile.type || 'image/png',
      },
    }
  ];

  // If a Style Reference is provided, add it to parts
  let styleReferenceInstruction = "";
  if (settings.styleReferenceImage) {
    // Determine mimeType (assuming jpeg/png from basic string, or strip prefix)
    const styleBase64 = settings.styleReferenceImage.split(',')[1];
    const mimeMatch = settings.styleReferenceImage.match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';

    parts.push({
      inlineData: {
        data: styleBase64,
        mimeType: mime,
      }
    });

    styleReferenceInstruction = `
    STYLE REFERENCE INSTRUCTION (CRITICAL):
    - The SECOND image provided is a STYLE REFERENCE.
    - Analyze the reference image for: Lighting characteristics, Color Palette, Material Rendering style, Brush stroke/Noise texture, and Contrast.
    - APPLY these visual traits to the FIRST image (the source structure).
    - Style Transfer Strength: ${settings.styleStrength}%.
    `;
  }

  // Prompt Construction based on Mode
  let prompt = "";

  if (settings.renderMode === RenderMode.BACKGROUND_ONLY) {
    prompt = `Act as an expert automotive image editor.
    Task: Isolate the main vehicle in the provided image and REPLACE THE BACKGROUND.
    
    1. KEEP the vehicle design, perspective, and lighting ON THE CAR exactly as they are (or slightly adjusted to match the new environment).
    2. CHANGE the environment/background to match this description: "${settings.backgroundPrompt || "Clean professional studio background"}".
    3. Ensure seamless blending between the car's contact shadows and the new ground.
    
    ${styleReferenceInstruction}
    
    Return ONLY the image.`;
  
  } else if (settings.renderMode === RenderMode.SKETCH_RENDER) {
    // Sketch Rendering Mode - Specialized for Colorization
    prompt = `Act as a professional automotive CMF (Color, Materials, Finish) designer and digital artist.
    
    TASK: Colorize and Render the provided ${settings.sketchType} SKETCH/LINE ART into a photorealistic image.
    
    IMAGES:
    1. The FIRST image is the SKETCH STRUCTURE (Line Art). Strictly preserve its lines and perspective.
    ${settings.styleReferenceImage ? '2. The SECOND image is the VISUAL STYLE TARGET.' : ''}
    
    COLOR & MATERIAL SPECIFICATIONS:
    - Primary Color: ${settings.sketchColor} (Hex Code/Tone). Apply this to the main painted surfaces (Exterior body) or main upholstery (Interior).
    - Material Finish: ${settings.sketchMaterial}.
    - Style Description: "${settings.mainPrompt || "Professional studio lighting, high contrast, clean reflections"}".
    
    ${styleReferenceInstruction}
    
    CRITICAL EXECUTION RULES:
    1. **PRESERVE LINES**: Do NOT change the car's shape, perspective, or proportions. The black lines of the sketch are the boundaries.
    2. **INTELLIGENT FILL**: 
       - If it's an EXTERIOR: Fill the headlights with realistic internal lens graphics, make the grille realistic, make the wheels 3D metallic.
       - If it's an INTERIOR: Render realistic stitching on seats, gloss on screens, ambient lighting in gaps.
    3. **LIGHTING**: Apply a global illumination model that matches the form of the sketch.
    
    Return ONLY the final rendered image.`;
  
  } else {
    // Full Render Mode with NOVEL VIEW SYNTHESIS capability
    prompt = `Act as a professional automotive styling AI with 3D understanding.
    
    TASK: Render the car from the User's requested 3D angle: "${settings.cameraAngle.label}".
    
    INPUT ANALYSIS:
    - The FIRST image is the SOURCE REFERENCE.
    - You must mentally reconstruct the 3D geometry of this car.
    - ROTATE your virtual camera to: Yaw ${Math.round(settings.cameraAngle.yaw)}°, Pitch ${Math.round(settings.cameraAngle.pitch)}°.
    
    ${styleReferenceInstruction}
    
    CONSISTENCY RULES (CRITICAL):
    - DESIGN FIDELITY: ${settings.designLockStrength}%. You must PRESERVE the design identity from the source image.
    - HEADLIGHTS/GRILLE: Keep the exact shape and graphic signature from the source, just viewed from the new angle.
    - WHEELS: Keep the rim style.
    
    VISUAL STYLE:
    "${settings.mainPrompt || "Professional automotive design studio render, highly detailed, photorealistic lighting, 4k"}"
    
    EXECUTION:
    - Render the car from the NEW angle.
    - If the user asks for the SAME angle, just enhance the quality.
    - If the user rotates the view, ensure the far-side perspective is mathematically correct.
    
    Return ONLY the final rendered image.`;
  }

  parts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
    });

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image generated. The model might have returned text only.");

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    throw new Error(error.message || "Failed to generate render.");
  }
};
