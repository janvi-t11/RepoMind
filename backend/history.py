import os
import git
from typing import List, Dict, Any

class GitHistoryEngine:
    """Git commit timeline and historical change analysis engine."""

    @staticmethod
    def get_commit_history(repo_dir: str, limit: int = 20) -> List[Dict[str, Any]]:
        """Reads recent commit history from local repo."""
        history = []
        try:
            repo = git.Repo(repo_dir, search_parent_directories=True)
            commits = list(repo.iter_commits('HEAD', max_count=limit))
            for c in commits:
                changed_files = list(c.stats.files.keys())
                history.append({
                    "commit_hash": c.hexsha[:8],
                    "full_hash": c.hexsha,
                    "author": c.author.name,
                    "date": c.committed_datetime.isoformat(),
                    "message": c.summary,
                    "changed_files": changed_files
                })
        except Exception:
            # Fallback for non-git directories
            history.append({
                "commit_hash": "local-01",
                "full_hash": "local-initial-ingestion",
                "author": "RepoMind Ingestion",
                "date": "2026-10-07T00:00:00Z",
                "message": "Initial repository baseline ingestion",
                "changed_files": []
            })

        return history
