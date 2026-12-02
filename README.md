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
# DevLens — GitHub Profile Analyzer

DevLens is a modern GitHub profile analyzer that turns a GitHub username into an interactive developer profile dashboard.

Enter any GitHub username to explore profile information, repository statistics, programming languages, stars, repository activity, and overall profile strength in one place.

## ✨ Features

### 👤 GitHub Profile
- Profile photo
- Username and bio
- Location
- GitHub join date
- Followers and following
- Public repository count
- Profile overview

### 📊 Interactive Charts
- Language distribution doughnut chart
- Repositories created per year
- Hover-based chart information
- Charts built manually with HTML Canvas

### ⭐ Repository Rankings
- Top repositories by stars
- Repository statistics
- Profile strength meter
- Repository activity overview

### 🔍 Repository Explorer
- Search repositories
- Filter by programming language
- Sort repositories
- Hide forked repositories
- Explore repository details

### ⚖️ Compare Developers
Enter two GitHub usernames and compare their profiles side by side.

The comparison highlights:
- Followers
- Repositories
- Stars
- Languages
- Profile activity
- Overall profile strength

### 🔗 Shareable Profiles
Profiles can be shared using a URL such as:

`?u=torvalds`

This makes it easy to open a specific GitHub analysis directly.

### 🕘 Recent Searches
DevLens remembers recent GitHub searches so previously analyzed profiles can be accessed quickly.

### 🌙 Dark & Light Themes
Switch between dark and light themes for a personalized viewing experience.

### ⚠️ API Limit Handling
DevLens provides a clear message when GitHub's API request limit is reached.

Results are cached for a short period to reduce unnecessary API requests.

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript
- GitHub REST API
- HTML Canvas
- GitHub Pages

No PHP or database is required.

## 🎨 Charts Without a Library

One of the key technical aspects of DevLens is that the charts are created using the native HTML Canvas API instead of external chart libraries.

This demonstrates how interactive data visualizations can be created using JavaScript and browser APIs directly.

## 🚀 How to Run

DevLens is a client-side project, so no server setup is required.

1. Clone the repository:

```bash
git clone https://github.com/yourusername/devlens-github-analyzer.git
```

2. Open the project folder.

3. Open:

```text
index.html
```

4. Enter a GitHub username and start exploring.

## 🌐 GitHub Pages Deployment

DevLens can be hosted directly using GitHub Pages.

### Steps

1. Push the project to GitHub.
2. Open the repository.
3. Go to **Settings**.
4. Select **Pages**.
5. Under **Build and deployment**, choose:
   - Source: **Deploy from a branch**
   - Branch: **main**
   - Folder: **/ (root)**
6. Save the settings.
7. GitHub will generate the live Pages URL.

## 📁 Project Structure

```text
devlens-github-analyzer/
│
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
```

## 🔎 Example

Enter a GitHub username such as:

```text
torvalds
```

DevLens retrieves the available public GitHub information and presents it through an interactive dashboard.

## 💡 Project Highlights

DevLens was designed to provide more than a basic GitHub API viewer.

The project focuses on:

- API integration
- Dynamic UI rendering
- Data visualization
- Client-side filtering
- Search and comparison functionality
- Responsive dashboard design
- Theme switching
- URL-based profile sharing
- API error and rate-limit handling
- Browser-side caching

## 📌 API

DevLens uses GitHub's public API to retrieve profile and repository information.

Because the application communicates with GitHub's API directly from the browser, API availability and rate limits may affect results.

## 🔐 Privacy

DevLens does not require a GitHub login.

It analyzes publicly available GitHub profile and repository information.

## 📱 Responsive Design

The dashboard is designed to work across:

- Desktop
- Laptop
- Tablet
- Mobile

## 🎯 Future Improvements

Possible future improvements include:

- GitHub contribution heatmap
- More detailed repository analytics
- Commit activity visualization
- Organization analysis
- GitHub OAuth integration
- Export profile analysis as PDF
- Additional developer comparison metrics

## 👩‍💻 Author

Developed as a frontend web development project focused on API integration, interactive dashboards, JavaScript data processing, and browser-based visualization.

## 📄 License

This project is available for learning, portfolio, and personal use.

---

**DevLens — Explore the code behind every GitHub profile.**
