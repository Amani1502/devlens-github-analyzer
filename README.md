# DevLens – GitHub Profile Analyzer

Type any GitHub username and instantly see their profile, languages, stars, repo activity and a head-to-head comparison.
Pure HTML + CSS + JavaScript – no backend, no framework, no API key.

## Features
- Live data from the public GitHub REST API (up to 300 repos per user)
- Hand-drawn canvas charts (no chart library): interactive language doughnut + repos-per-year bars
- Stat cards: followers, repos, total stars/forks, top language, account age
- Top repositories ranked by stars, profile-strength meter
- Compare two developers side by side (winner highlighted)
- Repo explorer: search, filter by language, sort, hide forks, "show more"
- Shareable links (`?u=username`), recent searches, dark / light theme
- Smart errors: user not found, rate limit reached, offline; 10-minute response cache

## Run
Open `index.html` in a browser (or any static server). Needs internet to reach api.github.com.

## Put it on GitHub Pages
```bash
git init && git add . && git commit -m "DevLens"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/devlens.git
git push -u origin main
```
GitHub → Settings → Pages → Deploy from branch → main / root.

Note: GitHub allows 60 anonymous API requests per hour per visitor – the cache keeps usage low.

## Structure
```
index.html        page
css/style.css     dark/light design
js/api.js         API calls, caching, errors
js/charts.js      canvas donut + bar charts
js/app.js         UI, filters, compare, sharing
```

## Resume line
"Built DevLens, a GitHub profile analyzer in vanilla JavaScript: consumes the GitHub REST API with caching and rate-limit handling, renders custom canvas charts, and supports side-by-side developer comparison."
