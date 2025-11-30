
export interface GeometryLocks {
  perspective: boolean;
  proportions: boolean;
  details: boolean; // lights, lines
}

export interface CameraAngle {
  yaw: number; // Horizontal rotation (0-360)
  pitch: number; // Vertical rotation (-90 to 90)
  label: string; // e.g., "Front 3/4"
}

export enum RenderMode {
  FULL_RENDER = 'Full Render',
  BACKGROUND_ONLY = 'Background Replacement',
  SKETCH_RENDER = 'Sketch to Real', // New Mode
}

export interface RenderSettings {
  // Simplified: Style/Material/Lighting now come primarily from the prompt
  mainPrompt: string;
  
  // New Features
  cameraAngle: CameraAngle;
  renderMode: RenderMode;
  backgroundPrompt: string;
  
  // Sketch Specifics
  sketchType: 'Exterior' | 'Interior';
  sketchColor: string;
  sketchMaterial: string;
  
  // Style Reference
  styleReferenceImage: string | null; // Base64 Data URL
  styleStrength: number; // 0-100
  
  // Legacy/Core params that are still useful
  designLockStrength: number; // 0-100
  detailSharpening: number; // 0-100
}
