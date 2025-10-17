# Simple Progress Tracker

A straightforward, no-frills Obsidian plugin for tracking personal progress in real-life stats (physical, mental, intellectual, etc.) with EXP-like points and visualizations.

## Features

### 📊 Comprehensive Tracking
- **Profile Management**: Store your name, description, primary objectives, and profile photo
- **Physical Stats**: Track weight, BMI, body fat %, muscle mass, BMR, and more
- **Mental Stats**: Log stress levels, mood, sleep hours, tasks completed, learning hours
- **Custom Stats**: Add your own trackable metrics

### 🎯 Progress System
- **EXP Points**: Earn experience points based on your daily activities
- **Level System**: Progress through levels with customizable thresholds
- **Streaks**: Track consecutive days of logging
- **Milestones**: Automatic achievement badges

### 📈 Visualizations
- **Line Charts**: View stat evolution over time with 7-day moving averages
- **Radar Charts**: "Progress Star" showing balance across categories
- **Progress Bars**: Visual representation of EXP progress to next level

### ⚙️ Fully Customizable
- Custom EXP formulas
- Adjustable level thresholds
- Enable/disable specific stats
- Add custom tracking categories

## Installation

### From Obsidian Community Plugins (Recommended)
1. Open Obsidian Settings
2. Navigate to Community Plugins and disable Safe Mode
3. Click Browse and search for "Simple Progress Tracker"
4. Click Install, then Enable

### Manual Installation
1. Download the latest release from GitHub
2. Extract the files to your vault's `.obsidian/plugins/simple-progress-tracker/` folder
3. Reload Obsidian
4. Enable the plugin in Settings → Community Plugins

### Development Installation
1. Clone this repository
2. Run `npm install` to install dependencies
3. Run `npm run dev` to build and watch for changes
4. Copy the built files to your vault's plugins folder

## Usage

### Getting Started
1. Click the activity icon in the left ribbon, or use the command "Open Progress Tracker"
2. Start with the **Profile** tab to set up your basic information
3. Navigate to **Physical** or **Mental** tabs to log your daily stats
4. Check **Progress** tab to see your EXP and level
5. View **Graphs** tab for visualizations of your progress

### Daily Logging
- Use the "Quick Daily Entry" command to create/open today's log
- Enter your stats in the tracker interface
- Data is automatically saved to Markdown files with YAML frontmatter

### Customization
1. Go to Settings → Simple Progress Tracker
2. Configure file paths for your profile and daily notes
3. Customize the EXP formula (e.g., `(tasksCompleted * 10) + (sleepHours * 5)`)
4. Adjust level thresholds
5. Enable/disable specific stats
6. Add custom stats for your unique tracking needs

## Data Storage

All data is stored locally in Markdown files:
- **Profile**: `Tracker/Profile.md` (configurable)
- **Daily Logs**: `Tracker/Daily/YYYY-MM-DD.md` (configurable)

Example daily log structure:
```markdown
---
date: 2025-10-17
weight: 75.5
mood: 8
sleepHours: 7.5
tasksCompleted: 12
---

# Daily Log - 2025-10-17

## Notes
Had a productive day!
```

## EXP Formula

The EXP formula can use any of your tracked stats. Default formula:
```
(tasksCompleted * 10) + (sleepHours * 5) + (weight > 0 ? 20 : 0)
```

Available variables include:
- `weight`, `bodyFatPercentage`, `muscleMass`, `basalMetabolicRate`
- `stressLevel`, `mood`, `sleepHours`, `tasksCompleted`, `readingHours`, `learningHours`

## Development

### Building
```bash
npm install
npm run dev    # Development with watch mode
npm run build  # Production build
```

### Project Structure
```
simple-progress-tracker/
├── main.ts                  # Plugin entry point
├── manifest.json            # Plugin metadata
├── styles.css               # Plugin styles
├── src/
│   ├── types.ts            # TypeScript interfaces
│   ├── settings.ts         # Settings tab
│   ├── utils/
│   │   ├── progressLogic.ts  # EXP calculations
│   │   ├── dataManager.ts    # Data I/O
│   │   └── charts.ts         # Chart generation
│   └── views/
│       └── TrackerView.ts    # Main tabbed interface
```

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes with clear commit messages
4. Submit a pull request

### Ideas for Contributions
- Additional chart types
- Integration with external APIs (fitness trackers, etc.)
- Export functionality (CSV, JSON)
- More stat categories (financial, social, etc.)
- Mobile UI optimizations
- Internationalization

## Roadmap

### v1.0 (MVP) ✅
- [x] Core tracking system
- [x] EXP and level system
- [x] Basic visualizations
- [x] Settings customization

### v1.1 (Planned)
- [ ] External API integrations
- [ ] CSV export
- [ ] Reminder system
- [ ] Mobile optimizations
- [ ] Template system for custom categories

### v2.0 (Future)
- [ ] Data import from health apps
- [ ] Advanced analytics
- [ ] Goals and objectives system
- [ ] Social sharing features (opt-in)

## Support

- **Bug Reports**: [GitHub Issues](https://github.com/yourusername/simple-progress-tracker/issues)
- **Feature Requests**: [GitHub Discussions](https://github.com/yourusername/simple-progress-tracker/discussions)
- **Documentation**: See [docs](./docs) folder

## License

MIT License - See [LICENSE](./LICENSE) file for details

## Credits

Developed with ❤️ for the Obsidian community

## Privacy

This plugin stores all data locally in your vault. No data is sent to external servers unless you explicitly enable API integrations (coming in future versions).

---

**Note**: This plugin is in active development. Please report any bugs or suggestions!
