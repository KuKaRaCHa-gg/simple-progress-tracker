// Main tracker view with tabbed interface

import { ItemView, WorkspaceLeaf } from 'obsidian';
import type SimpleProgressTrackerPlugin from '../../main';
import { DataManager } from '../utils/dataManager';
import { UserProfile, DailyLogEntry, StatDefinition } from '../types';
import { calculateDailyExp, calculateLevel, calculateExpToNextLevel, calculateStreak } from '../utils/progressLogic';
import { generateLineChartData, generateRadarChartData, renderSVGLineChart, renderSVGRadarChart, renderProgressBar } from '../utils/charts';

export const VIEW_TYPE_TRACKER = 'progress-tracker-view';

export class TrackerView extends ItemView {
	plugin: SimpleProgressTrackerPlugin;
	dataManager: DataManager;
	currentTab: string = 'profile';

	constructor(leaf: WorkspaceLeaf, plugin: SimpleProgressTrackerPlugin) {
		super(leaf);
		this.plugin = plugin;
		this.dataManager = new DataManager(this.app);
	}

	getViewType(): string {
		return VIEW_TYPE_TRACKER;
	}

	getDisplayText(): string {
		return 'Progress Tracker';
	}

	getIcon(): string {
		return 'activity';
	}

	async onOpen(): Promise<void> {
		const container = this.containerEl.children[1] as HTMLElement;
		container.empty();
		container.addClass('tracker-view-container');

		await this.renderView(container);
	}

	async onClose(): Promise<void> {
		// Cleanup
	}

	private async renderView(container: HTMLElement): Promise<void> {
		// Clear container first
		container.empty();
		
		// Create tabs navigation
		const tabsNav = container.createDiv({ cls: 'tracker-tabs-nav' });
		const tabs = [
			{ id: 'profile', label: '👤 Profile' },
			{ id: 'physical', label: '💪 Physical' },
			{ id: 'mental', label: '🧠 Mental' },
			{ id: 'progress', label: '📊 Progress' },
			{ id: 'graphs', label: '📈 Graphs' }
		];

		tabs.forEach(tab => {
			const tabButton = tabsNav.createEl('button', {
				text: tab.label,
				cls: this.currentTab === tab.id ? 'tracker-tab-active' : 'tracker-tab'
			});
			tabButton.addEventListener('click', async () => {
				this.currentTab = tab.id;
				await this.renderView(container);
			});
		});

		// Create content area
		const contentArea = container.createDiv({ cls: 'tracker-content' });

		// Render appropriate tab content
		switch (this.currentTab) {
			case 'profile':
				await this.renderProfileTab(contentArea);
				break;
			case 'physical':
				await this.renderPhysicalTab(contentArea);
				break;
			case 'mental':
				await this.renderMentalTab(contentArea);
				break;
			case 'progress':
				await this.renderProgressTab(contentArea);
				break;
			case 'graphs':
				await this.renderGraphsTab(contentArea);
				break;
		}
	}

