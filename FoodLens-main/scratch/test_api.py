import requests
import numpy as np
from PIL import Image
import io

print("1. Testing GET / ...")
r0 = requests.get("http://127.0.0.1:8080/")
print(f"Status: {r0.status_code}, Response: {r0.json()}")

print("\n2. Testing POST /webhook ...")
r1 = requests.post("http://127.0.0.1:8080/webhook")
print(f"Status: {r1.status_code}, Response: {r1.json()}")

print("\n3. Testing POST /predict with a synthetic image ...")
# Generate synthetic image
img_np = np.zeros((400, 600, 3), dtype=np.uint8)
img_np[50:350, 100:500] = [180, 80, 50]
img = Image.fromarray(img_np)

img_bytes = io.BytesIO()
img.save(img_bytes, format='JPEG')
img_bytes.seek(0)

files = {'image': ('test_food.jpg', img_bytes, 'image/jpeg')}
r2 = requests.post("http://127.0.0.1:8080/predict", files=files)
print(f"Status: {r2.status_code}")
res_json = r2.json()
print("Keys in response:", list(res_json.keys()))
print("Calories:", res_json.get("calories"))
print("Protein:", res_json.get("protein"))
print("Carbs:", res_json.get("carbs"))
print("Fat:", res_json.get("fat"))
print("Food mass:", res_json.get("estimated_foodmass"))
print("Model used:", res_json.get("model_used"))
print("Annotated image length:", len(res_json.get("annotated_image", "")))
