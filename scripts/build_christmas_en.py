"""Builds the English Christmas page christmas-office.html from the German
original de/weihnachts-wimmelbild.html.

The German page is the source: change the drawing, the layout or the script
there, then run  python3 scripts/build_christmas_en.py  and commit both files.
Every replacement must match exactly once (or the stated number of times);
if the German text changes, the script stops and names the text it misses.
"""
import io
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "de" / "weihnachts-wimmelbild.html"
OUT = ROOT / "christmas-office.html"

s = io.open(SRC, encoding="utf-8").read()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n:
        raise SystemExit(f"expected {n}x, found {c}x: {a[:90]!r}")
    s = s.replace(a, b)


# English has no Du/Sie: drop the Sie texts and the switch.
s = re.sub(r' data-sie="[^"]*"', "", s)
rep('''      // Anrede: ?anrede=sie stellt alle Texte auf die Sie-Form um.
      if (/[?&]anrede=sie(&|$)/i.test(location.search)) {
        [].forEach.call(document.querySelectorAll('[data-sie]'), function (el) {
          el.textContent = el.getAttribute('data-sie');
        });
      }
''', "")

# ---- head
rep('<html lang="de">', '<html lang="en">')
rep('''  <!-- Weihnachtsgruss 2026. Nur per Direktlink aus der Kundenmail erreichbar:''',
    '''  <!-- ENGLISCHE FASSUNG, erzeugt von scripts/build_christmas_en.py aus
       de/weihnachts-wimmelbild.html. Nicht von Hand aendern.
       Weihnachtsgruss 2026. Nur per Direktlink aus der Kundenmail erreichbar:''')
rep('''       Anrede: Standard ist Du. Mit ?anrede=sie am Ende der Adresse erscheint
       alles in der Sie-Form (die Texte stehen in den data-sie-Attributen). -->''', '''       Englisch kennt kein Du/Sie, daher gibt es hier keinen Anrede-Schalter. -->''')
rep('<title>Drei Spuren eines guten Jahres — Munich Leadership Group</title>',
    '<title>Three clues to a good year — Munich Leadership Group</title>')
rep('content="Ein leeres Büro zwischen den Jahren und drei Spuren eines guten Jahres. Ein kleiner Gruß der Munich Leadership Group."',
    'content="An empty office between the years and three clues to a good year. A small greeting from Munich Leadership Group."')
rep('<meta property="og:title" content="Drei Spuren eines guten Jahres" />',
    '<meta property="og:title" content="Three clues to a good year" />')
rep('content="Ein leeres Büro zwischen den Jahren. Findest du die drei Spuren eines guten Jahres?"',
    'content="An empty office between the years. Can you find the three clues to a good year?"')
s = s.replace('"../assets/', '"assets/').replace("url(\"../assets/", "url(\"assets/")
if "../assets/" in s:
    raise SystemExit("an ../assets/ path is left over")

# ---- header and intro
rep('aria-label="Munich Leadership Group, zur Startseite"', 'aria-label="Munich Leadership Group, to the homepage"')
rep('<h1>Das Büro zwischen den Jahren</h1>', '<h1>The office between the years</h1>')
rep('<span>Wie war 2026, wie wird 2027?</span>', '<span>How was 2026, what will 2027 bring?</span>')
rep('<span>Hier sind drei Spuren eines guten Jahres versteckt. Findest du sie?</span>',
    '<span>Three clues to a good year are hidden here. Can you find them?</span>')
rep('<span>Klicke sie an!</span>', '<span>Click on them!</span>')
rep('Das Suchspiel braucht JavaScript. Die drei Fragen stehen auch ohne Suchen in der Liste unter dem Bild.',
    'The game needs JavaScript. The three questions are also listed below the picture.')
rep('aria-label="Suchbild: das Büro"', 'aria-label="Hidden-object picture: the office"')
rep('>0 von 3 gefunden<', '>0 of 3 found<')
rep('Seitlich wischen <span', 'Swipe sideways <span')

# ---- drawing
rep('<title id="scene-title">Ein leeres Büro zwischen den Jahren</title>',
    '<title id="scene-title">An empty office between the years</title>')
desc = re.search(r'<desc id="scene-desc">([^<]*)</desc>', s).group(1)
rep(desc, "Flat illustration of an empty office in winter light. On the left a shelf with a small Christmas tree, "
    "next to it a wall calendar and an office plant. In the middle a window with fairy lights, a star and a view of "
    "snowy roofs, on the sill a candle arch and two coffee mugs. Next to it a decorated Christmas tree with presents, "
    "paper stars above. On the right a desk with a monitor, above it a fir garland, a pinboard, a clock and a "
    "whiteboard, in front of it an office chair with a red scarf.")
