import ast
import os
import re
from typing import List, Dict, Any, Tuple, Optional
from backend.models import CodeEntity, EntityType, RelationshipType, LocationEvidence

class MultiLanguageParser:
    """Multi-language AST and Structural Parsing Engine."""

    def __init__(self):
        self._init_tree_sitter()

    def _init_tree_sitter(self):
        """Initialize tree-sitter parsers if available."""
        self.ts_parsers = {}
        try:
            import tree_sitter
            try:
                import tree_sitter_python
                py_parser = tree_sitter.Parser()
                py_parser.set_language(tree_sitter.Language(tree_sitter_python.language()))
                self.ts_parsers["python"] = py_parser
            except Exception:
                pass

            try:
                import tree_sitter_javascript
                js_parser = tree_sitter.Parser()
                js_parser.set_language(tree_sitter.Language(tree_sitter_javascript.language()))
                self.ts_parsers["javascript"] = js_parser
            except Exception:
                pass

            try:
                import tree_sitter_typescript
                ts_parser = tree_sitter.Parser()
                ts_parser.set_language(tree_sitter.Language(tree_sitter_typescript.language_typescript()))
                self.ts_parsers["typescript"] = ts_parser
            except Exception:
                pass
        except Exception:
            pass

    def parse_file(self, file_path: str, repo_root: str) -> Tuple[List[CodeEntity], List[Tuple[str, str, RelationshipType, LocationEvidence]]]:
        """
        Parses a single file.
        Returns: (entities, relationships)
        """
        rel_path = os.path.relpath(file_path, repo_root).replace("\\", "/")
        ext = os.path.splitext(file_path)[1].lower()

        entities: List[CodeEntity] = []
        relationships: List[Tuple[str, str, RelationshipType, LocationEvidence]] = []

        # Always create a File entity
        file_entity_id = f"file:{rel_path}"
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                lines = f.readlines()
        except Exception:
            return entities, relationships

        line_count = len(lines)
        file_entity = CodeEntity(
            id=file_entity_id,
            entity_type=EntityType.FILE,
            name=os.path.basename(file_path),
            file_path=rel_path,
            line_start=1,
            line_end=max(1, line_count),
            language="python" if ext == ".py" else ("typescript" if ext in [".ts", ".tsx"] else "javascript")
        )
        entities.append(file_entity)

        if ext == ".py":
            self._parse_python(file_path, rel_path, lines, entities, relationships)
        elif ext in [".js", ".jsx", ".ts", ".tsx"]:
            self._parse_js_ts(file_path, rel_path, lines, entities, relationships)
        elif ext in [".java", ".c", ".cpp", ".h", ".hpp"]:
            self._parse_c_java(file_path, rel_path, lines, entities, relationships)

        return entities, relationships

    def _parse_python(self, file_path: str, rel_path: str, lines: List[str], 
                      entities: List[CodeEntity], 
                      relationships: List[Tuple[str, str, RelationshipType, LocationEvidence]]):
        """Parse Python source using Python AST engine."""
        content = "".join(lines)
        file_entity_id = f"file:{rel_path}"

        try:
            tree = ast.parse(content, filename=file_path)
        except Exception:
            return

        # Track scope stack to resolve parent CONTAINS relations
        scope_stack = [file_entity_id]

        class Visitor(ast.NodeVisitor):
            def __init__(self, parser_ref):
                self.parser = parser_ref
                self.current_class = None

            def visit_Import(self, node):
                for alias in node.names:
                    imp_id = f"imp:{rel_path}:{alias.name}"
                    entities.append(CodeEntity(
                        id=imp_id,
                        entity_type=EntityType.IMPORT,
                        name=alias.name,
                        file_path=rel_path,
                        line_start=node.lineno,
                        line_end=getattr(node, "end_lineno", node.lineno),
                        language="python"
                    ))
                    relationships.append((
                        file_entity_id, imp_id, RelationshipType.IMPORTS,
                        LocationEvidence(file_path=rel_path, line_start=node.lineno, line_end=getattr(node, "end_lineno", node.lineno), code_snippet=lines[node.lineno-1].strip())
                    ))
                self.generic_visit(node)

            def visit_ImportFrom(self, node):
                module = node.module or ""
                for alias in node.names:
                    full_name = f"{module}.{alias.name}" if module else alias.name
                    imp_id = f"imp:{rel_path}:{full_name}"
                    entities.append(CodeEntity(
                        id=imp_id,
                        entity_type=EntityType.IMPORT,
                        name=full_name,
                        file_path=rel_path,
                        line_start=node.lineno,
                        line_end=getattr(node, "end_lineno", node.lineno),
                        language="python"
                    ))
                    relationships.append((
                        file_entity_id, imp_id, RelationshipType.IMPORTS,
                        LocationEvidence(file_path=rel_path, line_start=node.lineno, line_end=getattr(node, "end_lineno", node.lineno), code_snippet=lines[node.lineno-1].strip())
                    ))
                self.generic_visit(node)

            def visit_ClassDef(self, node):
                class_id = f"class:{rel_path}:{node.name}"
                is_test = node.name.startswith("Test") or "test" in rel_path.lower()
                
                entities.append(CodeEntity(
                    id=class_id,
                    entity_type=EntityType.TEST if is_test else EntityType.CLASS,
                    name=node.name,
                    file_path=rel_path,
                    line_start=node.lineno,
                    line_end=getattr(node, "end_lineno", node.lineno),
                    language="python",
                    docstring=ast.get_docstring(node)
                ))
                relationships.append((
                    scope_stack[-1], class_id, RelationshipType.CONTAINS,
                    LocationEvidence(file_path=rel_path, line_start=node.lineno, line_end=getattr(node, "end_lineno", node.lineno), code_snippet=lines[node.lineno-1].strip())
                ))

                old_class = self.current_class
                self.current_class = class_id
                scope_stack.append(class_id)
                self.generic_visit(node)
                scope_stack.pop()
                self.current_class = old_class

            def visit_FunctionDef(self, node):
                self._handle_func(node, is_async=False)

            def visit_AsyncFunctionDef(self, node):
                self._handle_func(node, is_async=True)

            def _handle_func(self, node, is_async: bool):
                func_type = EntityType.METHOD if self.current_class else EntityType.FUNCTION
                is_test = node.name.startswith("test_") or "test" in rel_path.lower()
                if is_test:
                    func_type = EntityType.TEST

                # Bug 5 fix: include the line number in the ID so that two
                # functions with the same name in the same file get distinct
                # graph nodes. Without this, graph.add_node() would silently
                # overwrite the first function's data with the second's.
                func_id = f"func:{rel_path}:{node.name}:{node.lineno}"
                params = [arg.arg for arg in node.args.args]
                
                entities.append(CodeEntity(
                    id=func_id,
                    entity_type=func_type,
                    name=node.name,
                    file_path=rel_path,
                    line_start=node.lineno,
                    line_end=getattr(node, "end_lineno", node.lineno),
                    language="python",
                    docstring=ast.get_docstring(node),
                    metadata={"async": is_async, "params": params}
                ))
                relationships.append((
                    scope_stack[-1], func_id, RelationshipType.CONTAINS,
                    LocationEvidence(file_path=rel_path, line_start=node.lineno, line_end=getattr(node, "end_lineno", node.lineno), code_snippet=lines[node.lineno-1].strip())
                ))

                # Extract function calls inside function body
                for child in ast.walk(node):
                    if isinstance(child, ast.Call):
                        call_name = None
                        if isinstance(child.func, ast.Name):
                            call_name = child.func.id
                        elif isinstance(child.func, ast.Attribute):
                            call_name = child.func.attr
                        
                        if call_name:
                            call_line = getattr(child, "lineno", node.lineno)
                            snippet = lines[call_line-1].strip() if call_line <= len(lines) else ""
                            # Store function call relationship
                            relationships.append((
                                func_id, f"call_target:{call_name}", RelationshipType.CALLS,
                                LocationEvidence(file_path=rel_path, line_start=call_line, line_end=call_line, code_snippet=snippet)
                            ))

                scope_stack.append(func_id)
                self.generic_visit(node)
                scope_stack.pop()

        Visitor(self).visit(tree)

    def _parse_js_ts(self, file_path: str, rel_path: str, lines: List[str],
                     entities: List[CodeEntity],
                     relationships: List[Tuple[str, str, RelationshipType, LocationEvidence]]):
        """Parse JavaScript/TypeScript files."""
        file_entity_id = f"file:{rel_path}"

        for idx, line in enumerate(lines, start=1):
            line_str = line.strip()
            # Imports
            imp_match = re.search(r'import\s+.*?\s+from\s+[\'"](.*?)[\'"]', line_str)
            if imp_match:
                mod_name = imp_match.group(1)
                imp_id = f"imp:{rel_path}:{mod_name}"
                entities.append(CodeEntity(
                    id=imp_id, entity_type=EntityType.IMPORT, name=mod_name,
                    file_path=rel_path, line_start=idx, line_end=idx, language="typescript"
                ))
                relationships.append((
                    file_entity_id, imp_id, RelationshipType.IMPORTS,
                    LocationEvidence(file_path=rel_path, line_start=idx, line_end=idx, code_snippet=line_str)
                ))

            # Classes
            cls_match = re.search(r'class\s+([A-Za-z0-9_]+)', line_str)
            if cls_match:
                cls_name = cls_match.group(1)
                cls_id = f"class:{rel_path}:{cls_name}"
                entities.append(CodeEntity(
                    id=cls_id, entity_type=EntityType.CLASS, name=cls_name,
                    file_path=rel_path, line_start=idx, line_end=idx + 10, language="typescript"
                ))
                relationships.append((
                    file_entity_id, cls_id, RelationshipType.CONTAINS,
                    LocationEvidence(file_path=rel_path, line_start=idx, line_end=idx, code_snippet=line_str)
                ))

            # Functions / Methods
            func_match = re.search(r'(?:async\s+)?function\s+([A-Za-z0-9_]+)|([A-Za-z0-9_]+)\s*\([^)]*\)\s*:\s*Promise|([A-Za-z0-9_]+)\s*=\s*\([^)]*\)\s*=>', line_str)
            if func_match:
                func_name = func_match.group(1) or func_match.group(2) or func_match.group(3)
                if func_name and func_name not in ["if", "for", "while", "switch"]:
                    func_id = f"func:{rel_path}:{func_name}"
                    entities.append(CodeEntity(
                        id=func_id, entity_type=EntityType.FUNCTION, name=func_name,
                        file_path=rel_path, line_start=idx, line_end=idx + 15, language="typescript"
                    ))
                    relationships.append((
                        file_entity_id, func_id, RelationshipType.CONTAINS,
                        LocationEvidence(file_path=rel_path, line_start=idx, line_end=idx, code_snippet=line_str)
                    ))

    def _parse_c_java(self, file_path: str, rel_path: str, lines: List[str],
                      entities: List[CodeEntity],
                      relationships: List[Tuple[str, str, RelationshipType, LocationEvidence]]):
        """Parse Java/C/C++ files."""
        file_entity_id = f"file:{rel_path}"
        for idx, line in enumerate(lines, start=1):
            line_str = line.strip()
            if line_str.startswith("import ") or line_str.startswith("#include "):
                imp_id = f"imp:{rel_path}:{idx}"
                entities.append(CodeEntity(
                    id=imp_id, entity_type=EntityType.IMPORT, name=line_str,
                    file_path=rel_path, line_start=idx, line_end=idx, language="c"
                ))
                relationships.append((
                    file_entity_id, imp_id, RelationshipType.IMPORTS,
                    LocationEvidence(file_path=rel_path, line_start=idx, line_end=idx, code_snippet=line_str)
                ))
