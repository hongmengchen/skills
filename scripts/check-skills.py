import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit

import yaml


def check_links(skill_dir):
    errors = []
    for document in skill_dir.rglob("*.md"):
        fenced = False
        for line in document.read_text(encoding="utf-8").splitlines():
            if re.match(r"^\s*(```|~~~)", line):
                fenced = not fenced
                continue
            if fenced:
                continue
            for target in re.findall(r"\]\(([^)]+)\)", line):
                parts = target.strip().split()
                if not parts:
                    continue
                target = parts[0].strip("<>")
                parsed = urlsplit(target)
                if parsed.scheme or parsed.netloc or not parsed.path:
                    continue
                if not (document.parent / unquote(parsed.path)).exists():
                    errors.append(f"{document}: missing link {target}")
    return errors


def check_repository(root):
    errors = []
    manifest = json.loads((root / "seekgoal-skills.json").read_text(encoding="utf-8"))
    expected = manifest["skills"]
    if not isinstance(expected, list) or not expected or len(set(expected)) != len(expected):
        errors.append("seekgoal-skills.json: skills must be a nonempty list of unique names")
    for name in expected:
        if not (root / name / "SKILL.md").is_file():
            errors.append(f"{name}: approved skill is missing SKILL.md")

    names = set()
    for directory in sorted(root.iterdir()):
        if not directory.is_dir() or directory.name.startswith(".") or directory.name in {"scripts", "node_modules"}:
            continue
        entry = directory / "SKILL.md"
        if not entry.is_file():
            errors.append(f"{directory.name}: missing SKILL.md")
            continue
        try:
            content = entry.read_text(encoding="utf-8")
            match = re.match(r"\A---\s*\n(.*?)\n---\s*(?:\n|\Z)", content, re.DOTALL)
            if not match:
                raise ValueError("missing YAML frontmatter")
            metadata = yaml.safe_load(match.group(1))
            if not isinstance(metadata, dict):
                raise ValueError("frontmatter must be a mapping")
            name = metadata.get("name")
            description = metadata.get("description")
            if not isinstance(name, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
                raise ValueError("name must contain lowercase letters, digits and hyphens")
            if name in names:
                errors.append(f"{entry}: duplicate skill name {name}")
            names.add(name)
            if name != directory.name:
                errors.append(f"{entry}: name {name} does not match directory")
            if not isinstance(description, str) or not description.strip():
                errors.append(f"{entry}: description must be a nonempty string")
        except (ValueError, yaml.YAMLError) as exc:
            errors.append(f"{entry}: invalid frontmatter: {exc}")
        errors.extend(check_links(directory))
    return errors


if __name__ == "__main__":
    try:
        errors = check_repository(Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent)
    except (OSError, ValueError, KeyError, TypeError) as exc:
        sys.exit(f"Skill check failed: {exc}")
    if errors:
        sys.exit("\n".join(errors))
    print("PASS: skill manifest, frontmatter, names and relative links")
