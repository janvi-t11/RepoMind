import os, httpx
from dotenv import load_dotenv
load_dotenv()

groq_key = os.getenv("GROQ_API_KEY")
jina_key = os.getenv("JINA_API_KEY")

print("=== API KEY CHECK ===")
print(f"Groq key present: {bool(groq_key)}")
print(f"Jina key present:  {bool(jina_key)}")

print()
print("=== JINA EMBEDDING TEST ===")
r = httpx.post(
    "https://api.jina.ai/v1/embeddings",
    json={"model": "jina-embeddings-v3", "input": ["def authenticate_user(token): pass"], "task": "retrieval.passage"},
    headers={"Authorization": f"Bearer {jina_key}", "Content-Type": "application/json"},
    timeout=20.0,
)
print(f"Status: {r.status_code}")
if r.status_code == 200:
    vec = r.json()["data"][0]["embedding"]
    print(f"Embedding dim: {len(vec)}  |  First 5 values: {[round(v,4) for v in vec[:5]]}")
    print("Jina: PASS")
else:
    print(f"Error: {r.text[:300]}")
    print("Jina: FAIL")

print()
print("=== GROQ LLM TEST ===")
r2 = httpx.post(
    "https://api.groq.com/openai/v1/chat/completions",
    json={"model": "qwen/qwen3.8-27b", "messages": [{"role": "user", "content": "Say exactly: RepoMind OK"}], "max_tokens": 20},
    headers={"Authorization": f"Bearer {groq_key}", "Content-Type": "application/json"},
    timeout=20.0,
)
print(f"Status: {r2.status_code}")
if r2.status_code == 200:
    answer = r2.json()["choices"][0]["message"]["content"]
    print(f"Response: {answer}")
    print("Groq: PASS")
else:
    print(f"Error: {r2.text[:300]}")
    print("Groq: FAIL")
