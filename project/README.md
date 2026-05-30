# MP Public School Examination Portal

This is a modern, secure MCQ testing application built with Next.js, Genkit (AI), and Firebase.

## 🚀 Deployment Guide (Firebase App Hosting)

To make this portal accessible to students and faculty over the internet, follow these steps:

### 1. Push to GitHub
- Create a new repository on [GitHub](https://github.com/).
- Push your local code to this repository.

### 2. Connect to Firebase App Hosting
- Go to the [Firebase Console](https://console.firebase.google.com/).
- Select your project.
- In the left sidebar, navigate to **Build** > **App Hosting**.
- Click **Get Started**.
- Connect your GitHub account and select the repository you just created.
- Choose your branch (usually `main`) and click **Next**.
- Keep the default settings and click **Finish and Deploy**.

### 3. Configure Environment Variables (Crucial for AI)
Your AI features (Genkit) require a Gemini API key.
- In the Firebase Console, go to **App Hosting** > **Your Backend** > **Settings** > **Environment variables**.
- Add a new variable:
  - **Key**: `GOOGLE_GENAI_API_KEY` (or `GEMINI_API_KEY` depending on your Genkit setup)
  - **Value**: Your Google AI API Key from [Google AI Studio](https://aistudio.google.com/).
- Trigger a new rollout for the changes to take effect.

### 4. Access the Link
- Once the build is complete (usually takes 3-5 minutes), Firebase will provide a **Public URL** (e.g., `https://mpps-portal.web.app`).

## Features
- **Student Portal**: Secure registration and time-bound examinations.
- **Teacher Console**: Test creation, real-time reports, and student management.
- **AI Insights**: Personalized study recommendations for students based on test performance.
- **Anti-Cheat**: Tracking of tab switching during exams.
- **Print Ready**: Export professional PDF question papers with school branding.

## Support
For technical issues, contact the school administrator.
