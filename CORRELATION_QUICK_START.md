# Quick Start Guide - New Correlation Features

## How to Access the New Correlation Features

1. **Navigate to Source Identification Page**
   - Go to the main dashboard
   - Click on "Source Identification" in the sidebar

2. **Enable Correlation View**
   - Look for the "Show Correlations" button in the header
   - Click to reveal the comprehensive correlation analysis

---

## What You'll See

### 1. **Source Contribution Radar Chart**
- **What it shows**: How each pollution source (vehicular, industrial, etc.) affects different pollutants
- **How to read**: Larger radar area = broader multi-pollutant impact
- **Key insight**: Vehicular sources affect multiple pollutants significantly

### 2. **Cross-Pollutant Correlation Matrix**
- **What it shows**: Scatter plot showing relationships between pollutant pairs
- **How to read**: 
  - Bubble size = correlation strength
  - Color = correlation category (green = very strong, red = weak)
- **Key insight**: PM2.5 ↔ PM10 show strong correlation (shared sources)

### 3. **Source Dominance Index**
- **What it shows**: Ranking of pollution sources by overall impact
- **How to read**: Longer bar = higher average contribution
- **Key insight**: Identifies which sources to prioritize for policy interventions

### 4. **Pollutant Correlation Heatmap**
- **What it shows**: Grid of all pollutant pair correlations
- **How to interact**: Click any card to see shared sources
- **Key insight**: Helps identify which pollutants are linked

### 5. **Source Attribution Details**
- **What it shows**: Expandable cards showing each source's contribution to all pollutants
- **How to interact**: Click to expand and see:
  - Contribution percentage
  - Chemical markers (how it's identified)
  - CPCB reference data
- **Key insight**: Understand the science behind source identification

### 6. **Live Station Data**
- **What it shows**: Real-time correlations from monitoring stations
- **How to read**: Scatter plots showing actual measurement relationships
- **Key insight**: Validation of CPCB data with current conditions

---

## Understanding Correlation Strength

| Color | Strength | Meaning | Example |
|-------|----------|---------|---------|
| 🟢 Green | Very Strong (>80%) | Direct shared source | NO₂ ↔ CO (both from vehicles) |
| 🔵 Blue | Strong (60-80%) | Significant overlap | PM2.5 ↔ PM10 |
| 🟠 Orange | Moderate (40-60%) | Some shared sources | PM2.5 ↔ NO₂ |
| 🔴 Red | Weak (20-40%) | Limited connection | SO₂ ↔ O₃ |
| ⚫ Gray | Very Weak (<20%) | Nearly independent | Different sources |

---

## Key Insights from CPCB Data

### PM2.5 Main Sources
1. **Vehicular (41%)** - Biggest contributor
2. **Road Dust (21.5%)** - Traffic-induced
3. **Stubble Burning (17.6%)** - Seasonal (Oct-Nov)

### NO₂ Main Sources
1. **Vehicular (72%)** - Dominant source
2. **Industrial (15%)** - Secondary
3. **Power Plants (8%)** - Minor

### PM10 Main Sources
1. **Road Dust (38%)** - Biggest contributor
2. **Vehicular (28%)** - Secondary
3. **Construction (18.5%)** - Significant

---

## Policy Implications

### High Correlation Pairs → Integrated Policies
If two pollutants have **strong correlation** (>60%):
- They share common sources
- **One policy can address both**
- Example: Reducing vehicles helps both NO₂ AND CO

### Low Correlation Pairs → Targeted Policies
If two pollutants have **weak correlation** (<40%):
- They have different sources
- **Need separate interventions**
- Example: SO₂ (industrial controls) vs O₃ (NOx/VOC reduction)

---

## Interactive Features

### Click to Expand
- **Pollutant Correlation Cards**: Click to see shared sources
- **Source Attribution Cards**: Click to see detailed contributions
- **Scatter Plots**: Click expand button for larger view

### Hover Effects
- Hover over charts for detailed tooltips
- Hover over cards for highlight effects

### Time Range Selection
- Use the time range selector to see historical averages
- Switch between Live, 1 Hour, 6 Hours, 24 Hours

---

## Data Validation

All data comes from official CPCB sources:
- ✅ CPCB Source Apportionment Study (2021)
- ✅ CPCB Emission Inventory (2020)
- ✅ CPCB Industrial Study (2019)
- ✅ Validated against 40+ monitoring stations

**Reference**: https://cpcb.nic.in/source-apportionment-studies/

---

## Tips for Best Use

1. **Start with Radar Chart**: Get overview of source impacts
2. **Check Heatmap**: Identify strongest pollutant relationships
3. **Expand Sources**: Deep dive into specific source contributions
4. **Compare with Live Data**: Validate CPCB data with current readings
5. **Use for Policy**: Leverage correlation insights for intervention planning

---

## Troubleshooting

### Charts Not Loading?
- Check internet connection
- Refresh the page
- Ensure "Show Correlations" is enabled

### Data Seems Different from Live Readings?
- CPCB data = Annual averages from studies
- Live data = Current conditions
- Both are valid, serve different purposes

### Want More Details?
- Check `CORRELATION_REDESIGN_SUMMARY.md` for technical details
- Review `CPCB_CORRELATION_METHODOLOGY.md` for methodology

---

## Next Steps

1. **Explore the Visualizations**: Click through all sections
2. **Compare Pollutants**: Look for high correlation pairs
3. **Identify Key Sources**: Use for policy planning
4. **Download Reports**: Export data for presentations

For detailed technical documentation, see `CORRELATION_REDESIGN_SUMMARY.md`
