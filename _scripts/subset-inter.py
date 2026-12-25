#!/usr/bin/env python3
# Sous-ensemble d'Inter : régénère assets/fonts/Inter-Variable.woff2 depuis la police entière,
# et échoue sans rien écrire si un caractère du site, présent dans la police entière, manque.
# Garde les axes opsz et wght et toutes les fonctions typographiques des caractères gardés.
#
# Commande, depuis la racine du dépôt (fontTools 4.60.1, brotli 1.1.0) :
#   pip install fonttools==4.60.1 brotli==1.1.0
#   python3 _scripts/subset-inter.py _site
# L'argument est le site construit, contrôlé en plus des sources.
#
# Police d'origine : commit 7688be6, le dernier à contenir le fichier entier (lu avec git show).
# En cas d'échec : ajouter la plage du caractère signalé à PLAGES, puis relancer.

import html
import io
import re
import subprocess
import sys
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
FONT = 'assets/fonts/Inter-Variable.woff2'
ORIGINAL = '7688be6'

PLAGES = [
    (0x0020, 0x007E), (0x00A0, 0x017F),  # latin de base, Latin-1, latin étendu A
    (0x0192, 0x0192), (0x01FA, 0x01FF), (0x0218, 0x021B), (0x02BB, 0x02BC), (0x02C6, 0x02DD),
    (0x0300, 0x036F),                    # diacritiques combinants
    (0x0370, 0x03FF),                    # grec
    (0x1E80, 0x1E85), (0x1E9E, 0x1E9E), (0x1EF2, 0x1EF3),
    (0x2000, 0x209F),                    # ponctuation, exposants, indices
    (0x20A0, 0x20C0),                    # monnaies
    (0x2100, 0x214F),                    # symboles de type lettre
    (0x2190, 0x23FF),                    # flèches, opérateurs mathématiques, symboles techniques
    (0x25A0, 0x27BF),                    # formes géométriques, symboles divers, casseau
    (0x27F0, 0x27FF), (0x2B00, 0x2BFF),  # flèches supplémentaires
    (0xFEFF, 0xFEFF), (0xFFFD, 0xFFFD),
]

SKIP = {'.git', '.planning', '.claude', '_site', '_scripts', 'node_modules', 'vendor'}
TEXT = {'.css', '.html', '.js', '.json', '.md', '.txt', '.xml', '.yml'}


def characters(folder):
    """Caractères des fichiers texte, entités et échappements décodés, majuscules comprises."""
    found = set()
    for path in folder.rglob('*'):
        if path.suffix not in TEXT or SKIP & set(path.relative_to(folder).parts) or not path.is_file():
            continue
        text = html.unescape(path.read_text('utf-8'))
        if path.suffix == '.css':
            text = re.sub(r'\\([0-9a-fA-F]{1,6}) ?', lambda m: chr(int(m[1], 16)), text)
        else:
            text = re.sub(r'\\u\{?([0-9a-fA-F]{4})\}?', lambda m: chr(int(m[1], 16)), text)
        found |= set(text) | set(text.upper())  # text-transform: uppercase
    return {ord(c) for c in found if c.isprintable()}


def main():
    folders = [ROOT] + [Path(a).resolve() for a in sys.argv[1:]]
    for folder in folders:
        if not folder.is_dir():
            sys.exit(f'Dossier introuvable : {folder}')
    used = set().union(*map(characters, folders))

    original = subprocess.run(['git', '-C', str(ROOT), 'show', f'{ORIGINAL}:{FONT}'],
                              check=True, capture_output=True).stdout
    options = subset.Options(flavor='woff2', layout_features=['*'], name_IDs=['*'],
                             notdef_outline=True, hinting=True)
    font = subset.load_font(io.BytesIO(original), options)
    available = set(font.getBestCmap())
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes={c for first, last in PLAGES for c in range(first, last + 1)})
    subsetter.subset(font)

    missing = sorted((used & available) - set(font.getBestCmap()))
    if missing:
        sys.exit('Caractères du site absents du sous-ensemble : '
                 + ', '.join(f'U+{c:04X} {chr(c)}' for c in missing))
    subset.save_font(font, str(ROOT / FONT), options)
    print(f'{FONT} : {len(original)} -> {(ROOT / FONT).stat().st_size} octets, '
          f'{len(font.getBestCmap())} caractères, axes {[a.axisTag for a in font["fvar"].axes]}')


if __name__ == '__main__':
    main()
