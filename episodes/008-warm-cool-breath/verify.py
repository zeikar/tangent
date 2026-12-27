"""Computational checks for the claims in research.md. Run: python3 verify.py

Every computed number research.md states is asserted at the precision it is
written. The measured inputs (breath temperature, palm temperature, blowing
speed, the heated-jet curve, the hand's heat transfer) come from the sources.
Lip openings and mouth-to-hand distances are our own assumptions, so results
that depend on them are checked over a range. The heat budget (C6, C7) is an
estimate that compares cases with each other; it is not a measurement.
"""
import math

# S1: Corrsin's heated air jet, on the axis, read by eye off figure 17 (+-0.02).
# x/d -> share of the initial temperature excess / of the initial speed left.
T_AXIS = [(0, 1), (2.5, 1), (3, .92), (4, .815), (5, .74), (7.5, .52),
          (10, .43), (15, .31), (20, .225), (30, .15)]
U_AXIS = [(0, 1), (4, 1), (5, .97), (6, .885), (7.5, .73), (10, .54),
          (15, .36), (20, .255), (30, .165)]


def interp(table, x):
    assert table[0][0] <= x <= table[-1][0], "outside the measured range"
    for (x0, y0), (x1, y1) in zip(table, table[1:]):
        if x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)


def breath(d_cm, x_cm):
    """Share of breath in the air on the jet axis (temperature as the tracer)."""
    return interp(T_AXIS, x_cm / d_cm)


# C3: how much of the air reaching the hand is room air.
# Three independent routes at x/d = 15 (1 cm lips, 15 cm away).
axis_measured = 1 - breath(1, 15)                 # S1, on the axis
axis_formula = 1 - 5 * 1 / (15 + 2.5)             # S2 eq. 9.8, virtual source 5d/2 inside
whole_stream = 1 - 1 / (0.32 * 15)                # S3/S4, entrainment 0.32 x/d, all of the jet
assert round(axis_measured, 2) == .69 and round(axis_formula, 2) == .71
assert round(whole_stream, 2) == .79
print(f"C3 1 cm lips, 15 cm: room air {axis_measured:.0%} on the axis (measured), "
      f"{axis_formula:.0%} (formula), {whole_stream:.0%} averaged over the whole stream")

lo, hi = 7.5, 10                                  # where the axis falls to half
half = lo + (hi - lo) * (.52 - .5) / (.52 - .43)
assert 8 < half < 8.1
for d, want in [(.5, 4), (1, 8), (1.5, 12)]:
    assert round(half * d) == want
    print(f"C3 lips {d} cm: over half room air even on the axis beyond {half * d:.0f} cm")
for d in (.5, .75, 1):
    assert .5 < 1 - breath(d, 10)                 # "mostly" at 10 cm up to 1 cm lips
    assert .5 < 1 - breath(d, 15)
assert round(1 - breath(1, 10), 2) == .57
assert 1 - breath(1.5, 10) < .5                   # and where "mostly" fails
# C12: even a wide "ha" is mostly room air once the hand is far enough.
assert round(half * 3.5) == 28
print(f"C12 3.5 cm mouth: over half room air beyond {half * 3.5:.0f} cm")

# C4: thin, not fast. Same litre of air per second, two mouth openings.
NU = 1.5e-5                                       # m2/s, S5
area = lambda d_cm: math.pi * (d_cm / 200) ** 2
u_hu, d_hu, d_ha = 12, 1, 3.5                     # S6 mean blowing speed; openings assumed
flow = u_hu * area(d_hu) * 1000                   # L/s
u_ha = u_hu * area(d_hu) / area(d_ha)
assert round(flow, 1) == .9 and round(u_ha, 1) == 1.0 and round(u_hu / u_ha) == 12
assert 0.5 <= u_ha <= 2                           # inside S5's breathing range
assert round(10 * .0254 / NU, -3) == 17000        # S1's jet: 1 inch, 10 m/s
re_hu, re_ha = u_hu * d_hu / 100 / NU, u_ha * d_ha / 100 / NU
assert round(re_hu, -3) == 8000 and round(re_ha, -2) == 2300
print(f"C4 the same {flow:.1f} L/s: 1 cm lips {u_hu} m/s (Re {re_hu:.0f}), "
      f"3.5 cm mouth {u_ha:.1f} m/s (Re {re_ha:.0f})")

