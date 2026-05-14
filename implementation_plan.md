# Hosting Implementation Plan

To host your project online, you have two main options. Since you already have a GitHub repo at `https://github.com/mohammedfarhanuddin/ICDSS`, we can proceed with either.

---

## Option 1: All-in-One Service (Simplest)
**Platform: Render (Web Service)**

In this approach, your Flask backend serves the React frontend. Everything runs on a single URL.

### Pros/Cons
- **Pros**: Single deployment, no CORS issues, free tier friendly.
- **Cons**: Slightly slower static file serving compared to a CDN.

### Proposed Changes (All-in-One)

#### [NEW] [requirements.txt](file:///c:/Users/umarm/OneDrive/Desktop/ICDSS/major/major_big_data/requirements.txt)
Includes `flask`, `flask-cors`, `flask-sqlalchemy`, `pandas`, `numpy`, `scikit-learn`, `shap`, `joblib`, `gunicorn`.

#### [NEW] [Procfile](file:///c:/Users/umarm/OneDrive/Desktop/ICDSS/major/major_big_data/Procfile)
`web: gunicorn app:app`

#### [MODIFY] [app.py](file:///c:/Users/umarm/OneDrive/Desktop/ICDSS/major/major_big_data/app.py)
Update to serve static files:
```python
app = Flask(__name__, static_folder='frontend/dist', static_url_path='/')

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path != "" and os.path.exists(app.static_folder + '/' + path):
        return send_from_directory(app.static_folder, path)
    else:
        return send_from_directory(app.static_folder, 'index.html')
```

### Render Config (All-in-One)
- **Build Command**: `pip install -r requirements.txt && cd frontend && npm install && npm run build`
- **Start Command**: `gunicorn app:app`

---

## Option 2: Split Services (Best Performance)
**Platforms: Render (API) + Vercel/Netlify (Frontend)**

In this approach, Flask acts only as an API, and React is hosted on a high-performance static hosting platform.

### Pros/Cons
- **Pros**: Faster frontend loading (Global CDN), independent deployments (fix frontend without restarting backend).
- **Cons**: Requires CORS setup and managing two services.

### Proposed Changes (Split Services)

#### [MODIFY] [app.py](file:///c:/Users/umarm/OneDrive/Desktop/ICDSS/major/major_big_data/app.py)
Ensure `CORS(app)` is configured to allow your frontend URL.

#### [MODIFY] [frontend/.env](file:///c:/Users/umarm/OneDrive/Desktop/ICDSS/major/major_big_data/frontend/.env) [NEW]
Add `VITE_API_URL=https://your-flask-app.onrender.com`.

#### [MODIFY] [frontend/src/api.js](file:///c:/Users/umarm/OneDrive/Desktop/ICDSS/major/major_big_data/frontend/src/api.js) (or similar)
Update API calls to use `import.meta.env.VITE_API_URL`.

### Config (Split)
- **Render (Flask)**:
    - Build: `pip install -r requirements.txt`
    - Start: `gunicorn app:app`
- **Vercel (React)**:
    - Framework Preset: Vite
    - Build Command: `npm run build`
    - Output Directory: `dist`

---

## User Review Required

> [!IMPORTANT]
> **Option 1 (All-in-One)** is recommended for major projects/presentations as it is "one link" and less prone to configuration errors.

## Verification Plan

### Automated Tests
- Verify all Python imports are in `requirements.txt`.
- Check React build output path matches Flask static config.

### Manual Verification
- You will need to push the new config files to your GitHub repo.
- Connect the repo to Render/Vercel.
