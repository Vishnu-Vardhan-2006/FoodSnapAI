from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
import os
import io
import time
import base64
import numpy as np
from PIL import Image

app = Flask(__name__)
CORS(app, origins="*")

# Absolute path resolution for model weights
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
YOLO_LARGE_PATH = os.path.join(BASE_DIR, 'YOLOl_trained', 'weights', 'best.pt')
YOLO_NANO_PATH = os.path.join(BASE_DIR, 'YOLOn_trained', 'weights', 'best.pt')

model = None
model_name_used = "None"

def load_yolo_model():
    global model, model_name_used
    if model is not None:
        return model
    
    try:
        from ultralytics import YOLO
        if os.path.exists(YOLO_LARGE_PATH):
            print(f"Loading YOLOv11l-seg model from {YOLO_LARGE_PATH}...")
            model = YOLO(YOLO_LARGE_PATH)
            model_name_used = "YOLOv11l-seg (Large)"
        elif os.path.exists(YOLO_NANO_PATH):
            print(f"Loading YOLOv11n-seg model from {YOLO_NANO_PATH}...")
            model = YOLO(YOLO_NANO_PATH)
            model_name_used = "YOLOv11n-seg (Nano)"
        else:
            print("Warning: Neither YOLOl nor YOLOn weights found!")
    except Exception as e:
        print(f"Error loading YOLO model: {e}")
    
    return model

