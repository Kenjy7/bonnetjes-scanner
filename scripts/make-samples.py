# Generates the fictional sample receipts in public/samples and their
# expected extraction in src/lib/extract/samples.json. Run: python3 scripts/make-samples.py
import json, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
random.seed(7)

def vat_no(body8):
    check = 97 - (body8 % 97)
    s = f"{body8:08d}{check:02d}"
    return f"BE{s[:4]}.{s[4:7]}.{s[7:]}"

def r2(x): return round(x + 1e-9, 2)

SAMPLES = [
  dict(file="bakkerij-zonnebloem.png", merchant="Bakkerij Zonnebloem", vat=vat_no(4567891),
       address=["Marktplein 12", "3300 Tienen"], date="2026-11-28", time="08:14",
       items=[("Volkoren brood", 1, 3.40, 6), ("Croissant", 4, 1.30, 6), ("Appelflap", 2, 2.10, 6)],
       payment="card", category="Groceries"),
  dict(file="tankstation-de-ring.png", merchant="Tankstation De Ring", vat=vat_no(8123456),
       address=["Ringlaan 201", "3000 Leuven"], date="2026-12-02", time="17:42",
       items=[("Euro 95 E10  38,52 L", 1, 67.03, 21), ("Ruitenvloeistof", 1, 6.99, 21)],
       payment="card", category="Fuel & transport"),
  dict(file="brasserie-het-anker.png", merchant="Brasserie Het Anker", vat=vat_no(6345120),
       address=["Kaai 4", "8400 Oostende"], date="2026-12-04", time="13:05",
       items=[("Dagschotel", 2, 18.50, 12), ("Soep van de dag", 1, 6.50, 12),
              ("Spa bruis 50cl", 2, 3.80, 21), ("Koffie", 2, 3.20, 21)],
       payment="cash", category="Meals & drinks"),
]

def font(size, bold=False):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if bold else
              "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]:
        if Path(p).exists(): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

expected = {}
for s in SAMPLES:
    lines_by_rate = {}
    items = []
    for desc, qty, unit, rate in s["items"]:
        total = r2(qty * unit)
        items.append({"description": desc, "quantity": qty, "total": total})
        lines_by_rate[rate] = r2(lines_by_rate.get(rate, 0) + total)
    vat_lines = []
    for rate, gross in sorted(lines_by_rate.items()):
        base = r2(gross / (1 + rate / 100))
        vat_lines.append({"rate": rate, "base": base, "vat": r2(gross - base)})
    total = r2(sum(lines_by_rate.values()))

    W, H = 520, 260 + 34 * len(items) + 30 * len(vat_lines) + 220
    img = Image.new("RGB", (W, H), (250, 248, 242))
    d = ImageDraw.Draw(img)
    y = 30
    def center(t, f, yy):
        w = d.textlength(t, font=f); d.text(((W - w) / 2, yy), t, fill=(30, 30, 30), font=f)
    center(s["merchant"].upper(), font(24, True), y); y += 40
    for a in s["address"]: center(a, font(16), y); y += 22
    center(f"BTW {s['vat']}", font(16), y); y += 34
    d.text((30, y), f"{s['date'][8:10]}/{s['date'][5:7]}/{s['date'][:4]}  {s['time']}", fill=(30,30,30), font=font(16))
    d.text((360, y), f"Ticket {random.randint(1000,9999)}", fill=(30,30,30), font=font(16)); y += 30
    d.line((30, y, W - 30, y), fill=(60, 60, 60), width=1); y += 14
    for desc, qty, unit, rate in s["items"]:
        label = f"{qty} x {desc}" if qty > 1 else desc
        d.text((30, y), label[:30], fill=(30,30,30), font=font(16))
        amt = f"{qty*unit:.2f}".replace(".", ",")
        d.text((W - 30 - d.textlength(amt, font=font(16)), y), amt, fill=(30,30,30), font=font(16)); y += 34
    d.line((30, y, W - 30, y), fill=(60, 60, 60), width=1); y += 16
    tot = f"{total:.2f}".replace(".", ",")
    d.text((30, y), "TOTAAL EUR", fill=(20,20,20), font=font(22, True))
    d.text((W - 30 - d.textlength(tot, font=font(22, True)), y), tot, fill=(20,20,20), font=font(22, True)); y += 44
    d.text((30, y), "BTW%    Excl.     BTW     Incl.", fill=(30,30,30), font=font(15)); y += 26
    for l in vat_lines:
        row = f"{l['rate']:>3}%  {l['base']:>7.2f} {l['vat']:>7.2f} {l['base']+l['vat']:>8.2f}".replace(".", ",")
        d.text((30, y), row, fill=(30,30,30), font=font(15)); y += 30
    y += 10
    d.text((30, y), "Betaald: " + ("Bancontact" if s["payment"] == "card" else "Contant"), fill=(30,30,30), font=font(16)); y += 40
    center("Bedankt en tot ziens!", font(16), y)
    img = img.rotate(random.uniform(-1.5, 1.5), expand=True, fillcolor=(210, 210, 205)).filter(ImageFilter.GaussianBlur(0.4))
    img.save(ROOT / "public" / "samples" / s["file"])

    expected[s["file"]] = {
        "merchant": s["merchant"], "merchantVat": s["vat"], "date": s["date"], "currency": "EUR",
        "total": total, "vatLines": vat_lines, "paymentMethod": s["payment"], "category": s["category"],
        "lineItems": items, "confidence": {"merchant": 0.98, "date": 0.97, "total": 0.99, "vat": 0.93},
        "notes": None,
    }

(ROOT / "src" / "lib" / "extract" / "samples.json").write_text(json.dumps(expected, indent=2, ensure_ascii=False) + "\n")
print("ok", list(expected))
