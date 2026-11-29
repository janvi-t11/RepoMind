import os
import re
import httpx
from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from backend.models import LocationEvidence, GraphNode, GraphEdge, AIQueryResponse

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

class LLMProvider(ABC):
    """Abstract Base Class for LLM Reasoning Providers."""

    @abstractmethod
    def generate_explanation(self, query: str, evidence: List[LocationEvidence], 
                             nodes: List[GraphNode], edges: List[GraphEdge]) -> AIQueryResponse:
        pass

    @abstractmethod
    def check_status(self) -> Dict[str, Any]:
        pass

class GroqProvider(LLMProvider):
    """Ultra-fast Cloud Groq Reasoning Provider using LPU inference."""

    # Models verified live on this Groq account (confirmed via /v1/models)
    SUPPORTED_MODELS = [
        "qwen/qwen3.8-27b",          # Primary — fast & capable
        "openai/gpt-oss-120b",        # Fallback 1 — highest quality
        "openai/gpt-oss-20b",         # Fallback 2 — fastest
    ]

    def __init__(self, api_key: Optional[str] = None, model: str = "qwen/qwen3.8-27b"):
        self.api_key = api_key or os.getenv("GROQ_API_KEY")
        self.base_url = "https://api.groq.com/openai/v1/chat/completions"
        self.model = model

    def check_status(self) -> Dict[str, Any]:
        if not self.api_key:
            return {"available": False, "provider": "groq", "message": "GROQ_API_KEY not configured"}
        return {"available": True, "provider": "groq", "active_model": self.model, "mode": "cloud_lpu"}

    def generate_explanation(self, query: str, evidence: List[LocationEvidence], 
                             nodes: List[GraphNode], edges: List[GraphEdge]) -> AIQueryResponse:
        if not self.api_key:
            raise ValueError("GROQ_API_KEY is missing in .env. Configure your key for real Groq reasoning.")

        context_str = "RETRIEVED REPOSITORY EVIDENCE:\n"
        for ev in evidence:
            snippet = ev.code_snippet or ""
            context_str += f"- File: {ev.file_path} (Lines {ev.line_start}-{ev.line_end}): {snippet}\n"

        prompt = f"""You are RepoMind, a helpful, clear, and technically precise software architecture assistant.
Answer the user's question strictly using the verified repository evidence below. Do not invent files or symbols not listed in the evidence.

USER QUESTION: {query}

{context_str}

Formatting & Tone Rules:
- Write in a natural, conversational yet authoritative engineering tone.
- Structure your response cleanly with short Markdown headings (e.g., ### Summary, ### How It Works, ### Key Dependencies) and concise bullet points.
- Highlight symbol names in backticks (e.g., `verify_token`) and cite exact file paths and line numbers naturally (e.g., `backend/main.py`, lines 12-40).
- Do NOT output raw JSON, square-bracket wrappers, escaped quotes, or `<think>` tags."""

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        candidate_models = [self.model] + [m for m in self.SUPPORTED_MODELS if m != self.model]

        last_error = ""
        for candidate in candidate_models:
            try:
                payload = {
                    "model": candidate,
                    "messages": [
                        {
                            "role": "system",
                            "content": "You are RepoMind, an interactive, evidence-grounded software intelligence assistant. Explain code architecture, relationships, and blast radius clearly using clean Markdown headings and bullet points—never raw JSON or escaped quotes."
                        },
                        {"role": "user", "content": prompt}
                    ],
                    "temperature": 0.25,
                    "max_tokens": 1024
                }
                r = httpx.post(self.base_url, json=payload, headers=headers, timeout=25.0)
                if r.status_code == 200:
                    data = r.json()
                    ans = data["choices"][0]["message"]["content"] or ""
                    ans = re.sub(r"<think>.*?</think>", "", ans, flags=re.DOTALL).strip()
                    return AIQueryResponse(
                        answer=ans,
                        evidence=evidence,
                        related_entities=nodes,
                        relationships=edges,
                        source_files=list(set([ev.file_path for ev in evidence])),
                        llm_available=True,
                        provider=f"groq ({candidate})"
                    )
                else:
                    last_error = f"Groq API {r.status_code}: {r.text}"
                    continue
            except Exception as e:
                last_error = str(e)
                continue

        # If Groq fails, return the actual Groq error message rather than a hidden fallback
        return AIQueryResponse(
            answer=f"⚠️ Groq API Error: {last_error}",
            evidence=evidence,
            related_entities=nodes,
            relationships=edges,
            source_files=list(set([ev.file_path for ev in evidence])),
            llm_available=False,
            provider="groq_error"
        )