# C5: the wide mouth at the same distance.
for x, want in [(10, .94), (15, .79)]:
    assert abs(breath(d_ha, x) - want) < .01
    print(f"C5 3.5 cm mouth, {x} cm: {breath(d_ha, x):.0%} still breath; "
          f"1 cm lips: {breath(1, x):.0%}")
assert min(breath(d, 10) for d in (3, 3.5, 4)) > .85
assert max(breath(d, 10) for d in (.5, .75, 1)) < .45


# C6, C7: what the palm loses, W/m2. Positive = heat leaving the skin.
def p_sat(t):                                     # kPa, Buck equation
    return 0.61121 * math.exp((18.678 - t / 234.5) * (t / (257.14 + t)))


assert abs(p_sat(20) - 2.339) < .002 and abs(p_sat(34) - 5.32) < .02

PALM, ROOM, ROOM_RH = 33.8, 24.4, .463            # S8, measured in the same room
BREATH = 34.0                                     # S7, between 33.4 and 34.4
STILL_H = 6.16                                    # S9, palm, 0.05 m/s


def h(u):                                         # S9 table 3.7, palm to wind
    return 17.98 * u ** .4401


def loss(share, coeff, *, room=ROOM, rh=ROOM_RH, breath_rh=.9, palm=PALM, wet=.06):
    """Dry and evaporative loss for air that is `share` breath."""
    t = share * BREATH + (1 - share) * room
    p = share * breath_rh * p_sat(BREATH) + (1 - share) * rh * p_sat(room)
    dry = coeff * (palm - t)
    evap = wet * 16.5 * coeff * (p_sat(palm) - p)  # S10, S11
    return dry, evap


u_hand = u_hu * interp(U_AXIS, 15)
c_hu, c_ha = breath(1, 15), breath(d_ha, 15)
u_ha_hand = u_ha * interp(U_AXIS, 15 / d_ha)
t_hu = c_hu * BREATH + (1 - c_hu) * ROOM
t_ha = c_ha * BREATH + (1 - c_ha) * ROOM
assert round(u_hand, 1) == 4.3 and round(t_hu, 1) == 27.4 and round(t_ha, 1) == 32.0
assert ROOM < t_hu < PALM                         # C11: never cooler than the room
print(f"C6 room {ROOM}: at the palm 'hu' is {t_hu:.1f} degC at {u_hand:.1f} m/s, 'ha' {t_ha:.1f} degC")

still = loss(0, STILL_H)
hu = loss(c_hu, h(u_hand))
ha = loss(c_ha, h(u_ha_hand))
wind_only = loss(1, h(u_hand))                    # same wind, no room air mixed in
mix_only = loss(c_hu, STILL_H)                    # same mixture, no wind
fan = loss(0, h(u_hand))                          # same wind, all room air
cases = dict(still=still, hu=hu, ha=ha, wind_only=wind_only, mix_only=mix_only, fan=fan)
for k, (dry, evap) in cases.items():
    print(f"C6 {k:9s} dry {dry:5.0f}  evaporation {evap:4.0f}  total {dry + evap:5.0f} W/m2")
S = {k: sum(v) for k, v in cases.items()}
assert {k: round(v) for k, v in S.items()} == dict(
    still=81, hu=315, ha=52, wind_only=9, mix_only=57, fan=452)
assert S["ha"] < S["still"] < S["hu"]             # warm / neutral / cool
assert S["wind_only"] < S["still"] and S["mix_only"] < S["still"]   # neither alone cools
assert S["fan"] > S["hu"]                         # pure room air as wind cools more
assert 3.5 < S["hu"] / S["still"] < 4.5
assert hu[0] > 2 * hu[1]                          # mostly dry heat, evaporation about a third or less

