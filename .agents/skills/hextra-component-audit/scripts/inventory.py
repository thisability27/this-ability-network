"""List local component definitions and candidate Hugo shortcode calls."""
import argparse
from collections import defaultdict
from pathlib import Path
import re


SHORTCODE = re.compile(r"\{\{[<%]-?\s*([\w/-]+)(?=\s|/?>|%\}\})")


def shortcode_files(layouts):
    folder = layouts / "_shortcodes"
    return {path.relative_to(folder).with_suffix("").as_posix(): path
            for path in sorted(folder.rglob("*.html"))}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    parser.add_argument("--hextra", type=Path, required=True)
    args = parser.parse_args()
    root = args.root.resolve()
    theme = (args.hextra / "layouts").resolve()
    layouts = root / "layouts"
    if not (root / "hugo.toml").is_file() or not (theme / "_shortcodes").is_dir():
        parser.error("Expected a project root with hugo.toml and a Hextra module root")

    local_shortcodes = shortcode_files(layouts)
    theme_shortcodes = shortcode_files(theme)
    calls = defaultdict(list)
    for path in sorted((root / "content").rglob("*.md")):
        for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            for match in SHORTCODE.finditer(line):
                if not match[1].startswith("/"):
                    calls[match[1]].append(f"{path.relative_to(root)}:{number}")

    print("[Shortcodes]")
    for name in sorted(calls.keys() | local_shortcodes.keys()):
        if name in local_shortcodes:
            origin = "local override" if name in theme_shortcodes else "local"
        elif name in theme_shortcodes:
            origin = "Hextra file match"
        else:
            origin = "resolve Hugo built-in or other module"
        print(f"{name}\t{origin}\t{', '.join(calls[name]) or '(no direct Markdown calls)'}")

    print("\n[Local templates]")
    for path in sorted(layouts.rglob("*.html")):
        relative = path.relative_to(layouts)
        if relative.parts[0] == "_shortcodes":
            continue
        if relative.parts[:2] == ("_partials", "custom"):
            origin = "extension candidate; confirm theme call site"
        elif (theme / relative).is_file():
            origin = "same path in Hextra"
        else:
            origin = "local template; check Hugo lookup order"
        print(f"{path.relative_to(root)}\t{origin}")

    print("\n[Local styling and scripts]")
    for folder, pattern in (("css", "*.css"), ("js", "*.js")):
        for path in sorted((root / "assets" / folder).rglob(pattern)):
            print(path.relative_to(root))


if __name__ == "__main__":
    main()
