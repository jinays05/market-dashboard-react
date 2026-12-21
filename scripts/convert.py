#!/usr/bin/env python3
"""Convert data/<MKT>.json (pipeline) -> public/data/<MKT>.json (React MarketDashboardData)."""
import json, os
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
def chart(r):
    """40-session OHLCV + EMA10/20 + volume, passed through for candlesticks."""
    sp=r.get("chart") if isinstance(r.get("chart"),dict) else r.get("spark") if isinstance(r.get("spark"),dict) else {}
    if not sp.get("c"): return None
    out={k:[round(x,2) if isinstance(x,(int,float)) else x for x in (sp.get(k) or [])][-40:]
         for k in ("o","h","l","c","e10","e20")}
    out["v"]=[int(x) if isinstance(x,(int,float)) else 0 for x in (sp.get("v") or [])][-40:]
    out["t"]=sp.get("t"); out["tc"]=sp.get("tc"); out["d0"]=sp.get("d0"); out["d1"]=sp.get("d1")
    return out
def row(r,stage):
    news=r.get("news") or {}
    cat=news.get("title") or r.get("catalyst") or "Catalyst headline in pipeline data; verify source before acting."
    return dict(ticker=r["sym"],name=r.get("name",r["sym"]),price=round(r.get("px") or 0,2),dayPct=round(r.get("d1") or 0,2),
      triggerDate=r.get("trig_date") or "—",triggerPrice=round(r.get("trig_px") or 0,2),gapPct=round(r.get("gap") or 0,2),
      grade=r.get("grade") or "—",stage=stage,catalyst=cat,ema20=round(r["ema20"],2) if r.get("ema20") else None,chart=chart(r))
for m in ("US","IN"):
    p=os.path.join(ROOT,"data",f"{m}.json")
    if not os.path.exists(p): continue
    d=json.load(open(p)); b=d["breadth"]; s=b["series"]
    breadth=[dict(date=b["dates"][i],netHighsLows=s["nhnl"][i],up4=s["up4"][i],down4=abs(s["dn4"][i]),
      pctAbove50=s["p50"][i],pctAbove200=s["p200"][i],advancePct=s["adv"][i],upVolumeShare=s["udv"][i],equalWeightGap=s["ew"][i])
      for i in range(len(b["dates"]))][-5:]
    def daily(spark):
        return [round((spark[i]/spark[i-1]-1)*100,2) for i in range(max(1,len(spark)-5),len(spark))] if len(spark)>1 else []
    out=dict(code=m,label=d["name"],currency=d["cur"],sessionDate=d["session"],
      status="FINAL" if d["status"]=="final" else "PROVISIONAL",
      schedule="Mon–Fri · 09:00 / 12:30 / 16:45 / 18:45 ET" if m=="US" else "Mon–Fri · 09:20 / 10:30 / 12:30 / 15:45 / 17:30 IST",
      regime=d["regime"]["label"],breadthBullet=b.get("bullet") or "",breadth=breadth,
      indexes=[dict(name=i["name"],level=i["last"],todayPct=round(i["d1"],2),fiveDayPct=round(i["d5"],2),
        trend="Up" if i["trend"]=="Up" else "Down" if i["trend"]=="Down" else "Chop",dailyPct=daily(i.get("spark") or []),
        chart=chart(i)) for i in d["indexes"]],
      groups=[dict(name=g["group"],fiveDayPct=round(g["r5"],2),todayPct=0,breadth=f"{g['adv']}/{g['n']} advancing",
        drivers=[dict(ticker=x["sym"],name=x.get("name"),price=round(x["px"],2) if x.get("px") else None,dayPct=round(x["d1"],2) if x.get("d1") is not None else None,fiveDayPct=round(x["r5"],2),contribution=round(x["contribution"],2),adrPct=round(x["adr"],2),chart=chart(x)) for x in g["leaders"]]) for g in d["groups"]],
      sips=[row(r,f"SIP · day {r.get('day',0)}/5") for r in d["sip"]["new"]+d["sip"]["active"]],
      confirmedEps=[row(r,f"Confirmed EP · day {r.get('day','—')}") for r in d["ep"]],
      watchlist=[row(r,"Watchlist") for r in d["watch"] if r.get("status")=="watchlist"] or [row(r,"Special · "+str(r.get("status","watchlist"))) for r in d["watch"]],
      archive=[dict(ticker=r["sym"],triggerDate=r.get("trig_date") or "—",status=r.get("status",""),grade=r.get("grade") or "—",
        plus1=f"{r['out_1']:+.1f}%" if r.get("out_1") is not None else "—",
        plus5=f"{r['out_5']:+.1f}%" if r.get("out_5") is not None else "—",
        plus20=f"{r['out_20']:+.1f}%" if r.get("out_20") is not None else "—") for r in d["archive"]["rows"][:60]])
    os.makedirs(os.path.join(ROOT,"public/data"),exist_ok=True)
    json.dump(out,open(os.path.join(ROOT,"public/data",f"{m}.json"),"w"),separators=(",",":"))
    print("converted",m)
