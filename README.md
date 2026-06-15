# 🎓 CareerGuide AI

CareerGuide AI is a comprehensive career counseling platform designed specifically to guide Indian students. It features an intelligent AI Chatbot powered by Google's Gemini API and a live Government Jobs feed that aggregates the latest opportunities from various sources.

## 🚀 Features

- **🤖 AI Career Counselor**: An intelligent chatbot widget powered by Google's Gemini API. It acts as a friendly career counselor, providing actionable guidance about courses, colleges, entrance exams, scholarships, and skills.
- **📰 Live Government Jobs Feed**: Automatically fetches, categorizes, and caches the latest government job updates across India from multiple RSS feeds (UPSC, SSC, Banking, Railways, etc.).
- **🛤️ Specialized Career Paths**: Detailed roadmaps for students based on their current education level:
  - After 10th Grade
  - Degree & Graduation
  - Engineering (B.Tech)
  - Essential 21st Century Skills
- **📱 Responsive & Modern UI**: A clean, accessible, and fast interface built with pure HTML, CSS, and JavaScript.

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **AI Integration**: `@google/generative-ai` (Gemini API)
- **Data Scraping**: `rss-parser`, `cheerio`
- **Environment Management**: `dotenv`

## ⚙️ Getting Started (Local Development)

Follow these instructions to set up and run the project on your local machine.

### Prerequisites
- [Node.js](https://nodejs.org/) installed on your machine.
- A Google Gemini API Key from Google AI Studio.

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Avinashk137/ai-career-guidance.git
   cd ai-career-guidance
   ```

2. **Navigate to the backend directory and install dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Set up Environment Variables**
   Create a `.env` file in the `backend` directory and add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```

4. **Run the Application**
   ```bash
   node server.js
   ```

5. **View the Application**
   Open your browser and navigate to: `http://localhost:5000`

## 📂 Project Structure

```text
ai-career-guidance/
├── backend/
│   ├── server.js            # Express server, Chatbot API, & Jobs API
│   ├── package.json         # Node.js dependencies
│   └── .env                 # API Keys (ignored in Git)
├── frontend/
│   ├── Index.html           # Main landing page
│   ├── after10th.html       # Path after 10th
│   ├── degree.html          # Degree paths
│   ├── engineering.html     # Engineering paths
│   ├── govjobs.html         # Live Government Jobs page
│   ├── skills.html          # Important skills page
│   ├── style.css            # Global styling
│   ├── script.js            # Main frontend logic
│   └── chatbot-widget.js    # AI Chatbot logic & UI
└── .gitignore               # Ignored files and folders
```

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/Avinashk137/ai-career-guidance/issues).

## 📄 License

This project is licensed under the ISC License.
