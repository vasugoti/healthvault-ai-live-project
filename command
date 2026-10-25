git remote add origin https://github.com/vasugoti/healthvault-ai.git
git branch -M main
git push -u origin main


docker compose up -d


cd d:\healthvaultai\frontend
npm run dev



cd d:\healthvaultai\backend
.venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