# FoodSeg103 Nutritional Database (per 100g)
FOODSEG103_NUTRITION = {
    "candy": {"p": 2.0, "c": 85.0, "f": 5.0, "serving": 50},
    "egg tart": {"p": 5.0, "c": 30.0, "f": 15.0, "serving": 80},
    "french fries": {"p": 3.4, "c": 41.0, "f": 15.0, "serving": 150},
    "chocolate": {"p": 4.9, "c": 60.0, "f": 30.0, "serving": 40},
    "biscuit": {"p": 7.0, "c": 68.0, "f": 18.0, "serving": 60},
    "popcorn": {"p": 12.0, "c": 78.0, "f": 4.5, "serving": 40},
    "pudding": {"p": 3.5, "c": 22.0, "f": 4.0, "serving": 120},
    "ice cream": {"p": 3.5, "c": 24.0, "f": 11.0, "serving": 100},
    "cheese butter": {"p": 1.0, "c": 0.5, "f": 81.0, "serving": 30},
    "cake": {"p": 5.0, "c": 55.0, "f": 16.0, "serving": 100},
    "wine": {"p": 0.1, "c": 2.6, "f": 0.0, "serving": 150},
    "milkshake": {"p": 3.0, "c": 20.0, "f": 5.0, "serving": 250},
    "coffee": {"p": 0.1, "c": 0.0, "f": 0.0, "serving": 200},
    "juice": {"p": 0.5, "c": 11.0, "f": 0.2, "serving": 200},
    "milk": {"p": 3.4, "c": 5.0, "f": 3.6, "serving": 200},
    "tea": {"p": 0.0, "c": 0.2, "f": 0.0, "serving": 200},
    "almond": {"p": 21.0, "c": 22.0, "f": 50.0, "serving": 30},
    "red beans": {"p": 8.0, "c": 20.0, "f": 0.5, "serving": 100},
    "cashew": {"p": 18.0, "c": 30.0, "f": 44.0, "serving": 30},
    "dried cranberries": {"p": 0.5, "c": 82.0, "f": 1.4, "serving": 40},
    "soy": {"p": 13.0, "c": 10.0, "f": 6.8, "serving": 100},
    "walnut": {"p": 15.0, "c": 14.0, "f": 65.0, "serving": 30},
    "peanut": {"p": 26.0, "c": 16.0, "f": 49.0, "serving": 30},
    "egg": {"p": 13.0, "c": 1.1, "f": 11.0, "serving": 100},
    "apple": {"p": 0.3, "c": 14.0, "f": 0.2, "serving": 150},
    "date": {"p": 2.5, "c": 75.0, "f": 0.4, "serving": 50},
    "apricot": {"p": 1.4, "c": 11.0, "f": 0.4, "serving": 70},
    "avocado": {"p": 2.0, "c": 8.5, "f": 15.0, "serving": 100},
    "banana": {"p": 1.1, "c": 23.0, "f": 0.3, "serving": 120},
    "strawberry": {"p": 0.7, "c": 7.7, "f": 0.3, "serving": 100},
    "cherry": {"p": 1.1, "c": 16.0, "f": 0.2, "serving": 80},
    "blueberry": {"p": 0.7, "c": 14.0, "f": 0.3, "serving": 80},
    "raspberry": {"p": 1.2, "c": 12.0, "f": 0.7, "serving": 80},
    "mango": {"p": 0.8, "c": 15.0, "f": 0.4, "serving": 150},
    "olives": {"p": 0.8, "c": 6.0, "f": 11.0, "serving": 30},
    "peach": {"p": 0.9, "c": 10.0, "f": 0.3, "serving": 130},
    "lemon": {"p": 1.1, "c": 9.0, "f": 0.3, "serving": 50},
    "pear": {"p": 0.4, "c": 15.0, "f": 0.1, "serving": 150},
    "fig": {"p": 0.8, "c": 19.0, "f": 0.3, "serving": 50},
    "pineapple": {"p": 0.5, "c": 13.0, "f": 0.1, "serving": 120},
    "grape": {"p": 0.7, "c": 18.0, "f": 0.2, "serving": 100},
    "kiwi": {"p": 1.1, "c": 15.0, "f": 0.5, "serving": 80},
    "melon": {"p": 0.8, "c": 8.0, "f": 0.2, "serving": 150},
    "orange": {"p": 0.9, "c": 12.0, "f": 0.1, "serving": 130},
    "watermelon": {"p": 0.6, "c": 7.5, "f": 0.2, "serving": 200},
    "steak": {"p": 26.0, "c": 0.0, "f": 15.0, "serving": 200},
    "pork": {"p": 27.0, "c": 0.0, "f": 14.0, "serving": 180},
    "chicken duck": {"p": 27.0, "c": 0.0, "f": 10.0, "serving": 200},
    "sausage": {"p": 12.0, "c": 2.0, "f": 27.0, "serving": 100},
    "fried meat": {"p": 20.0, "c": 8.0, "f": 18.0, "serving": 150},
    "lamb": {"p": 25.0, "c": 0.0, "f": 21.0, "serving": 180},
    "sauce": {"p": 1.0, "c": 10.0, "f": 5.0, "serving": 30},
    "crab": {"p": 19.0, "c": 0.0, "f": 1.5, "serving": 150},
    "fish": {"p": 22.0, "c": 0.0, "f": 5.0, "serving": 180},
    "shellfish": {"p": 14.0, "c": 3.0, "f": 1.0, "serving": 120},
    "shrimp": {"p": 24.0, "c": 0.2, "f": 0.3, "serving": 120},
    "soup": {"p": 3.0, "c": 5.0, "f": 2.0, "serving": 250},
    "bread": {"p": 9.0, "c": 49.0, "f": 3.2, "serving": 80},
    "corn": {"p": 3.4, "c": 21.0, "f": 1.5, "serving": 100},
    "hamburg": {"p": 17.0, "c": 24.0, "f": 14.0, "serving": 220},
    "pizza": {"p": 11.0, "c": 33.0, "f": 10.0, "serving": 180},
    "hanamaki baozi": {"p": 7.5, "c": 45.0, "f": 2.0, "serving": 120},
    "wonton dumplings": {"p": 9.0, "c": 25.0, "f": 6.0, "serving": 150},
    "pasta": {"p": 5.0, "c": 25.0, "f": 1.1, "serving": 200},
    "noodles": {"p": 4.5, "c": 28.0, "f": 2.0, "serving": 200},
    "rice": {"p": 2.7, "c": 28.0, "f": 0.3, "serving": 180},
    "pie": {"p": 4.5, "c": 35.0, "f": 15.0, "serving": 120},
    "tofu": {"p": 8.0, "c": 1.9, "f": 4.8, "serving": 120},
    "eggplant": {"p": 1.0, "c": 6.0, "f": 0.2, "serving": 100},
    "potato": {"p": 2.0, "c": 17.0, "f": 0.1, "serving": 150},
    "garlic": {"p": 6.4, "c": 33.0, "f": 0.5, "serving": 10},
    "cauliflower": {"p": 1.9, "c": 5.0, "f": 0.3, "serving": 100},
    "tomato": {"p": 0.9, "c": 3.9, "f": 0.2, "serving": 100},
    "kelp": {"p": 1.7, "c": 9.6, "f": 0.6, "serving": 50},
    "seaweed": {"p": 5.8, "c": 5.1, "f": 0.3, "serving": 20},
    "spring onion": {"p": 1.8, "c": 7.3, "f": 0.2, "serving": 20},
    "rape": {"p": 2.2, "c": 4.0, "f": 0.4, "serving": 100},
    "ginger": {"p": 1.8, "c": 18.0, "f": 0.8, "serving": 15},
    "okra": {"p": 1.9, "c": 7.5, "f": 0.2, "serving": 80},
    "lettuce": {"p": 1.4, "c": 2.9, "f": 0.2, "serving": 80},
    "pumpkin": {"p": 1.0, "c": 6.5, "f": 0.1, "serving": 120},
    "cucumber": {"p": 0.7, "c": 3.6, "f": 0.1, "serving": 100},
    "white radish": {"p": 0.7, "c": 4.1, "f": 0.1, "serving": 100},
    "carrot": {"p": 0.9, "c": 9.6, "f": 0.2, "serving": 80},
    "asparagus": {"p": 2.2, "c": 3.9, "f": 0.1, "serving": 80},
    "bamboo shoots": {"p": 2.6, "c": 5.2, "f": 0.3, "serving": 80},
    "broccoli": {"p": 2.8, "c": 7.0, "f": 0.4, "serving": 100},
    "celery stick": {"p": 0.7, "c": 3.0, "f": 0.2, "serving": 60},
    "cilantro mint": {"p": 2.1, "c": 3.7, "f": 0.5, "serving": 15},
    "snow peas": {"p": 2.8, "c": 7.5, "f": 0.2, "serving": 80},
    "cabbage": {"p": 1.3, "c": 5.8, "f": 0.1, "serving": 100},
    "bean sprouts": {"p": 3.0, "c": 5.9, "f": 0.2, "serving": 80},
    "onion": {"p": 1.1, "c": 9.3, "f": 0.1, "serving": 80},
    "pepper": {"p": 0.9, "c": 4.6, "f": 0.2, "serving": 60},
    "green beans": {"p": 1.8, "c": 7.0, "f": 0.1, "serving": 80},
    "French beans": {"p": 1.8, "c": 7.0, "f": 0.1, "serving": 80},
    "king oyster mushroom": {"p": 2.2, "c": 6.0, "f": 0.3, "serving": 80},
    "shiitake": {"p": 2.2, "c": 6.8, "f": 0.3, "serving": 60},
    "enoki mushroom": {"p": 2.7, "c": 7.8, "f": 0.3, "serving": 60},
    "oyster mushroom": {"p": 3.3, "c": 6.1, "f": 0.4, "serving": 80},
    "white button mushroom": {"p": 3.1, "c": 3.3, "f": 0.3, "serving": 60},
    "salad": {"p": 1.5, "c": 4.0, "f": 5.0, "serving": 120},
    "other ingredients": {"p": 2.0, "c": 10.0, "f": 3.0, "serving": 80}
}

