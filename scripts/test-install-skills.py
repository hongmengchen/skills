import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile


root = Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("check_skills", root / "scripts" / "check-skills.py")
check_skills = importlib.util.module_from_spec(spec)
spec.loader.exec_module(check_skills)
expected = json.loads((root / "seekgoal-skills.json").read_text(encoding="utf-8"))["skills"] + ["seekgoal-worklog", "seekgoal-feedback", "seekgoal-remote-machine", "seekgoal-ui-design"]
env = os.environ.copy()
env.update({"DO_NOT_TRACK": "1", "SKILLS_NO_CONFIG": "1"})
npx = "npx.cmd" if os.name == "nt" else "npx"

with tempfile.TemporaryDirectory(prefix="skills-install-test-") as tmp:
    subprocess.run(
        [npx, "--yes", "skills@1.10.1", "add", str(root), "--skill", "seekgoal-*", "--agent", "codex", "--copy", "-y"],
        cwd=tmp, env=env, check=True,
    )
    installed = Path(tmp) / ".agents" / "skills"
    actual = {path.name for path in installed.iterdir() if path.is_dir()} if installed.exists() else set()
    if actual != set(expected):
        sys.exit(f"Installed skills differ: expected {sorted(expected)}, got {sorted(actual)}")
    errors = []
    for name in expected:
        source = root / "skills" / name
        target = installed / name
        source_files = {p.relative_to(source) for p in source.rglob("*") if p.is_file()}
        target_files = {p.relative_to(target) for p in target.rglob("*") if p.is_file()}
        if source_files != target_files:
            errors.append(f"{name}: copied file list differs")
        else:
            for path in source_files:
                if (source / path).read_bytes() != (target / path).read_bytes():
                    errors.append(f"{name}/{path}: copied content differs")
        errors.extend(check_skills.check_links(target))
    if errors:
        sys.exit("\n".join(errors))
    print(f"PASS: installed {len(expected)} skills with complete files and working relative links")
