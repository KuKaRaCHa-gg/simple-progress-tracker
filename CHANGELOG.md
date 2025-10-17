# Changelog

All notable changes to the Simple Progress Tracker plugin will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-10-17

### Added
- Initial release of Simple Progress Tracker
- Profile management tab with name, description, objectives, and photo URL
- Physical stats tracking (weight, BMI, body fat %, muscle mass, etc.)
- Mental/Intellectual stats tracking (stress, mood, sleep, tasks, learning)
- EXP system with customizable formulas
- Level progression system with configurable thresholds
- Streak tracking for consecutive days
- Line charts for stat visualization over time
- Radar chart (Progress Star) for multi-dimensional progress view
- Progress bars for EXP visualization
- Comprehensive settings tab for customization
- Quick Daily Entry command for fast logging
- Local data storage in Markdown files with YAML frontmatter
- Minimalist, professional UI with light/dark theme support
- Full TypeScript implementation with type safety
- Extensible architecture for community contributions

### Features
- 📊 Track 18+ default physical stats
- 🧠 Track 7+ mental/intellectual stats
- 🎯 Earn EXP and level up based on your progress
- 📈 Visualize your progress with interactive charts
- ⚙️ Fully customizable stats, formulas, and thresholds
- 🎨 Clean, professional interface without gamification clutter
- 💾 All data stored locally in your vault
- 🔧 Open-source and extensible

### Technical Details
- Built with Obsidian Plugin API
- TypeScript for type safety
- ESBuild for fast compilation
- SVG-based charts (no external dependencies)
- Modular architecture for easy maintenance

### Known Issues
- YAML parsing is basic (will be improved with proper library in future)
- Charts are static SVG (interactivity planned for future)
- Mobile UI could use optimization

### Coming Soon
- External API integrations (fitness trackers)
- CSV/JSON export functionality
- Custom templates for categories
- Enhanced mobile experience
- Reminder system for daily entries

---

## [Unreleased]

### Planned for v1.1
- Integration with Dataview plugin for advanced queries
- Integration with Charts plugin for enhanced visualizations
- Habit Tracker plugin integration for streak management
- Advice/tips system with external API support
- Custom milestone creation
- 7-day and 30-day summary reports

### Planned for v2.0
- Data import from popular health/fitness apps
- Advanced analytics and insights
- Goal setting and tracking system
- Multiple profile support
- Backup and sync features

---

**Note**: This changelog will be updated with each release. For detailed commit history, see the [GitHub repository](https://github.com/yourusername/simple-progress-tracker).
