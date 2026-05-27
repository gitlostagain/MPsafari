import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))
try:
    from app import fallback_generator
except ImportError as e:
    print("Could not import fallback_generator:", e)
    sys.exit(1)

zones = fallback_generator('2', '24 May 2026', 'morning')
for z in zones:
    print(f"{z['zoneId']} ({'core' if z['isCore'] else 'buffer'})")
