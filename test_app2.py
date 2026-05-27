import sys
sys.path.append('backend')
import app
res = app.fallback_generator('3', '2026-05-30', 'Morning')
for z in res: print(z['zoneId'] + ': isCore=' + str(z['isCore']))
