"""Compares each animal's age and find countries in the catalogue with the Paleobiology Database.

    uv run tools/check-facts.py                # every animal, about two requests a second
    uv run tools/check-facts.py stegosaurus    # only these ids
    uv run tools/check-facts.py --selftest     # the comparison itself, no network

Read-only against https://paleobiodb.org/data1.2 (no key, no account). Changes nothing in the app.
One line per animal; exit code 1 when anything is flagged. A flag is a question for a human, not a verdict:
PBDB dates a find by its geological stage, so its span is wider than the card's, and it lists every
country with a find, while the card names the best known ones.

Flagged: the card's span reaches outside PBDB's (by more than TOLERANCE_MA), a country on the card
without a PBDB occurrence, or a name PBDB does not know.
"""
import json
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

API = 'https://paleobiodb.org/data1.2'
TOLERANCE_MA = 1.0  # the cards round to whole million years
ROOT = Path(__file__).resolve().parent.parent

# Country names as the catalogue writes them (found.en) to PBDB's codes.
CC = {
    'USA': 'US', 'Canada': 'CA', 'Portugal': 'PT', 'Mongolia': 'MN', 'China': 'CN', 'Egypt': 'EG', 'Morocco': 'MA',
    'Argentina': 'AR', 'Germany': 'DE', 'France': 'FR', 'Belgium': 'BE', 'England': 'UK', 'Switzerland': 'CH',
    'The Netherlands': 'NL', 'Tanzania': 'TZ', 'Spain': 'ES', 'Antarctica': 'AQ', 'Niger': 'NE', 'Russia': 'RU',
    'Italy': 'IT', 'South Africa': 'ZA',
}


def countries(found_en: str) -> list[str]:
    """'Belgium, England and Germany' -> ['Belgium', 'England', 'Germany']"""
    return [c.strip() for c in found_en.replace(' and ', ',').split(',') if c.strip()]


def flags(dino: dict, taxon: dict | None, pbdb_cc: set[str]) -> list[str]:
    """What a human should look at. Empty when the card sits inside what PBDB says."""
    if taxon is None:
        return ['PBDB does not know the name']
    out = []
    oldest, youngest = taxon.get('fea'), taxon.get('lla')
    if oldest is None or youngest is None:
        out.append('PBDB has no age for the name')
    else:
        if dino['fromMya'] > oldest + TOLERANCE_MA:
            out.append(f"fromMya {dino['fromMya']} is older than PBDB's oldest {oldest}")
        if dino['toMya'] < youngest - TOLERANCE_MA:
            out.append(f"toMya {dino['toMya']} is younger than PBDB's youngest {youngest}")
    for name in countries(dino['found']):
        code = CC.get(name)
        if code is None:
            out.append(f'found: no PBDB code for "{name}", add it to CC')
        elif code not in pbdb_cc:
            out.append(f'found: {name} has no PBDB occurrence (PBDB: {", ".join(sorted(pbdb_cc)) or "none"})')
    return out


def selftest() -> None:
    rex = {'fromMya': 68, 'toMya': 66, 'found': 'USA and Canada'}
    pbdb = {'fea': 83.6, 'lla': 66}
    assert countries('Belgium, England and Germany') == ['Belgium', 'England', 'Germany']
    assert flags(rex, pbdb, {'US', 'CA'}) == []
    assert flags(rex, None, set()) == ['PBDB does not know the name']
    assert len(flags(rex, pbdb, {'US'})) == 1 and 'Canada' in flags(rex, pbdb, {'US'})[0]
    assert 'older' in flags({**rex, 'fromMya': 90}, pbdb, {'US', 'CA'})[0]
    assert 'younger' in flags({**rex, 'toMya': 60}, pbdb, {'US', 'CA'})[0]
    assert flags({**rex, 'fromMya': 84.5, 'toMya': 65.1}, pbdb, {'US', 'CA'}) == []  # inside the tolerance
    assert 'add it to CC' in flags({**rex, 'found': 'Atlantis'}, pbdb, set())[0]
    assert flags(rex, {'fea': None}, {'US', 'CA'}) == ['PBDB has no age for the name']
    print('selftest ok')


def get(path: str, **params: str) -> list[dict]:
    url = f'{API}/{path}?{urllib.parse.urlencode(params)}'
    req = urllib.request.Request(url, headers={'User-Agent': 'catalogue-fact-check'})
    try:
        with urllib.request.urlopen(req, timeout=60) as res:
            return json.load(res).get('records', [])
    except urllib.error.HTTPError as e:
        if e.code in (400, 404):  # PBDB answers 404 for a name it does not have
            return []
        raise


def catalogue() -> list[dict]:
    # Node reads the TypeScript catalogue as it is, the same way the tests do.
    js = "import('./src/catalog.ts').then(m=>console.log(JSON.stringify(m.DINOS.map(d=>({id:d.id,name:d.name,fromMya:d.fromMya,toMya:d.toMya,found:d.found.en})))))"
    return json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, check=True, capture_output=True, text=True, encoding='utf-8').stdout)


def main() -> int:
    args = sys.argv[1:]
    if args == ['--selftest']:
        selftest()
        return 0
    dinos = [d for d in catalogue() if not args or d['id'] in args]
    if not dinos:
        print('no such id in the catalogue')
        return 2
    flagged = 0
    for d in dinos:
        taxa = get('taxa/single.json', name=d['name'], show='app')
        occs = get('occs/list.json', base_name=d['name'], show='loc') if taxa else []
        found = flags(d, taxa[0] if taxa else None, {o['cc2'] for o in occs if o.get('cc2')})
        flagged += bool(found)
        print(f"{'FLAG' if found else 'ok  '} {d['id']}" + ''.join(f'\n       {f}' for f in found))
        time.sleep(0.5)  # a shared, free service
    print(f'{len(dinos) - flagged} of {len(dinos)} inside PBDB, {flagged} flagged')
    return 1 if flagged else 0


if __name__ == '__main__':
    sys.exit(main())