# Split of the change from "ha" to "hu" between mixing and wind (order averaged).
only_mix = sum(loss(c_hu, h(u_ha_hand)))
only_wind = sum(loss(c_ha, h(u_hand)))
mixing = ((only_mix - S["ha"]) + (S["hu"] - only_wind)) / 2
wind = ((only_wind - S["ha"]) + (S["hu"] - only_mix)) / 2
share = mixing / (mixing + wind)
assert round(share, 2) == .62
print(f"C6 ha -> hu: mixing {share:.0%}, wind {1 - share:.0%}")

# The verdict must not hang on the assumptions.
shares = []
for room in (18, 20, 22, 24.4, 26):
    for d in (.5, .75, 1):
        for u0 in (6, 12, 20):
            for b_rh in (.8, 1.0):
                for x in (10, 15):
                    kw = dict(room=room, rh=.5, breath_rh=b_rh)
                    c1, c2 = breath(d, x), breath(d_ha, x)
                    h1, h2 = h(u0 * interp(U_AXIS, x / d)), h(u_ha * interp(U_AXIS, x / d_ha))
                    f = lambda c, k: sum(loss(c, k, **kw))
                    assert f(c1, h1) > f(0, STILL_H) > f(1, h1)
                    assert f(0, STILL_H) > f(c1, STILL_H)
                    m = (f(c1, h2) - f(c2, h2) + f(c1, h1) - f(c2, h1)) / 2
                    shares.append(m / (f(c1, h1) - f(c2, h2)))
assert .5 < min(shares) and round(min(shares), 2) == .53
print(f"C6 over all assumptions mixing is {min(shares):.0%}-{max(shares):.0%} of the difference")

# C7: palm almost at the lips. The core stays unmixed for 2.5 openings.
for d, want in [(.5, 1.25), (1, 2.5)]:
    assert 2.5 * d == want and breath(d, want) == 1
assert breath(.5, 1) == 1 and breath(1, 2) == 1
near = loss(1, h(u_hu))
wet_palm = loss(1, h(u_hu), breath_rh=.8, wet=.5)
wet_still = loss(0, STILL_H, wet=.5)
cold_palm = loss(1, h(u_hu), palm=25)
print(f"C7 at the lips: dry palm {sum(near):.0f} W/m2 (still air {S['still']:.0f}), "
      f"sweaty palm {sum(wet_palm):.0f} (still air {sum(wet_still):.0f}), "
      f"25 degC palm dry part {cold_palm[0]:.0f}")
assert sum(near) < S["still"] / 4
assert round(sum(near)) == 14 and round(sum(wet_palm)) == 435 and round(sum(wet_still)) == 253
assert sum(wet_palm) > sum(wet_still)             # the case where the try-it fails
assert cold_palm[0] < 0                           # a cold hand is heated

# C8: breath condenses on a cold hand, not on a warm palm.
for rh in (.8, 1.0):
    assert rh * p_sat(BREATH) > p_sat(29)         # skin at 29 degC or colder gets dew
assert .8 * p_sat(BREATH) < p_sat(PALM)

# C9: cooling by expansion (speeding up), T drop = u^2 / 2cp.
CP, T_K, P_ATM = 1005, 307.15, 101.325
drop = lambda u: u * u / (2 * CP)
assert round(drop(12), 2) == .07 and round(drop(40), 1) == .8
one_percent = T_K * (1 - (P_ATM / (P_ATM * 1.01)) ** (.4 / 1.4))
assert round(one_percent, 1) == .9
assert 44 < math.sqrt(2 * CP) < 45                # 1 degC needs about 45 m/s
assert round(drop(64)) == 2                       # the fastest blow in S6
mixing_drop = BREATH - t_hu
assert round(mixing_drop, 1) == 6.6 and mixing_drop / drop(12) > 90
print(f"C9 expansion: {drop(12):.2f} degC at 12 m/s, {one_percent:.1f} degC at 1 % overpressure; "
      f"mixing: {mixing_drop:.1f} degC")

# C10: when the room is as warm as breath, mixing changes nothing.
for room in (34, 36):
    t = c_hu * BREATH + (1 - c_hu) * room
    assert t >= BREATH
    assert loss(c_hu, h(u_hand), room=room)[0] <= 0  # the wind no longer carries heat off
print("C10 room at 34 degC or more: the 'hu' that arrives is no cooler than breath")

print("all checks passed")
