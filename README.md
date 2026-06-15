# AI Career Guidance Platform 🎓

A comprehensive, AI-powered web platform designed to help students—especially from rural areas—prepare for their board and competitive exams effectively. The platform features an interactive interface, detailed chapter-wise syllabus tracking, previous year papers, and dynamically generated AI Mock Tests.

## 🌟 Key Features

*   **Exam Portals**: Dedicated sections for **SSC (10th)**, **Intermediate (11th & 12th)**, **JEE Mains**, **AP/TS EAMCET**, and **POLYCET**.
*   **Comprehensive Syllabus**: Detailed chapter-wise syllabus and important questions covering both 1st and 2nd years for intermediate and competitive exams.
*   **Subject Weightage Insights**: Visual indicators for high, medium, and low weightage chapters to help prioritize preparation.
*   **AI-Powered Mock Tests**: Generate custom multiple-choice question tests using Google Gemini API. 
    *   *Customizable Options*: Choose between 5 to 20 questions.
    *   *Difficulty Levels*: Select from Easy, Medium, Hard, or Mixed difficulty.
*   **Bilingual Support**: Built-in Google Translate integration allowing seamless switching between English and Telugu for better accessibility.
*   **Modern UI/UX**: Professional, dark-themed responsive design built with HTML5, CSS3, Bootstrap 5, and Inter typography.

## 🛠️ Technology Stack

*   **Frontend**: HTML5, Vanilla CSS, JavaScript, Bootstrap 5, FontAwesome 6.
*   **Backend**: Node.js, Express.js, CORS.
*   **AI Integration**: `@google/genai` (Google Gemini API for intelligent mock test generation).

## 🚀 Getting Started

### Prerequisites
*   [Node.js](https://nodejs.org/) installed on your local machine.
*   A Google Gemini API Key.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/ai-career-guidance.git
    cd ai-career-guidance
    ```

2.  **Install dependencies:**
    Navigate to the `backend` folder and install the required npm packages.
    ```bash
    cd backend
    npm install
    ```

3.  **Environment Variables:**
    Create a `.env` file in the `backend` directory and add your Gemini API Key.
    ```env
    GEMINI_API_KEY=your_actual_api_key_here
    ```

4.  **Run the Server:**
    Start the Node.js backend server.
    ```bash
    node server.js
    ```
    The server will start running at `http://localhost:3000`.

5.  **Launch the Frontend:**
    Open the `frontend/Index.html` file in your browser, or serve the `frontend` folder using a local live server (like VS Code Live Server).

## 📂 Project Structure

```
ai-career-guidance/
├── backend/
│   ├── .env               # Environment variables (API Key)
│   ├── package.json       # Backend dependencies
│   └── server.js          # Express server & Gemini API integration
├── frontend/
│   ├── Index.html         # Main landing page
│   ├── ssc.html           # SSC (10th) Preparation
│   ├── inter.html         # Intermediate Preparation
│   ├── eamcet.html        # EAMCET Preparation
│   ├── jee.html           # JEE Mains Preparation
│   ├── polycet.html       # POLYCET Preparation
│   └── chatbot-widget.js  # AI Chatbot script
└── README.md              # Project documentation
```

## 🤝 Contributing
Contributions are welcome! If you'd like to improve the platform or add new exam sections, feel free to open an issue or submit a pull request.

## 📄 License
This project is licensed under the MIT License.

---
*Built to empower students with accessible, high-quality exam preparation resources.*
