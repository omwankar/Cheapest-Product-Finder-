"""Smoke test search API for laptop under 50k."""
import json
import urllib.parse
import urllib.request

q = "Laptop under 50k"
url = "http://127.0.0.1:8000/api/search?" + urllib.parse.urlencode(
    {"q": q, "fresh": "true", "limit": "10"}
)
with urllib.request.urlopen(url, timeout=180) as resp:
    data = json.loads(resp.read().decode())

print("parsed_query:", data.get("parsed_query"))
print("applied_filters:", data.get("applied_filters"))
print("total_results:", data.get("total_results"))
for r in data.get("results", []):
    print(f"  - {r['name'][:75]} | Rs{r['best_price']} | {r['category']}")