	private async renderProfileTab(container: HTMLElement): Promise<void> {
		container.createEl('h2', { text: 'User Profile' });

		// Load existing profile
		const profile = await this.dataManager.loadProfile(this.plugin.settings.profileNotePath);

		const form = container.createDiv({ cls: 'tracker-form' });

		// Name input
		const nameGroup = form.createDiv({ cls: 'form-group' });
		nameGroup.createEl('label', { text: 'Name / Pseudonym' });
		const nameInput = nameGroup.createEl('input', {
			type: 'text',
			value: profile?.name || '',
			attr: { placeholder: 'Enter your name' }
		});

		// Description input
		const descGroup = form.createDiv({ cls: 'form-group' });
		descGroup.createEl('label', { text: 'Description' });
		const descInput = descGroup.createEl('textarea', {
			text: profile?.description || '',
			attr: { placeholder: 'Tell something about yourself', rows: '3' }
		});

		// Primary objective input
		const objGroup = form.createDiv({ cls: 'form-group' });
		objGroup.createEl('label', { text: 'Primary Objective' });
		const objInput = objGroup.createEl('textarea', {
			text: profile?.primaryObjective || '',
			attr: { placeholder: 'What is your main goal?', rows: '2' }
		});

		// Photo URL input
		const photoGroup = form.createDiv({ cls: 'form-group' });
		photoGroup.createEl('label', { text: 'Profile Photo URL (optional)' });
		const photoInput = photoGroup.createEl('input', {
			type: 'text',
			value: profile?.photoUrl || '',
			attr: { placeholder: 'https://example.com/photo.jpg' }
		});

		// Save button
		const saveButton = form.createEl('button', {
			text: 'Save Profile',
			cls: 'mod-cta'
		});

		saveButton.addEventListener('click', async () => {
			const updatedProfile: UserProfile = {
				name: nameInput.value,
				description: descInput.value,
				primaryObjective: objInput.value,
				photoUrl: photoInput.value || undefined,
				createdDate: profile?.createdDate || new Date().toISOString(),
				lastModified: new Date().toISOString()
			};

			await this.dataManager.saveProfile(this.plugin.settings.profileNotePath, updatedProfile);
			
			// Show notification
			const notice = container.createDiv({ cls: 'notice notice-success' });
			notice.setText('Profile saved successfully!');
			setTimeout(() => notice.remove(), 3000);
		});
	}

	private async renderPhysicalTab(container: HTMLElement): Promise<void> {
		container.createEl('h2', { text: 'Physical Stats' });

		const today = new Date().toISOString().split('T')[0];
		const todayLog = await this.dataManager.loadDailyLog(this.plugin.settings.dailyNotesFolder, today);

		const form = container.createDiv({ cls: 'tracker-form' });

		// Render enabled stats
		const enabledStats = this.plugin.settings.physicalStats.filter((s: StatDefinition) => s.enabled);
		const inputs: Map<string, HTMLInputElement> = new Map();

		enabledStats.forEach((stat: StatDefinition) => {
			const group = form.createDiv({ cls: 'form-group' });
			group.createEl('label', { text: `${stat.name} (${stat.unit})` });
			const input = group.createEl('input', {
				type: 'number',
				value: (todayLog?.physical as any)?.[stat.id]?.toString() || '',
				attr: { 
					placeholder: `Enter ${stat.name.toLowerCase()}`,
					step: stat.type === 'percentage' ? '0.1' : '1'
				}
			});
			inputs.set(stat.id, input);
		});

		// Save button
		const saveButton = form.createEl('button', {
			text: 'Save Physical Stats',
			cls: 'mod-cta'
		});

		saveButton.addEventListener('click', async () => {
			try {
				const physicalData: any = {};
				inputs.forEach((input, statId) => {
					const value = input.value.trim();
					if (value !== '') {
						const numValue = parseFloat(value);
						if (!isNaN(numValue)) {
							physicalData[statId] = numValue;
						}
					}
				});

				const entry: DailyLogEntry = {
					date: today,
					physical: physicalData,
					mental: todayLog?.mental || {},
					progress: todayLog?.progress || { totalExp: 0, currentLevel: 1, streakDays: 0, milestones: [] }
				};

				await this.dataManager.saveDailyLog(this.plugin.settings.dailyNotesFolder, entry);
				
				// Show success message
				const notice = container.createDiv({ cls: 'notice notice-success' });
				notice.setText('✅ Physical stats saved successfully!');
				setTimeout(() => notice.remove(), 3000);
				
				console.log('Physical stats saved:', physicalData);
			} catch (error) {
				console.error('Error saving physical stats:', error);
				const notice = container.createDiv({ cls: 'notice notice-error' });
				notice.setText('❌ Error saving physical stats: ' + error.message);
				setTimeout(() => notice.remove(), 5000);
			}
		});
	}

