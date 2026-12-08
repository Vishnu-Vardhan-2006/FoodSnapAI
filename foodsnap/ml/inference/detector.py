import os
import io
import time
import base64
import numpy as np
from PIL import Image

try:
    from ..config.foodseg103_classes import FOODSEG103_NUTRITION
except ImportError:
    from foodsnap.ml.config.foodseg103_classes import FOODSEG103_NUTRITION

try:
    from .ocr_guard import analyze_text, looks_like_paper_or_document
except ImportError:
    from foodsnap.ml.inference.ocr_guard import analyze_text, looks_like_paper_or_document

NOT_FOOD_MESSAGE = "Please upload a valid food image."
LABEL_MESSAGE = "This looks like a label, document, or printed text — not actual food. Ingredient names on packaging are not logged as food."

COCO_FOOD_MAP = {
    "donut": "cake",
    "cake": "cake",
    "sandwich": "bread",
    "pizza": "pizza",
    "hot dog": "sausage",
    "broccoli": "broccoli",
    "carrot": "carrot",
    "apple": "apple",
    "banana": "banana",
    "orange": "orange",
}

# Scene objects that commonly appear WITH a meal (do not reject the image)
TABLEWARE_CONTEXT = {
    "dining table", "chair", "cup", "fork", "knife", "spoon", "bowl",
    "wine glass", "bottle", "vase",
}

# Clear non-food subjects (bike, car, paper/book, electronics, animals, etc.)
NON_FOOD_SUBJECTS = {
    "person", "car", "truck", "bus", "motorcycle", "bicycle", "airplane",
    "train", "boat", "traffic light", "fire hydrant", "stop sign",
    "parking meter", "bench", "bird", "cat", "dog", "horse", "sheep",
    "cow", "elephant", "bear", "zebra", "giraffe", "backpack", "umbrella",
    "handbag", "tie", "suitcase", "frisbee", "skis", "snowboard",
    "sports ball", "kite", "baseball bat", "baseball glove", "skateboard",
    "surfboard", "tennis racket", "potted plant", "bed", "toilet", "tv",
    "laptop", "mouse", "remote", "keyboard", "cell phone", "microwave",
    "oven", "toaster", "sink", "refrigerator", "book", "clock", "scissors",
    "teddy bear", "hair drier", "toothbrush",
}

AMBIGUOUS_FOOD_CLASSES = {"other ingredients", "oh", "sauce"}
MIN_FOOD_CONF = 0.42
MIN_FOOD_AREA = 0.012
MIN_NONFOOD_AREA_TO_REJECT = 0.10


def _reject(start_time, model_name, message=NOT_FOOD_MESSAGE):
    return {
        "is_food": False,
        "message": message,
        "inference_time": f"{round(time.time() - start_time, 2)}s",
        "model_used": model_name,
        "detections": [],
    }


def _box_area_ratio(xyxy, total_img_area):
    area = abs((xyxy[2] - xyxy[0]) * (xyxy[3] - xyxy[1]))
    return min(1.0, area / max(total_img_area, 1.0))


def _nutrition_item(food_name, conf, xyxy, area_ratio):
    nutr = FOODSEG103_NUTRITION.get(food_name)
    if not nutr:
        return None
    portion_scale = max(0.5, min(2.5, area_ratio / 0.15))
    item_mass = round(nutr["serving"] * portion_scale, 0)
    item_p = round((item_mass / 100.0) * nutr["p"], 1)
    item_c = round((item_mass / 100.0) * nutr["c"], 1)
    item_f = round((item_mass / 100.0) * nutr["f"], 1)
    item_fiber = round((item_mass / 100.0) * nutr["fiber"], 1)
    item_cal = round((item_p * 4.0) + (item_c * 4.0) + (item_f * 9.0))
    return {
        "class_name": food_name,
        "name": food_name,
        "confidence": round(conf, 3),
        "box": [round(c, 1) for c in xyxy],
        "area_ratio": round(area_ratio, 4),
        "estimated_portion_grams": item_mass,
        "portionGrams": item_mass,
        "calories": item_cal,
        "protein": item_p,
        "carbs": item_c,
        "fat": item_f,
        "fiber": item_fiber,
    }


