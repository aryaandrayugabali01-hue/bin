from decimal import Decimal, ROUND_CEILING
from concurrent.futures import ThreadPoolExecutor
import sqlite3, secrets, json, os

def ceil_cents(value: str) -> int:
    amount = Decimal(value)
    if amount < 0:
        raise ValueError('round absolute amount first; apply debit sign afterwards')
    return int((amount * 100).to_integral_value(rounding=ROUND_CEILING))

rounding = {'0.001': 1, '1.231': 124, '1.230': 123, '9.999': 1000}
for raw, expected in rounding.items():
    assert ceil_cents(raw) == expected
assert -ceil_cents('1.231') == -124

factors = list(range(89, 96))
for stake_cents in (1, 100, 1000, 50000, 10000000):
    for factor in factors:
        profit = (stake_cents * factor + 99) // 100
        total = stake_cents + profit
        total_multiplier = (stake_cents * (10000 + factor * 100) + 9999) // 10000
        assert total == total_multiplier
assert 85 not in factors and 88 not in factors and 96 not in factors

def exact_quota(target_bp, batch_size):
    numerator = target_bp * batch_size
    if numerator % 10000:
        raise NotImplementedError('fractional quota rounding/carry is BELUM DIKETAHUI')
    return numerator // 10000

cases = [(0,40,0),(2500,40,10),(3750,40,15),(5000,40,20),(7500,40,30),(10000,40,40)]
for target, size, expected in cases:
    assert exact_quota(target, size) == expected
try:
    exact_quota(3333, 3)
except NotImplementedError:
    pass
else:
    raise AssertionError('fractional quota must remain unresolved')

mem = sqlite3.connect(':memory:')
mem.execute('CREATE TABLE allocations(scope_key TEXT, position INTEGER, outcome TEXT, PRIMARY KEY(scope_key,position))')
plans = {'GLOBAL':(40,20),'PER_USER:member-A':(40,10),'PER_USER:member-B':(40,30)}
for scope,(size,wins) in plans.items():
    outcomes=['MENANG']*wins+['KALAH']*(size-wins)
    secrets.SystemRandom().shuffle(outcomes)
    mem.executemany('INSERT INTO allocations VALUES(?,?,?)',[(scope,i+1,v) for i,v in enumerate(outcomes)])
for scope,(size,wins) in plans.items():
    assert mem.execute('SELECT COUNT(*),SUM(outcome="MENANG") FROM allocations WHERE scope_key=?',(scope,)).fetchone()==(size,wins)
mem.close()

path='/tmp/biner_run326_claims.sqlite'
try: os.remove(path)
except FileNotFoundError: pass
setup=sqlite3.connect(path); setup.execute('CREATE TABLE claims(position INTEGER PRIMARY KEY, worker INTEGER NOT NULL)'); setup.commit(); setup.close()
def claim(worker):
    db=sqlite3.connect(path,timeout=10)
    try:
        db.execute('BEGIN IMMEDIATE')
        position=db.execute('SELECT COALESCE(MAX(position),0)+1 FROM claims').fetchone()[0]
        db.execute('INSERT INTO claims VALUES(?,?)',(position,worker)); db.commit(); return position
    finally: db.close()
with ThreadPoolExecutor(max_workers=4) as pool:
    claimed=list(pool.map(claim,[1]*25+[2]*25+[3]*25+[4]*25))
db=sqlite3.connect(path)
assert db.execute('SELECT COUNT(*),COUNT(DISTINCT position),MIN(position),MAX(position) FROM claims').fetchone()==(100,100,1,100)
db.close()
print(json.dumps({'rounding_cases':4,'payout_factors':factors,'stake_factor_pairs':35,'exact_quota_cases':6,'fractional_quota':'BELUM DIKETAHUI','isolated_scope_pools':3,'concurrent_unique_positions':100,'model_only':True,'production_rows_written':0,'production_changed_db':False},indent=2))
