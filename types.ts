
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  PLANNER = 'PLANNER',
  DOCTOR = 'DOCTOR',
  MARKET = 'MARKET',
  CROP_DETAIL = 'CROP_DETAIL',
  PROFILE = 'PROFILE',
  TASKS = 'TASKS'
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Crop {
  id: string;
  name: string;
  stage: string;
  image: string; // Emoji or url
  health: 'Good' | 'Risk';
  marketTrend?: 'up' | 'down' | 'stable';
  locationName?: string;
  coordinates?: Coordinates;
}

export interface CropRecommendation {
  cropName: string;
  suitabilityScore: number;
  reasoning: string;
  estimatedYield: string;
  profitPotential: string;
  emoji?: string;
}

export interface DiseaseAnalysis {
  diseaseName: string;
  confidence: number;
  description: string;
  treatments: string[];
  dosage: string;
  prevention: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: { uri: string; title: string }[];
}

export interface Notification {
  id: string;
  time: string;
  title: string;
  message: string;
  type: 'weather' | 'market' | 'disease' | 'general';
}

export interface Task {
  id: string;
  title: string;
  description: string;
  date: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  type: 'water' | 'scout' | 'fertilize' | 'harvest' | 'market' | 'general';
  cropId?: string;
}
