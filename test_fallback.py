import sys
import os
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app import fallback_generator

# Bandhavgarh id is 1
zones = fallback_generator('1', '2026-05-25', 'Morning')
print(zones)
