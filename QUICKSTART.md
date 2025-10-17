# Quick Start Guide - Simple Progress Tracker

## 🚀 Installation & Setup

### Step 1: Install Dependencies
```powershell
cd "c:\Users\danii\Desktop\DEV\PluginObsidian\RPGlife\.obsidian\plugins\simple-progress-tracker"
npm install
```

### Step 2: Build the Plugin
```powershell
# Development mode (with watch)
npm run dev

# Production build
npm run build
```

### Step 3: Enable in Obsidian
1. Open your Obsidian vault
2. Go to Settings → Community Plugins
3. Disable Safe Mode if prompted
4. Click "Reload plugins" or restart Obsidian
5. Find "Simple Progress Tracker" and enable it

## 📖 First Use

### 1. Open the Tracker
- Click the **activity icon** (📊) in the left ribbon, OR
- Use Command Palette (Ctrl/Cmd+P) → "Open Progress Tracker"

### 2. Set Up Your Profile
- Navigate to the **Profile** tab
- Enter your name, description, and primary objective
- (Optional) Add a profile photo URL
- Click **Save Profile**

### 3. Log Your First Day
- Go to the **Physical** tab to enter physical stats
- Go to the **Mental** tab to log mental/intellectual stats
- Click **Save** for each tab

### 4. Check Your Progress
- Navigate to the **Progress** tab to see your EXP and level
- View your current streak
- See progress bars to next level

### 5. View Graphs
- Go to the **Graphs** tab to see visualizations
- After logging multiple days, you'll see line charts and radar charts

## ⚙️ Configuration

### Customize File Paths
Settings → Simple Progress Tracker → File Paths
- **Profile note path**: Where your profile is stored (default: `Tracker/Profile.md`)
- **Daily notes folder**: Where daily logs are saved (default: `Tracker/Daily`)

### Customize EXP Formula
Settings → Simple Progress Tracker → EXP System
- Edit the formula to calculate daily EXP
- Available variables: `tasksCompleted`, `sleepHours`, `mood`, `weight`, etc.
- Example: `(tasksCompleted * 10) + (sleepHours * 5) + (mood * 2)`

### Adjust Level Thresholds
Settings → Simple Progress Tracker → Level Thresholds
- Edit the comma-separated list of EXP values for each level
- Example: `0, 1000, 2500, 5000, 10000, 20000`

### Enable/Disable Stats
Settings → Simple Progress Tracker → Physical Stats / Mental Stats
- Toggle individual stats on/off
- Only enabled stats will appear in the tracking interface

### Add Custom Stats
Settings → Simple Progress Tracker → Custom Stats
- Click "Add Physical Stat" or "Add Mental Stat"
- Customize the stat name, unit, and type

## 🎯 Daily Workflow

### Quick Daily Entry (Recommended)
1. Use Command Palette → "Quick Daily Entry"
2. A daily note for today will be created/opened
3. Fill in the YAML frontmatter with your stats
4. Or use the tracker interface for a guided experience

### Manual Entry
1. Open Progress Tracker
2. Navigate to Physical/Mental tabs
3. Enter your daily values
4. Click Save

## 📊 Understanding Your Data

### File Structure
Your data is stored in Markdown files:
```
Tracker/
├── Profile.md          # Your profile information
└── Daily/
    ├── 2025-10-17.md  # Daily log for Oct 17
    ├── 2025-10-18.md  # Daily log for Oct 18
    └── ...
```

### Daily Log Format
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
Your daily notes here...
```

## 🔧 Troubleshooting

### Plugin doesn't load
- Make sure you ran `npm install` and `npm run build`
- Check that `main.js` exists in the plugin folder
- Reload Obsidian or use "Reload app without saving" command

### Data not saving
- Check that the folder paths in settings are valid
- Ensure you have write permissions to your vault
- Check the Obsidian console (Ctrl+Shift+I) for errors

### Charts not showing
- You need at least 2-3 days of logged data to see meaningful charts
- Make sure you've entered numeric values for the stats you want to chart

## 💡 Tips

1. **Be Consistent**: Log your stats at the same time each day for best results
2. **Start Simple**: Don't track everything at once - enable only the stats that matter to you
3. **Customize EXP**: Adjust the formula to reward the behaviors you want to encourage
4. **Use Daily Notes**: The quick entry command integrates with your daily note workflow
5. **Review Weekly**: Check your graphs every week to spot trends and adjust your goals

## 🆘 Getting Help

- **Documentation**: Read the full [README.md](./README.md)
- **Issues**: Report bugs on [GitHub Issues](https://github.com/yourusername/simple-progress-tracker/issues)
- **Discussions**: Ask questions in [GitHub Discussions](https://github.com/yourusername/simple-progress-tracker/discussions)

---

**Happy tracking! 📈**
