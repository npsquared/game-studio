"""Build a test-only copy of Thinking Fox that the web-game-playtest runner can read.
Usage: python3 make-test-page.py PATH_TO_THINKING_FOX OUT.html
It runs the game's own build.py with a test page (which puts the game's insides on window.T),
then adds window.render_game_to_text for expectState checks. The release index.html is rebuilt
from source exactly as the game's build does, so commit nothing from a playtest by mistake."""
import subprocess, sys, os
game, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
os.makedirs(os.path.dirname(out), exist_ok=True)
subprocess.run([sys.executable, os.path.join(game, 'source', 'build.py'), out], check=True, cwd=game)
page = open(out, encoding='utf-8').read()
probe = ("window.QUIET=true;window.render_game_to_text=()=>{const T=window.T||{};return JSON.stringify({"
         "mode:T.mode??null,hearts:T.P?T.P.hearts??null:null})};")
page = page.replace('<script>', '<script>' + probe, 1)
open(out, 'w', encoding='utf-8').write(page)
print('test page:', out)
