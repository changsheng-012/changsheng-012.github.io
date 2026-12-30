"""Regenerate the WOFF files if changing the bundled fonts (fonttools)."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

for path in sorted(Path("fonts").glob("*.ttf")):
    font = TTFont(path, recalcTimestamp=False)
    options = subset.Options()
    # Latin, punctuation, symbols and arrows used by the public site.
    selected = subset.Subsetter(options=options)
    selected.populate(unicodes=[*range(32, 384), *range(8192, 8704), 0x2212, 0x2265])
    selected.subset(font)
    font.flavor = "woff"
    font.save(path.with_suffix(".woff"))
