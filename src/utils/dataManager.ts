// Data manager for reading/writing tracker data to Markdown files with YAML frontmatter

import { App, TFile, TFolder, normalizePath } from 'obsidian';
import { UserProfile, DailyLogEntry, PhysicalStats, MentalStats, ProgressData } from '../types';

export class DataManager {
	constructor(private app: App) {}

	/**
	 * Ensure a folder exists, create if not
	 */
	private async ensureFolderExists(folderPath: string): Promise<void> {
		const normalizedPath = normalizePath(folderPath);
		const folder = this.app.vault.getAbstractFileByPath(normalizedPath);
		if (!folder) {
			await this.app.vault.createFolder(normalizedPath);
		}
	}

	/**
	 * Read YAML frontmatter from a file
	 */
	private async readFrontmatter(filePath: string): Promise<any> {
		const file = this.app.vault.getAbstractFileByPath(normalizePath(filePath));
		if (!(file instanceof TFile)) {
			return null;
		}

		const content = await this.app.vault.read(file);
		const frontmatterRegex = /^---\n([\s\S]*?)\n---/;
		const match = content.match(frontmatterRegex);

		if (match) {
			try {
				// Simple YAML parser (use a library for production)
				const yamlText = match[1];
				const data: any = {};
				yamlText.split('\n').forEach(line => {
					const colonIndex = line.indexOf(':');
					if (colonIndex > 0) {
						const key = line.substring(0, colonIndex).trim();
						const value = line.substring(colonIndex + 1).trim();
						// Parse value (basic implementation)
						if (value === 'true') data[key] = true;
						else if (value === 'false') data[key] = false;
						else if (!isNaN(Number(value))) data[key] = Number(value);
						else data[key] = value.replace(/^["']|["']$/g, ''); // Remove quotes
					}
				});
				return data;
			} catch (error) {
				console.error('Error parsing YAML:', error);
				return null;
			}
		}
		return null;
	}

	/**
	 * Write data to file with YAML frontmatter
	 */
	private async writeFrontmatter(filePath: string, data: any, bodyContent: string = ''): Promise<void> {
		const normalizedPath = normalizePath(filePath);
		
		// Convert data to YAML format
		const yamlLines = Object.entries(data).map(([key, value]) => {
			if (typeof value === 'string') {
				return `${key}: "${value}"`;
			}
			return `${key}: ${value}`;
		});
		const yamlContent = `---\n${yamlLines.join('\n')}\n---\n\n${bodyContent}`;

		const file = this.app.vault.getAbstractFileByPath(normalizedPath);
		if (file instanceof TFile) {
			await this.app.vault.modify(file, yamlContent);
		} else {
			// Ensure parent folder exists
			const pathParts = normalizedPath.split('/');
			if (pathParts.length > 1) {
				const folderPath = pathParts.slice(0, -1).join('/');
				await this.ensureFolderExists(folderPath);
			}
			await this.app.vault.create(normalizedPath, yamlContent);
		}
	}

	/**
	 * Load user profile
	 */
	async loadProfile(profilePath: string): Promise<UserProfile | null> {
		const data = await this.readFrontmatter(profilePath);
		if (!data) return null;

		return {
			name: data.name || '',
			description: data.description || '',
			primaryObjective: data.primaryObjective || '',
			photoUrl: data.photoUrl,
			createdDate: data.createdDate || new Date().toISOString(),
			lastModified: data.lastModified || new Date().toISOString()
		};
	}

	/**
	 * Save user profile
	 */
	async saveProfile(profilePath: string, profile: UserProfile): Promise<void> {
		profile.lastModified = new Date().toISOString();
		const bodyContent = `# ${profile.name}\n\n${profile.description}\n\n## Primary Objective\n${profile.primaryObjective}`;
		await this.writeFrontmatter(profilePath, profile, bodyContent);
	}

	/**
	 * Load daily log entry
	 */
	async loadDailyLog(folderPath: string, date: string): Promise<DailyLogEntry | null> {
		const filePath = `${folderPath}/${date}.md`;
		const data = await this.readFrontmatter(filePath);
		if (!data) return null;

		// Physical stats keys
		const physicalKeys = ['weight', 'bmi', 'bodyFatPercentage', 'muscleMass', 'bodyWaterPercentage', 
			'basalMetabolicRate', 'visceralFat', 'boneMass', 'proteinPercentage', 'subcutaneousFat',
			'metabolicAge', 'waistCircumference', 'hipCircumference', 'chestCircumference',
			'armCircumference', 'thighCircumference', 'calfCircumference', 'neckCircumference'];
		
		// Mental stats keys
		const mentalKeys = ['stressLevel', 'mood', 'anxietyLevel', 'energyLevel', 'focusLevel',
			'sleepHours', 'sleepQuality', 'tasksCompleted', 'productivityScore', 'socialInteractions',
			'exerciseMinutes', 'meditationMinutes', 'readingMinutes', 'creativityScore'];
		
		// Progress stats keys
		const progressKeys = ['totalExp', 'currentLevel', 'streakDays'];

		// Reconstruct the nested structure
		const physical: any = {};
		const mental: any = {};
		const progress: any = {};

		Object.keys(data).forEach(key => {
			if (physicalKeys.includes(key)) {
				physical[key] = data[key];
			} else if (mentalKeys.includes(key)) {
				mental[key] = data[key];
			} else if (progressKeys.includes(key)) {
				progress[key] = data[key];
			}
		});

		return {
			date: data.date || date,
			physical,
			mental,
			progress,
			notes: data.notes
		};
	}

	/**
	 * Save daily log entry
	 */
	async saveDailyLog(folderPath: string, entry: DailyLogEntry): Promise<void> {
		const filePath = `${folderPath}/${entry.date}.md`;
		const bodyContent = `# Daily Log - ${entry.date}\n\n${entry.notes || ''}`;
		
		const flatData = {
			date: entry.date,
			...entry.physical,
			...entry.mental,
			...entry.progress,
			notes: entry.notes
		};

		await this.writeFrontmatter(filePath, flatData, bodyContent);
	}

	/**
	 * Get all daily log dates (sorted desc)
	 */
	async getAllLogDates(folderPath: string): Promise<string[]> {
		const folder = this.app.vault.getAbstractFileByPath(normalizePath(folderPath));
		if (!(folder instanceof TFolder)) {
			return [];
		}

		const dates: string[] = [];
		for (const child of folder.children) {
			if (child instanceof TFile && child.extension === 'md') {
				const dateName = child.basename;
				dates.push(dateName);
			}
		}

		return dates.sort().reverse(); // Most recent first
	}

	/**
	 * Load multiple daily logs
	 */
	async loadDailyLogs(folderPath: string, limit: number = 30): Promise<DailyLogEntry[]> {
		const dates = await this.getAllLogDates(folderPath);
		const logs: DailyLogEntry[] = [];

		for (let i = 0; i < Math.min(dates.length, limit); i++) {
			const log = await this.loadDailyLog(folderPath, dates[i]);
			if (log) {
				logs.push(log);
			}
		}

		return logs;
	}
}