	private async renderMentalTab(container: HTMLElement): Promise<void> {
		container.createEl('h2', { text: 'Mental & Intellectual Stats' });

		const today = new Date().toISOString().split('T')[0];
		const todayLog = await this.dataManager.loadDailyLog(this.plugin.settings.dailyNotesFolder, today);

		const form = container.createDiv({ cls: 'tracker-form' });

		const enabledStats = this.plugin.settings.mentalStats.filter((s: StatDefinition) => s.enabled);
		const inputs: Map<string, HTMLInputElement> = new Map();

		enabledStats.forEach((stat: StatDefinition) => {
			const group = form.createDiv({ cls: 'form-group' });
			group.createEl('label', { text: `${stat.name} (${stat.unit})` });
			const inputAttrs: Record<string, string> = {
				placeholder: `Enter ${stat.name.toLowerCase()}`
			};
			if (stat.min !== undefined) inputAttrs.min = stat.min.toString();
			if (stat.max !== undefined) inputAttrs.max = stat.max.toString();
			
			const input = group.createEl('input', {
				type: 'number',
				value: (todayLog?.mental as any)?.[stat.id]?.toString() || '',
				attr: inputAttrs
			});
			inputs.set(stat.id, input);
		});

		const saveButton = form.createEl('button', {
			text: 'Save Mental Stats',
			cls: 'mod-cta'
		});

		saveButton.addEventListener('click', async () => {
			const mentalData: any = { date: today };
			inputs.forEach((input, statId) => {
				const value = parseFloat(input.value);
				if (!isNaN(value)) {
					mentalData[statId] = value;
				}
			});

			const entry: DailyLogEntry = {
				date: today,
				physical: todayLog?.physical || {},
				mental: mentalData,
				progress: todayLog?.progress || {}
			};

			await this.dataManager.saveDailyLog(this.plugin.settings.dailyNotesFolder, entry);
			
			const notice = container.createDiv({ cls: 'notice notice-success' });
			notice.setText('Mental stats saved!');
			setTimeout(() => notice.remove(), 3000);
		});
	}

	private async renderProgressTab(container: HTMLElement): Promise<void> {
		container.createEl('h2', { text: 'Progress & EXP' });

		// Load recent logs
		const logs = await this.dataManager.loadDailyLogs(this.plugin.settings.dailyNotesFolder, 30);
		
		// Calculate total EXP
		let totalExp = 0;
		logs.forEach(log => {
			const dailyExp = calculateDailyExp(
				log.physical || {},
				log.mental || {},
				this.plugin.settings.expFormula
			);
			totalExp += dailyExp;
		});

		const currentLevel = calculateLevel(totalExp, this.plugin.settings.levelThresholds);
		const expToNext = calculateExpToNextLevel(totalExp, this.plugin.settings.levelThresholds);
		const streak = calculateStreak(logs.map(l => l.date));

		// Display progress info
		const statsDiv = container.createDiv({ cls: 'progress-stats' });
		statsDiv.createEl('div', { text: `Level: ${currentLevel}`, cls: 'stat-item' });
		statsDiv.createEl('div', { text: `Total EXP: ${totalExp}`, cls: 'stat-item' });
		statsDiv.createEl('div', { text: `Current Streak: ${streak} days`, cls: 'stat-item' });

		// Progress bar to next level
		if (expToNext > 0) {
			const currentLevelExp = this.plugin.settings.levelThresholds[currentLevel - 1] || 0;
			const nextLevelExp = this.plugin.settings.levelThresholds[currentLevel] || 0;
			const expInLevel = totalExp - currentLevelExp;
			const expNeededForLevel = nextLevelExp - currentLevelExp;

			const progressHTML = renderProgressBar(expInLevel, expNeededForLevel, `Progress to Level ${currentLevel + 1}`, 400);
			container.insertAdjacentHTML('beforeend', progressHTML);
		} else {
			container.createEl('p', { text: 'Maximum level reached! 🎉' });
		}

		// Today's EXP calculation
		const today = new Date().toISOString().split('T')[0];
		const todayLog = logs.find(l => l.date === today);
		if (todayLog) {
			const todayExp = calculateDailyExp(
				todayLog.physical || {},
				todayLog.mental || {},
				this.plugin.settings.expFormula
			);
			container.createEl('p', { text: `Today's EXP: ${todayExp}`, cls: 'today-exp' });
		}
	}