@app.route('/', methods=['GET'])
def home():
    """Simple health check"""
    return jsonify({
        "status": "running",
        "message": "Webhook server is live!",
        "endpoints": ["/webhook", "/predict"]
    })

@app.route('/webhook', methods=['POST', 'GET'])
def webhook():
    current_date = datetime.now().isoformat()
    print(f"Webhook called at {current_date}")
    if request.method == 'POST' and request.is_json:
        data = request.get_json(silent=True)
        if data:
            print(f"Received data: {data}")
    
    # Standard output adhering strictly to 4-4-9 Atwater formula (43.4*4 + 8.5*4 + 48.1*9 = 640.5 kcal)
    response_data = {
        "list_of_ingredients": 'cherry tomatoes, lime, pepper, mixed greens, chicken apple sausage, olive oil',
        "estimated_foodmass": "645.8g",
        "calories": "640.5 kcal",
        "fat": "48.1g",
        "carbs": "8.5g",
        "protein": "43.4g",
        "inference_time": "3.48s",
        "date": current_date
    }
    return jsonify(response_data)

@app.route('/predict', methods=['POST'])
def predict():
    start_time = time.time()
    current_date = datetime.now().isoformat()

    file = None
    if 'image' in request.files:
        file = request.files['image']
    elif 'file' in request.files:
        file = request.files['file']
    
    if not file:
        return jsonify({"status": "error", "message": "No image file provided in request"}), 400

    try:
        image_bytes = file.read()
        pil_image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception as e:
        return jsonify({"status": "error", "message": f"Invalid image format: {str(e)}"}), 400

    yolo = load_yolo_model()
    if yolo is None:
        return jsonify({"status": "error", "message": "YOLO model unavailable on server"}), 500

    # Run inference with confidence threshold 0.35
    try:
        results = yolo.predict(source=pil_image, conf=0.35)
        res = results[0]
    except Exception as e:
        return jsonify({"status": "error", "message": f"Model inference error: {str(e)}"}), 500

    detected_items = []
    total_mass_g = 0.0
    total_protein_g = 0.0
    total_carbs_g = 0.0
    total_fat_g = 0.0
    ingredients_set = set()

    img_w, img_h = pil_image.size
    total_img_area = float(img_w * img_h)

    if res.boxes is not None and len(res.boxes) > 0:
        boxes = res.boxes
        masks = res.masks if hasattr(res, 'masks') and res.masks is not None else None

        for idx, box in enumerate(boxes):
            cls_id = int(box.cls[0].item())
            conf = float(box.conf[0].item())

            # Only accept valid FoodSeg103 classes (0 to 102)
            if cls_id < 0 or cls_id >= 103:
                continue

            cls_name = yolo.names.get(cls_id, f"food_class_{cls_id}")

            # Get area ratio
            if masks is not None and idx < len(masks.data):
                mask_np = masks.data[idx].cpu().numpy()
                area_pixels = float(np.sum(mask_np > 0.5))
                mask_h, mask_w = mask_np.shape
                area_ratio = area_pixels / float(mask_w * mask_h)
            else:
                xywh = box.xywh[0].cpu().numpy()
                area_ratio = (xywh[2] * xywh[3]) / total_img_area

            nutr = FOODSEG103_NUTRITION.get(cls_name.lower(), {"p": 5.0, "c": 15.0, "f": 5.0, "serving": 100})
            
            portion_scale = max(0.4, min(2.5, area_ratio / 0.15))
            estimated_item_mass = round(nutr["serving"] * portion_scale, 1)

            item_p = round((estimated_item_mass / 100.0) * nutr["p"], 1)
            item_c = round((estimated_item_mass / 100.0) * nutr["c"], 1)
            item_f = round((estimated_item_mass / 100.0) * nutr["f"], 1)
            item_cal = round((item_p * 4.0) + (item_c * 4.0) + (item_f * 9.0), 1)

            total_mass_g += estimated_item_mass
            total_protein_g += item_p
            total_carbs_g += item_c
            total_fat_g += item_f
            ingredients_set.add(cls_name)

            detected_items.append({
                "class_name": cls_name,
                "confidence": round(conf, 3),
                "mass_g": estimated_item_mass,
                "calories": item_cal,
                "protein_g": item_p,
                "carbs_g": item_c,
                "fat_g": item_f
            })

    elapsed_time = round(time.time() - start_time, 2)

    # CRITICAL CHECK: If NO food items detected in the image
    if len(detected_items) == 0:
        return jsonify({
            "status": "no_food_detected",
            "message": "No food items detected in this image. Please upload or capture a clear image containing food.",
            "inference_time": f"{elapsed_time}s",
            "date": current_date,
            "model_used": model_name_used
        })

    # Render annotated image
    try:
        plotted_bgr = res.plot()
        plotted_rgb = plotted_bgr[..., ::-1]
        annotated_pil = Image.fromarray(plotted_rgb)
        
        buffered = io.BytesIO()
        annotated_pil.save(buffered, format="JPEG", quality=88)
        img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
        annotated_b64 = f"data:image/jpeg;base64,{img_str}"
    except Exception as e:
        print(f"Error plotting annotated image: {e}")
        annotated_b64 = None

    total_protein_g = round(total_protein_g, 1)
    total_carbs_g = round(total_carbs_g, 1)
    total_fat_g = round(total_fat_g, 1)
    total_mass_g = round(total_mass_g, 1)
    total_calories = round((total_protein_g * 4.0) + (total_carbs_g * 4.0) + (total_fat_g * 9.0), 1)

    response_data = {
        "status": "success",
        "calories": f"{total_calories} kcal",
        "protein": f"{total_protein_g}g",
        "carbs": f"{total_carbs_g}g",
        "fat": f"{total_fat_g}g",
        "estimated_foodmass": f"{total_mass_g}g",
        "list_of_ingredients": ", ".join(sorted(list(ingredients_set))),
        "inference_time": f"{elapsed_time}s",
        "date": current_date,
        "annotated_image": annotated_b64,
        "detected_items": detected_items,
        "model_used": model_name_used
    }

    return jsonify(response_data)

if __name__ == '__main__':
    load_yolo_model()
    port = int(os.environ.get('PORT', 8080))
    print(f"Starting FoodLens Flask server on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=False)
