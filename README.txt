========================================
  RailTrack India — Setup Instructions
========================================

REQUIREMENTS:
  - Node.js installed (download from https://nodejs.org)

STEPS TO RUN:
  1. Open a terminal / command prompt
  2. Navigate to this folder:
       cd path\to\train-tracker-server
  3. Install dependencies (first time only):
       npm install
  4. Start the server:
       npm start
  5. Open your browser and go to:
       http://localhost:3000

API KEY SETUP:
  - Register at https://indianrailapi.com
  - Copy your API key
  - Paste it in the app's top banner and click "Connect Live Data"

FOLDER STRUCTURE:
  server.js        → Node.js backend proxy (fixes CORS issue)
  package.json     → Project config
  public/
    index.html     → Your Train Tracker frontend

HOW IT WORKS:
  Browser → localhost:3000/api/... → Node server → indianrailapi.com → response back

WHY A SERVER?
  Browsers block direct API calls to external sites (CORS policy).
  The Node server acts as a middleman and bypasses this restriction.
========================================
