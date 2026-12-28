"""The people of chapter 10 (Huize Avondrood, 81-90 years).  usage: personeel.py name [name ...] -> OUT/b_<name>.glb"""
import os, sys, time
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch8"), os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch7")]
from zbody import *

L = dict(dead=False, facebite=[], bites=[], holes=[], blood=[])
P = {
    # the strict director: she looks a little like you
    "mens_directeur": dict(L, seed=61, old=0.35, female=True, tone="cf9f84", style="knot", hair="4a2f1f", glasses="2a1c18", top=("effen", "26304a", None), legs=("effen", "20242e", None), front="jasje", shirt="e6e2da", tie=None, shoe=("schoen", "15120f")),
    "mens_broeder": dict(L, seed=62, old=0.1, tone="b98a6a", style="kort", hair="2b2320", stubble="2b2320", top=("effen", "3f8a86", None), legs=("effen", "3f8a86", None), sleeve=0.30, shoe=("schoen", "e4e4e0")),
    "mens_bewaker": dict(L, seed=63, old=0.45, fat=1.16, tone="c9957a", style="kort", hair="4a4038", stubble="5a5048", cap="1a2030", capkind="pet", top=("effen", "2b3650", None), legs=("effen", "1c2028", None), front="knoop", shoe=("laars", "15120f")),
    "mens_agent": dict(L, seed=64, old=0.15, tone="c79a7c", style="kort", hair="3a2a1c", cap="141a2a", capkind="pet", top=("effen", "1a2338", None), legs=("effen", "161a26", None), front="hivis", shoe=("laars", "100e0c")),
    "mens_dokter": dict(L, seed=65, old=0.6, tone="c79a7c", style="krans", hair="8a857c", glasses="26262a", stubble="8a857c", top=("effen", "e6e8ea", None), legs=("effen", "3b4048", None), coat=True, front="doktersjas", shirt="8fb0c4", tie="23405a", shoe=("schoen", "1c1814")),
    "mens_conducteur": dict(L, seed=66, old=0.3, tone="a9744f", style="kort", hair="1c1613", stubble="1c1613", cap="1c2c52", capkind="pet", top=("effen", "1c2c52", None), legs=("effen", "1a1f2c", None), front="jasje", shirt="dfe3ea", tie="d8b01c", shoe=("schoen", "14110f")),
    # Marie in 1962, in her wedding dress
    "mens_marie": dict(L, seed=67, old=0.0, female=True, lief=True, koptris=9500, fat=0.95, tone="e0b098", eye="4a7a8c", style="bruid", hair="b88a4a", sluier=True, top=("effen", "f0ece4", None), dress=True, sleeve=0.92, leglen=0.0, shoe=("schoen", "eeeae4")),
}

if __name__ == "__main__":
    for n in sys.argv[1:]:
        t0 = time.time()
        reset()
        s = {k: v for k, v in P[n].items() if v is not None or k != "tie"}
        parts = zbody(n, s)
        ob = finish_person("b_" + n, parts, 1024 if n in ("mens_directeur", "mens_marie") else 512)
        preview(ob, "b_" + n, f"{OUT}/img/bb_{n}", 0.45)
        ob.name = ob.data.name = n
        export("b_" + n, [ob])
        print("PERSON", n, len(ob.data.polygons), "%.0fs" % (time.time() - t0), flush=True)
