// Chart generation utilities for visualizing progress data

import { DailyLogEntry } from '../types';

export interface ChartData {
	labels: string[];
	datasets: ChartDataset[];
}

export interface ChartDataset {
	label: string;
	data: number[];
	borderColor?: string;
	backgroundColor?: string;
	fill?: boolean;
}

/**
 * Generate line chart data for a specific stat over time
 */
export function generateLineChartData(
	logs: DailyLogEntry[],
	statKey: string,
	label: string
): ChartData {
	const labels: string[] = [];
	const data: number[] = [];

	// Sort logs by date (oldest first) without modifying original array
	const sortedLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));

	sortedLogs.forEach(log => {
		// Format date to be more readable (MM/DD)
		const dateObj = new Date(log.date);
		const formattedDate = `${dateObj.getMonth() + 1}/${dateObj.getDate()}`;
		labels.push(formattedDate);
		
		// Get value from physical or mental stats
		const value = (log.physical as any)?.[statKey] || (log.mental as any)?.[statKey] || 0;
		data.push(value);
	});

	return {
		labels,
		datasets: [{
			label,
			data,
			borderColor: '#4a9eff',
			backgroundColor: 'rgba(74, 158, 255, 0.1)',
			fill: true
		}]
	};
}

/**
 * Generate radar chart data for multiple stats (Progress Star)
 */
export function generateRadarChartData(
	latestLog: DailyLogEntry | null,
	statKeys: { key: string; label: string; maxValue: number }[]
): ChartData {
	const labels: string[] = [];
	const data: number[] = [];

	statKeys.forEach(stat => {
		labels.push(stat.label);
		const value = (latestLog?.physical as any)?.[stat.key] || (latestLog?.mental as any)?.[stat.key] || 0;
		// Normalize to 0-100 scale
		const normalized = Math.min(100, (value / stat.maxValue) * 100);
		data.push(normalized);
	});

	return {
		labels,
		datasets: [{
			label: 'Current Progress',
			data,
			borderColor: '#ff6b6b',
			backgroundColor: 'rgba(255, 107, 107, 0.2)',
			fill: true
		}]
	};
}

/**
 * Render a simple SVG line chart
 */
export function renderSVGLineChart(chartData: ChartData, width: number, height: number): string {
	const padding = 50;
	const chartWidth = width - 2 * padding;
	const chartHeight = height - 2 * padding;

	const dataset = chartData.datasets[0];
	
	// Handle empty data
	if (dataset.data.length === 0) {
		return `<svg width="${width}" height="${height}"><text x="${width/2}" y="${height/2}" text-anchor="middle" fill="#999">No data available</text></svg>`;
	}

	const maxValue = Math.max(...dataset.data, 1);
	const minValue = Math.min(...dataset.data, 0);
	const valueRange = maxValue - minValue || 1;

	// Calculate points
	const points: string[] = [];
	const numPoints = dataset.data.length;
	
	dataset.data.forEach((value, index) => {
		const x = padding + (numPoints > 1 ? (chartWidth * index) / (numPoints - 1) : chartWidth / 2);
		const y = padding + chartHeight - ((value - minValue) / valueRange) * chartHeight;
		points.push(`${x},${y}`);
	});

	const polyline = points.join(' ');
	const color = dataset.borderColor || '#4a9eff';
	const bgColor = dataset.backgroundColor || 'rgba(74, 158, 255, 0.1)';

	// Create fill polygon
	const fillPoints = `${padding},${height - padding} ${polyline} ${width - padding},${height - padding}`;

	// Show only some labels if there are too many points
	const labelStep = Math.ceil(numPoints / 10);

	return `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
	<defs>
		<style>
			.chart-title { font-size: 14px; font-weight: 600; fill: var(--text-normal); }
			.chart-axis { stroke: var(--background-modifier-border); stroke-width: 1; }
			.chart-label { font-size: 10px; fill: var(--text-muted); }
			.chart-grid { stroke: var(--background-modifier-border); stroke-width: 0.5; stroke-dasharray: 2,2; opacity: 0.5; }
		</style>
	</defs>
	
	<!-- Title -->
	<text x="${width / 2}" y="25" text-anchor="middle" class="chart-title">${dataset.label}</text>
	
	<!-- Grid lines -->
	<line x1="${padding}" y1="${padding}" x2="${width - padding}" y2="${padding}" class="chart-grid" />
	<line x1="${padding}" y1="${padding + chartHeight/2}" x2="${width - padding}" y2="${padding + chartHeight/2}" class="chart-grid" />
	<line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" class="chart-grid" />
	
	<!-- Axes -->
	<line x1="${padding}" y1="${padding}" x2="${padding}" y2="${height - padding}" class="chart-axis" stroke-width="2" />
	<line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" class="chart-axis" stroke-width="2" />
	
	<!-- Fill area -->
	<polygon points="${fillPoints}" fill="${bgColor}" />
	
	<!-- Line -->
	<polyline points="${polyline}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
	
	<!-- Data points and labels -->
	${points.map((point, idx) => {
		const [x, y] = point.split(',');
		const showLabel = idx % labelStep === 0 || idx === numPoints - 1;
		return `
		<circle cx="${x}" cy="${y}" r="4" fill="${color}" stroke="white" stroke-width="2" />
		${showLabel ? `<text x="${x}" y="${height - padding + 20}" text-anchor="middle" class="chart-label">${chartData.labels[idx]}</text>` : ''}
		<title>${chartData.labels[idx]}: ${dataset.data[idx]}</title>
		`;
	}).join('\n')}
	
	<!-- Y-axis labels -->
	<text x="${padding - 10}" y="${padding}" text-anchor="end" class="chart-label" dominant-baseline="middle">${maxValue.toFixed(1)}</text>
	<text x="${padding - 10}" y="${padding + chartHeight/2}" text-anchor="end" class="chart-label" dominant-baseline="middle">${((maxValue + minValue) / 2).toFixed(1)}</text>
	<text x="${padding - 10}" y="${height - padding}" text-anchor="end" class="chart-label" dominant-baseline="middle">${minValue.toFixed(1)}</text>
	
	<!-- Stats info -->
	<text x="${width - padding}" y="25" text-anchor="end" class="chart-label">Min: ${minValue.toFixed(1)} | Max: ${maxValue.toFixed(1)} | Avg: ${(dataset.data.reduce((a,b) => a+b, 0) / dataset.data.length).toFixed(1)}</text>
</svg>
	`.trim();
}

