
export enum CareType {
  WATERING = 'Watering',
  FERTILIZER = 'Fertilizer',
  SUNLIGHT = 'Sunlight',
  PRUNING = 'Pruning'
}

export interface Plant {
  id: string;
  name: string;
  species?: string;
  wateringFrequency: string;
  sunlightRequirement: string;
  fertilizerSchedule: string;
  imageUrl: string;
}

export interface Reminder {
  id: string;
  plantId: string;
  plantName: string;
  careType: CareType;
  date: string;
  time: string;
  completed: boolean;
}

export interface PlantCareInfo {
  watering: string;
  sunlight: string;
  fertilizer: string;
  tips: string[];
}