rep('textLength="38" lengthAdjust="spacingAndGlyphs">Danke!</text>',
    'textLength="40" lengthAdjust="spacingAndGlyphs">Thanks!</text>')
rep('>Sparring mit MLG durchgeführt</text>', '>Sparring session with MLG</text>')
# '#vorfreude' stays German on purpose (user decision 2026-12-14).

# ---- hidden spots
for de, en in (("Wandkalender 2027 mit einem markierten Tag", "2027 wall calendar with one day circled"),
               ("Dankeskarte am Monitor", "Thank-you card on the monitor"),
               ("Whiteboard voller abgehakter Punkte", "Whiteboard with everything checked off")):
    rep(f'data-name="{de}"', f'data-name="{en}"')
    rep(f'aria-label="Versteckte Spur: {de}"', f'aria-label="Hidden clue: {en}"')

# ---- greeting (below the picture and in the final card)
rep('<span>Drei Spuren.</span> <span>Drei gute Fragen.</span> <span>Drei gute Antworten.</span>',
    '<span>Three clues.</span> <span>Three good questions.</span> <span>Three good answers.</span>', 2)
rep('>Vielen Dank für die vertrauensvolle Zusammenarbeit in 2026&nbsp;',
    '>Thank you for our trustful collaboration in 2026&nbsp;', 2)
rep('>Wir wünschen dir von ganzem Herzen frohe Feiertage und ein 2027 voller Neugier und persönlicher Entdeckungen.<',
    '>From the bottom of our hearts, we wish you Happy Holidays and a 2027 full of curiosity and personal discoveries.<', 2)
rep('>Dein Team der Munich&nbsp;Leadership&nbsp;Group<', '>All of us at Munich&nbsp;Leadership&nbsp;Group<')
rep('>Dein Team der</span>', '>All of us at</span>')

# ---- question list
rep('>Spiel überspringen und alle drei Fragen anzeigen<', '>Skip the game and show all three questions<')
rep('>Das Whiteboard voller abgehakter Punkte<', '>The whiteboard with everything checked off<')
rep('>Die Dankeskarte am Monitor<', '>The thank-you card on the monitor<')
rep('>Der Kalender 2027 mit einem markierten Tag<', '>The 2027 calendar with one day circled<')
rep('>Was hast du 2026 geschafft, auf das du stolz bist?<', '>What did you achieve in 2026 that you are proud of?<')
rep('>Wem verdankst du 2026 etwas, und weiß die Person das?<', '>Who made a difference for you in 2026, and do they know it?<')
rep('>Worauf freust du dich im neuen Jahr am meisten?<', '>What are you looking forward to most in the new year?<')

# ---- footer
rep('>Impressum</a>', '>Disclaimer</a>')
rep('>Datenschutz</a>', '>Privacy Policy</a>')

# ---- cards
rep('id="card-eyebrow">Spur 1 von 3<', 'id="card-eyebrow">Clue 1 of 3<')
rep('id="card-btn-label">weiter suchen<', 'id="card-btn-label">keep looking<')
rep('<span class="card__lbl">Zurück ins Büro</span>', '<span class="card__lbl">Back to the office</span>')
rep('<span class="card__lbl">Zur Homepage</span>', '<span class="card__lbl">Our website</span>')

# ---- script texts
rep("counted + ' von ' + TOTAL + ' gefunden'", "counted + ' of ' + TOTAL + ' found'")
rep("'Spur ' + order[id] + ' von ' + TOTAL", "'Clue ' + order[id] + ' of ' + TOTAL")
rep("? 'weiter' : 'weiter suchen'", "? 'continue' : 'keep looking'")
rep("'Gefunden: ' + spot.getAttribute('data-name') + '. Frage noch einmal lesen'",
    "'Found: ' + spot.getAttribute('data-name') + '. Read the question again'")
rep("'Die drei Fragen zum Merken'", "'The three questions to keep in mind'")

# Anything German left in visible text?
body = re.sub(r"<!--.*?-->", "", s[s.index("<body"):], flags=re.S)
body = re.sub(r"//[^\n]*", "", body)
left = [w for w in ("ä", "ö", "ü", "ß", " und ", " von ", " die ", " der ") if w in re.sub(r"<[^>]+>", " ", body)]
if left:
    raise SystemExit(f"German left over: {left}")

io.open(OUT, "w", encoding="utf-8").write(s)
print(f"wrote {OUT.relative_to(ROOT)}")
