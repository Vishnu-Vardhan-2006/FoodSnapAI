import requests
import numpy as np
from PIL import Image
import io

# 1. Test synthetic non-food / plain image (blank grey)
print("1. Sending blank non-food image to /predict ...")
img_blank = Image.fromarray(np.full((400, 400, 3), 128, dtype=np.uint8))
buf1 = io.BytesIO()
img_blank.save(buf1, format='JPEG')
buf1.seek(0)

r1 = requests.post("http://127.0.0.1:8080/predict", files={'image': ('blank.jpg', buf1, 'image/jpeg')})
print("Status Code:", r1.status_code)
print("Response JSON:", r1.json())

# 2. Test synthetic food image
print("\n2. Sending synthetic food image (bright red blob) to /predict ...")
img_food = np.zeros((400, 600, 3), dtype=np.uint8)
img_food[50:350, 100:500] = [200, 30, 30]
buf2 = io.BytesIO()
Image.fromarray(img_food).save(buf2, format='JPEG')
buf2.seek(0)

r2 = requests.post("http://127.0.0.1:8080/predict", files={'image': ('food.jpg', buf2, 'image/jpeg')})
print("Status Code:", r2.status_code)
print("Response Status:", r2.json().get("status"))
