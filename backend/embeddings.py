import os
import numpy as np
import httpx
import re
from typing import List, Tuple, Optional
from backend.models import CodeEntity, SearchResult


class VectorIndexingEngine:
    """
    100% Cloud-based Semantic Search Engine using Jina AI Embeddings API.
    No local model files. No torch. No FAISS. No GPU required.
    Falls back to keyword search if Jina API is unavailable.
    """

    JINA_API_URL = "https://api.jina.ai/v1/embeddings"
    JINA_MODEL = "jina-embeddings-v3"

    def __init__(self):
        self.api_key: Optional[str] = os.getenv("JINA_API_KEY")
        self.indexed_entities: List[CodeEntity] = []
        self.embeddings_matrix: Optional[np.ndarray] = None
        self.using_fallback: bool = False

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _headers(self) -> dict:
        return {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

    def _embed_batch(self, texts: List[str], task: str = "retrieval.passage") -> Optional[np.ndarray]:
        """Call Jina AI and return a (N, D) float32 array, or None on failure."""
        if not self.api_key or not texts:
            return None
        try:
            payload = {
                "model": self.JINA_MODEL,
                "input": texts,
                "task": task,
            }
            r = httpx.post(
                self.JINA_API_URL,
                json=payload,
                headers=self._headers(),
                timeout=30.0,
            )
            if r.status_code == 200:
                data = r.json()["data"]
                vecs = [item["embedding"] for item in sorted(data, key=lambda x: x["index"])]
                return np.array(vecs, dtype=np.float32)
            else:
                print(f"[Jina] HTTP {r.status_code}: {r.text[:200]}")
        except Exception as e:
            print(f"[Jina] Embedding error: {e}")
        return None

    @staticmethod
    def _normalise(mat: np.ndarray) -> np.ndarray:
        norms = np.linalg.norm(mat, axis=1, keepdims=True)
        return mat / np.maximum(norms, 1e-10)

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def build_index(self, entities: List[CodeEntity]):
        """
        Encode all code entities via Jina AI and store normalised embedding matrix.
        Falls back to keyword search silently if the API call fails.
        """
        self.indexed_entities = [e for e in entities if e.name]
        self.embeddings_matrix = None
        self.using_fallback = False

        if not self.indexed_entities:
            return

        if not self.api_key:
            print("[Jina] JINA_API_KEY not set — using keyword fallback.")
            self.using_fallback = True
            return

        texts = [
            f"{e.entity_type.value} {e.name} in {e.file_path}. {e.docstring or ''}"
            for e in self.indexed_entities
        ]

        # Jina supports up to 2048 items per request; batch at 100 to be safe
        all_vecs: List[np.ndarray] = []
        for i in range(0, len(texts), 100):
            batch_vecs = self._embed_batch(texts[i : i + 100], task="retrieval.passage")
            if batch_vecs is None:
                print("[Jina] Embedding failed — switching to keyword fallback.")
                self.using_fallback = True
                return
            all_vecs.append(batch_vecs)

        raw = np.vstack(all_vecs)
        self.embeddings_matrix = self._normalise(raw)
        print(f"[Jina] Index built: {len(self.indexed_entities)} entities, dim={raw.shape[1]}")

    def search(self, query: str, top_k: int = 5) -> List[SearchResult]:
        """
        Semantic search via Jina query embedding + cosine similarity.
        Automatically falls back to keyword search when cloud is unavailable.
        """
        if not self.indexed_entities:
            return []

        # --- Cloud semantic search ---
        if (
            not self.using_fallback
            and self.embeddings_matrix is not None
            and self.api_key
        ):
            try:
                q_vecs = self._embed_batch([query], task="retrieval.query")
                if q_vecs is not None:
                    q_vec = self._normalise(q_vecs)[0]           # shape (D,)
                    scores = self.embeddings_matrix @ q_vec       # shape (N,)
                    top_indices = np.argsort(scores)[::-1][:top_k]
                    results = []
                    for idx in top_indices:
                        score = float(scores[idx])
                        if score <= 0:
                            continue
                        entity = self.indexed_entities[int(idx)]
                        results.append(
                            SearchResult(
                                entity_id=entity.id,
                                name=entity.name,
                                entity_type=entity.entity_type,
                                file_path=entity.file_path,
                                line_start=entity.line_start,
                                score=score,
                                snippet=f"{entity.entity_type.value} {entity.name} ({entity.file_path})",
                            )
                        )
                    if results:
                        return results
            except Exception as e:
                print(f"[Jina] Search error: {e}")

        # --- Keyword fallback ---
        return self._keyword_search(query, top_k)

    def _keyword_search(self, query: str, top_k: int) -> List[SearchResult]:
        """Deterministic substring/stem keyword search — zero external dependencies."""
        query_words = [w for w in re.findall(r"[a-zA-Z0-9]+", query.lower()) if len(w) >= 3]
        if not query_words:
            query_words = query.lower().split()

        scored: List[Tuple[float, CodeEntity]] = []
        for entity in self.indexed_entities:
            target_str = f"{entity.name} {entity.file_path} {entity.entity_type.value}".lower()
            target_tokens = set(re.findall(r"[a-zA-Z0-9]+", target_str))
            matches = sum(
                1
                for w in query_words
                if w in target_str
                or any(tok for tok in target_tokens if len(tok) >= 3 and (tok in w or w in tok))
            )
            if matches > 0:
                scored.append((matches / max(1, len(query_words)), entity))

        scored.sort(key=lambda x: x[0], reverse=True)
        return [
            SearchResult(
                entity_id=e.id,
                name=e.name,
                entity_type=e.entity_type,
                file_path=e.file_path,
                line_start=e.line_start,
                score=score,
                snippet=f"{e.entity_type.value} {e.name} ({e.file_path})",
            )
            for score, e in scored[:top_k]
        ]
