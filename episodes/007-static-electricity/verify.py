"""Computational checks for the claims in research.md. Run: python3 verify.py

Every computed number research.md states is asserted at the precision it is
written. Measured values (body voltages, resistances, thresholds) come from
the sources; the code only checks the arithmetic done on them. What charges
two surfaces, and why a key hurts less, can't be computed: those claims rest
on the quotes.
"""
import math

PF = 1e-12
KV = 1e3
E_CHARGE = 1.602176634e-19  # C, exact in the SI

# C4: the counts behind the identical-PDMS experiment.
assert math.comb(8, 2) == 28
assert 5 * 7 * 5 == 175
print("C4 8 samples = 28 pairs; 5 trials x 7 partners x 5 contacts = 175 contacts per sample")

# C6: body voltage after walking on carpet (S10, table 1: 20 degC, 20 % RH).
table1 = {"synthetic": -9200, "leather": -11400, "sneakers": -7900,
          "cotton socks": -700, "barefoot": -480}
assert all(v < 0 for v in table1.values())
shoes = [abs(table1[k]) for k in ("synthetic", "leather", "sneakers")]
bare = [abs(table1[k]) for k in ("cotton socks", "barefoot")]
assert (min(shoes), max(shoes)) == (7900, 11400)
assert max(bare) < 1000 and min(shoes) / max(bare) > 10
print(f"C6 all negative; shoes {min(shoes)}-{max(shoes)} V, socks/barefoot under 1000 V "
      f"(at least {min(shoes) / max(bare):.0f}x less)")

# C8: the same walk at 20/30/40/50 % RH, read off S10 figure 2 (kV, +-0.2).
fig2 = {"synthetic": [9.3, 4.1, 1.7, 0.6], "leather": [11.7, 7.4, 3.6, 1.0],
        "sneakers": [8.7, 6.1, 3.2, 1.0]}
for name, kv in fig2.items():
    assert kv == sorted(kv, reverse=True)
    assert kv[0] > 8 and kv[-1] <= 1.0
    assert kv[0] / kv[-1] > 8
assert round(35000 / 1500) == 23  # S11 table 2, the often copied handbook pair
print("C8 every shoe: over 8 kV at 20 % RH, about 1 kV or less at 50 % RH; 35,000/1,500 = 23x")

# C9: a shoe's resistance at 20 % and 91 % RH (S9): surface against bulk.
surface = 1.5e10 / 6.5e8
bulk = 2.5e9 / 7.1e8
assert round(surface) == 23 and round(bulk, 1) == 3.5
print(f"C9 from 20 % to 91 % RH: surface resistance /{surface:.0f}, bulk resistance /{bulk:.1f}")


# C10: winter air warmed indoors. Saturation pressure by the Buck equation as
# printed in S22, checked against two of that page's reference values (kPa).
def p_sat(t):
    return 0.61121 * math.exp((18.678 - t / 234.5) * (t / (257.14 + t)))


assert abs(p_sat(0) - 0.6113) < 0.001 and abs(p_sat(20) - 2.3388) < 0.002


def warmed(t_out, rh_out, t_in):
    """RH after warming with the same water vapour partial pressure."""
    return rh_out * p_sat(t_out) / p_sat(t_in)


rh = warmed(0, 60, 22)
assert round(rh) == 14
low, high = warmed(-5, 60, 22), warmed(5, 60, 22)
assert (round(low), round(high)) == (10, 20)
print(f"C10 60 % RH air at -5 / 0 / 5 degC, warmed to 22 degC: {low:.0f} / {rh:.0f} / {high:.0f} % RH")

# C11: the air gap a 3 kV spark can cross. 24.4 kV/cm (S18) is the uniform-field
# figure; S17's 6 kV spark crossed at most 1.2 mm, a stronger average field.
gap = 3.0 / 2.44
assert round(gap, 1) == 1.2
assert round(6.0 / 1.2, 1) == 5.0
assert round(3.0 / 5.0, 1) == 0.6
print(f"C11 3 kV: about {3.0 / 5.0:.1f}-{gap:.1f} mm of air")

# C12, C13: energy and charge of a body at 100 pF and 3 kV.
energy = 0.5 * 100 * PF * (3 * KV) ** 2
charge = 100 * PF * 3 * KV
assert round(energy * 1e3, 2) == 0.45  # mJ; S5 says "about 0.5 mJ"
assert round(charge * 1e6, 1) == 0.3  # microcoulomb
assert round(charge / E_CHARGE / 1e12, 1) == 1.9
print(f"C13 100 pF at 3 kV: {energy * 1e3:.2f} mJ, {charge * 1e6:.1f} uC "
      f"= {charge / E_CHARGE:.1e} elementary charges")

# C15: a fingertip threshold growing as area^(1/6) (S15).
ratio = 100 ** (1 / 6)
assert round(ratio, 1) == 2.2
print(f"C15 100x the contact area raises the fingertip threshold {ratio:.1f}x")

# C18: sensation on the finger grows as the 2.5 power of the stimulus (S15).
half = 0.5 ** 2.5
assert round(1 / half) == 6
print(f"C18 half the voltage feels about 1/{1 / half:.0f} as strong")

print("all checks passed")
