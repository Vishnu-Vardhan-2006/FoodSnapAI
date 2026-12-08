# FoodLens (FoodSnap)

AI food scanner and daily nutrition tracker. Photograph a meal, identify ingredients, estimate calories/macros, and log Meal 1 / Meal 2 / Meal 3 (and more) against a personal daily calorie limit.

## What this version fixes

1. **Non-food images are rejected**  
   Bikes, cars, paper, people, electronics, and similar subjects no longer receive protein/calorie numbers. The scanner shows: **“Please upload a valid food image.”**

2. **OCR / label text is not treated as food**  
   Nutrition-facts labels, ingredient lists, and printed documents are not converted into fake ingredients. Only visually detected food is logged.

3. **Calorie-limit warning**  
   When saved meals (Meal 1, 2, 3, …) push intake over the daily calorie goal, a **warning notification** appears (toast + dashboard/meals banner + red bell).

4. **Dark mode and light mode**  
   Settings → Appearance.  
   - **Dark mode** = current dark interface  
   - **Light mode** = white interface  
   There is also a sun/moon toggle in the top navbar.

5. **Blank Screen & Session Stability Fix**  
   Fixed the intermittent blank-screen/flash issue on refresh by ensuring transient network drops do not wipe local auth sessions, and synchronizing authenticated routing state with verification completion.

## Project layout

```
foodsnap/
  frontend/     React + Vite app
  backend/      Node.js / Express API
  ml/           Python YOLO inference service
```

## Run locally

You need **Node.js 18+**, **Python 3.10+**, and MongoDB (or the in-memory server already used by the backend if configured).

### 1. ML service (food detection)

```bash
cd foodsnap
pip install flask flask-cors pillow numpy ultralytics pytesseract
python -m foodsnap.ml.ml_service
```

Optional: install [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) so printed labels are recognized more reliably. The app still works without it.

Default ML URL: `http://127.0.0.1:5001`

Place a COCO YOLO weight such as `yolo11n.pt` or `yolo11n-seg.pt` in the repo root (or keep your FoodSeg `best.pt` under `YOLOn_trained/weights/`).

### 2. Backend API

```bash
cd foodsnap/backend
npm install
npm start
```

Typical API port: `5000`. Set `ML_SERVICE_URL=http://127.0.0.1:5001` if needed.

### 3. Frontend

```bash
cd foodsnap/frontend
npm install
npm run dev
```

Open the Vite URL (usually `http://localhost:5173`), register/login, complete profile targets, then use **Food Scanner** and **Meals**.

## How to use the four features

| Feature | Where |
| --- | --- |
| Scan / upload food | Food Scanner — camera or file upload |
| Non-food error | Same screen — error modal, no calories shown |
| Meal tracking + over-limit warning | Meals + Dashboard after saving Meal 1/2/3/… |
| Dark / Light | Settings → Appearance, or navbar sun/moon icon |

## Notes

- Nutrition values are **estimates** (visual portion × standard per-100g data).
- Unknown or OCR-only words are **not** mapped to default calories.
- Daily calorie target comes from your profile (BMR/TDEE settings).
