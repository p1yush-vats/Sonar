import requests

url = "http://127.0.0.1:8000/recognize"

path = r"dataset/A$AP Rocky/Everyday (feat. Rod Stewart, Miguel & Mark Ronson).wav"

with open(path, "rb") as f:
    files = {"audio": ("test.wav", f, "audio/wav")}
    r = requests.post(url, files=files)

print(r.status_code)
print(r.text)
