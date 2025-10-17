// Settings tab for Simple Progress Tracker

import { App, PluginSettingTab, Setting } from 'obsidian';
import SimpleProgressTrackerPlugin from '../main';
import { StatDefinition } from './types';

export class TrackerSettingsTab extends PluginSettingTab {
	plugin: SimpleProgressTrackerPlugin;

	constructor(app: App, plugin: SimpleProgressTrackerPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl('h2', { text: 'Simple Progress Tracker Settings' });

		// File paths section
		containerEl.createEl('h3', { text: 'File Paths' });

		new Setting(containerEl)
			.setName('Profile note path')
			.setDesc('Path to your profile note (e.g., Tracker/Profile.md)')
			.addText(text => text
				.setPlaceholder('Tracker/Profile.md')
				.setValue(this.plugin.settings.profileNotePath)
				.onChange(async (value) => {
					this.plugin.settings.profileNotePath = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Daily notes folder')
			.setDesc('Folder for daily log entries')
			.addText(text => text
				.setPlaceholder('Tracker/Daily')
				.setValue(this.plugin.settings.dailyNotesFolder)
				.onChange(async (value) => {
					this.plugin.settings.dailyNotesFolder = value;
					await this.plugin.saveSettings();
				}));

		// EXP formula section
		containerEl.createEl('h3', { text: 'Experience (EXP) System' });

		new Setting(containerEl)
			.setName('EXP formula')
			.setDesc('Custom formula for daily EXP calculation. Available variables: weight, tasksCompleted, sleepHours, mood, stressLevel, etc.')
			.addTextArea(text => text
				.setPlaceholder('(tasksCompleted * 10) + (sleepHours * 5)')
				.setValue(this.plugin.settings.expFormula)
				.onChange(async (value) => {
					this.plugin.settings.expFormula = value;
					await this.plugin.saveSettings();
				}));

		// Level thresholds
		containerEl.createEl('h3', { text: 'Level Thresholds' });
		
		const thresholdsDesc = containerEl.createDiv();
		thresholdsDesc.createEl('p', { 
			text: 'Edit EXP thresholds for each level (comma-separated). Example: 0, 1000, 2500, 5000, 10000' 
		});
		
		new Setting(containerEl)
			.setName('Thresholds')
			.addTextArea(text => text
				.setPlaceholder('0, 1000, 2500, 5000')
				.setValue(this.plugin.settings.levelThresholds.join(', '))
				.onChange(async (value) => {
					try {
						const thresholds = value.split(',').map(v => parseInt(v.trim())).filter(n => !isNaN(n));
						this.plugin.settings.levelThresholds = thresholds;
						await this.plugin.saveSettings();
					} catch (error) {
						console.error('Error parsing level thresholds:', error);
					}
				}));

		// Physical stats section
		containerEl.createEl('h3', { text: 'Physical Stats' });
		
		this.plugin.settings.physicalStats.forEach((stat, index) => {
			new Setting(containerEl)
				.setName(stat.name)
				.setDesc(`Unit: ${stat.unit} | Type: ${stat.type}`)
				.addToggle(toggle => toggle
					.setValue(stat.enabled)
					.onChange(async (value) => {
						this.plugin.settings.physicalStats[index].enabled = value;
						await this.plugin.saveSettings();
					}));
		});

		// Mental stats section
		containerEl.createEl('h3', { text: 'Mental Stats' });
		
		this.plugin.settings.mentalStats.forEach((stat, index) => {
			new Setting(containerEl)
				.setName(stat.name)
				.setDesc(`Unit: ${stat.unit} | Type: ${stat.type}`)
				.addToggle(toggle => toggle
					.setValue(stat.enabled)
					.onChange(async (value) => {
						this.plugin.settings.mentalStats[index].enabled = value;
						await this.plugin.saveSettings();
					}));
		});

		// Add custom stat button
		containerEl.createEl('h3', { text: 'Custom Stats' });
		
		new Setting(containerEl)
			.setName('Add custom stat')
			.setDesc('Add a new trackable statistic')
			.addButton(button => button
				.setButtonText('Add Physical Stat')
				.onClick(() => {
					// In a real implementation, open a modal to input stat details
					const newStat: StatDefinition = {
						id: `custom_${Date.now()}`,
						name: 'New Stat',
						unit: '',
						type: 'number',
						enabled: true
					};
					this.plugin.settings.physicalStats.push(newStat);
					this.plugin.saveSettings();
					this.display(); // Refresh
				}))
			.addButton(button => button
				.setButtonText('Add Mental Stat')
				.onClick(() => {
					const newStat: StatDefinition = {
						id: `custom_${Date.now()}`,
						name: 'New Mental Stat',
						unit: '',
						type: 'number',
						enabled: true
					};
					this.plugin.settings.mentalStats.push(newStat);
					this.plugin.saveSettings();
					this.display();
				}));
	}
}
