"""The cast of chapter 8.  usage: python zombies.py name [name ...]  -> OUT/z_<name>.glb + pictures"""
from zbody import *
import time, json

Z = {
    "opa": dict(seed=1, old=1.0, tone="c9a184", style="krans", hair="a9a69f", stubble="8d8a86", top=("streep", "8fa3bb", "dfe3e6"), legs=("streep", "8fa3bb", "dfe3e6"), front="knoop", shoe=("slof", "6b3b2a"),
                facebite=[((0.050, 0.050, 0.052), 0.020)], bites=[((0.11, 0.07, 1.36), 0.06)], holes=[((-0.09, 0.10, 1.10), 0.06), ((0.10, 0.06, 0.42), 0.05)], blood=[((0.02, 0.11, 1.33), 0.13), ((-0.12, 0.08, 0.98), 0.08)]),
    "oma": dict(seed=2, old=1.0, female=True, tone="cfa88f", style="krul", hair="c2bfb8", glasses="7a5a20", top=("bloem", "a8788c", "e6d6c8"), dress=True, sleeve=0.55, leglen=0.0, shoe=("slof", "b88a92"),
                facebite=[], bites=[((-0.10, 0.08, 1.30), 0.055)], holes=[((0.12, 0.09, 0.80), 0.07)], blood=[((0.0, 0.11, 1.32), 0.14), ((0.1, 0.12, 0.85), 0.1)]),
    "zuster": dict(seed=3, old=0.2, female=True, tone="c99c82", style="knot", hair="5a3a24", top=("effen", "d9dfe2", None), legs=("effen", "d9dfe2", None), sleeve=0.28, front="knoop", shoe=("schoen", "d8d8d6"),
                   facebite=[((-0.046, 0.055, 0.060), 0.022)], bites=[((0.08, 0.02, 1.47), 0.045)], holes=[((-0.08, 0.10, 1.05), 0.05)], blood=[((0.05, 0.08, 1.40), 0.15), ((-0.08, 0.10, 1.05), 0.12), ((0.1, 0.06, 0.70), 0.1)]),
    "broeder": dict(seed=4, old=0.1, tone="b98a6a", style="kort", hair="2b2320", stubble="2b2320", top=("effen", "3f8a86", None), legs=("effen", "3f8a86", None), sleeve=0.30, shoe=("schoen", "c9c9c6"),
                    facebite=[((0.03, 0.06, 0.125), 0.024)], nonose=True, bites=[((-0.29, 0.03, 1.10), 0.045)], holes=[((0.07, 0.10, 1.22), 0.07)], blood=[((0.0, 0.10, 1.25), 0.17), ((-0.3, 0.05, 1.02), 0.09)]),
    "kassa": dict(seed=5, old=0.1, tone="c79a7c", female=True, style="staart", hair="7a4a26", top=("effen", "b0322a", None), legs=("effen", "24262b", None), front="schort", apron="7e1f1a", logo=True, sleeve=0.55,
                  facebite=[((0.045, 0.05, 0.05), 0.018)], bites=[((-0.02, 0.10, 1.08), 0.075)], holes=[((0.1, 0.05, 0.62), 0.05)], blood=[((0.0, 0.10, 1.12), 0.16), ((0.0, 0.08, 1.40), 0.09)]),
    "boer": dict(seed=6, old=0.7, tone="b9805e", style="krans", hair="6e6a62", stubble="77736c", cap="3a4a2c", capkind="pet", top=("ruit", "9a3a2c", "d9cdb0"), legs=("effen", "2f4668", None), front="overall", apron="2f4668", shoe=("laars", "2a3a26"),
                 bites=[((-0.13, 0.05, 1.38), 0.06)], holes=[((0.10, 0.07, 0.75), 0.06)], blood=[((-0.10, 0.09, 1.34), 0.13), ((0.08, 0.10, 1.0), 0.10)]),
    "zakenman": dict(seed=7, old=0.3, tone="c79a7c", style="kort", hair="2c2622", top=("effen", "2b2f3a", None), legs=("effen", "2b2f3a", None), front="jasje", shirt="cfd3d8", tie="7a1f22", shoe=("schoen", "14110f"),
                     facebite=[((-0.02, 0.06, 0.135), 0.022)], bites=[((0.285, 0.02, 1.22), 0.05)], holes=[((-0.12, 0.05, 1.20), 0.05), ((-0.1, 0.05, 0.52), 0.05)], blood=[((0.0, 0.11, 1.30), 0.14), ((0.27, 0.03, 1.15), 0.09)]),
    "loopster": dict(seed=8, old=0.0, tone="b8876a", female=True, style="staart", hair="b08a4c", top=("effen", "c9d034", None), legs=("effen", "1f2126", None), sleeve=0.18, leglen=0.62, shoe=("schoen", "d05a8a"),
                     facebite=[((0.04, 0.05, 0.07), 0.024)], bites=[((0.10, 0.06, 0.74), 0.055)], holes=[], blood=[((0.05, 0.08, 1.35), 0.13), ((0.1, 0.07, 0.70), 0.12)]),
    "arbeider": dict(seed=9, old=0.3, fat=1.10, tone="a97858", style="kort", hair="3a2c20", stubble="3a2c20", cap="d8a020", capkind="helm", top=("effen", "d8641c", None), legs=("effen", "2c3242", None), front="hivis", shoe=("laars", "4a3420"),
                     bites=[((0.08, 0.12, 1.12), 0.075)], holes=[((-0.12, 0.08, 1.32), 0.05)], blood=[((0.06, 0.13, 1.12), 0.17), ((-0.1, 0.08, 1.38), 0.08)]),
    "dokter": dict(seed=10, old=0.6, tone="c79a7c", style="krans", hair="8a857c", glasses="26262a", stubble="8a857c", top=("effen", "dfe2e4", None), legs=("effen", "3b4048", None), coat=True, front="doktersjas", shirt="8fb0c4", tie="23405a", shoe=("schoen", "1c1613"),
                   bites=[((-0.06, 0.03, 1.47), 0.045)], holes=[((0.12, 0.08, 0.95), 0.06)], blood=[((-0.04, 0.09, 1.38), 0.16), ((0.12, 0.10, 0.92), 0.13), ((-0.10, 0.12, 0.72), 0.08)]),
    "winter": dict(seed=11, old=0.5, tone="b9a08c", style="kort", hair="5a4a3a", stubble="b8bcc0", cap="7a2a26", capkind="muts", thick=True, fat=1.08, top=("effen", "46553f", None), legs=("effen", "2d3038", None), coat=True, gloves=None, frost=True, shoe=("laars", "2b2320"),
                   bites=[((0.09, 0.10, 1.26), 0.055)], holes=[((-0.11, 0.09, 0.95), 0.06)], blood=[((0.05, 0.12, 1.32), 0.13)]),
    "dikke": dict(seed=12, old=0.3, fat=1.34, tone="c9a48c", style="kaal", stubble="3a3028", top=("bloot", "000000", None), legs=("effen", "4a4438", None), sleeve=0.0, shoe=("schoen", "2a2420"), ribs=True,
                  facebite=[((0.045, 0.05, 0.05), 0.022)], bites=[((0.04, 0.20, 1.16), 0.115), ((-0.19, 0.02, 1.40), 0.05)], blood=[((0.03, 0.2, 1.12), 0.20), ((-0.15, 0.08, 1.35), 0.12)]),
    "nul": dict(seed=31, mutant=True, old=0.4, fat=1.16, tone="b9a596", style="kaal", top=("bloot", "000000", None), legs=("streep", "9fb0b4", "d2d8d6"), leglen=0.72, sleeve=0.0, shoe=("schoen", "8f8478"), ribs=True, nonose=True,
                facebite=[((-0.045, 0.05, 0.06), 0.028), ((0.03, 0.06, 0.13), 0.022)], bites=[((-0.06, 0.14, 1.22), 0.10), ((0.10, 0.12, 1.38), 0.06)], holes=[((-0.10, 0.07, 0.70), 0.07)], blood=[((-0.05, 0.14, 1.18), 0.2), ((0.1, 0.1, 1.4), 0.15)]),
    # the living
    "henk": dict(dead=False, seed=21, old=0.9, fat=1.10, tone="cf9f80", style="krans", hair="b9b5ac", brow=True, glasses="2a2420", stubble="b0aca4", top=("effen", "4a5a3c", None), legs=("effen", "6a5a44", None), front="vest", shirt="b9a888", shoe=("schoen", "4a3222"), eye="5a7a8c"),
    "rover1": dict(dead=False, seed=22, old=0.1, tone="b98a6a", style="kort", hair="1f1a17", mask="5a1c18", top=("effen", "1d1b1a", None), legs=("effen", "3a3d34", None), front="leer", gloves="1a1816", shoe=("laars", "1c1814"), eye="4a3a22"),
    "rover2": dict(dead=False, seed=23, old=0.1, fat=1.12, tone="c79a7c", style="kaal", cap="2c2f28", capkind="muts", mask="3a3f38", top=("effen", "4a4a38", None), legs=("effen", "23252a", None), front="hivis", gloves="2a2622", shoe=("laars", "2a211a"), eye="6a7a7c"),
}
# cured people: the same clothes, washed
for k, h in (("opa", "krans"), ("oma", "krul"), ("zuster", "knot"), ("zakenman", "kort"), ("boer", "krans"), ("loopster", "staart")):
    q = dict(Z[k])
    q.update(dead=False, facebite=[], bites=[], holes=[], blood=[], nonose=False)
    q["seed"] += 40
    Z["mens_" + k] = q

if __name__ == "__main__":
    for n in sys.argv[1:]:
        t0 = time.time()
        reset()
        s = Z[n]
        parts = zbody(n, s)
        small = n.startswith("mens_")
        ob = finish_person("z_" + n, parts, 512 if small else 1024)
        t1 = time.time()
        if os.environ.get("SHOW", "1") == "1":
            preview(ob, "z_" + n, f"{OUT}/img/zz_{n}", 0.45)
        ob.name = ob.data.name = n
        export("z_" + n, [ob])
        print("PERSON", n, len(ob.data.polygons), "bake %.0fs show %.0fs" % (t1 - t0, time.time() - t1), flush=True)
