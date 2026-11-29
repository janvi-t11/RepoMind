import os
import shutil
import tempfile
import git
from typing import Dict, Any, List, Tuple
from pathlib import Path
from backend.models import RepositoryMetadata

IGNORE_DIRS = {
    "node_modules", ".git", "dist", "build", "__pycache__", ".next",
    "coverage", "vendor", "venv", ".venv", ".idea", ".vscode", "target", "bin", "obj",
    ".aws", ".ssh", ".gnupg", ".kube", "secrets"
}

IGNORE_EXTENSIONS = {
    ".pyc", ".pyo", ".exe", ".dll", ".so", ".dylib", ".zip", ".tar", ".gz",
    ".png", ".jpg", ".jpeg", ".gif", ".ico", ".svg", ".pdf", ".lock", ".woff", ".woff2",
    ".db", ".sqlite", ".sqlite3"
}

SENSITIVE_EXTENSIONS = {
    ".pem", ".key", ".p12", ".pfx", ".crt", ".cer", ".der",
    ".jks", ".keystore", ".kdbx", ".tfstate", ".tfvars", ".secret"
}

SENSITIVE_FILENAMES = {
    ".env", ".npmrc", ".pypirc", ".netrc", ".htpasswd", ".pgpass",
    "id_rsa", "id_dsa", "id_ecdsa", "id_ed25519", "kubeconfig",
    "credentials.json", "serviceaccountkey.json", "service-account.json",
    "secrets.json", "secrets.yaml", "secrets.yml", "secrets.toml", ".secrets"
}

def is_sensitive_file(file_path: str) -> bool:
    """Return True if the file path or name matches known credential, key, or secret patterns."""
    norm = file_path.replace("\\", "/")
    parts = [p.lower() for p in norm.split("/") if p]
    if any(p in {".aws", ".ssh", ".gnupg", ".kube", "secrets"} for p in parts[:-1]):
        return True

    filename = parts[-1] if parts else ""
    ext = os.path.splitext(filename)[1].lower()

    if ext in SENSITIVE_EXTENSIONS:
        return True
    if filename in SENSITIVE_FILENAMES:
        return True
    # Match .env, .env.local, .env.production, etc. (allow .env.example / .env.template)
    if filename == ".env" or (filename.startswith(".env.") and filename not in {".env.example", ".env.template", ".env.sample"}):
        return True
    if any(tok in filename for tok in ("id_rsa", "id_ed25519", "service_account", "service-account", "private_key", "privatekey")):
        return True
    if (filename.startswith("secret") or filename.startswith("credential")) and ext in {".json", ".yaml", ".yml", ".toml", ".ini", ".txt", ""}:
        return True
    return False

def should_ignore_file(file_path: str) -> bool:
    """Return True if a file should be excluded from ingestion, parsing, and indexing."""
    ext = os.path.splitext(file_path)[1].lower()
    return ext in IGNORE_EXTENSIONS or is_sensitive_file(file_path)

EXTENSION_TO_LANGUAGE = {
    ".py": "python",
    ".js": "javascript",
    ".jsx": "javascript",
    ".ts": "typescript",
    ".tsx": "typescript",
    ".java": "java",
    ".c": "c",
    ".cpp": "c++",
    ".h": "c",
    ".hpp": "c++",
    ".go": "go",
    ".rs": "rust",
    ".rb": "ruby",
    ".php": "php"
}

class IngestionEngine:
    """Incremental Repository Ingestion Engine."""
    
    @staticmethod
    def ingest_repository(repo_source: str) -> Tuple[RepositoryMetadata, str]:
        """
        Accepts a local directory path or GitHub clone URL.
        Returns (RepositoryMetadata, working_directory_path).
        """
        if repo_source.startswith("http://") or repo_source.startswith("https://") or repo_source.endswith(".git"):
            repo_dir = tempfile.mkdtemp(prefix="repomind_git_")
            git.Repo.clone_from(repo_source, repo_dir, depth=1)
            repo_name = repo_source.rstrip("/").split("/")[-1].replace(".git", "")
            owner = repo_source.split("/")[-2] if len(repo_source.split("/")) > 2 else "github"
        else:
            # Check direct absolute/relative path
            abs_candidate = os.path.abspath(repo_source)
            if not os.path.exists(abs_candidate):
                # Also try relative to project root (parent of backend/)
                project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
                abs_candidate = os.path.abspath(os.path.join(project_root, repo_source))
            
            if not os.path.exists(abs_candidate):
                raise ValueError(f"Local repository path does not exist: {repo_source}")
            repo_dir = abs_candidate
            repo_name = os.path.basename(repo_dir) or "local_repository"
            owner = "local"

        languages_found = set()
        total_files = 0
        total_lines = 0
        file_tree: Dict[str, Any] = {"name": repo_name, "type": "directory", "children": []}

        for root, dirs, files in os.walk(repo_dir):
            # Prune ignored directories in-place
            dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]

            rel_root = os.path.relpath(root, repo_dir)
            
            for file in files:
                full_path = os.path.join(root, file)
                if should_ignore_file(full_path):
                    continue

                ext = os.path.splitext(file)[1].lower()
                rel_path = os.path.relpath(full_path, repo_dir).replace("\\", "/")

                if ext in EXTENSION_TO_LANGUAGE:
                    languages_found.add(EXTENSION_TO_LANGUAGE[ext])

                total_files += 1

                # Incremental line count (streaming line count to respect 8GB RAM constraint)
                line_count = 0
                try:
                    with open(full_path, "r", encoding="utf-8", errors="ignore") as f:
                        for _ in f:
                            line_count += 1
                except Exception:
                    pass

                total_lines += line_count

        metadata = RepositoryMetadata(
            id=f"repo_{abs(hash(repo_dir))}",
            name=repo_name,
            owner=owner,
            url=repo_source if repo_source.startswith("http") else None,
            branch="main",
            languages=list(languages_found),
            total_files=total_files,
            total_lines=total_lines,
            file_tree=file_tree,
            analysis_status="PENDING"
        )

        return metadata, repo_dir
