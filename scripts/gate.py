#!/usr/bin/env python3
"""Decide market/phase from UTC now; holiday guard: publish nothing on closed days."""
import argparse, datetime as dt, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from zoneinfo import ZoneInfo
from holidays import status
# label, market, tz, pipeline phase, local time
SLOTS=[("US SIP scan","US","America/New_York","pre","09:00"),("US breadth midday","US","America/New_York","mid","12:30"),
("US breadth/special close","US","America/New_York","close","16:45"),("US finalize","US","America/New_York","close","18:45"),
("IN SIP scan","IN","Asia/Kolkata","pre","09:20"),("IN breadth","IN","Asia/Kolkata","mid","10:30"),
("IN breadth midday","IN","Asia/Kolkata","mid","12:30"),("IN breadth/special close","IN","Asia/Kolkata","close","15:45"),
("IN finalize","IN","Asia/Kolkata","close","17:30")]
ap=argparse.ArgumentParser(); ap.add_argument("--now"); a=ap.parse_args()
now=dt.datetime.fromisoformat(a.now.replace("Z","+00:00")) if a.now else dt.datetime.now(dt.timezone.utc)
hit=None
for label,m,tz,ph,t in SLOTS:
    l=now.astimezone(ZoneInfo(tz)); h,mi=map(int,t.split(":"))
    mins=l.hour*60+l.minute-(h*60+mi)
    if 0<=mins<75:
        st,note=status(m,l.date())
        if st=="closed": print(f"{m} market closed today ({note}); publishing nothing, keeping prior session")
        else: hit=(m,ph,label,st,note)
        break
out=f"market={hit[0] if hit else ''}\nphase={hit[1] if hit else ''}\nlabel={hit[2] if hit else ''}\nday_status={hit[3] if hit else 'closed'}\n"
print(out,end="")
if os.environ.get("GITHUB_OUTPUT"): open(os.environ["GITHUB_OUTPUT"],"a").write(out)