/**
 * Render a simple SVG radar chart
 */
export function renderSVGRadarChart(chartData: ChartData, size: number): string {
	const center = size / 2;
	const radius = size / 2 - 80;
	const dataset = chartData.datasets[0];
	const numPoints = dataset.data.length;

	if (numPoints === 0) {
		return `<svg width="${size}" height="${size}"><text x="${center}" y="${center}" text-anchor="middle" fill="#999">No data available</text></svg>`;
	}

	// Calculate polygon points
	const points: string[] = [];
	dataset.data.forEach((value, index) => {
		const angle = (Math.PI * 2 * index) / numPoints - Math.PI / 2;
		const r = (value / 100) * radius;
		const x = center + r * Math.cos(angle);
		const y = center + r * Math.sin(angle);
		points.push(`${x},${y}`);
	});

	// Background circles
	const circles = [100, 75, 50, 25].map((percent, idx) => {
		const r = (percent / 100) * radius;
		return `<circle cx="${center}" cy="${center}" r="${r}" fill="none" stroke="var(--background-modifier-border)" stroke-width="${idx === 0 ? '2' : '1'}" opacity="${idx === 0 ? '0.8' : '0.4'}" />`;
	}).join('\n');

	// Axis lines with labels
	const axes = chartData.labels.map((label, index) => {
		const angle = (Math.PI * 2 * index) / numPoints - Math.PI / 2;
		const x = center + radius * Math.cos(angle);
		const y = center + radius * Math.sin(angle);
		const labelX = center + (radius + 40) * Math.cos(angle);
		const labelY = center + (radius + 40) * Math.sin(angle);
		
		// Get the actual value for this stat
		const value = dataset.data[index];
		
		return `
			<line x1="${center}" y1="${center}" x2="${x}" y2="${y}" stroke="var(--background-modifier-border)" stroke-width="1" opacity="0.5" />
			<text x="${labelX}" y="${labelY}" text-anchor="middle" dominant-baseline="middle" class="radar-label">${label}</text>
			<text x="${labelX}" y="${labelY + 12}" text-anchor="middle" dominant-baseline="middle" class="radar-value">${value.toFixed(0)}%</text>
		`;
	}).join('\n');

	const polygon = points.join(' ');
	const color = dataset.borderColor || '#ff6b6b';
	const bgColor = dataset.backgroundColor || 'rgba(255, 107, 107, 0.2)';

	return `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
	<defs>
		<style>
			.radar-title { font-size: 16px; font-weight: 600; fill: var(--text-normal); }
			.radar-label { font-size: 12px; font-weight: 500; fill: var(--text-normal); }
			.radar-value { font-size: 10px; fill: var(--text-muted); }
		</style>
	</defs>
	
	<text x="${center}" y="30" text-anchor="middle" class="radar-title">${dataset.label}</text>
	
	${circles}
	${axes}
	
	<polygon points="${polygon}" fill="${bgColor}" stroke="${color}" stroke-width="3" stroke-linejoin="round" />
	
	${points.map((point, idx) => {
		const [x, y] = point.split(',');
		return `<circle cx="${x}" cy="${y}" r="5" fill="${color}" stroke="white" stroke-width="2" />`;
	}).join('\n')}
</svg>
	`.trim();
}

/**
 * Render a progress bar
 */
export function renderProgressBar(current: number, max: number, label: string, width: number = 300): string {
	const percentage = Math.min(100, (current / max) * 100);
	const barWidth = (width - 40) * (percentage / 100);

	return `
<div class="progress-bar-container" style="width: ${width}px; margin: 10px 0;">
	<div class="progress-bar-label" style="font-size: 12px; margin-bottom: 5px; color: #666;">
		${label}: ${current} / ${max} (${percentage.toFixed(1)}%)
	</div>
	<div class="progress-bar-bg" style="width: 100%; height: 20px; background: #e0e0e0; border-radius: 10px; overflow: hidden;">
		<div class="progress-bar-fill" style="width: ${barWidth}px; height: 100%; background: linear-gradient(90deg, #4a9eff, #6bb6ff); transition: width 0.3s;"></div>
	</div>
</div>
	`.trim();
}
