import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


CHECK = Path(__file__).with_name("check-skills.py")


class SkillCheckTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        (self.root / "seekgoal-skills.json").write_text(
            json.dumps({"skills": ["seekgoal-use"]}), encoding="utf-8"
        )
        self.skill = self.root / "skills" / "seekgoal-use"
        self.skill.mkdir(parents=True)
        self.write_skill("name: seekgoal-use\ndescription: A useful skill")

    def tearDown(self):
        self.temp.cleanup()

    def write_skill(self, metadata, body=""):
        (self.skill / "SKILL.md").write_text(
            f"---\n{metadata}\n---\n{body}\n", encoding="utf-8"
        )

    def check(self):
        return subprocess.run(
            [sys.executable, str(CHECK), str(self.root)],
            text=True, capture_output=True, encoding="utf-8",
        )

    def test_valid_skill_and_relative_reference_pass(self):
        (self.skill / "guide.md").write_text("Guide", encoding="utf-8")
        self.write_skill("name: seekgoal-use\ndescription: >-\n  Useful skill", "[Guide](guide.md#section)")
        self.assertEqual(self.check().returncode, 0)

    def test_ignores_installed_node_dependencies(self):
        (self.root / "node_modules").mkdir()
        (self.root / "spec").mkdir()
        (self.root / "src").mkdir()
        self.assertEqual(self.check().returncode, 0)

    def test_rejects_invalid_metadata_and_missing_approved_skill(self):
        self.write_skill("name: [broken\ndescription: test")
        self.assertNotEqual(self.check().returncode, 0)
        (self.skill / "SKILL.md").unlink()
        self.assertNotEqual(self.check().returncode, 0)

    def test_rejects_missing_fields_duplicate_names_and_broken_links(self):
        self.write_skill("name: seekgoal-use\ndescription: ''")
        self.assertNotEqual(self.check().returncode, 0)
        self.write_skill("name: seekgoal-use\ndescription: valid", "[Guide](missing.md)")
        self.assertNotEqual(self.check().returncode, 0)
        self.write_skill("name: seekgoal-use\ndescription: valid")
        other = self.root / "skills" / "other"
        other.mkdir()
        (other / "SKILL.md").write_text("---\nname: seekgoal-use\ndescription: duplicate\n---\n", encoding="utf-8")
        self.assertNotEqual(self.check().returncode, 0)


if __name__ == "__main__":
    unittest.main()
