from pathlib import Path
import json
from shared.utils.plugins import WAN2GPPlugin

ROOT = Path(__file__).parent

class ChineseUI(WAN2GPPlugin):
    def setup_ui(self):
        translations = {}
        for path in sorted((ROOT / "dict").glob("*.json")):
            entries = json.loads(path.read_text(encoding="utf-8-sig"))
            translations.update({k: v for k, v in entries.items() if k != v and v})
        payload = json.dumps(translations, ensure_ascii=False).replace("<", r"\u003c")
        self.add_custom_js((ROOT / "ui.js").read_text(encoding="utf-8").replace("/*DICTIONARY*/", payload))
