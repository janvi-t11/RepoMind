import json
import os
import sqlite3
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "repomind.db"))

DEFAULT_SETTINGS: Dict[str, Any] = {
    "workspace_name": "RepoMind Core",
    "deterministic_analysis": True,
    "zero_hallucination_fallback": True,
}


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create SQLite tables for workspaces, AI Q&A history, and settings if missing."""
    with _connect() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS workspaces (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                owner TEXT NOT NULL,
                path TEXT NOT NULL,
                url TEXT,
                branch TEXT DEFAULT 'main',
                languages TEXT DEFAULT '[]',
                total_files INTEGER DEFAULT 0,
                total_lines INTEGER DEFAULT 0,
                stats TEXT DEFAULT '{}',
                is_active INTEGER DEFAULT 0,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS ai_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                repository_id TEXT NOT NULL,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                provider TEXT DEFAULT 'deterministic_graph',
                evidence TEXT DEFAULT '[]',
                source_files TEXT DEFAULT '[]',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            """
        )


def save_workspace(
    repo_entry: Dict[str, Any],
    url: Optional[str] = None,
    branch: str = "main",
    active: bool = True,
) -> None:
    now = _utc_now()
    with _connect() as conn:
        if active:
            conn.execute("UPDATE workspaces SET is_active = 0")
        conn.execute(
            """
            INSERT INTO workspaces (
                id, name, owner, path, url, branch, languages,
                total_files, total_lines, stats, is_active, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                name = excluded.name,
                owner = excluded.owner,
                path = excluded.path,
                url = excluded.url,
                branch = excluded.branch,
                languages = excluded.languages,
                total_files = excluded.total_files,
                total_lines = excluded.total_lines,
                stats = excluded.stats,
                is_active = excluded.is_active,
                updated_at = excluded.updated_at
            """,
            (
                repo_entry["id"],
                repo_entry.get("name", "repository"),
                repo_entry.get("owner", "local"),
                repo_entry.get("path", "."),
                url,
                branch,
                json.dumps(repo_entry.get("languages", [])),
                int(repo_entry.get("total_files", 0)),
                int(repo_entry.get("total_lines", 0)),
                json.dumps(repo_entry.get("stats", {})),
                1 if active else 0,
                now,
            ),
        )


def get_recent_workspaces(limit: int = 20) -> List[Dict[str, Any]]:
    with _connect() as conn:
        rows = conn.execute(
            "SELECT * FROM workspaces ORDER BY updated_at DESC LIMIT ?",
            (limit,),
        ).fetchall()
    return [
        {
            "id": r["id"],
            "name": r["name"],
            "owner": r["owner"],
            "path": r["path"],
            "url": r["url"],
            "branch": r["branch"],
            "languages": json.loads(r["languages"] or "[]"),
            "total_files": r["total_files"],
            "total_lines": r["total_lines"],
            "stats": json.loads(r["stats"] or "{}"),
            "is_active": bool(r["is_active"]),
            "updated_at": r["updated_at"],
        }
        for r in rows
    ]


def get_active_workspace() -> Optional[Dict[str, Any]]:
    with _connect() as conn:
        row = conn.execute(
            "SELECT * FROM workspaces WHERE is_active = 1 ORDER BY updated_at DESC LIMIT 1"
        ).fetchone()
    if not row:
        return None
    return {
        "id": row["id"],
        "name": row["name"],
        "owner": row["owner"],
        "path": row["path"],
        "url": row["url"],
        "branch": row["branch"],
        "languages": json.loads(row["languages"] or "[]"),
        "total_files": row["total_files"],
        "total_lines": row["total_lines"],
        "stats": json.loads(row["stats"] or "{}"),
    }


def save_ai_interaction(
    repository_id: str,
    question: str,
    response_data: Dict[str, Any],
) -> Dict[str, Any]:
    now = _utc_now()
    evidence = response_data.get("evidence", [])
    source_files = response_data.get("source_files", [])
    provider = response_data.get("provider", "deterministic_graph")
    answer = response_data.get("answer", "")
    with _connect() as conn:
        cur = conn.execute(
            """
            INSERT INTO ai_history (
                repository_id, question, answer, provider, evidence, source_files, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                repository_id,
                question,
                answer,
                provider,
                json.dumps(evidence),
                json.dumps(source_files),
                now,
            ),
        )
        row_id = cur.lastrowid
    return {
        "id": row_id,
        "repository_id": repository_id,
        "question": question,
        "answer": answer,
        "provider": provider,
        "evidence": evidence,
        "source_files": source_files,
        "created_at": now,
    }


def get_ai_history(repository_id: Optional[str] = None, limit: int = 30) -> List[Dict[str, Any]]:
    with _connect() as conn:
        if repository_id:
            rows = conn.execute(
                "SELECT * FROM ai_history WHERE repository_id = ? ORDER BY id DESC LIMIT ?",
                (repository_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM ai_history ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()
    return [
        {
            "id": r["id"],
            "repository_id": r["repository_id"],
            "question": r["question"],
            "answer": r["answer"],
            "provider": r["provider"],
            "evidence": json.loads(r["evidence"] or "[]"),
            "source_files": json.loads(r["source_files"] or "[]"),
            "created_at": r["created_at"],
        }
        for r in rows
    ]


def get_settings() -> Dict[str, Any]:
    result = dict(DEFAULT_SETTINGS)
    with _connect() as conn:
        rows = conn.execute("SELECT key, value FROM settings").fetchall()
    for r in rows:
        try:
            result[r["key"]] = json.loads(r["value"])
        except Exception:
            result[r["key"]] = r["value"]
    return result


def save_settings(updates: Dict[str, Any]) -> Dict[str, Any]:
    now = _utc_now()
    with _connect() as conn:
        for k, v in updates.items():
            conn.execute(
                """
                INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
                ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
                """,
                (k, json.dumps(v), now),
            )
    return get_settings()
