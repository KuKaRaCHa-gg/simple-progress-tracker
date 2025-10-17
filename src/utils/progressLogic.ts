// Progress calculation utilities

import { PhysicalStats, MentalStats, ProgressData } from '../types';

/**
 * Calculate EXP based on daily stats and a custom formula
 * @param physical Physical stats for the day
 * @param mental Mental stats for the day
 * @param formula Custom EXP formula string
 * @returns Calculated EXP points
 */
export function calculateDailyExp(
	physical: Partial<PhysicalStats>,
	mental: Partial<MentalStats>,
	formula: string
): number {
	try {
		// Create a safe context with available variables
		const context: Record<string, number> = {
			weight: physical.weight || 0,
			bodyFatPercentage: physical.bodyFatPercentage || 0,
			muscleMass: physical.muscleMass || 0,
			stressLevel: mental.stressLevel || 0,
			mood: mental.mood || 0,
			sleepHours: mental.sleepHours || 0,
			tasksCompleted: mental.tasksCompleted || 0,
			readingHours: mental.readingHours || 0,
			learningHours: mental.learningHours || 0
		};

		// Safe eval alternative: replace variables in formula
		let evaluableFormula = formula;
		Object.keys(context).forEach(key => {
			const regex = new RegExp(`\\b${key}\\b`, 'g');
			evaluableFormula = evaluableFormula.replace(regex, String(context[key]));
		});

		// Use Function constructor for safer evaluation (still be cautious)
		const result = new Function(`return ${evaluableFormula}`)();
		return Math.max(0, Math.round(result));
	} catch (error) {
		console.error('Error calculating EXP:', error);
		return 0;
	}
}

/**
 * Calculate current level based on total EXP
 * @param totalExp Total accumulated EXP
 * @param thresholds Array of EXP thresholds for each level
 * @returns Current level number
 */
export function calculateLevel(totalExp: number, thresholds: number[]): number {
	for (let i = thresholds.length - 1; i >= 0; i--) {
		if (totalExp >= thresholds[i]) {
			return i + 1;
		}
	}
	return 1;
}

/**
 * Calculate EXP needed to reach next level
 * @param totalExp Total accumulated EXP
 * @param thresholds Array of EXP thresholds
 * @returns EXP needed for next level
 */
export function calculateExpToNextLevel(totalExp: number, thresholds: number[]): number {
	const currentLevel = calculateLevel(totalExp, thresholds);
	if (currentLevel >= thresholds.length) {
		return 0; // Max level reached
	}
	return thresholds[currentLevel] - totalExp;
}

/**
 * Calculate BMI from weight and height
 * @param weight Weight in kg
 * @param height Height in meters
 * @returns BMI value
 */
export function calculateBMI(weight: number, height: number): number {
	if (height <= 0) return 0;
	return Math.round((weight / (height * height)) * 10) / 10;
}

/**
 * Calculate body fat mass
 * @param weight Total weight in kg
 * @param bodyFatPercentage Body fat percentage
 * @returns Fat mass in kg
 */
export function calculateFatMass(weight: number, bodyFatPercentage: number): number {
	return Math.round((weight * bodyFatPercentage / 100) * 10) / 10;
}

/**
 * Calculate fat-free mass
 * @param weight Total weight in kg
 * @param fatMass Fat mass in kg
 * @returns Fat-free mass in kg
 */
export function calculateFatFreeMass(weight: number, fatMass: number): number {
	return Math.round((weight - fatMass) * 10) / 10;
}

/**
 * Calculate streak days from daily logs
 * @param dates Array of dates with logged data (sorted desc)
 * @returns Number of consecutive days
 */
export function calculateStreak(dates: string[]): number {
	if (dates.length === 0) return 0;

	let streak = 1;
	const today = new Date();
	today.setHours(0, 0, 0, 0);

	// Check if most recent entry is today or yesterday
	const lastDate = new Date(dates[0]);
	lastDate.setHours(0, 0, 0, 0);
	const daysDiff = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

	if (daysDiff > 1) return 0; // Streak broken

	// Count consecutive days
	for (let i = 1; i < dates.length; i++) {
		const currentDate = new Date(dates[i - 1]);
		const prevDate = new Date(dates[i]);
		currentDate.setHours(0, 0, 0, 0);
		prevDate.setHours(0, 0, 0, 0);

		const diff = Math.floor((currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
		if (diff === 1) {
			streak++;
		} else {
			break;
		}
	}

	return streak;
}

/**
 * Generate a 7-day moving average for a stat
 * @param values Array of stat values with dates
 * @returns Array of smoothed values
 */
export function calculateMovingAverage(values: { date: string; value: number }[]): { date: string; value: number }[] {
	const result: { date: string; value: number }[] = [];
	const windowSize = 7;

	for (let i = 0; i < values.length; i++) {
		const start = Math.max(0, i - windowSize + 1);
		const window = values.slice(start, i + 1);
		const avg = window.reduce((sum, item) => sum + item.value, 0) / window.length;
		result.push({ date: values[i].date, value: Math.round(avg * 10) / 10 });
	}

	return result;
}
