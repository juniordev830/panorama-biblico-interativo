"""Create a deterministic release ZIP with explicitly allowed source files."""
from pathlib import Path
import argparse
import hashlib
import zipfile

FILES = (
    ".github/workflows/ci.yml", ".gitignore", "LICENSE", "README.md",
    "docs/ENGENHARIA_REVERSA.md", "docs/FILTRO-PELA-LINHA-DO-TEMPO.md",
    "docs/FONTES.md", "docs/specs/historico-de-fichas.md",
    "index.html", "package.json", "package-lock.json", "tsconfig.json",
    "vite.config.ts", "src/App.tsx", "src/canon.ts", "src/content.ts",
    "src/main.tsx", "src/style.css", "src/assets/DM-Sans-LICENSE.txt",
    "src/assets/dm-sans.woff2", "tests/browser/history.mjs",
    "tests/content.test.ts", "scripts/notices.mjs", "scripts/package.py",
)
ROOT = Path(__file__).resolve().parent.parent

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    output = args.output.absolute()
    if output.resolve().is_relative_to(ROOT):
        parser.error("O ZIP deve ficar fora da raiz de código")
    # Verify the entire allowlist before creating any output.
    for name in FILES:
        path = ROOT / name
        if (not path.is_file() or not path.resolve().is_relative_to(ROOT)
                or any(part.is_symlink() for part in (path, *path.parents) if part != ROOT and ROOT in part.parents)):
            raise ValueError("Arquivo de distribuição inválido: " + name)
    with output.open("xb") as stream:
        with zipfile.ZipFile(stream, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
            for name in sorted(FILES):
                path = ROOT / name
                info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                archive.writestr(info, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(args.output) as archive:
        assert archive.testzip() is None
    print(f"ZIP {args.output.stat().st_size} bytes SHA256 {hashlib.sha256(args.output.read_bytes()).hexdigest()}")

if __name__ == "__main__":
    main()
