import json
import re
import sys
from pathlib import Path

PLURAL = re.compile(r"\{(\w+), plural,((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}")
FORM = re.compile(r"(=\d+|zero|one|two|few|many|other)\s*\{((?:[^{}]|\{[^{}]*\})*)\}")
ORDER = {
    "ar": ["=1", "=2", "few", "many", "other"],
    "default": ["=1", "other"],
}


def expand_plural(lang, text):
    match = PLURAL.search(text)
    if not match:
        return text
    forms = dict(FORM.findall(match.group(2)))
    order = ORDER["ar"] if lang == "ar" else ORDER["default"]
    variants = []
    for key in order:
        body = forms.get(key, forms["other"])
        variants.append(text[: match.start()] + body + text[match.end():])
    return " | ".join(variants)


def convert(arb_path, out_path):
    data = json.loads(Path(arb_path).read_text(encoding="utf-8"))
    lang = data.get("@@locale", Path(arb_path).stem.split("_")[-1])
    messages = {}
    for key, value in data.items():
        if key.startswith("@"):
            continue
        if any(ch in value for ch in "@$|"):
            raise SystemExit(f"unsupported character in {key}")
        messages[key] = expand_plural(lang, value)
    Path(out_path).write_text(json.dumps(messages, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return len(messages)


if __name__ == "__main__":
    for lang in ("ar", "fr", "en"):
        count = convert(f"{sys.argv[1]}/app_{lang}.arb", f"{sys.argv[2]}/{lang}.json")
        print(lang, count)