class FoodDetector:
    def __init__(self, model_path=None):
        self.coco_model = None
        self.food_model = None
        self.model = None
        self.model_name = "YOLOv11-FoodNet"

        base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))

        coco_candidates = [
            os.path.join(base_dir, "yolo11n-seg.pt"),
            os.path.join(base_dir, "yolo11n.pt"),
            "yolo11n-seg.pt",
            "yolo11n.pt",
        ]
        for path in coco_candidates:
            if os.path.exists(path):
                try:
                    from ultralytics import YOLO
                    self.coco_model = YOLO(path)
                    print(f"[FoodDetector] Loaded COCO model from {path}")
                    break
                except Exception as e:
                    print(f"[FoodDetector] Failed loading COCO model from {path}: {e}")

        food_candidates = [
            model_path,
            os.path.join(base_dir, "FoodLens-main", "YOLOn_trained", "weights", "best.pt"),
            os.path.join(base_dir, "FoodLens-main", "YOLOl_trained", "weights", "best.pt"),
            os.path.join(base_dir, "YOLOn_trained", "weights", "best.pt"),
            os.path.join(base_dir, "YOLOl_trained", "weights", "best.pt"),
        ]
        for path in food_candidates:
            if path and os.path.exists(path):
                try:
                    from ultralytics import YOLO
                    self.food_model = YOLO(path)
                    print(f"[FoodDetector] Loaded FoodSeg model from {path}")
                    break
                except Exception as e:
                    print(f"[FoodDetector] Failed loading FoodSeg model from {path}: {e}")

        self.model = self.food_model or self.coco_model
        if self.food_model:
            self.model_name = "YOLOv11-FoodSeg103"
        elif self.coco_model:
            self.model_name = "YOLOv11-COCO"

    def detect(self, image_input, conf_threshold=0.4):
        start_time = time.time()
        conf_threshold = max(float(conf_threshold or 0.4), MIN_FOOD_CONF)

        if isinstance(image_input, bytes):
            image = Image.open(io.BytesIO(image_input)).convert("RGB")
        elif isinstance(image_input, str):
            image = Image.open(image_input).convert("RGB")
        elif isinstance(image_input, Image.Image):
            image = image_input.convert("RGB")
        else:
            raise ValueError("Unsupported image input type")

        img_w, img_h = image.size
        total_img_area = float(img_w * img_h)

        ocr_info = analyze_text(image)
        document_like = ocr_info.get("is_document") or looks_like_paper_or_document(image)

        coco_food_hits = []
        nonfood_hits = []
        if self.coco_model is not None:
            try:
                coco_res = self.coco_model.predict(source=image, conf=0.28, verbose=False)[0]
                if coco_res.boxes is not None and len(coco_res.boxes) > 0:
                    for box in coco_res.boxes:
                        cls_id = int(box.cls[0].item())
                        conf = float(box.conf[0].item())
                        raw_name = self.coco_model.names.get(cls_id, "").lower().strip()
                        xyxy = box.xyxy[0].cpu().numpy().tolist()
                        area_ratio = _box_area_ratio(xyxy, total_img_area)

                        if raw_name in COCO_FOOD_MAP:
                            coco_food_hits.append((raw_name, conf, xyxy, area_ratio))
                        elif raw_name in NON_FOOD_SUBJECTS:
                            nonfood_hits.append((raw_name, conf, area_ratio))
                        elif raw_name in TABLEWARE_CONTEXT:
                            continue
            except Exception as e:
                print(f"[FoodDetector] COCO scene check warning: {e}")

        strongest_nonfood = max(nonfood_hits, key=lambda x: x[2], default=None)
        strongest_coco_food = max(coco_food_hits, key=lambda x: x[1], default=None)

        # Bike, car, person, book/paper, electronics, etc. dominating the frame
        if strongest_nonfood and strongest_nonfood[2] >= MIN_NONFOOD_AREA_TO_REJECT:
            if not strongest_coco_food or strongest_coco_food[1] < 0.45:
                return _reject(start_time, self.model_name)

        # Printed paper / nutrition labels without a real food object
        if (ocr_info.get("is_label") or document_like) and not strongest_coco_food:
            return _reject(start_time, self.model_name, LABEL_MESSAGE)

        detections = []
        ingredients = set()
        best_plot_res = None

        if self.food_model is not None:
            try:
                food_res = self.food_model.predict(source=image, conf=conf_threshold, verbose=False)[0]
                best_plot_res = food_res
                if food_res.boxes is not None and len(food_res.boxes) > 0:
                    for box in food_res.boxes:
                        cls_id = int(box.cls[0].item())
                        conf = float(box.conf[0].item())
                        raw_name = self.food_model.names.get(cls_id, "").lower().strip()
                        if raw_name not in FOODSEG103_NUTRITION:
                            continue
                        if raw_name in AMBIGUOUS_FOOD_CLASSES and conf < 0.72:
                            continue
                        if conf < MIN_FOOD_CONF:
                            continue
                        xyxy = box.xyxy[0].cpu().numpy().tolist()
                        area_ratio = _box_area_ratio(xyxy, total_img_area)
                        if area_ratio < MIN_FOOD_AREA:
                            continue
                        item = _nutrition_item(raw_name, conf, xyxy, area_ratio)
                        if item:
                            detections.append(item)
                            ingredients.add(raw_name)
            except Exception as e:
                print(f"[FoodDetector] Food model prediction error: {e}")

        # FoodSeg models always output a food class. If COCO saw a non-food subject
        # and FoodSeg confidence is weak, treat as hallucination.
        if strongest_nonfood and detections:
            best_food_conf = max(d["confidence"] for d in detections)
            if best_food_conf < 0.62 and strongest_nonfood[2] >= 0.08:
                return _reject(start_time, self.model_name)

        if (ocr_info.get("is_label") or document_like) and detections:
            best_food_conf = max(d["confidence"] for d in detections)
            if best_food_conf < 0.7 and not strongest_coco_food:
                return _reject(start_time, self.model_name, LABEL_MESSAGE)

        if len(detections) == 0 and self.coco_model is not None:
            try:
                for raw_name, conf, xyxy, area_ratio in coco_food_hits:
                    if conf < MIN_FOOD_CONF or area_ratio < MIN_FOOD_AREA:
                        continue
                    food_name = COCO_FOOD_MAP[raw_name]
                    item = _nutrition_item(food_name, conf, xyxy, area_ratio)
                    if item:
                        detections.append(item)
                        ingredients.add(food_name)
                        best_plot_res = None
            except Exception as e:
                print(f"[FoodDetector] COCO food mapping error: {e}")

        if len(detections) == 0:
            return _reject(start_time, self.model_name)

        annotated_b64 = None
        if best_plot_res is not None:
            try:
                plotted_bgr = best_plot_res.plot()
                plotted_rgb = plotted_bgr[..., ::-1]
                annotated_pil = Image.fromarray(plotted_rgb)
                buf = io.BytesIO()
                annotated_pil.save(buf, format="JPEG", quality=85)
                img_b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
                annotated_b64 = f"data:image/jpeg;base64,{img_b64}"
            except Exception:
                pass

        total_p = round(sum(d["protein"] for d in detections), 1)
        total_c = round(sum(d["carbs"] for d in detections), 1)
        total_f = round(sum(d["fat"] for d in detections), 1)
        total_fiber = round(sum(d["fiber"] for d in detections), 1)
        total_mass = round(sum(d["estimated_portion_grams"] for d in detections), 0)
        total_cal = round((total_p * 4.0) + (total_c * 4.0) + (total_f * 9.0))

        return {
            "is_food": True,
            "status": "success",
            "model_used": self.model_name,
            "inference_time": f"{round(time.time() - start_time, 2)}s",
            "annotated_image": annotated_b64,
            "detections": detections,
            "ingredients": sorted(list(ingredients)),
            "estimated_nutrition": {
                "calories": total_cal,
                "protein": total_p,
                "carbs": total_c,
                "fat": total_f,
                "fiber": total_fiber,
                "total_mass_grams": total_mass,
            },
        }
