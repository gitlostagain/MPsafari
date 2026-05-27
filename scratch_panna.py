import sys
import json
sys.path.append('backend')
from app import fallback_generator

# Generate data for Panna (Park ID '3')
data = fallback_generator('3', '2026-05-25', 'morning')

print(json.dumps(data, indent=2))
