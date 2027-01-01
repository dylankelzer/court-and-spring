/* Court & Spring: the exercises waiting their turn. While a set is still to do, only the exercise that holds the
   next set is open; the ones still to come fold to one line with their target ("Back squat  1 \u00d7 4 @ RPE 8 \u00b7
   340 lb"), so a ten-exercise session is one screen and a half instead of eleven. A tap opens or folds a waiting
   card, and that choice holds for the day; the card opens by itself when its turn comes. */
function cardWaits(date, E, skipped, complete) {
  if (skipped || complete || !E.live || !canLog()) return false;
  const f = TODAY_FOCUS;
  if (!f || f.date !== date || f.key === E.key) return false;
  if (RPE_ASK && RPE_ASK.date === date && RPE_ASK.key === E.key) return false;
  return liftOrder(date).some((x) => x.key === E.key);
}
function cardFolded(date, E, complete, waits) {
  if (complete) return TODAY_OPEN[openKey("txb-" + E.dom)] !== true;
  return waits && TODAY_OPEN[openKey("txw-" + E.dom)] !== true;
}
/* "3 \u00d7 8\u201310 @ RPE 8", "1 \u00d7 4 @ RPE 8 \u00b7 340 lb, then 3 \u00d7 4 back-off \u00b7 310 lb", "1 of 3 done \u00b7 3 \u00d7 6" */
function exWaitLine(rows, E) {
  const done = rows.filter((x) => x.done).length;
  const rx = (E.rx || []).join(", then ");
  return (done ? done + " of " + rows.length + " done" + (rx ? " \u00b7 " : "") : "") + rx;
}
