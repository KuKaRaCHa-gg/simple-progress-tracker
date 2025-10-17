// Type definitions for Simple Progress Tracker plugin

export interface TrackerSettings {
	profileNotePath: string;
	dailyNotesFolder: string;
	physicalStats: StatDefinition[];
	mentalStats: StatDefinition[];
	expFormula: string;
	levelThresholds: number[];
	customCategories: CategoryDefinition[];
}

export interface StatDefinition {
	id: string;
	name: string;
	unit: string;
	type: 'number' | 'percentage' | 'calculated';
	calculationFormula?: string; // For auto-calculated stats like BMI
	min?: number;
	max?: number;
	enabled: boolean;
}

export interface CategoryDefinition {
	id: string;
	name: string;
	stats: StatDefinition[];
}

export interface UserProfile {
	name: string;
	description: string;
	primaryObjective: string;
	photoUrl?: string;
	createdDate: string;
	lastModified: string;
}

export interface PhysicalStats {
	date: string;
	weight?: number;
	bmi?: number;
	bodyFatPercentage?: number;
	fatMass?: number;
	fatFreeMass?: number;
	muscleMass?: number;
	muscleRatePercentage?: number;
	skeletalMusclePercentage?: number;
	boneMass?: number;
	proteinAmount?: number;
	proteinPercentage?: number;
	waterContent?: number;
	bodyWaterPercentage?: number;
	subcutaneousFatPercentage?: number;
	visceralFatLevel?: number;
	basalMetabolicRate?: number;
	bodyAge?: number;
	standardBodyWeight?: number;
}

export interface MentalStats {
	date: string;
	stressLevel?: number; // 1-10
	mood?: number; // 1-10
	focusLevel?: number; // 1-10
	sleepHours?: number;
	readingHours?: number;
	learningHours?: number;
	tasksCompleted?: number;
}

export interface ProgressData {
	date: string;
	totalExp: number;
	currentLevel: number;
	expToNextLevel: number;
	dailyExpGained: number;
	streakDays: number;
	milestones: Milestone[];
}

export interface Milestone {
	id: string;
	name: string;
	description: string;
	threshold: number;
	achieved: boolean;
	achievedDate?: string;
}

export interface DailyLogEntry {
	date: string;
	physical?: Partial<PhysicalStats>;
	mental?: Partial<MentalStats>;
	progress?: Partial<ProgressData>;
	notes?: string;
}

export const DEFAULT_SETTINGS: TrackerSettings = {
	profileNotePath: 'Tracker/Profile.md',
	dailyNotesFolder: 'Tracker/Daily',
	physicalStats: [
		{ id: 'weight', name: 'Weight', unit: 'kg', type: 'number', enabled: true },
		{ id: 'bmi', name: 'BMI', unit: '', type: 'calculated', calculationFormula: 'weight / (height * height)', enabled: true },
		{ id: 'bodyFatPercentage', name: 'Body Fat', unit: '%', type: 'percentage', enabled: true },
		{ id: 'muscleMass', name: 'Muscle Mass', unit: 'kg', type: 'number', enabled: true },
		{ id: 'bodyWaterPercentage', name: 'Body Water', unit: '%', type: 'percentage', enabled: true },
		{ id: 'basalMetabolicRate', name: 'BMR', unit: 'kcal', type: 'number', enabled: true }
	],
	mentalStats: [
		{ id: 'stressLevel', name: 'Stress Level', unit: '1-10', type: 'number', min: 1, max: 10, enabled: true },
		{ id: 'mood', name: 'Mood', unit: '1-10', type: 'number', min: 1, max: 10, enabled: true },
		{ id: 'sleepHours', name: 'Sleep', unit: 'hours', type: 'number', enabled: true },
		{ id: 'tasksCompleted', name: 'Tasks Completed', unit: '', type: 'number', enabled: true }
	],
	expFormula: '(tasksCompleted * 10) + (sleepHours * 5) + (weight > 0 ? 20 : 0)',
	levelThresholds: [0, 1000, 2500, 5000, 10000, 20000, 35000, 50000, 75000, 100000],
	customCategories: []
};