	private async renderGraphsTab(container: HTMLElement): Promise<void> {
		container.createEl('h2', { text: '📈 Progress Visualization' });

		const logs = await this.dataManager.loadDailyLogs(this.plugin.settings.dailyNotesFolder, 30);
		
		if (logs.length === 0) {
			container.createEl('p', { text: 'No data available yet. Start logging your stats!', cls: 'empty-message' });
			return;
		}

		container.createEl('p', { text: `Showing last ${logs.length} days of data`, cls: 'data-info' });

		// Physical Stats Charts
		const physicalSection = container.createDiv({ cls: 'chart-section' });
		physicalSection.createEl('h3', { text: '💪 Physical Stats Evolution' });
		
		const enabledPhysicalStats = this.plugin.settings.physicalStats.filter((s: StatDefinition) => s.enabled);
		enabledPhysicalStats.forEach((stat: StatDefinition) => {
			const chartData = generateLineChartData(logs, stat.id, `${stat.name} (${stat.unit})`);
			const hasData = chartData.datasets[0].data.some((v: number) => v > 0);
			
			if (hasData) {
				const chartContainer = physicalSection.createDiv({ cls: 'chart-container' });
				const svg = renderSVGLineChart(chartData, 600, 250);
				chartContainer.insertAdjacentHTML('beforeend', svg);
			}
		});

		// Mental Stats Charts
		const mentalSection = container.createDiv({ cls: 'chart-section' });
		mentalSection.createEl('h3', { text: '🧠 Mental Stats Evolution' });
		
		const enabledMentalStats = this.plugin.settings.mentalStats.filter((s: StatDefinition) => s.enabled);
		enabledMentalStats.forEach((stat: StatDefinition) => {
			const chartData = generateLineChartData(logs, stat.id, `${stat.name} (${stat.unit})`);
			const hasData = chartData.datasets[0].data.some((v: number) => v > 0);
			
			if (hasData) {
				const chartContainer = mentalSection.createDiv({ cls: 'chart-container' });
				const svg = renderSVGLineChart(chartData, 600, 250);
				chartContainer.insertAdjacentHTML('beforeend', svg);
			}
		});

		// Radar Chart - Latest Day Snapshot
		const radarSection = container.createDiv({ cls: 'chart-section' });
		radarSection.createEl('h3', { text: '⭐ Today\'s Stats Overview (Radar)' });
		
		const latestLog = logs[0];
		const radarDataPoints: Array<{ key: string, label: string, maxValue: number }> = [];
		
		// Add physical stats to radar
		enabledPhysicalStats.slice(0, 6).forEach((stat: StatDefinition) => {
			radarDataPoints.push({
				key: stat.id,
				label: stat.name,
				maxValue: stat.max || 100
			});
		});
		
		// Add mental stats to radar
		enabledMentalStats.slice(0, 3).forEach((stat: StatDefinition) => {
			radarDataPoints.push({
				key: stat.id,
				label: stat.name,
				maxValue: stat.max || 10
			});
		});

		if (radarDataPoints.length > 0) {
			const radarData = generateRadarChartData(latestLog, radarDataPoints);
			const radarSvg = renderSVGRadarChart(radarData, 400);
			const radarContainer = radarSection.createDiv({ cls: 'chart-container-center' });
			radarContainer.insertAdjacentHTML('beforeend', radarSvg);
		}
	}
}
