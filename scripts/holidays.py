"""Market holidays / half days 2026-2027. Verify India 2027 vs NSE circular (moon dates may shift)."""
US_CLOSED={"2026-01-01","2026-01-19","2026-02-16","2026-04-03","2026-05-25","2026-06-19","2026-07-03","2026-09-07","2026-11-26","2026-12-25","2027-01-01","2027-01-18","2027-02-15","2027-03-26","2027-05-31","2027-06-18","2027-07-05","2027-09-06","2027-11-25","2027-12-24"}
US_EARLY={"2026-11-27":"13:00 ET","2026-12-24":"13:00 ET","2027-11-26":"13:00 ET"}  # Dec31 = full session
IN_CLOSED={"2026-01-26","2026-03-03","2026-03-26","2026-03-31","2026-04-03","2026-04-14","2026-05-01","2026-05-28","2026-06-26","2026-09-14","2026-10-02","2026-10-20","2026-11-08","2026-11-10","2026-11-24","2026-12-25","2027-01-26","2027-03-22","2027-04-14","2027-08-15","2027-10-02","2027-12-25"}
IN_EARLY={}  # no scheduled half days; Muhurat/special labelled, does not advance SIP counts
def status(market, day):  # day: date
    s=day.isoformat()
    if day.weekday()>4: return ("closed","weekend")
    closed=US_CLOSED if market=="US" else IN_CLOSED
    early=US_EARLY if market=="US" else IN_EARLY
    if s in closed: return ("closed","holiday")
    if s in early: return ("early",early[s])
    return ("open","")