class OllamaProvider(LLMProvider):
    """Local Ollama LLM Reasoning Adapter."""

    def __init__(self, base_url: str = "http://localhost:11434", model: str = "qwen2.5-coder:3b"):
        self.base_url = base_url
        self.model = model

    def check_status(self) -> Dict[str, Any]:
        try:
            r = httpx.get(f"{self.base_url}/api/tags", timeout=2.0)
            if r.status_code == 200:
                models = [m.get("name") for m in r.json().get("models", [])]
                return {"available": True, "provider": "ollama", "models": models, "active_model": self.model}
        except Exception:
            pass
        return {"available": False, "provider": "ollama", "message": "Ollama local service offline"}

    def generate_explanation(self, query: str, evidence: List[LocationEvidence], 
                             nodes: List[GraphNode], edges: List[GraphEdge]) -> AIQueryResponse:
        status = self.check_status()
        if not status.get("available"):
            return DisabledProvider().generate_explanation(query, evidence, nodes, edges)

        context_str = "RETRIEVED REPOSITORY EVIDENCE:\n"
        for ev in evidence:
            context_str += f"- File: {ev.file_path} (Lines {ev.line_start}-{ev.line_end}): {ev.code_snippet}\n"

        prompt = f"""You are RepoMind, a software intelligence assistant.
Answer the user's question strictly grounded in the provided repository evidence below.
Do not hallucinate external libraries or unverified code paths.

Question: {query}

{context_str}

Provide a concise, technical explanation referencing the exact files and lines."""

        try:
            r = httpx.post(
                f"{self.base_url}/api/generate",
                json={"model": self.model, "prompt": prompt, "stream": False},
                timeout=30.0
            )
            if r.status_code == 200:
                ans = r.json().get("response", "No explanation generated.")
                return AIQueryResponse(
                    answer=ans,
                    evidence=evidence,
                    related_entities=nodes,
                    relationships=edges,
                    source_files=list(set([ev.file_path for ev in evidence])),
                    llm_available=True,
                    provider=f"ollama ({self.model})"
                )
        except Exception:
            pass

        return DisabledProvider().generate_explanation(query, evidence, nodes, edges)

class DisabledProvider(LLMProvider):
    """Deterministic Fallback Provider when LLM is offline or disabled."""

    def check_status(self) -> Dict[str, Any]:
        return {"available": False, "provider": "disabled", "message": "LLM reasoning unavailable — deterministic software intelligence remains active."}

    def generate_explanation(self, query: str, evidence: List[LocationEvidence], 
                             nodes: List[GraphNode], edges: List[GraphEdge]) -> AIQueryResponse:
        summary_lines = [
            "### 🔍 Deterministic Software Intelligence Report",
            "**Deterministic software intelligence active (exact graph evidence).**",
            "",
            f"**Query Analyzed:** *{query}*",
            f"**Matched Code Entities:** {len(nodes)}",
            f"**Discovered Relationships:** {len(edges)}",
            f"**Relevant Source Files:** {len(set([ev.file_path for ev in evidence]))}",
            "",
            "#### 📍 Direct Code Evidence:"
        ]

        for ev in evidence[:6]:
            summary_lines.append(f"- **{ev.file_path}** (Lines {ev.line_start}-{ev.line_end}): `{ev.code_snippet}`")

        return AIQueryResponse(
            answer="\n".join(summary_lines),
            evidence=evidence,
            related_entities=nodes,
            relationships=edges,
            source_files=list(set([ev.file_path for ev in evidence])),
            llm_available=False,
            provider="deterministic_graph"
        )

class AutoLLMProvider(LLMProvider):
    """Smart Provider that routes to Groq LPU directly."""

    def __init__(self):
        self.groq = GroqProvider()
        self.ollama = OllamaProvider()
        self.disabled = DisabledProvider()

    def check_status(self) -> Dict[str, Any]:
        groq_status = self.groq.check_status()
        if groq_status.get("available"):
            return groq_status
        ollama_status = self.ollama.check_status()
        if ollama_status.get("available"):
            return ollama_status
        return self.disabled.check_status()

    def generate_explanation(self, query: str, evidence: List[LocationEvidence], 
                             nodes: List[GraphNode], edges: List[GraphEdge]) -> AIQueryResponse:
        # Direct execution with real Groq LPU
        if self.groq.check_status().get("available"):
            return self.groq.generate_explanation(query, evidence, nodes, edges)
        
        if self.ollama.check_status().get("available"):
            return self.ollama.generate_explanation(query, evidence, nodes, edges)
            
        return self.disabled.generate_explanation(query, evidence, nodes, edges)

