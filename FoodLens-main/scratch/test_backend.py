import os
import sys
import numpy as np
from PIL import Image

# Import app logic from dummy_server
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dummy_server')))
from app import load_yolo_model, FOODSEG103_NUTRITION, YOLO_LARGE_PATH

print("Testing YOLO model loading...")
yolo = load_yolo_model()

if yolo is not None:
    print(f"Successfully loaded YOLO model! Number of classes: {len(yolo.names)}")
    print(f"Sample class names: {list(yolo.names.values())[:10]}")

    # Create dummy food image (e.g. 640x480 RGB image with some colorful shapes)
    img_np = np.zeros((480, 640, 3), dtype=np.uint8)
    img_np[100:300, 200:400] = [200, 50, 50] # red rectangle
    img = Image.fromarray(img_np)

    results = yolo.predict(source=img, conf=0.1)
    res = results[0]
    print("Inference executed cleanly!")
    plotted = res.plot()
    print(f"Annotated image generated with shape: {plotted.shape}")
else:
    print("Failed to load YOLO model.")
