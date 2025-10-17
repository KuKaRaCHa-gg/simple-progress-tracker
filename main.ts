// Main plugin file for Simple Progress Tracker

import { Plugin, WorkspaceLeaf } from 'obsidian';
import { TrackerSettingsTab } from './src/settings';
import { TrackerView, VIEW_TYPE_TRACKER } from './src/views/TrackerView';
import { TrackerSettings, DEFAULT_SETTINGS } from './src/types';

export default class SimpleProgressTrackerPlugin extends Plugin {
	settings: TrackerSettings;

	async onload() {
		console.log('Loading Simple Progress Tracker plugin');

		// Load settings
		await this.loadSettings();

		// Register the view
		this.registerView(
			VIEW_TYPE_TRACKER,
			(leaf) => new TrackerView(leaf, this)
		);

		// Add ribbon icon
		this.addRibbonIcon('activity', 'Open Progress Tracker', () => {
			this.activateView();
		});

		// Add command to open tracker
		this.addCommand({
			id: 'open-progress-tracker',
			name: 'Open Progress Tracker',
			callback: () => {
				this.activateView();
			}
		});

		// Add command for quick daily entry
		this.addCommand({
			id: 'quick-daily-entry',
			name: 'Quick Daily Entry',
			callback: async () => {
				// Create or open today's daily note
				const today = new Date().toISOString().split('T')[0];
				const dailyNotePath = `${this.settings.dailyNotesFolder}/${today}.md`;
				
				// Check if file exists
				const file = this.app.vault.getAbstractFileByPath(dailyNotePath);
				if (file) {
					// Open existing file
					const leaf = this.app.workspace.getLeaf(false);
					await leaf.openFile(file as any);
				} else {
					// Create new daily note with template
					const template = `---
date: ${today}
weight: 
mood: 
stressLevel: 
sleepHours: 
tasksCompleted: 
---

# Daily Log - ${today}

## Notes

`;
					await this.app.vault.create(dailyNotePath, template);
					const newFile = this.app.vault.getAbstractFileByPath(dailyNotePath);
					if (newFile) {
						const leaf = this.app.workspace.getLeaf(false);
						await leaf.openFile(newFile as any);
					}
				}
			}
		});

		// Add settings tab
		this.addSettingTab(new TrackerSettingsTab(this.app, this));
	}

	async onunload() {
		console.log('Unloading Simple Progress Tracker plugin');
		this.app.workspace.detachLeavesOfType(VIEW_TYPE_TRACKER);
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	async activateView() {
		const { workspace } = this.app;

		let leaf: WorkspaceLeaf | null = null;
		const leaves = workspace.getLeavesOfType(VIEW_TYPE_TRACKER);

		if (leaves.length > 0) {
			// View already open, focus it
			leaf = leaves[0];
		} else {
			// Create new leaf in right sidebar
			leaf = workspace.getRightLeaf(false);
			if (leaf) {
				await leaf.setViewState({ type: VIEW_TYPE_TRACKER, active: true });
			}
		}

		if (leaf) {
			workspace.revealLeaf(leaf);
		}
	}
}
