# UrbanX · Air quality and policy simulation

**Team BRAVO6 · Smart India Hackathon 2025**

An environmental dashboard for exploring pollution patterns across Delhi NCR. It connects station readings, hourly trends and intervention scenarios so a reviewer can examine the assumptions behind a proposed policy.

![Central Delhi environmental analytics showing hourly air quality and time period controls](docs/screenshots/central-delhi.png)

*Local preview with sample readings. The chart illustrates the daily pattern view. It is unsuitable for reporting current conditions.*

## Investigate a pollution spike

1. In **Analytics**, choose a district and compare its daily and weekly views. Check the reporting interval before comparing peaks.
2. Open **Source Identification** to select a station and review potential contributors. A correlation is a lead to investigate. It cannot establish the source of a pollutant by itself.
3. Change one intervention parameter at a time and compare the projected impact. The simulation describes a hypothetical outcome.
4. Review scenarios in **Policy Dashboard** and follow their implementation separately.

## Implementation guide

| Area | Source | What to inspect |
| --- | --- | --- |
| Area and station views | [Delhi NCR map](src/pages/DelhiNCRMapPage.tsx) · [Source identification](src/pages/SourceIdentificationPage.tsx) | Station selection and metric switching |
| Readings | [Air quality](src/services/aqi.ts) · [Environmental data](src/services/environmentalData.ts) | Provider calls, reporting windows and fallback data |
| Source estimates | [CPCB apportionment](src/services/cpcbApportionment.ts) | How the interface groups potential sources |
| Scenarios | [Policy simulation](src/services/policySimulation.ts) · [Policy storage](src/services/policyStorage.ts) | Scenario inputs, output estimates and saved policies |
| Incident handling | [Alert simulation](src/services/alertSimulation.ts) · [Workflow integration](src/services/n8nIntegration.ts) | How test events can reach external systems |

## Run locally

Use Node.js and npm. The client uses React, TypeScript, Vite, Tailwind CSS and map and chart libraries.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open [localhost:5173](http://localhost:5173). Configure your own development Supabase project for sign-in and storage. The [environment template](.env.example) lists map, weather, air-quality, search, news and notification integrations. A provider-backed view may require additional configuration or use example data when a service is unavailable.

All `VITE_` values are visible in the browser. Use restricted public keys and keep privileged credentials and private webhook URLs behind a server. Use a sandbox destination when testing notifications. The [route definitions](src/App.tsx) are the reference for available pages.

Run `npm run lint` for code checks, `npm run build` for the production bundle and `npm run preview` to inspect it locally. For static hosting, serve the `dist/` directory and route client-side navigation back to `index.html`.

## Test a change

Use the same station, time range and pollutant for both runs. Save the baseline before editing an intervention. A useful check is to return the input to its original value and verify that the projection also returns to its baseline.

| Check | Expected behavior to review |
| --- | --- |
| Switch from hourly to weekly trends | The axis labels and reporting window agree with the selected interval. |
| Change the selected station | The station name, pollutant and contributor breakdown stay in sync. |
| Remove a map or weather integration | An unavailable reading remains distinguishable from a measured value of zero. |
| Trigger a simulated alert | Only a development workflow receives the test event. |

The [service directory](src/services/) also contains the parking, camera, local updates and report-generation modules. Check the provider configuration for the particular feature being tested before interpreting its output.

<details>
<summary>Reference tables for the Supabase integration</summary>

The original project notes describe the following fields. These outlines are for reference only. Confirm types, access policies and indexes in the target development database.

#### `users`
User accounts and profiles
```text
- id (uuid, primary key)
- email (text, unique)
- full_name (text)
- avatar_url (text)
- role (text)
- created_at (timestamp)
```

#### `alerts`
System alerts and notifications
```text
- id (uuid, primary key)
- metric_name (text)
- severity (text)
- message (text)
- threshold_value (numeric)
- current_value (numeric)
- location (text)
- status (text)
- created_at (timestamp)
- resolved_at (timestamp)
```

#### `alert_metrics`
Metric thresholds and configurations
```text
- id (uuid, primary key)
- name (text)
- category (text)
- threshold_value (numeric)
- comparison_operator (text)
- enabled (boolean)
- notification_channels (jsonb)
```

#### `parking_events`
Parking occupancy events
```text
- id (uuid, primary key)
- parking_id (text)
- spot_id (text)
- event_type (text: 'occupied' | 'available')
- vehicle_plate (text)
- timestamp (timestamp)
- location (geography)
```

#### `hazard_reports`
Citizen-reported hazards
```text
- id (uuid, primary key)
- type (text)
- description (text)
- severity (text)
- location (geography)
- status (text)
- images (text[])
- reported_by (uuid, foreign key)
- created_at (timestamp)
```

#### `n8n_logs`
Webhook integration logs
```text
- id (uuid, primary key)
- webhook_type (text)
- payload (jsonb)
- response (jsonb)
- status (text)
- created_at (timestamp)
```

#### `emails`
Email notification tracking
```text
- id (uuid, primary key)
- recipient (text)
- subject (text)
- template_id (text)
- status (text)
- sent_at (timestamp)
```

</details>

## Credits and usage

Team BRAVO6 built this project for Smart India Hackathon 2025. The team credits the Central Pollution Control Board for pollution monitoring data, the hackathon organizers, Google, Supabase, Vercel and the maintainers of the open-source mapping, visualization and interface libraries.

**Copyright © 2025 Team BRAVO6. All rights reserved.**

This software is private and proprietary. Unauthorized copying, distribution, or use of this software is strictly prohibited without explicit permission from the development team.
