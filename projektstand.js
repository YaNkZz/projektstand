// Projektstand Dashboard. Diese Datei liegt bei GitHub Pages.
;(() => {
const root = document.getElementById("ps-root")
root.innerHTML = "<div id=\"ps\">\n<style>\n  /* Grundflaeche, breiter als die Textspalte und per Skript zentriert */\n  #ps { box-sizing: border-box; position: relative; max-width: none !important; margin-left: 0 !important; margin-right: 0 !important;\n    padding: 48px clamp(16px, 3vw, 40px); border-radius: 24px; background: #f4f6f9; color: #172033;\n    font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif; line-height: 1.5; }\n  #ps *, #ps *::before { box-sizing: border-box; }\n  /* Seitentitel von WordPress ausblenden */\n  .wp-block-post-title, .entry-title, .page-title { display: none !important; }\n  #ps header { display: flex; flex-direction: column; align-items: center; gap: 28px; }\n  #ps header button { font-family: inherit; font-size: .95rem; font-weight: 600; line-height: 1; padding: 13px 30px; border: 0; border-radius: 999px; background: #14213d; color: #fff;\n    cursor: pointer; box-shadow: 0 6px 16px rgba(20,33,61,.22); }\n  #ps header button:hover { background: #22345e; }\n  #ps header button.active, #ps header button.active:hover { background: #0d7d7d; box-shadow: 0 6px 16px rgba(13,125,125,.25); }\n  #ps button:focus-visible { outline: 3px solid #5b8def; outline-offset: 2px; }\n  #ps #ps-customer { font-family: inherit; font-size: .95rem; font-weight: 600; color: #14213d; background-color: #fff; border: 1px solid #c9d0de; border-radius: 999px; padding: 10px 18px; margin: -10px 0 0; width: min(320px, 100%); cursor: pointer; }\n  #ps #ps-customer[hidden] { display: none; }\n  #ps #ps-grid.single { grid-template-columns: minmax(0, 560px); justify-content: center; }\n  #ps #ps-status { margin: 16px 0 28px; min-height: 1.5em; text-align: center; font-size: .82rem; color: #6b7589; }\n  #ps #ps-grid { display: grid; gap: 22px; align-items: start; grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr)); }\n  #ps .card { background: #fff; border: 2px solid #e6e9f0; border-radius: 18px; padding: 24px; box-shadow: 0 1px 2px rgba(20,33,61,.04), 0 10px 30px rgba(20,33,61,.06); }\n  #ps .card.soon { border-color: #f2b600; box-shadow: 0 0 0 3px rgba(242,182,0,.18), 0 10px 30px rgba(20,33,61,.06); }\n  #ps .card.urgent { border-color: #d32f2f; box-shadow: 0 0 0 3px rgba(211,47,47,.16), 0 10px 30px rgba(20,33,61,.06); }\n  #ps .top { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px; }\n  #ps .card h2 { margin: 0; padding: 0; font-family: inherit; font-size: 1.2rem; font-weight: 700; line-height: 1.3; color: #14213d; }\n  #ps .percent { font-size: .85rem; font-weight: 700; padding: 3px 11px; border-radius: 999px; background: #e7f4ee; color: #1f6b4b; white-space: nowrap; }\n  #ps .bar { height: 6px; border-radius: 99px; background: #edf0f5; overflow: hidden; }\n  #ps .bar div { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #2f8f68, #5cc299); }\n  #ps .meta { margin-top: 8px; font-size: .8rem; color: #6b7589; }\n  #ps .label { margin: 20px 0 8px; font-size: .72rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #8a93a6; }\n  #ps .muted { font-size: .92rem; color: #8a93a6; }\n  #ps ul.done { list-style: none; margin: 0; padding: 0; }\n  #ps ul.done li { position: relative; margin: 0 0 6px; padding-left: 28px; font-size: .92rem; color: #4a5468; }\n  #ps ul.done li::before { content: \"\\2713\"; position: absolute; left: 0; top: 2px; width: 18px; height: 18px; border-radius: 50%;\n    background: #e7f4ee; color: #1f6b4b; font-size: .7rem; font-weight: 800; line-height: 18px; text-align: center; }\n  #ps .step { background: #f4f6fb; border-radius: 12px; padding: 12px 14px; font-weight: 600; font-size: .95rem; }\n  #ps .step.late { background: #fdeeee; color: #a32020; }\n  #ps .details { display: block; width: fit-content; min-height: 0; margin: 0; padding: 0; line-height: 1.5; border: 0; background: none; box-shadow: none; cursor: pointer; font-family: inherit; font-size: .78rem; font-weight: 600; color: #3b66c4; }\n  #ps .note { margin-top: 6px; padding: 10px 12px; border-left: 3px solid #c5d2ee; background: #fff; border-radius: 0 8px 8px 0; font-size: .85rem; font-weight: 400; color: #4a5468; white-space: pre-line; }\n  #ps, #ps * { transition: none !important; animation: none !important; }\n  /* Platz fuer den Scrollbalken freihalten, damit sich nichts seitlich verschiebt */\n  html { scrollbar-gutter: stable; }\n  /* erst anzeigen, wenn der Kasten an seinem Platz steht */\n  #ps { visibility: hidden; }\n  /* Bearbeiten */\n  #ps .click { cursor: pointer; border-radius: 6px; }\n  #ps .click:hover { outline: 2px solid #c5d2ee; outline-offset: 2px; }\n  #ps .edit { display: block; margin-top: 14px; padding: 0; border: 0; background: none; box-shadow: none; cursor: pointer; font-family: inherit; font-size: .78rem; font-weight: 600; color: #3b66c4; }\n  #ps .g-row[role=button] { cursor: pointer; }\n  #ps .g-row[role=button]:hover .g-name { color: #3b66c4; text-decoration: underline; }\n  #ps dialog { width: min(480px, 92vw); border: 0; border-radius: 18px; padding: 24px; color: #172033; box-shadow: 0 20px 60px rgba(20,33,61,.35); }\n  #ps dialog::backdrop { background: rgba(20,33,61,.45); }\n  #ps dialog h2 { margin: 0 0 16px; font-size: 1.2rem; color: #14213d; }\n  #ps dialog label { display: block; margin-bottom: 12px; font-size: .8rem; font-weight: 700; color: #6b7589; }\n  #ps dialog input, #ps dialog textarea, #ps dialog select { display: block; width: 100%; margin-top: 4px; padding: 9px 11px; border: 1px solid #c9d0de; border-radius: 8px; font: inherit; font-size: .95rem; font-weight: 400; color: #172033; background: #fff; }\n  #ps dialog .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }\n  #ps dialog .actions button { padding: 6px 14px; line-height: 1.3; font-size: .82rem !important; border: 1px solid #14213d; border-radius: 999px; background: #fff; color: #14213d; font: inherit; font-weight: 600; cursor: pointer; }\n  #ps dialog .actions button[type=submit] { background: #14213d; color: #fff; }\n  #ps dialog .error { min-height: 1.3em; font-size: .85rem; color: #a32020; }\n  #ps .sub { font-weight: 400; font-size: .85rem; color: #6b7589; }\n  #ps .muted.entry { margin-bottom: 10px; }\n  #ps .step.late .sub { color: #a32020; }\n  #ps dialog .clear { margin: -4px 0 12px; }\n  /* Gantt Ansicht */\n  #ps .buttons { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }\n  #ps #ps-gantt { background: #fff; border: 2px solid #e6e9f0; border-radius: 18px; padding: 18px; overflow-x: auto; }\n  #ps .g-inner { min-width: 900px; }\n  #ps .g-row { display: grid; grid-template-columns: 220px 1fr; align-items: stretch; min-height: 30px; }\n  #ps .g-name { position: sticky; left: 0; z-index: 2; background: #fff; padding: 5px 12px 5px 0; font-size: .85rem; color: #4a5468; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n  #ps .g-group .g-name { padding-top: 14px; font-weight: 700; font-size: .95rem; color: #14213d; }\n  #ps .g-track { position: relative; border-bottom: 1px solid #f0f2f6; }\n  #ps .g-month { position: absolute; top: 0; bottom: 0; border-left: 1px solid #e6e9f0; padding-left: 6px; font-size: .75rem; color: #8a93a6; white-space: nowrap; }\n  #ps .g-today { position: absolute; top: 0; bottom: -1px; width: 2px; background: #d32f2f; }\n  #ps .g-bar { position: absolute; top: 9px; height: 12px; min-width: 6px; border-radius: 99px; background: #3b66c4; }\n  #ps .g-point { position: absolute; top: 9px; width: 12px; height: 12px; margin-left: -6px; background: #3b66c4; transform: rotate(45deg); }\n  #ps .g-bar.done, #ps .g-point.done { background: #5cc299; }\n  #ps .g-bar.late, #ps .g-point.late { background: #d32f2f; }\n  #ps .g-week { position: absolute; top: 0; bottom: -1px; border-left: 1px solid #eef0f5; padding-left: 3px; font-size: .7rem; color: #8a93a6; white-space: nowrap; }\n  #ps .g-task { min-height: 48px; }\n  #ps .g-date { position: absolute; z-index: 1; top: 25px; transform: translateX(-50%); padding: 0 3px; background: #fff; font-size: .75rem; color: #172033; white-space: nowrap; }\n  #ps .g-legend { margin-top: 12px; font-size: .78rem; color: #6b7589; }\n  #ps ul.check { list-style: none; margin: 6px 0 0; padding: 0; font-weight: 400; font-size: .85rem; color: #4a5468; }\n  #ps ul.check li { margin: 0 0 4px; }\n  #ps ul.check label { display: flex; align-items: flex-start; gap: 8px; cursor: pointer; }\n  #ps ul.check input { width: 16px; height: 16px; margin: 3px 0 0; flex: none; cursor: pointer; }\n  #ps dialog .subs { margin-bottom: 12px; }\n  #ps dialog .subhead { font-size: .8rem; font-weight: 700; color: #6b7589; }\n  #ps dialog .subrow { display: flex; align-items: center; gap: 8px; margin-top: 4px; }\n  #ps dialog .subrow input { margin: 0; }\n  #ps dialog .subrow input[type=checkbox] { width: 18px; height: 18px; flex: none; }\n  #ps dialog .subs .edit { margin-top: 6px; }\n  #ps dialog { max-height: 90vh; overflow-y: auto; }\n  @media (max-width: 700px) { #ps dialog { box-sizing: border-box; width: 86vw; max-height: 80vh; max-height: 80dvh; } }\n  #ps .step + .step, #ps .note + .step, #ps .details + .step { margin-top: 10px; }\n  #ps ul.done.spaced { margin-top: 16px; }\n  #ps .assign { position: relative; display: flex; gap: 4px; width: fit-content; margin: 8px 0 0 auto; border-radius: 999px; cursor: pointer; }\n  #ps .assign:focus-within { outline: 3px solid #5b8def; outline-offset: 2px; }\n  #ps .avatar { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 50%; font-size: .78rem; font-weight: 700; }\n  #ps .avatar.none { background: #fff; border: 2px dashed #aab3c5; color: #6b7589; font-size: 1rem; }\n  #ps .assign select { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; opacity: 0; cursor: pointer; }\n  #ps .card.over { border-color: #0d7d7d; background: #f3faf9; }\n  #ps .step.before { box-shadow: 0 -4px 0 #0d7d7d; }\n  #ps .step.dragged { opacity: .45; }\n  #ps #ps-files { background: #fff; border: 2px solid #e6e9f0; border-radius: 18px; padding: 18px; }\n  #ps .f-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 12px; }\n  #ps .f-bar .f-path { flex: 1 1 220px; font-weight: 600; color: #14213d; }\n  #ps #ps-mail { position: relative; }\n  #ps #ps-unread { position: absolute; top: -7px; right: -5px; box-sizing: border-box; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 11px; background: #d32f2f; color: #fff; font-size: .75rem; line-height: 22px; text-align: center; }\n  #ps #ps-files:empty { display: none; }\n  #ps #ps-files button { font: inherit; font-size: .85rem; font-weight: 600; color: #14213d; background: #fff; border: 1px solid #c9d0de; border-radius: 999px; padding: 4px 14px; cursor: pointer; }\n  #ps #ps-files button.f-name { flex: 1; min-width: 0; text-align: left; border: 0; border-radius: 6px; padding: 8px 4px; overflow-wrap: anywhere; font-size: .95rem; }\n  #ps #ps-files button.f-load { flex: none; width: 30px; height: 30px; padding: 0; border-radius: 50%; font-size: 1rem; line-height: 1; }\n  @media (max-width: 700px) { #ps .f-row:has(.f-load) { flex-wrap: wrap; justify-content: flex-end; padding-bottom: 8px; } #ps #ps-files .f-row:has(.f-load) .f-name { flex-basis: 100%; } }\n  #ps .f-row { display: flex; align-items: center; gap: 10px; border-top: 1px solid #eef0f5; padding: 2px 0; }\n  #ps #ps-status:empty:not(.busy) { min-height: 0; margin: 0 0 24px; }\n  #ps-status.busy::before { content: \"\"; display: inline-block; width: 28px; height: 28px; vertical-align: middle; border: 3px solid #d5e5e5; border-top-color: #0d7d7d; border-radius: 50%; animation: ps-turn .9s linear infinite !important; }\n  @keyframes ps-turn { to { transform: rotate(360deg); } }\n  #ps #ps-calendar { background: #fff; border: 2px solid #e6e9f0; border-radius: 18px; padding: 18px; }\n  #ps .cal-head { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px; margin-bottom: 14px; }\n  #ps .cal-head strong { min-width: 140px; text-align: center; font-size: 1.1rem; color: #14213d; }\n  #ps .cal-head button { font: inherit; font-weight: 600; color: #14213d; background: #fff; border: 1px solid #c9d0de; border-radius: 999px; padding: 4px 14px; cursor: pointer; }\n  #ps .cal-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }\n  #ps .cal-name { font-size: .75rem; font-weight: 700; text-align: center; color: #8a93a6; }\n  #ps .cal-day { min-height: 92px; padding: 6px; border: 1px solid #eef0f5; border-radius: 10px; text-align: left; }\n  #ps .cal-day.other { background: #fafbfc; color: #aab3c5; }\n  #ps .cal-day.today { border: 2px solid #0d7d7d; }\n  #ps .cal-num { font-size: .78rem; font-weight: 700; }\n  #ps .cal-item { display: block; box-sizing: border-box; width: 100%; margin-top: 4px; padding: 4px 6px; border: 0; border-radius: 6px; background: #c9d3ee; color: #14213d; font: inherit; font-size: .75rem; line-height: 1.3; text-align: left; overflow-wrap: anywhere; cursor: pointer; }\n  #ps .cal-item small { display: block; opacity: .75; }\n  #ps .cal-item.done { background: #c9ead9; color: #1f6b4b; }\n  #ps .cal-item.late { background: #f8d4d4; color: #a32020; }\n  @media (max-width: 700px) { #ps .cal-grid { grid-template-columns: minmax(0, 1fr); } #ps .cal-name, #ps .cal-day:not(.has) { display: none; } #ps .cal-day { min-height: 0; } }\n  /* Zweite Reihe als Untermenue: kleine helle Leiste */\n  #ps header :is(.buttons:has(#ps-board:not([hidden])), #ps-moneysub) { flex-wrap: nowrap; gap: 4px; margin-top: -16px; padding: 5px; max-width: 100%; background: #fff; border: 1px solid #dde2ec; border-radius: 999px; }\n  #ps header :is(.buttons:has(#ps-board:not([hidden])), #ps-moneysub) button { background: transparent; color: #4a5468; box-shadow: none; font-size: .85rem; padding: 9px 18px; }\n  #ps header :is(.buttons:has(#ps-board:not([hidden])), #ps-moneysub) button:hover { background: #f1f3f8; }\n  #ps header :is(.buttons:has(#ps-board:not([hidden])), #ps-moneysub) button.active { background: #dcefee; color: #0b6363; box-shadow: none; }\n  @media (max-width: 480px) { #ps header :is(.buttons:has(#ps-board:not([hidden])), #ps-moneysub) { align-self: stretch; justify-content: space-between; gap: 0; padding: 4px; } #ps header :is(.buttons:has(#ps-board:not([hidden])), #ps-moneysub) button { flex: 1 0 auto; font-size: .76rem; padding: 9px 4px; } }\n  @media (max-width: 340px) { #ps header :is(.buttons:has(#ps-board:not([hidden])), #ps-moneysub) { flex-wrap: wrap; border-radius: 22px; } #ps header :is(.buttons:has(#ps-board:not([hidden])), #ps-moneysub) button { flex-basis: 45%; } }\n  #ps #ps-finance { background: #fff; border: 2px solid #e6e9f0; border-radius: 18px; padding: 18px; }\n  #ps .m-total { text-align: center; margin-bottom: 18px; font-weight: 700; color: #14213d; }\n  #ps .m-chart { position: relative; margin-top: 30px; }\n  #ps .m-plot { position: relative; height: 240px; border-bottom: 1px solid #d5dae6; }\n  #ps .m-plot svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n  #ps .m-plot polyline { fill: none; stroke: #0d7d7d; stroke-width: 2.5; stroke-linejoin: miter; vector-effect: non-scaling-stroke; }\n  #ps .m-dot { position: absolute; width: 10px; height: 10px; margin: -5px; border-radius: 50%; background: #0d7d7d; }\n  #ps .m-value { position: absolute; transform: translate(-50%, -100%); margin-top: -9px; font-size: .75rem; font-weight: 700; color: #14213d; white-space: nowrap; text-shadow: 0 0 3px #fff, 0 0 3px #fff, 0 0 3px #fff; z-index: 1; }\n  #ps .m-names { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); margin-top: 6px; text-align: center; font-size: .75rem; color: #6b7589; }\n  #ps .m-table { width: 100%; margin: 0; border-collapse: separate; border-spacing: 0; border: 0; border-radius: 14px; overflow: hidden; font-size: .95rem; }\n  #ps .m-table th, #ps .m-table td { padding: 13px 16px; border: 0; border-bottom: 1px solid #eef0f5; text-align: right; white-space: nowrap; vertical-align: middle; }\n  #ps .m-table th { background: #14213d; color: #fff; font-size: .82rem; }\n  #ps .m-table th:first-child, #ps .m-table td:first-child { text-align: left; white-space: normal; }\n  #ps .m-table small { display: block; color: #6b7589; font-size: .8rem; }\n  #ps .m-table .m-sum td { background: #dcefee; font-weight: 700; color: #14213d; border-bottom: 0; }\n  #ps .m-table .m-phone { display: none; }\n  #ps .m-hint { margin-top: 10px; font-size: .78rem; color: #6b7589; text-align: right; }\n  @media (max-width: 700px) { #ps .m-table { font-size: .8rem; } #ps .m-table th, #ps .m-table td { padding: 10px 6px; } #ps .m-table .m-next { display: none; } #ps .m-table .m-phone { display: block; } #ps .m-table small { font-size: .7rem; } }\n  @media (max-width: 700px) { #ps .m-names, #ps .m-value { font-size: .65rem; } #ps .m-value.odd { margin-top: -23px; } }\n  /* leere Buttonreihe nimmt keinen Platz ein */\n  #ps header .buttons:not(:has(> button:not([hidden]))) { display: none; }\n  @media (max-width: 700px) { #ps #ps-finance { padding: 10px; } #ps .m-table th, #ps .m-table td { padding: 10px 4px; } }\n  @media (max-width: 360px) { #ps .m-table { font-size: .72rem; } #ps .m-table th { font-size: .68rem; } #ps .m-table td:first-child { overflow-wrap: anywhere; } #ps .m-table small { font-size: .65rem; } }\n  #ps .m-sums { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; }\n  #ps .m-sums div { flex: 1 1 110px; padding: 12px 14px; border-radius: 14px; background: #f4f6f9; text-align: center; }\n  #ps .m-sums small { display: block; color: #6b7589; }\n  #ps .m-sums strong { font-size: 1.2rem; color: #14213d; white-space: nowrap; }\n  #ps .m-ledger th:nth-child(2), #ps .m-ledger td:nth-child(2) { text-align: left; white-space: normal; width: 100%; }\n  #ps .m-ledger th:first-child, #ps .m-ledger td:first-child { white-space: nowrap; }\n  #ps .m-ledger .m-in td:last-child { color: #1f6b4b; font-weight: 700; }\n  #ps .m-ledger .m-out td:last-child { color: #a32020; }\n  #ps a.m-hint { display: block; }\n  #ps .m-sums strong.m-green { color: #1f6b4b; }\n  #ps .m-sums strong.m-red { color: #a32020; }\n  #ps .m-ledger small, #ps .m-ledger td:nth-child(2) { overflow-wrap: anywhere; }\n  @media (max-width: 480px) { #ps .m-table td:first-child { overflow-wrap: anywhere; hyphens: auto; } #ps .m-table th, #ps .m-table td { padding-left: 4px; padding-right: 4px; } }\n  #ps header .buttons button#ps-upload[aria-disabled=\"true\"] { opacity: .4; cursor: default; background: transparent; }\n  @media (max-width: 480px) { #ps header .buttons:has(#ps-board:not([hidden])) button { font-size: .7rem; padding: 9px 2px; } }\n  @media (max-width: 340px) { #ps header .buttons:has(#ps-board:not([hidden])) button#ps-share { flex-basis: 45%; flex-grow: 0; margin: 0 auto; } }\n  #ps #ps-shared { background: #fff; border: 2px solid #e6e9f0; border-radius: 18px; padding: 18px; }\n  #ps #ps-shared button, #ps #ps-shared a.f-name { font: inherit; font-size: .85rem; font-weight: 600; color: #14213d; background: #fff; border: 1px solid #c9d0de; border-radius: 999px; padding: 6px 14px; cursor: pointer; }\n  #ps #ps-shared a.f-name { display: block; flex: 1; min-width: 0; border: 0; border-radius: 6px; padding: 8px 4px; overflow-wrap: anywhere; font-size: .95rem; text-decoration: none; }\n  #ps #ps-shared .f-row { flex-wrap: wrap; justify-content: flex-end; padding: 4px 0; }\n  #ps #ps-shared a.f-name { flex: 1 1 220px; }\n  #ps #ps-shared button.f-del { display: flex; align-items: center; justify-content: center; flex: none; width: 34px; height: 34px; padding: 0; color: #a32020; }\n  #ps [hidden] { display: none !important; }\n</style>\n<header>\n  <div class=\"buttons\" id=\"ps-tabs\" hidden=\"\">\n    <button id=\"ps-project\" class=\"active\" aria-pressed=\"true\">Projekte</button>\n    <button id=\"ps-todo\" aria-pressed=\"false\">To-Do</button>\n    <button id=\"ps-docs\" aria-pressed=\"false\">Dateien</button>\n    <button id=\"ps-money\" aria-pressed=\"false\" hidden=\"\">Finanzen</button>\n    <button id=\"ps-mail\">E-Mail<span id=\"ps-unread\" hidden=\"\"></span></button>\n  </div>\n  <div class=\"buttons\">\n    <button id=\"ps-login\">Anmelden</button>\n    <button id=\"ps-board\" hidden=\"\">Taskboard</button>\n    <button id=\"ps-cal\" hidden=\"\">Kalender</button>\n    <button id=\"ps-view\" hidden=\"\">Diagramm</button>\n    <button id=\"ps-upload\" hidden=\"\">Upload</button>\n    <button id=\"ps-share\" hidden=\"\">Share</button>\n  </div>\n  <div class=\"buttons\" id=\"ps-moneysub\" hidden=\"\">\n    <button id=\"ps-income\">Umsätze</button>\n    <button id=\"ps-costs\">Laufende Kosten</button>\n    <button id=\"ps-ledger\">Buchhaltung</button>\n  </div>\n  <select id=\"ps-customer\" aria-label=\"Kundenauswahl\" hidden=\"\"></select>\n</header>\n<p id=\"ps-status\"></p>\n<div id=\"ps-grid\"></div>\n<div id=\"ps-gantt\" hidden=\"\"></div>\n<div id=\"ps-files\" hidden=\"\"></div>\n<div id=\"ps-shared\" hidden=\"\"></div>\n  <div id=\"ps-calendar\" hidden=\"\"></div>\n<div id=\"ps-finance\" hidden=\"\"></div>\n<dialog id=\"ps-dialog\"></dialog>\n</div>\n"
;(() => {
// Breite an das Fenster anpassen und mittig setzen, unabhaengig von der WordPress Vorlage
function fit() {
  const box = document.getElementById("ps")
  const view = document.documentElement.clientWidth
  const width = Math.min(1200, view - 2 * Math.max(16, view * 0.08))  // Rand links und rechts
  box.style.setProperty("width", width + "px", "important")
  box.style.left = "0px"
  box.style.left = (view - width) / 2 - box.getBoundingClientRect().left + "px"
}
fit()
addEventListener("resize", fit)

// Erst zeigen, wenn die Seite steht UND die Daten geladen sind. Bis dahin dreht das Ladezeichen.
let pageReady = false, dataReady = false
function show() {
  fit()
  document.getElementById("ps").style.visibility = "visible"
  const loader = document.getElementById("ps-loader")
  if (loader) loader.remove()
}
const pageDone = () => setTimeout(() => { pageReady = true; if (dataReady) show() }, 300)
if (document.readyState === "complete") pageDone()
else addEventListener("load", pageDone)
window.psReady = () => { dataReady = true; if (pageReady) show() }
setTimeout(show, 12000)  // Notfall, falls etwas haengt
})()

const main = () => {
;(() => {
// HIER EINTRAGEN (aus der App Registrierung in Microsoft Entra)
const CLIENT_ID = "dd297fa6-b245-4d31-8bad-f3c2ebfdc52d"
const TENANT_ID = "54a11d25-3f17-4e95-973a-f7f8c978d531"
const SCOPES = ["Tasks.ReadWrite"]

const $ = id => document.getElementById("ps-" + id)
// Waehrend geladen oder verschoben wird, steht statt Text ein drehender Kreis da
const status = text => {
  const busy = text.endsWith("..."), line = $("status")
  line.classList.toggle("busy", busy)
  line.textContent = busy ? "" : text
  if (busy) line.setAttribute("aria-label", "Wird geladen")
  else line.removeAttribute("aria-label")
}
let app = null
// Kanal = Kunde: jeder Plan im Team ist ein Kunde und heisst wie sein Kanal
const TEAM = "48f15606-853d-473c-867d-0a0d04674988"
let customerPlans = []  // [{id, name}]
// Adresse des Kundendienstes (Ordner dienst). Solange leer, bleibt "Share" verborgen.
const SHARE_URL = "https://lahmannkundenlink-b4gshgffc4hpa3h4.swedencentral-01.azurewebsites.net/api/kunde"
// Keine Kunden: Plaene aus "Allgemein"
const IGNORE = /^(allgemein|general|info e?-?mail|task board|board)$/i
// Plan aus dem Kanal "Allgemein", er steht hinter dem Knopf "To-Do"
const TODO_PLAN = "bJdFIp6DZUCLKe9X7ILrb5gABkku"
// Beim Start wird dieser Plan gezeigt
const DEFAULT_PLAN = "oMCXXeqMA0GGgL3lkOdPD5gAHgnF"

async function getApp() {
  if (app) return app
  if (CLIENT_ID.startsWith("IHRE")) throw new Error("Bitte zuerst CLIENT_ID und TENANT_ID eintragen.")
  if (!window.msal) throw new Error("Die Anmeldebibliothek konnte nicht geladen werden.")
  const instance = new msal.PublicClientApplication({
    auth: {
      clientId: CLIENT_ID,
      authority: "https://login.microsoftonline.com/" + TENANT_ID,
      redirectUri: location.origin + location.pathname
    },
    cache: { cacheLocation: "localStorage" }
  })
  await instance.initialize()
  await instance.handleRedirectPromise()  // Rueckkehr von der Microsoft Anmeldeseite
  app = instance
  return app
}

async function getToken() {
  const account = app.getAllAccounts()[0]
  try {
    return (await app.acquireTokenSilent({ scopes: SCOPES, account })).accessToken
  } catch (e) {
    await app.acquireTokenRedirect({ scopes: SCOPES })
    return new Promise(() => {})  // Seite wechselt zur Anmeldung
  }
}

// Liest alle Seiten einer Graph Liste
async function graph(path) {
  const token = await getToken()
  let url = "https://graph.microsoft.com/v1.0" + path
  const items = []
  while (url) {
    const res = await fetch(url, { headers: { Authorization: "Bearer " + token } })
    if (!res.ok) throw new Error("Graph Fehler " + res.status)
    const data = await res.json()
    items.push(...data.value)
    url = data["@odata.nextLink"]
  }
  return items
}

function el(tag, text, cls) {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (cls) node.className = cls
  return node
}

const date = iso => new Date(iso).toLocaleDateString("de-DE")

// Knopf "Details" unter einer Aufgabe, die Notiz wird erst beim ersten Klick geladen
function addNote(node, task) {
  if (!task.hasDescription) return
  const button = el("button", "Details", "details")
  const note = el("div", "", "note")
  note.hidden = true
  let loaded = false
  button.onclick = async () => {
    note.hidden = !note.hidden
    button.textContent = note.hidden ? "Details" : "Details ausblenden"
    if (note.hidden || loaded) return
    note.textContent = "Lade ..."
    try {
      const token = await getToken()
      const res = await fetch("https://graph.microsoft.com/v1.0/planner/tasks/" + task.id + "/details",
        { headers: { Authorization: "Bearer " + token } })
      if (!res.ok) throw new Error("Graph Fehler " + res.status)
      note.textContent = ((await res.json()).description || "").trim()
      loaded = true
    } catch (e) {
      note.textContent = "Notiz nicht ladbar: " + e.message
    }
  }
  node.append(button, note)
}

// Aenderung an Planner senden. etag schuetzt davor, fremde Aenderungen zu ueberschreiben
async function patch(path, etag, body) {
  const token = await getToken()
  const res = await fetch("https://graph.microsoft.com/v1.0" + path, {
    method: "PATCH",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", "If-Match": etag },
    body: JSON.stringify(body)
  })
  if (res.status === 409 || res.status === 412) throw new Error("Inzwischen wurde etwas geändert. Bitte Fenster schliessen, aktualisieren und erneut versuchen.")
  if (res.status === 403) throw new Error("Keine Schreibberechtigung für diesen Plan.")
  if (!res.ok) throw new Error("Graph Fehler " + res.status)
}

async function getOne(path) {
  const token = await getToken()
  const res = await fetch("https://graph.microsoft.com/v1.0" + path, { headers: { Authorization: "Bearer " + token } })
  if (!res.ok) throw new Error("Graph Fehler " + res.status)
  return res.json()
}

// Wert fuer ein Datumsfeld (Ortszeit) und zurueck ins Planner Format
const toInput = iso => {
  if (!iso) return ""
  const d = new Date(iso)
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
}
const toIso = day => day ? day + "T10:00:00Z" : null

// Workshops beginnen eine Woche vor dem Endtermin. day = "JJJJ-MM-TT"
const weekBefore = day => new Date(Date.parse(day + "T00:00:00Z") - 7 * 86400000).toISOString().slice(0, 10)

// Offenen Workshops ohne Starttermin den Start nachtragen (z. B. in Teams angelegt).
// Vorhandene Starttermine werden nicht ueberschrieben.
async function fillWorkshopStarts(tasks) {
  const missing = tasks.filter(t => isWorkshop(t) && t.percentComplete < 100 && t.dueDateTime && !t.startDateTime)
  const errors = []
  for (const t of missing) {
    const start = toIso(weekBefore(toInput(t.dueDateTime)))
    try {
      await patch("/planner/tasks/" + t.id, t["@odata.etag"], { startDateTime: start })
      t.startDateTime = start
    } catch (e) {
      errors.push(t.title + ": " + e.message)
    }
  }
  // Nur Fehler melden, sonst zeigt die Zeile allein den Stand
  return errors.length ? "Nicht gespeichert: " + errors.join(" | ") : ""
}

// Vor offenen Terminen eine Karte "... vorbereiten" im To-Do Board anlegen:
// Workshops eine Woche vorher, Abklaerungsgespraeche zwei Tage vorher.
// Gleicher Titel = schon angelegt, auch wenn die Karte erledigt ist
const PREPARE = [
  { match: /abkl/i, days: 2, label: "Abklärungsgespräch vorbereiten" },
  { match: /workshop/i, days: 7, label: "Workshop vorbereiten" }
]
const preparation = t => PREPARE.find(p => p.match.test(t.title))
let preparing = Promise.resolve("")
function prepareWorkshops(buckets, tasks) {
  return preparing = preparing.then(() => createPreparations(buckets, tasks)).catch(e => "Vorbereitungskarte nicht angelegt: " + e.message)
}
async function createPreparations(buckets, tasks) {
  const soon = tasks.filter(t => {
    const rule = preparation(t)
    if (!rule || t.percentComplete >= 100 || !t.dueDateTime) return false
    const days = daysUntil(t.dueDateTime)
    return days >= 0 && days <= rule.days
  })
  if (!soon.length) return ""
  const [columns, cards] = await Promise.all(["/buckets", "/tasks"].map(p => graph("/planner/plans/" + TODO_PLAN + p)))
  const column = columns.find(b => /^\s*to[ -]?do\s*$/i.test(b.name)) || columns.sort((a, b) => a.orderHint < b.orderHint ? 1 : -1)[0]
  if (!column) throw new Error("Im To-Do Board gibt es keine Spalte.")
  const known = new Set(cards.map(c => c.title))
  for (const t of soon) {
    const customer = (customerPlans.find(p => p.id === t.planId) || {}).name || ""
    const project = (buckets.find(b => b.id === t.bucketId) || {}).name || ""
    const where = project.includes(customer) ? project : [customer, project].filter(Boolean).join(" ")
    // "Abklärungsgespräch" nicht doppelt nennen
    const name = split(t).name.replace(/^\s*Abklärungsgespräch\s*$/i, "")
    const title = (preparation(t).label + ": " + [name, where].filter(Boolean).join(", ")).slice(0, 255)
    if (known.has(title)) continue
    const token = await getToken()
    const res = await fetch("https://graph.microsoft.com/v1.0/planner/tasks", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ planId: TODO_PLAN, bucketId: column.id, title, dueDateTime: t.dueDateTime })
    })
    if (!res.ok) throw new Error("Graph Fehler " + res.status)
    known.add(title)
  }
  return ""
}

// Dateien: ein Ordner aus OneDrive. Jede Person sieht nur, was dort fuer sie freigegeben ist.
const DRIVE = "b!YVUlh_Z5akOxJ48XxTp77ILlsy7V64NAh1dZNzDGU8yxHK6MeLIpTbUSt__yNcY9"
const ROOT = { id: "01QJAIHOHF7HSMVZYD6RH3C4R77WKBSRBT", name: "Dateien" }
// Finanzen nur beim Besitzer des OneDrive anzeigen. Das blendet nur aus, den Zugriff regelt die Freigabe
const FINANCE = "01QJAIHOF6CF644WPZH5HZI6QVIMBZ7LZS"
const FILE_SCOPE = ["Files.ReadWrite.All"]
let folders = [ROOT], owner = null, files = false, money = false  // files, money = Bereich "Dateien" bzw. "Finanzen" ist offen

async function fileApi(path, options = {}) {
  let token
  try {
    token = (await app.acquireTokenSilent({ scopes: FILE_SCOPE, account: app.getAllAccounts()[0] })).accessToken
  } catch (e) {
    throw new Error("Das Recht für Dateien fehlt noch in Azure.")
  }
  const url = path.startsWith("http") ? path : "https://graph.microsoft.com/v1.0" + path
  const res = await fetch(url, { ...options, headers: { Authorization: "Bearer " + token, ...options.headers } })
  if (res.status === 403 || res.status === 404) throw new Error("Kein Zugriff. Ist der Ordner für Sie freigegeben?")
  if (res.status === 409) throw new Error("Diesen Namen gibt es hier schon.")
  if (!res.ok) throw new Error("Graph Fehler " + res.status)
  return res.status === 204 ? null : res.json()
}

const item = id => "/drives/" + DRIVE + "/items/" + id
const json = (method, body) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })

async function upload(target, file) {
  if (file.size <= 4000000) return fileApi(target + "/content?@microsoft.graph.conflictBehavior=rename", { method: "PUT", body: file })
  // grosse Dateien in Stuecken, vorhandene werden nie ueberschrieben
  const session = await fileApi(target + "/createUploadSession", json("POST", { item: { "@microsoft.graph.conflictBehavior": "rename" } }))
  const size = 10485760
  for (let start = 0; start < file.size; start += size) {
    const end = Math.min(start + size, file.size)
    const res = await fetch(session.uploadUrl, { method: "PUT", headers: { "Content-Range": "bytes " + start + "-" + (end - 1) + "/" + file.size }, body: file.slice(start, end) })
    if (!res.ok) throw new Error("Hochladen abgebrochen (" + res.status + ")")
  }
}

async function openFolder(path) {
  const box = $("files")
  try {
    status("Lade Dateien ...")
    if (owner === null) owner = await fileApi("/me/drive?$select=id").then(d => d.id === DRIVE, () => false)
    const here = path[path.length - 1]
    let next = item(here.id) + "/children?$top=200", entries = []
    while (next) {
      const data = await fileApi(next)
      entries.push(...data.value)
      next = data["@odata.nextLink"]
    }
    folders = path
    if (!owner) entries = entries.filter(e => e.id !== FINANCE)
    entries.sort((a, b) => !a.folder - !b.folder || a.name.localeCompare(b.name, "de", { numeric: true }))
    const button = (text, action, cls) => {
      const node = el("button", text, cls)
      node.type = "button"
      node.onclick = action
      return node
    }
    const act = fn => () => fn().then(() => openFolder(folders)).catch(e => status(e.message))
    const bar = el("div", "", "f-bar")
    if (path.length > 1) bar.append(button("‹ Zurück", () => openFolder(path.slice(0, -1))))
    const pick = el("input")
    pick.type = "file"
    pick.multiple = true
    pick.hidden = true
    pick.onchange = act(async () => {
      for (const file of pick.files) {
        status("Lade " + file.name + " hoch ...")
        await upload(item(here.id) + ":/" + encodeURIComponent(file.name) + ":", file)
      }
    })
    bar.append(el("span", path.map(f => f.name).join(" / "), "f-path"),
      button("Neuer Ordner", act(async () => {
        const name = (window.prompt("Name des neuen Ordners:", "") || "").trim()
        if (name) await fileApi(item(here.id) + "/children", json("POST", { name, folder: {}, "@microsoft.graph.conflictBehavior": "fail" }))
      })),
      button("Hochladen", () => pick.click()), pick)
    const rows = entries.map(e => {
      const row = el("div", "", "f-row")
      // Herunterladen nur bei Dateien, der Link von Microsoft gilt nur kurz und wird erst beim Klick geholt
      const load = e.folder ? "" : button("↓", () => fileApi(item(e.id)).then(d => {
        const link = el("a")
        link.href = d["@microsoft.graph.downloadUrl"]
        link.click()
      }).catch(x => status(x.message)), "f-load")
      if (load) {
        load.title = "Herunterladen"
        load.setAttribute("aria-label", e.name + " herunterladen")
      }
      row.append(button((e.folder ? "📁 " : "📄 ") + e.name, () => {
        if (e.folder) openFolder([...path, { id: e.id, name: e.name }])
        else window.open(e.webUrl, "_blank", "noopener")
      }, "f-name"),
      load,
      button("Umbenennen", act(async () => {
        const name = (window.prompt("Neuer Name:", e.name) || "").trim()
        if (name && name !== e.name) await fileApi(item(e.id), json("PATCH", { name }))
      })))
      return row
    })
    box.replaceChildren(bar, ...(rows.length ? rows : [el("div", "Dieser Ordner ist leer.", "muted")]))
    if (files) status("")
  } catch (e) {
    box.replaceChildren()
    if (files) status(e.message)
  }
}

// E-Mail: Zahl der ungelesenen Mails im Posteingang der angemeldeten Person
async function unread() {
  let count = 0
  try {
    const token = (await app.acquireTokenSilent({ scopes: ["Mail.ReadBasic"], account: app.getAllAccounts()[0] })).accessToken
    const res = await fetch("https://graph.microsoft.com/v1.0/me/mailFolders/inbox?$select=unreadItemCount", { headers: { Authorization: "Bearer " + token } })
    if (!res.ok) return
    count = (await res.json()).unreadItemCount || 0
    if (mac) {
      const list = await fetch("https://graph.microsoft.com/v1.0/me/mailFolders/inbox/messages?$top=25&$orderby=receivedDateTime%20desc&$select=internetMessageId,isRead", { headers: { Authorization: "Bearer " + token } })
      const mails = list.ok ? (await list.json()).value : []
      const mail = mails.find(m => !m.isRead) || mails[0]
      mailLink = mail && mail.internetMessageId ? "message://" + encodeURIComponent(mail.internetMessageId).replace(/%40/g, "@") : ""
    }
  } catch (e) { return }  // Recht fehlt oder kein Netz: keine Zahl anzeigen
  const badge = $("unread")
  badge.textContent = count > 99 ? "99+" : count
  badge.hidden = !count
  $("mail").setAttribute("aria-label", count ? "E-Mail, " + count + " ungelesen" : "E-Mail")
}
function watchMail() {
  unread()
  setInterval(() => { if (!document.hidden) unread() }, 60000)
  document.addEventListener("visibilitychange", () => { if (!document.hidden) unread() })
}
// Mail am Mac kann "message://" nicht ohne Mail oeffnen (Fehler 1030). Dort die neueste ungelesene,
// sonst die neueste Mail aus dem Posteingang aufrufen; iPhone und iPad oeffnen die App auch ohne Angabe
let mailLink = ""
const mac = /Macintosh/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1)
$("mail").onclick = () => {
  if (mac && mailLink) location.href = mailLink
  else if (!mac && /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)) location.href = "message://"
  else window.open("https://outlook.office.com/mail/", "_blank", "noopener")
}

// Eingabefenster: fields = [{key, name, type, value, options}]
// Unteraufgaben = Checkliste der Aufgabe in Planner (hoechstens 20, je 100 Zeichen)
const ITEM = "#microsoft.graph.plannerChecklistItem"
const listOf = details => Object.entries(details.checklist || {})
  .sort((a, b) => a[1].orderHint < b[1].orderHint ? 1 : -1)
  .map(([id, c]) => ({ id, title: c.title, isChecked: c.isChecked }))

// Eine Zeile je Unteraufgabe: Haken und Text, die Eingabetaste oeffnet die naechste Zeile
function checklistField(form, f) {
  const box = el("div", "", "subs"), rows = el("div")
  const add = (item, focus) => {
    const row = el("div", "", "subrow"), check = el("input"), text = el("input")
    check.type = "checkbox"
    check.checked = item.isChecked
    check.title = "Erledigt"
    text.type = "text"
    text.maxLength = 100
    text.value = item.title
    text.placeholder = "Neue Unteraufgabe"
    text.setAttribute("aria-label", "Unteraufgabe")
    row.dataset.id = item.id
    text.onkeydown = e => {
      if (e.key !== "Enter") return
      e.preventDefault()
      if (!text.value.trim()) return
      const next = row.nextSibling
      if (next) next.querySelector("input[type=text]").focus()
      else add({ id: "", title: "", isChecked: false }, true)
    }
    row.append(check, text)
    rows.append(row)
    if (focus) text.focus()
  }
  for (const item of f.value) add(item)
  add({ id: "", title: "", isChecked: false })
  const more = el("button", "Weitere Unteraufgabe", "edit")
  more.type = "button"
  more.onclick = () => add({ id: "", title: "", isChecked: false }, true)
  box.append(el("div", f.name, "subhead"), rows, more)
  form.append(box)
  return {
    get value() {
      return JSON.stringify([...rows.children].map(row => ({ id: row.dataset.id, title: row.querySelector("input[type=text]").value.trim(), isChecked: row.querySelector("input[type=checkbox]").checked }))
        .filter(item => item.id || item.title))
    }
  }
}

// Geaenderte und geloeschte (Text entfernt) vorhandene Unteraufgaben
function checklistChanges(before, after) {
  const changes = {}
  for (const old of before) {
    const now = after.find(item => item.id === old.id)
    if (!now) continue
    if (!now.title) changes[old.id] = null
    else if (now.title !== old.title || now.isChecked !== old.isChecked) changes[old.id] = { "@odata.type": ITEM, title: now.title, isChecked: now.isChecked }
  }
  return changes
}

// Neue Unteraufgaben nacheinander unten anhaengen
async function addItems(path, items) {
  for (const item of items) {
    const details = await getOne(path)
    const lowest = Object.values(details.checklist || {}).map(c => c.orderHint).sort()[0]
    await patch(path, details["@odata.etag"], { checklist: { [crypto.randomUUID()]: { "@odata.type": ITEM, title: item.title, isChecked: item.isChecked, orderHint: lowest ? " " + lowest + "!" : " !" } } })
  }
}

function openDialog(heading, fields, save) {
  const dialog = $("dialog")
  const form = el("form")
  form.noValidate = true  // halb geloeschte Uhrzeit zaehlt als leer
  const inputs = {}
  form.append(el("h2", heading))
  for (const f of fields) {
    if (f.type === "checklist") {
      inputs[f.key] = checklistField(form, f)
      continue
    }
    const input = el(f.type === "textarea" || f.type === "select" ? f.type : "input")
    if (input.tagName === "INPUT") input.type = f.type
    if (f.type === "textarea") input.rows = 4
    for (const [value, text] of f.options || []) {
      const option = el("option", text)
      option.value = value
      input.append(option)
    }
    input.value = f.value
    inputs[f.key] = input
    const label = el("label", f.name)
    label.append(input)
    form.append(label)
    if (f.key === "until") {
      const clear = el("button", "Uhrzeit entfernen", "edit clear")
      clear.type = "button"
      clear.onclick = () => { inputs.time.value = inputs.until.value = "" }
      form.append(clear)
    }
  }
  const error = el("div", "", "error")
  const actions = el("div", "", "actions")
  const cancel = el("button", "Abbrechen")
  cancel.type = "button"
  cancel.onclick = () => dialog.close()
  const ok = el("button", "Speichern")
  ok.type = "submit"
  actions.append(cancel, ok)
  form.append(error, actions)
  form.onsubmit = async event => {
    event.preventDefault()
    ok.disabled = true
    error.textContent = ""
    // nur geaenderte Felder weitergeben
    const changed = {}
    for (const f of fields) {
      const value = inputs[f.key].value
      if (value !== inputs[f.key].defaultStart) changed[f.key] = value
    }
    try {
      await save(changed, Object.fromEntries(Object.entries(inputs).map(([k, i]) => [k, i.value])))
      dialog.close()
      // Ladefehler nicht im Fenster melden, sonst wird womoeglich doppelt gespeichert
      await loadPlan().catch(e => status(e.message))
    } catch (e) {
      error.textContent = e.message
      ok.disabled = false
    }
  }
  for (const input of Object.values(inputs)) input.defaultStart = input.value
  dialog.replaceChildren(form)
  // Klick neben das Fenster schliesst es, ein dort nur losgelassenes Markieren nicht
  const outside = e => {
    const r = dialog.getBoundingClientRect()
    return e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  }
  let startedOutside = false
  dialog.onpointerdown = e => { startedOutside = outside(e) }
  dialog.onclick = e => { if (startedOutside && outside(e) && !ok.disabled) dialog.close() }
  dialog.showModal()
  return inputs
}

async function editTask(id) {
  try {
    // frisch laden, damit das Fenster den aktuellen Stand zeigt
    const [task, details] = await Promise.all([getOne("/planner/tasks/" + id), getOne("/planner/tasks/" + id + "/details")])
    const percent = String(task.percentComplete)
    const states = [["0", "Offen"], ["50", "In Arbeit"], ["100", "Erledigt"]]
    if (!states.some(s => s[0] === percent)) states.push([percent, percent + " %"])
    const subs = listOf(details)
    const inputs = openDialog("Aufgabe bearbeiten", [
      { key: "title", name: "Titel", type: "text", value: split(task).name },
      ...(todo ? [{ key: "subs", name: "Unteraufgaben", type: "checklist", value: subs }] : []),
      { key: "start", name: "Starttermin", type: "date", value: toInput(task.startDateTime) },
      { key: "due", name: "Endtermin", type: "date", value: toInput(task.dueDateTime) },
      { key: "time", name: "Uhrzeit von", type: "time", value: split(task).time },
      { key: "until", name: "Uhrzeit bis", type: "time", value: split(task).until },
      { key: "place", name: "Ort", type: "text", value: split(task).place },
      { key: "percent", name: "Status", type: "select", value: percent, options: states },
      { key: "note", name: "Notiz", type: "textarea", value: details.description || "" }
    ], async (changed, all) => {
      if ("time" in changed && !all.time) all.until = ""
      if (!all.title.trim()) throw new Error("Bitte einen Titel eingeben.")
      if (all.start && all.due && all.start > all.due) throw new Error("Der Starttermin liegt nach dem Endtermin.")
      const body = {}
      if ("title" in changed || "time" in changed || "until" in changed || "place" in changed) body.title = join(all.title, all.time, all.until, all.place)
      if ("start" in changed) body.startDateTime = toIso(changed.start)
      if ("due" in changed) body.dueDateTime = toIso(changed.due)
      if ("percent" in changed) body.percentComplete = Number(changed.percent)
      if (Object.keys(body).length) await patch("/planner/tasks/" + id, task["@odata.etag"], body)
      const extra = {}
      if ("note" in changed) extra.description = changed.note
      const items = "subs" in changed ? JSON.parse(changed.subs) : []
      const changes = "subs" in changed ? checklistChanges(subs, items) : {}
      if (Object.keys(changes).length) extra.checklist = changes
      if (Object.keys(extra).length) await patch("/planner/tasks/" + id + "/details", details["@odata.etag"], extra)
      await addItems("/planner/tasks/" + id + "/details", items.filter(item => !item.id && item.title))
    })
    // Endtermin geaendert: bei Workshops den Start im Fenster mitziehen
    inputs.due.onchange = inputs.title.onchange = () => {
      if (/workshop/i.test(inputs.title.value) && inputs.due.value) inputs.start.value = weekBefore(inputs.due.value)
    }
  } catch (e) {
    status(e.message)
  }
}

// Neu angelegte Aufgaben sind nicht immer sofort abrufbar, daher mehrere Versuche
async function getNew(path) {
  for (let i = 0; ; i++) {
    try { return await getOne(path) } catch (e) {
      if (i >= 4) throw e
      await new Promise(done => setTimeout(done, 800))
    }
  }
}

// Neuen Unterpunkt bei einem Kunden anlegen, er kommt ans Ende der Liste
function newTask(bucket, lastHint) {
  const inputs = openDialog("Neuer Punkt: " + bucket.name, [
    { key: "title", name: "Titel", type: "text", value: "" },
    ...(todo ? [{ key: "subs", name: "Unteraufgaben", type: "checklist", value: [] }] : []),
    { key: "start", name: "Starttermin", type: "date", value: "" },
    { key: "due", name: "Endtermin", type: "date", value: "" },
    { key: "time", name: "Uhrzeit von", type: "time", value: "" },
    { key: "until", name: "Uhrzeit bis", type: "time", value: "" },
    { key: "place", name: "Ort", type: "text", value: "" },
    { key: "note", name: "Notiz", type: "textarea", value: "" }
  ], async (changed, all) => {
    if (!all.title.trim()) throw new Error("Bitte einen Titel eingeben.")
    if (all.start && all.due && all.start > all.due) throw new Error("Der Starttermin liegt nach dem Endtermin.")
    const body = { planId: bucket.planId, bucketId: bucket.id, title: join(all.title, all.time, all.until, all.place) }
    if (all.start) body.startDateTime = toIso(all.start)
    if (all.due) body.dueDateTime = toIso(all.due)
    const token = await getToken()
    const res = await fetch("https://graph.microsoft.com/v1.0/planner/tasks", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    })
    if (res.status === 403) throw new Error("Keine Schreibberechtigung für diesen Plan.")
    if (!res.ok) throw new Error("Graph Fehler " + res.status)
    const path = "/planner/tasks/" + (await res.json()).id
    // Ab hier existiert die Aufgabe: Fehler nur melden, nicht erneut anlegen lassen
    const problems = []
    if (all.note) {
      try {
        const details = await getNew(path + "/details")
        await patch(path + "/details", details["@odata.etag"], { description: all.note })
      } catch (e) { problems.push("Notiz nicht gespeichert (" + e.message + ")") }
    }
    const items = all.subs ? JSON.parse(all.subs).filter(item => item.title) : []
    if (items.length) {
      try {
        await getNew(path + "/details")
        await addItems(path + "/details", items)
      } catch (e) { problems.push("Unteraufgaben nicht vollstaendig gespeichert (" + e.message + ")") }
    }
    if (lastHint) {
      try {
        const format = await getNew(path + "/bucketTaskBoardFormat")
        await patch(path + "/bucketTaskBoardFormat", format["@odata.etag"], { orderHint: lastHint + " !" })
      } catch (e) { problems.push("Reihenfolge nicht gesetzt (" + e.message + ")") }
    }
    notice = problems.join(", ")
  })
  inputs.due.onchange = inputs.title.onchange = () => {
    if (/workshop/i.test(inputs.title.value) && inputs.due.value) inputs.start.value = weekBefore(inputs.due.value)
  }
}

let notice = ""

function editBucket(bucket) {
  openDialog("Projekt umbenennen", [{ key: "name", name: "Name", type: "text", value: bucket.name }], async changed => {
    if (!("name" in changed)) return
    if (!changed.name.trim()) throw new Error("Bitte einen Namen eingeben.")
    await patch("/planner/buckets/" + bucket.id, bucket["@odata.etag"], { name: changed.name.trim() })
  })
}

// Eintrag anklicken zum Bearbeiten, der Knopf "Details" bleibt davon ausgenommen
function clickEdit(node, action) {
  node.classList.add("click")
  node.setAttribute("role", "button")
  node.tabIndex = 0
  node.title = "Zum Bearbeiten anklicken"
  node.onclick = e => { if (!e.target.closest("button, .note, .assign, ul.check")) action() }
  node.onkeydown = e => { if (e.key === "Enter" && e.target === node) action() }
}
const short = text => text.length > 24 ? text.slice(0, 23) + "…" : text

// Titel mit Datum (Faelligkeitsdatum in Planner = Tag des Workshops)
const isWorkshop = t => /workshop/i.test(t.title)
// Uhrzeit und Ort: Planner hat dafuer keine Felder, sie stehen deshalb am Ende des Titels
// ("2. Workshop, 09:30 bis 12:00 Uhr, Ort: Rathaus")
const PLACE = /,?\s*Ort:\s*(.*)$/
const TIME = /,?\s*(\d{1,2}:\d{2})(?:\s*(?:bis|-|–)\s*(\d{1,2}:\d{2}))? Uhr\s*$/
const pad = v => v ? v.padStart(5, "0") : ""
const span = (time, until) => time ? time + (until ? " bis " + until : "") + " Uhr" : ""
function split(t) {
  const p = t.title.match(PLACE)
  const rest = p ? t.title.slice(0, p.index) : t.title
  const m = rest.match(TIME)
  return { name: m ? rest.slice(0, m.index) : rest, time: m ? pad(m[1]) : "", until: m ? pad(m[2]) : "", place: p ? p[1].trim() : "" }
}
function join(name, time, until, place) {
  if (until && !time) throw new Error("Bitte auch \"Uhrzeit von\" eintragen.")
  if (until && until <= time) throw new Error("Die Uhrzeit \"bis\" muss nach \"von\" liegen.")
  const title = name.trim() + (time ? ", " + span(time.slice(0, 5), until.slice(0, 5)) : "") + (place.trim() ? ", Ort: " + place.trim() : "")
  if (title.length > 255) throw new Error("Titel und Ort sind zusammen zu lang.")
  return title
}
// Auf den Karten: Name, darunter je eine Zeile fuer Datum, Uhrzeit und Ort
const entry = (tag, t, cls) => {
  const { name, time, until, place } = split(t)
  const node = el(tag, "", cls)
  node.append(el("div", name), ...[t.dueDateTime ? date(t.dueDateTime) : "", span(time, until), place].filter(Boolean).map(v => el("div", v, "sub")))
  return node
}

// Kalendertage von heute bis zum Termin, negativ = vorbei
function daysUntil(iso) {
  const day = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  return Math.round((day(new Date(iso)) - day(new Date())) / 86400000)
}

// Zeitstrahl: ein Block je Projekt, eine Zeile je Aufgabe mit Datum
function renderGantt(buckets, tasks) {
  const box = $("gantt")
  box.replaceChildren()
  const DAY = 86400000
  const dayOf = v => { const d = new Date(v); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY }
  const today = dayOf(new Date())
  // Nur ein Datum vorhanden: Raute, Start und Faelligkeit: Balken
  const items = tasks.filter(t => t.startDateTime || t.dueDateTime).map(t => {
    const from = dayOf(t.startDateTime || t.dueDateTime)
    const to = dayOf(t.dueDateTime || t.startDateTime)
    return { task: t, from: Math.min(from, to), to: Math.max(from, to), point: !(t.startDateTime && t.dueDateTime) }
  })
  if (!items.length) {
    box.append(el("div", "Noch keine Aufgabe hat ein Datum. Bitte in Teams Start oder Fälligkeit eintragen.", "muted"))
    return
  }
  // Zeitraum: ganze Monate, heute immer sichtbar
  const first = new Date(Math.min(today, ...items.map(i => i.from)) * DAY)
  const last = new Date(Math.max(today, ...items.map(i => i.to)) * DAY)
  const min = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1) / DAY
  const max = Date.UTC(last.getUTCFullYear(), last.getUTCMonth() + 1, 1) / DAY
  const pos = d => (d - min) / (max - min) * 100 + "%"

  const inner = el("div", "", "g-inner")
  const row = (name, cls) => {
    const line = el("div", "", cls ? "g-row " + cls : "g-row")
    const title = el("div", name, "g-name")
    title.title = name
    const track = el("div", "", "g-track")
    line.append(title, track)
    inner.append(line)
    return track
  }
  const mark = (track, cls, left) => {
    const node = el("div", "", cls)
    node.style.left = left
    track.append(node)
    return node
  }

  const clickable = (line, id) => {
    line.setAttribute("role", "button")
    line.tabIndex = 0
    line.onclick = () => editTask(id)
    line.onkeydown = e => { if (e.key === "Enter") editTask(id) }
  }

  const head = row("")
  const months = (max - min) / 30
  const step = Math.ceil(months / 10)  // bei langen Zeitraeumen weniger Beschriftungen
  for (let d = new Date(min * DAY); d.getTime() / DAY < max; d.setUTCMonth(d.getUTCMonth() + step)) {
    const month = mark(head, "g-month", pos(d.getTime() / DAY))
    month.textContent = d.toLocaleDateString("de-DE", { month: "short", year: "2-digit", timeZone: "UTC" })
  }
  mark(head, "g-today", pos(today + 0.5))

  // Wochenlinien: jeder Montag mit Datum (Tag 0 = Donnerstag, 01.01.1970)
  const mondays = []
  for (let d = min + (4 - (min % 7) + 7) % 7; d < max; d += 7) mondays.push(d)
  const every = Math.ceil(mondays.length / 18)
  const weeks = row("")
  mondays.forEach((d, i) => {
    const line = mark(weeks, "g-week", pos(d))
    if (i % every === 0 && max - d > 3) line.textContent = new Date(d * DAY).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "UTC" })
  })
  const grid = track => mondays.forEach(d => mark(track, "g-week", pos(d)))
  const day = v => new Date(v).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" })

  for (const bucket of buckets) {
    const own = items.filter(i => i.task.bucketId === bucket.id).sort((a, b) => a.from - b.from || a.to - b.to)
    if (!own.length) continue
    const groupTrack = row(bucket.name, "g-group")
    grid(groupTrack)
    mark(groupTrack, "g-today", pos(today + 0.5))
    for (const item of own) {
      const t = item.task
      const { name, time, until, place } = split(t)
      const track = row(name, "g-task")
      clickable(track.parentNode, t.id)
      grid(track)
      mark(track, "g-today", pos(today + 0.5))
      const state = t.percentComplete === 100 ? " done" : t.dueDateTime && dayOf(t.dueDateTime) < today ? " late" : ""
      const node = mark(track, (item.point ? "g-point" : "g-bar") + state,
        pos(item.point ? item.from + 0.5 : item.from))
      if (!item.point) node.style.width = (item.to - item.from + 1) / (max - min) * 100 + "%"
      node.title = name + ": " + (item.point
        ? date(t.dueDateTime || t.startDateTime)
        : date(t.startDateTime) + " bis " + date(t.dueDateTime))
      // Datum sichtbar darunter, beim Workshop der Veranstaltungstag
      const text = (item.point || (/workshop|abkl/i.test(t.title) && t.dueDateTime) ? day(t.dueDateTime || t.startDateTime)
        : date(t.startDateTime) + " bis " + date(t.dueDateTime)) + (time ? ", " + span(time, until) : "")
        + (place ? ", " + short(place) : "")
      const tag = el("div", text, "g-date")
      const center = (item.point ? item.from + .5 - min : (item.from + item.to + 1) / 2 - min) / (max - min)
      const half = Math.ceil(text.length * 3.2) + 4 + "px"
      tag.style.left = "clamp(" + half + ", " + center * 100 + "%, calc(100% - " + half + "))"
      track.append(tag)
    }
  }
  const missing = tasks.length - items.length
  box.append(inner, el("div", "Blau offen, Grün erledigt, Rot überfällig, rote Linie heute, Raute nur ein Datum."
    + (missing ? " Ohne Datum und daher nicht gezeigt: " + missing : ""), "g-legend"))
}

// Knoepfe: zwischen Karten, Gantt und Kalender wechseln
let mode = "cards"
function showView() {
  $("grid").hidden = mode !== "cards"
  $("gantt").hidden = mode !== "gantt"
  $("calendar").hidden = mode !== "calendar"
  $("shared").hidden = mode !== "upload"
  for (const [id, own] of [["cal", "calendar"], ["board", "cards"], ["view", "gantt"], ["upload", "upload"]]) {
    $(id).classList.toggle("active", mode === own)
    $(id).setAttribute("aria-pressed", mode === own)
  }
  $("customer").hidden = false
  $("share").hidden = !SHARE_URL
  $("upload").hidden = false
}
$("view").onclick = () => { mode = "gantt"; showView() }
$("cal").onclick = () => { mode = "calendar"; showView() }
$("board").onclick = () => { mode = "cards"; showView() }

// Kalender: ein Monat, Montag bis Sonntag, jeder Termin (Endtermin) aller Kunden. Vorbereitungszeiten zaehlen nicht
let month = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
const isoDay = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
function renderCalendar() {
  const buckets = lastData[0]
  const tasks = customer ? lastData[1].filter(t => t.planId === customer) : lastData[1]
  const days = new Map()
  for (const task of tasks.filter(t => t.dueDateTime)) {
    const key = toInput(task.dueDateTime)
    if (!days.has(key)) days.set(key, [])
    days.get(key).push(task)
  }
  const project = task => {
    const name = (buckets.find(b => b.id === task.bucketId) || {}).name || ""
    const owner = (customerPlans.find(p => p.id === task.planId) || {}).name || ""
    return !owner || name.toLowerCase().includes(owner.toLowerCase()) ? name : owner + ", " + name
  }
  const button = (text, label, action) => {
    const node = el("button", text)
    node.type = "button"
    node.setAttribute("aria-label", label)
    node.onclick = action
    return node
  }
  const go = (y, m) => { month = new Date(y, m, 1); renderCalendar() }
  const y = month.getFullYear(), m = month.getMonth(), now = new Date()
  const head = el("div", "", "cal-head")
  head.append(button("‹", "Voriger Monat", () => go(y, m - 1)),
    el("strong", month.toLocaleDateString("de-DE", { month: "long", year: "numeric" })),
    button("›", "Nächster Monat", () => go(y, m + 1)),
    button("Heute", "Zum aktuellen Monat", () => go(now.getFullYear(), now.getMonth())))
  const grid = el("div", "", "cal-grid")
  for (const name of ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]) grid.append(el("div", name, "cal-name"))
  const lead = (month.getDay() + 6) % 7
  const cells = Math.ceil((lead + new Date(y, m + 1, 0).getDate()) / 7) * 7
  for (let i = 0; i < cells; i++) {
    const day = new Date(y, m, 1 - lead + i), key = isoDay(day)
    const list = (days.get(key) || []).sort((a, b) => split(a).time.localeCompare(split(b).time))
    const cell = el("div", "", "cal-day" + (day.getMonth() === m ? "" : " other") + (key === isoDay(now) ? " today" : "") + (list.length ? " has" : ""))
    cell.append(el("div", day.toLocaleDateString("de-DE", { day: "numeric", ...(day.getDate() === 1 ? { month: "short" } : {}) }), "cal-num"))
    for (const task of list) {
      const { name, time, until, place } = split(task)
      const state = task.percentComplete === 100 ? " done" : key < isoDay(now) ? " late" : ""
      const item = button("", "Termin bearbeiten: " + name, () => editTask(task.id))
      item.className = "cal-item" + state
      item.append(...[span(time, until), name].filter(Boolean).map(v => el("div", v)), el("small", project(task)))
      item.removeAttribute("aria-label")
      item.title = [name, project(task), span(time, until), place].filter(Boolean).join(", ")
      cell.append(item)
    }
    grid.append(cell)
  }
  $("calendar").replaceChildren(head, grid)
}

// Kundenauswahl: ein Kunde entspricht einer Spalte im Planner. "" = alle
let customer = null, lastData = null  // null = noch nichts gewaehlt
function fillCustomers() {
  if (customer === null) customer = DEFAULT_PLAN
  if (!customerPlans.some(p => p.id === customer)) customer = ""
  $("customer").replaceChildren(...[{ id: "", name: "Alle Kunden" }, ...customerPlans].map(p => {
    const option = el("option", p.name)
    option.value = p.id
    return option
  }))
  $("customer").value = customer
  $("customer").hidden = false
  markUpload()
}
// Dateien fuer den Kunden: in seinem Teams Kanal im Ordner "Für den Kunden", nur diesen zeigt die Kundenseite
const SHARED = "Für den Kunden"
const picker = document.createElement("input")
picker.type = "file"
picker.multiple = true
let target = null, sending = false
function markUpload() {
  $("upload").setAttribute("aria-disabled", !customer || sending)
  $("upload").title = customer ? "Dateien für den ausgewählten Kunden hochladen" : "Bitte zuerst einen Kunden auswählen"
}
const channelPath = name => "/groups/" + TEAM + "/drive/root:/" + encodeURIComponent(name)
// Liste dessen, was der Kunde schon sieht, darueber der Knopf zum Hochladen
let listed = 0
const TRASH = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6M14 10v6"/></svg>'
async function renderShared() {
  const box = $("shared"), run = ++listed
  const plan = customerPlans.find(p => p.id === customer)
  if (!plan) return box.replaceChildren(el("div", "Bitte zuerst einen Kunden auswählen.", "muted"))
  const add = el("button", "Datei hochladen")
  add.type = "button"
  add.disabled = sending
  add.onclick = () => {
    if (sending) return
    target = plan
    picker.value = ""
    picker.click()
  }
  const bar = el("div", "", "f-bar")
  bar.append(el("span", "Für " + plan.name + " bereitgestellt", "f-path"), add)
  box.replaceChildren(bar, el("div", "Lade Dateien ...", "muted"))
  let rows
  try {
    const top = await fileApi(channelPath(plan.name) + ":/children?$top=200").catch(() => { throw new Error("Für " + plan.name + " gibt es keinen Ordner im Teams Kanal.") })
    const folder = top.value.find(e => e.folder && e.name === SHARED)
    const files = []
    let next = folder && "/groups/" + TEAM + "/drive/items/" + folder.id + "/children?$top=200"
    while (next) {
      const data = await fileApi(next)
      files.push(...data.value.filter(e => !e.folder))
      next = data["@odata.nextLink"]
    }
    files.sort((a, b) => a.name.localeCompare(b.name, "de", { numeric: true }))
    rows = files.map(f => {
      const row = el("div", "", "f-row"), link = el("a", "📄 " + f.name, "f-name")
      link.href = f.webUrl
      link.target = "_blank"
      link.rel = "noopener"
      const itemPath = "/groups/" + TEAM + "/drive/items/" + f.id
      const change = fn => () => fn().then(renderShared).catch(x => status(x.message))
      const rename = el("button", "Umbenennen")
      rename.type = "button"
      rename.onclick = change(async () => {
        const name = (window.prompt("Neuer Name:", f.name) || "").trim()
        if (name && name !== f.name) await fileApi(itemPath, json("PATCH", { name }))
      })
      const remove = el("button", "", "f-del")
      remove.type = "button"
      remove.title = "Löschen"
      remove.setAttribute("aria-label", f.name + " löschen")
      remove.innerHTML = TRASH
      remove.onclick = change(async () => {
        if (window.confirm(f.name + " löschen? " + plan.name + " sieht die Datei dann nicht mehr.")) await fileApi(itemPath, { method: "DELETE" })
      })
      row.append(link, rename, remove)
      return row
    })
    if (!rows.length) rows = [el("div", "Noch keine Dateien bereitgestellt.", "muted")]
  } catch (e) {
    rows = [el("div", e.message, "muted")]
  }
  if (run === listed) box.replaceChildren(bar, ...rows)
}
$("upload").onclick = () => {
  if (!customer) return status("Bitte zuerst einen Kunden auswählen.")
  mode = "upload"
  showView()
  renderShared()
  status("")
}
picker.onchange = async () => {
  const chosen = [...picker.files], name = target.name
  if (!chosen.length || !window.confirm("Für " + name + " hochladen? Der Kunde kann diese Dateien sehen:\n" + chosen.map(f => f.name).join("\n"))) return
  const channel = channelPath(name)
  let done = 0
  sending = true
  markUpload()
  renderShared()
  try {
    await fileApi(channel).catch(() => { throw new Error("Für " + name + " gibt es keinen Ordner im Teams Kanal.") })
    for (const file of chosen) {
      status("Lade hoch: " + file.name)
      await upload(channel + "/" + encodeURIComponent(SHARED) + "/" + encodeURIComponent(file.name) + ":", file)
      done++
    }
    status("Für " + name + " hochgeladen: " + chosen.map(f => f.name).join(", "))
  } catch (e) {
    status(e.message + (done ? " Hochgeladen wurden " + done + " von " + chosen.length + "." : ""))
  }
  sending = false
  markUpload()
  renderShared()
}
$("customer").onchange = () => { customer = $("customer").value; render(...lastData); status("") }

// Fester Link je Kunde. Der Schluessel steht im Plan (Bezeichnung 25) und bleibt gleich.
async function share() {
  if (!customer) return status("Bitte zuerst im Taskboard einen Kunden auswählen, dann Share drücken.")
  const path = "/planner/plans/" + customer + "/details"
  const details = await getOne(path)
  let key = (details.categoryDescriptions || {}).category25
  if (!/^[a-f0-9]{48}$/.test(key || "")) {
    if (key) throw new Error("Bezeichnung 25 ist in diesem Plan schon belegt.")
    key = [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, "0")).join("")
    await patch(path, details["@odata.etag"], { categoryDescriptions: { category25: key } })
  }
  // Passwort: nur als Pruefwert gespeichert (Bezeichnung 24)
  const stored = (details.categoryDescriptions || {}).category24
  const name = customerPlans.find(p => p.id === customer).name
  const password = window.prompt("Passwort für " + name + (stored ? " (leer lassen, um das bisherige zu behalten):" : " (mindestens 10 Zeichen):"), "")
  if (password === null) return
  if (password || !stored) {
    if (password.length < 10) throw new Error("Das Passwort braucht mindestens 10 Zeichen.")
    const text = new TextEncoder()
    const base = await crypto.subtle.importKey("raw", text.encode(password), "PBKDF2", false, ["deriveBits"])
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: text.encode(key), iterations: 100000 }, base, 192)
    const check = [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, "0")).join("")
    const fresh = await getOne(path)
    await patch(path, fresh["@odata.etag"], { categoryDescriptions: { category24: check } })
  }
  window.prompt("Link für " + name + " (kopieren, Passwort getrennt mitteilen):", SHARE_URL + "#" + customer + "." + key)
}
$("share").onclick = () => share().catch(e => status(e.message))

function render(allBuckets, allTasks) {
  lastData = [allBuckets, allTasks]
  fillCustomers()
  const buckets = customer ? allBuckets.filter(b => b.planId === customer) : allBuckets
  const tasks = customer ? allTasks.filter(t => t.planId === customer) : allTasks
  $("grid").className = buckets.length === 1 ? "single" : ""
  $("grid").replaceChildren()
  // Zuerst nach dem naechsten offenen Termin (ueberfaellige ganz vorn, ohne Termin ans Ende),
  // bei Gleichstand die am weitesten fortgeschrittenen Projekte
  const nextDate = bucket => tasks.filter(t => t.bucketId === bucket.id && t.percentComplete < 100 && t.dueDateTime)
    .map(t => t.dueDateTime.slice(0, 10)).sort()[0] || "9999"
  const score = bucket => {
    const own = tasks.filter(t => t.bucketId === bucket.id)
    const sum = own.reduce((total, t) => total + t.percentComplete, 0)
    return [own.length ? sum / own.length : 0, own.filter(t => t.percentComplete === 100).length, own.length]
  }
  const sorted = [...buckets].sort((a, b) => {
    const x = score(a), y = score(b)
    return nextDate(a).localeCompare(nextDate(b)) || y[0] - x[0] || y[1] - x[1] || y[2] - x[2]
  })
  renderGantt(sorted, tasks)
  renderCalendar()
  if (mode === "upload") renderShared()
  $("view").hidden = false
  $("board").hidden = false
  $("cal").hidden = false
  showView()
  for (const bucket of sorted) {
    const own = tasks.filter(t => t.bucketId === bucket.id)
    // Erledigt: erst die Abklaerung, dann nach Titel mit richtiger Zahlenfolge (Workshop 2 vor Workshop 10)
    const first = t => /^\s*abkl/i.test(t.title) ? 0 : 1
    const done = own.filter(t => t.percentComplete === 100)
      .sort((a, b) => first(a) - first(b) || a.title.localeCompare(b.title, "de", { numeric: true }))
    // Naechster Schritt: oberste offene Aufgabe, wie in der Spalte in Planner sortiert
    const open = own.filter(t => t.percentComplete < 100)
      .sort((a, b) => a.hint < b.hint ? -1 : a.hint > b.hint ? 1 : 0)
    const progress = own.length
      ? Math.round(own.reduce((sum, t) => sum + t.percentComplete, 0) / own.length) : 0

    const card = el("section", "", "card")
    const bar = el("div", "", "bar")
    const fill = el("div")
    fill.style.width = progress + "%"
    bar.append(fill)
    const top = el("div", "", "top")
    // Kartentitel ohne den vorangestellten Kundennamen, im Planner bleibt der volle Name
    const customerName = (customerPlans.find(p => p.id === bucket.planId) || {}).name || ""
    const rest = customerName && bucket.name.toLowerCase().startsWith(customerName.toLowerCase() + " ") ? bucket.name.slice(customerName.length).trim() : ""
    const heading = el("h2", rest || bucket.name)
    clickEdit(heading, () => editBucket(bucket))
    top.append(heading, el("span", progress + " %", "percent"))
    // Kunde ueber dem Projektnamen, wenn er nicht schon darin steht
    const owner = (customerPlans.find(p => p.id === bucket.planId) || {}).name || ""
    if (owner && !bucket.name.toLowerCase().includes(owner.toLowerCase())) card.append(el("div", owner, "meta"))
    card.append(top, bar, el("div", done.length + " von " + own.length + " Aufgaben erledigt", "meta"))

    card.append(el("div", "Erledigt", "label"))
    if (!done.length) card.append(el("div", "noch nichts", "muted"))
    const list = el("ul", "", "done")
    for (const task of done) {
      const item = entry("li", task)
      clickEdit(item, () => editTask(task.id))
      list.append(item)
      addNote(item, task)
    }
    if (done.length) card.append(list)
    card.append(el("div", "Nächster Schritt", "label"))
    const next = open[0]
    if (next) {
      const late = next.dueDateTime && next.dueDateTime.slice(0, 10) < new Date().toISOString().slice(0, 10)
      const step = entry("div", next, late ? "step late" : "step")
      clickEdit(step, () => editTask(next.id))
      card.append(step)
      addNote(step, next)
    } else {
      card.append(el("div", "keine offene Aufgabe", "muted"))
    }
    if (open.length > 1) {
      card.append(el("div", "Weitere Schritte", "label"))
      for (const task of open.slice(1)) {
        const line = entry("div", task, "muted entry")
        clickEdit(line, () => editTask(task.id))
        card.append(line)
        addNote(line, task)
      }
    }
    // Rand: gelb ab 7 Tagen, rot ab 3 Tagen vor Workshop oder Abklaerungsgespraech (auch wenn ueberfaellig)
    const workshop = open.filter(t => (isWorkshop(t) || /abkl/i.test(t.title)) && t.dueDateTime)
      .sort((a, b) => a.dueDateTime.localeCompare(b.dueDateTime))[0]
    if (workshop) {
      const days = daysUntil(workshop.dueDateTime)
      if (days <= 7) card.classList.add(days <= 3 ? "urgent" : "soon")
    }
    const add = el("button", "Neuer Punkt", "edit")
    add.type = "button"
    add.onclick = () => newTask(bucket, open.length ? open[open.length - 1].hint : "")
    card.append(add)
    $("grid").append(card)
  }
}

// Ansicht "To-Do": die Spalten des Boards, Reihenfolge wie in Planner
let todo = false
const byHint = (a, b) => a.hint < b.hint ? -1 : a.hint > b.hint ? 1 : 0

// Mitglieder des Teams fuer die Zuordnung. Braucht das Leserecht TeamMember.Read.All,
// ohne dieses Recht fehlt nur die Auswahl, alles andere laeuft weiter
let members = []
async function loadMembers() {
  if (members.length) return
  try {
    const account = app.getAllAccounts()[0]
    const token = (await app.acquireTokenSilent({ scopes: ["TeamMember.Read.All"], account })).accessToken
    const res = await fetch("https://graph.microsoft.com/v1.0/teams/" + TEAM + "/members", { headers: { Authorization: "Bearer " + token } })
    if (!res.ok) return
    members = (await res.json()).value.filter(m => m.userId).map(m => ({ id: m.userId, name: m.displayName }))
      .sort((a, b) => a.name.localeCompare(b.name, "de"))
  } catch (e) {}
}

// Auswahl "Zugeordnet" unter einer Aufgabe: genau ein Mitglied oder niemand
// Kreis mit Initialen: Titel wie "Prof. Dr." zaehlen nicht, je Person eine eigene Farbe
// Pastelltoene der Hausfarben: [Flaeche, Schrift]
const COLORS = [["#bfe3e1", "#0a5c5c"], ["#c9d3ee", "#14213d"], ["#c9ead9", "#1f6b4b"], ["#fbe6ad", "#6e5200"]]
const initials = name => {
  const words = name.replace(/\b(Prof|Dr|Dipl|rer|nat|phil|med|sc|hum)\b\.?/g, " ").trim().split(/\s+/).filter(Boolean)
  return words.length ? (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase() : "?"
}
function avatar(id) {
  const i = members.findIndex(m => m.id === id)
  const circle = el("span", i < 0 ? "?" : initials(members[i].name), "avatar")
  const [back, text] = i < 0 ? ["#e3e7ef", "#4a5468"] : COLORS[i % COLORS.length]
  circle.style.background = back
  circle.style.color = text
  return circle
}

// Der Kreis ist die Anzeige, darueber liegt unsichtbar die Auswahlliste
function assignSelect(task) {
  const current = Object.keys(task.assignments || {})
  const select = el("select")
  const options = [["", "niemand"], ...members.map(m => [m.id, m.name])]
  const value = current.length > 1 ? "mehrere" : current[0] || ""
  if (!options.some(o => o[0] === value)) options.push([value, value === "mehrere" ? "mehrere Personen" : "andere Person"])
  for (const [id, name] of options) {
    const option = el("option", name)
    option.value = id
    select.append(option)
  }
  select.value = value
  select.onchange = async () => {
    select.disabled = true
    const assignments = {}
    for (const id of current) if (id !== select.value) assignments[id] = null
    if (select.value && !current.includes(select.value)) assignments[select.value] = { "@odata.type": "#microsoft.graph.plannerAssignment", orderHint: " !" }
    try {
      await patch("/planner/tasks/" + task.id, task["@odata.etag"], { assignments })
    } catch (e) {
      notice = "Nicht zugeordnet: " + e.message
    }
    await loadPlan().catch(e => status(e.message))
  }
  const label = el("label", "", "assign")
  label.title = current.map(id => (members.find(m => m.id === id) || { name: "andere Person" }).name).join(", ") || "niemand zugeordnet"
  select.setAttribute("aria-label", "Zugeordnet: " + label.title)
  label.append(...(current.length ? current.map(avatar) : [el("span", "+", "avatar none")]), select)
  return label
}

// Haken auf der Karte: Unteraufgabe in Planner abhaken
async function tick(task, item, box) {
  box.disabled = true
  const path = "/planner/tasks/" + task.id + "/details"
  try {
    const details = await getOne(path)
    await patch(path, details["@odata.etag"], { checklist: { [item.id]: { "@odata.type": ITEM, isChecked: true } } })
  } catch (e) {
    notice = "Nicht abgehakt: " + e.message
  }
  await loadPlan().catch(e => status(e.message))
}

function todoTask(tag, task, cls) {
  const node = entry(tag, task, cls)
  const items = task.checklist.filter(c => !c.isChecked)
  if (items.length) {
    const list = el("ul", "", "check")
    list.append(...items.map(c => {
      const item = el("li"), label = el("label"), box = el("input")
      box.type = "checkbox"
      box.onchange = () => tick(task, c, box)
      label.append(box, el("span", c.title))
      item.append(label)
      return item
    }))
    node.append(list)
  }
  clickEdit(node, () => editTask(task.id))
  addNote(node, task)
  if (members.length) node.append(assignSelect(task))
  node.draggable = true
  node.dataset.id = task.id
  node.title = "Anklicken zum Bearbeiten, ziehen zum Verschieben"
  node.ondragstart = e => {
    dragged = task
    e.dataTransfer.setData("text/plain", task.id)
    e.dataTransfer.effectAllowed = "move"
    node.classList.add("dragged")
  }
  node.ondragend = () => { dragged = null; node.classList.remove("dragged") }
  return node
}

// Aufgabe mit der Maus in eine andere Spalte oder an eine andere Stelle ziehen
let dragged = null
async function move(task, bucket, open, index) {
  const others = open.filter(t => t.id !== task.id)
  const same = task.bucketId === bucket.id
  if (same && open.indexOf(task) === index) return  // liegt schon dort
  const prev = index > 0 ? others[index - 1].hint : "", next = index < others.length ? others[index].hint : ""
  status("Verschiebe ...")
  const path = "/planner/tasks/" + task.id
  try {
    if (!same) await patch(path, task["@odata.etag"], { bucketId: bucket.id })
    const format = await getOne(path + "/bucketTaskBoardFormat")
    // Planner Schreibweise fuer "zwischen diesen beiden": "<davor> <danach>!"
    await patch(path + "/bucketTaskBoardFormat", format["@odata.etag"], { orderHint: prev + " " + next + "!" })
  } catch (e) {
    notice = "Nicht verschoben: " + e.message
  }
  await loadPlan().catch(e => status(e.message))
}

function dropZone(card, bucket, open) {
  const steps = () => [...card.querySelectorAll(".step")].filter(n => n.dataset.id !== dragged.id)
  const indexAt = y => {
    const i = steps().findIndex(n => y < n.getBoundingClientRect().top + n.offsetHeight / 2)
    return i < 0 ? steps().length : i
  }
  const clear = () => { card.classList.remove("over"); card.querySelectorAll(".before").forEach(n => n.classList.remove("before")) }
  card.ondragover = e => {
    if (!dragged) return
    e.preventDefault()
    clear()
    card.classList.add("over")
    const target = steps()[indexAt(e.clientY)]
    if (target) target.classList.add("before")
  }
  card.ondragleave = e => { if (!card.contains(e.relatedTarget)) clear() }
  card.ondrop = e => {
    if (!dragged) return
    e.preventDefault()
    const task = dragged, index = indexAt(e.clientY)
    dragged = null
    clear()
    move(task, bucket, open, index)
  }
}

function renderTodo(buckets, tasks) {
  $("grid").className = ""
  // Erledigtes wird hier nicht gezeigt, auch nicht die Spalte "Done". "DoD" wird nicht gebraucht
  const openOf = bucket => tasks.filter(t => t.bucketId === bucket.id && t.percentComplete < 100).sort(byHint)
  $("grid").replaceChildren(...buckets.filter(b => !/^\s*dod\s*$/i.test(b.name) && (openOf(b).length || !/^\s*(done|erledigt)\s*$/i.test(b.name))).map(bucket => {
    const open = openOf(bucket)
    const card = el("section", "", "card")
    card.append(el("h2", bucket.name), el("div", open.length + " offen", "meta"), el("div", "Offen", "label"))
    if (!open.length) card.append(el("div", "keine offene Aufgabe", "muted"))
    card.append(...open.map(t => todoTask("div", t, "step")))
    const add = el("button", "Neuer Punkt", "edit")
    add.type = "button"
    add.onclick = () => newTask(bucket, open.length ? open[open.length - 1].hint : "")
    card.append(add)
    dropZone(card, bucket, open)
    return card
  }))
}

async function loadTodo() {
  status("Lade Daten ...")
  const [buckets, tasks] = await Promise.all(["/buckets", "/tasks"].map(p => graph("/planner/plans/" + TODO_PLAN + p)))
  await loadMembers()
  await Promise.all(tasks.map(async t => {
    t.hint = ""
    t.checklist = []
    // Reihenfolge nur fuer offene Aufgaben, Unterpunkte nur wo es welche gibt
    if (t.percentComplete < 100) {
      try { t.hint = (await getOne("/planner/tasks/" + t.id + "/bucketTaskBoardFormat")).orderHint || "" } catch (e) {}
    }
    if (t.checklistItemCount) {
      const details = await getOne("/planner/tasks/" + t.id + "/details")
      t.checklist = listOf(details)
    }
  }))
  if (!todo || files || money) return  // inzwischen zurueck gewechselt
  buckets.sort((a, b) => a.orderHint < b.orderHint ? 1 : a.orderHint > b.orderHint ? -1 : 0)  // wie in Planner
  buckets.sort((a, b) => /^\s*backlog\s*$/i.test(a.name) - /^\s*backlog\s*$/i.test(b.name))  // Backlog ans Ende
  renderTodo(buckets, tasks)
  status(notice)
  notice = ""
}

function showTodo() {
  for (const [id, active] of [["project", !todo && !files && !money], ["todo", todo], ["docs", files], ["money", money]]) {
    $(id).classList.toggle("active", active)
    $(id).setAttribute("aria-pressed", active)
  }
  for (const id of ["view", "board", "cal", "share", "upload", "customer"]) $(id).hidden = true
  $("gantt").hidden = true
  $("calendar").hidden = true
  $("shared").hidden = true
  $("files").hidden = !files
  $("finance").hidden = !money
  $("moneysub").hidden = !money
  $("grid").hidden = files || money
  $("grid").replaceChildren()
}
// Umschalter oben: Klick auf den schon aktiven Bereich tut nichts
function switchTo(next) {
  if (todo === next && !files && !money) return
  todo = next
  files = money = false
  showTodo()
  loadPlan().catch(e => status(e.message))
}
$("project").onclick = () => switchTo(false)
$("todo").onclick = () => switchTo(true)
$("docs").onclick = () => {
  todo = money = false
  files = true
  showTodo()
  openFolder(folders)
}

$("money").onclick = () => {
  todo = files = false
  money = true
  showTodo()
  showMoney("income")
  openFinance().catch(e => { if (money) status(e.message) })
}

// Finanzen: Umsatz je Monat aus dem Blatt "Buchungen" der Buchhaltung (Zeilen vom Typ "Einnahme")
const BOOK = "50 Finanzen/Umsatzübersicht/Buchhaltung.xlsx"
const MONTHS = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"]
const euro = v => v.toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: v % 1 ? 2 : 0 })
let bookings = [], year = 0, moneyPage = "income", bookUrl = ""

function showMoney(name) {
  moneyPage = name
  for (const id of ["income", "costs", "ledger"]) {
    $(id).classList.toggle("active", id === name)
    $(id).setAttribute("aria-pressed", id === name)
  }
}
for (const id of ["income", "costs", "ledger"]) $(id).onclick = () => { showMoney(id); if (bookings.length) renderFinance() }

// Umsaetze = Zeilen vom Typ "Einnahme". Laufende Kosten = Ausgaben ausser Honoraren
const isIncome = b => b.type === "Einnahme"
const isCost = b => b.type === "Ausgabe" && b.category !== "Honorar/Beratung" && !b.what.startsWith("Überziehungszinsen")

// Excel liefert ein Datum als Zahl (Tage seit 30.12.1899), Text bleibt Text
function bookDate(v) {
  if (typeof v === "number") { const d = new Date(Date.UTC(1899, 11, 30) + v * 864e5); return [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()] }
  let m = String(v).trim().match(/^(\d{4})-(\d\d)-(\d\d)/)
  if (m) return [+m[1], m[2] - 1, +m[3]]
  m = String(v).trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/)
  return m ? [+m[3], m[2] - 1, +m[1]] : null
}

// Ein Blatt aus einer .xlsx Datei lesen: die Datei ist ein ZIP Archiv mit XML darin
async function readSheet(buffer, name) {
  const view = new DataView(buffer), text = new TextDecoder(), files = {}
  let end = buffer.byteLength - 22
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--
  if (end < 0) throw new Error("Die Buchhaltung ist keine lesbare Excel Datei.")
  let at = view.getUint32(end + 16, true)
  for (let i = 0; i < view.getUint16(end + 10, true); i++) {
    const length = view.getUint16(at + 28, true), local = view.getUint32(at + 42, true)
    files[text.decode(new Uint8Array(buffer, at + 46, length))] = { method: view.getUint16(at + 10, true), size: view.getUint32(at + 20, true), local }
    at += 46 + length + view.getUint16(at + 30, true) + view.getUint16(at + 32, true)
  }
  const xml = async path => {
    const f = files[path]
    if (!f) return null
    const start = f.local + 30 + view.getUint16(f.local + 26, true) + view.getUint16(f.local + 28, true)
    let data = new Blob([new Uint8Array(buffer, start, f.size)]).stream()
    if (f.method === 8) data = data.pipeThrough(new DecompressionStream("deflate-raw"))
    return new DOMParser().parseFromString(await new Response(data).text(), "application/xml")
  }
  const all = (node, tag) => node ? [...node.getElementsByTagNameNS("*", tag)] : []
  const words = node => all(node, "t").map(t => t.textContent).join("")
  const sheet = all(await xml("xl/workbook.xml"), "sheet").find(x => x.getAttribute("name") === name)
  if (!sheet) throw new Error("In der Buchhaltung fehlt das Blatt " + name + ".")
  const id = sheet.getAttribute("r:id")
  const target = all(await xml("xl/_rels/workbook.xml.rels"), "Relationship").find(r => r.getAttribute("Id") === id).getAttribute("Target")
  const shared = all(await xml("xl/sharedStrings.xml"), "si").map(words)
  return all(await xml(target.startsWith("/") ? target.slice(1) : "xl/" + target), "row").map(row => {
    const cells = []
    for (const c of all(row, "c")) {
      const col = [...c.getAttribute("r").replace(/\d/g, "")].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1
      const type = c.getAttribute("t"), value = (all(c, "v")[0] || {}).textContent
      cells[col] = type === "s" ? shared[value] : type === "inlineStr" ? words(c) : type === "str" || type === "d" ? value : value === undefined ? "" : Number(value)
    }
    return Array.from(cells, v => v === undefined ? "" : v)
  })
}

async function openFinance() {
  $("finance").replaceChildren()
  bookings = []
  status("Lade Daten ...")
  const path = BOOK.split("/").map(encodeURIComponent).join("/")
  const file = await fileApi(item(ROOT.id) + ":/" + path)
  bookUrl = file.webUrl || ""
  const res = await fetch(file["@microsoft.graph.downloadUrl"])
  if (!res.ok) throw new Error("Die Buchhaltung konnte nicht geladen werden (" + res.status + ").")
  const rows = await readSheet(await res.arrayBuffer(), "Buchungen")
  const [date, type, amount, what, category, receipt] = ["Datum", "Typ", "Betrag", "Beschreibung", "Kategorie", "Beleg"].map(n => rows[0].findIndex(h => String(h).startsWith(n)))
  if (date < 0 || type < 0 || amount < 0) throw new Error("In der Buchhaltung fehlt die Spalte Datum, Typ oder Betrag.")
  bookings = rows.slice(1).map(r => ({ type: String(r[type]).trim(), when: bookDate(r[date]), value: r[amount], what: String(r[what] || ""), number: String(r[receipt] === undefined ? "" : r[receipt]), category: String(r[category] || "").trim() }))
    .filter(b => b.type)
  const unreadable = bookings.filter(b => !b.when || typeof b.value !== "number").length
  bookings = bookings.filter(b => b.when && typeof b.value === "number")
  const years = bookings.filter(isIncome).map(b => b.when[0]), now = new Date().getFullYear()
  year = !years.length || years.includes(now) ? now : Math.max(...years)
  if (!money) return
  status(unreadable ? unreadable + " Buchung(en) ohne lesbares Datum oder Betrag fehlen hier." : "")
  renderFinance()
}

function renderFinance() {
  const head = el("div", "", "cal-head")
  const back = el("button", "‹"), next = el("button", "›")
  back.setAttribute("aria-label", "Vorheriges Jahr")
  next.setAttribute("aria-label", "Nächstes Jahr")
  back.onclick = () => { year--; renderFinance() }
  next.onclick = () => { year++; renderFinance() }
  head.append(back, el("strong", String(year)), next)
  if (moneyPage === "ledger") return $("finance").replaceChildren(head, ...ledger())
  const list = bookings.filter(b => b.when[0] === year && (moneyPage === "income" ? isIncome(b) : isCost(b)))
  const total = list.reduce((a, b) => a + b.value, 0)
  if (moneyPage === "income") $("finance").replaceChildren(head, el("div", "Umsatz " + year + ": " + euro(total), "m-total"), lineChart(list))
  else $("finance").replaceChildren(head, ...costList(list))
}

// Zackenlinie ueber die Monate. Kommende Monate des laufenden Jahres bleiben leer
function lineChart(list) {
  const sums = MONTHS.map((n, i) => list.filter(b => b.when[1] === i).reduce((a, b) => a + b.value, 0))
  const max = Math.max(...sums, 1), today = new Date()
  const last = year < today.getFullYear() ? 11 : year === today.getFullYear() ? Math.max(today.getMonth(), ...list.map(b => b.when[1])) : Math.max(-1, ...list.map(b => b.when[1]))
  const points = sums.slice(0, last + 1).map((v, i) => [(i + .5) / 12 * 100, 100 - v / max * 88, v, i])
  const chart = el("div", "", "m-chart"), plot = el("div", "", "m-plot"), names = el("div", "", "m-names")
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  svg.setAttribute("viewBox", "0 0 100 100")
  svg.setAttribute("preserveAspectRatio", "none")
  svg.setAttribute("aria-hidden", "true")
  const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline")
  line.setAttribute("points", points.map(p => p[0] + "," + p[1]).join(" "))
  svg.append(line)
  plot.append(svg)
  for (const [x, y, v, i] of points) {
    const dot = el("div", "", "m-dot")
    dot.style.left = x + "%"
    dot.style.top = y + "%"
    dot.title = MONTHS[i] + ": " + euro(v)
    plot.append(dot)
    if (!v) continue
    const value = el("div", euro(v), i % 2 ? "m-value odd" : "m-value")
    value.style.left = x + "%"
    value.style.top = y + "%"
    plot.append(value)
  }
  names.append(...MONTHS.map(n => el("div", n)))
  chart.append(plot, names)
  return chart
}

// Tabelle: je Posten (Beschreibung bis zum ersten Komma) eine Zeile
const costName = b => b.what.split(",")[0].trim() || b.category

// Naechste Zahlung geschaetzt: bei nur einer Buchung ein Jahr spaeter, sonst im Abstand der letzten beiden
function nextPayment(name) {
  const months = [...new Set(bookings.filter(b => isCost(b) && costName(b) === name).map(b => b.when[0] * 12 + b.when[1]))].sort((a, b) => a - b)
  const last = months[months.length - 1]
  const next = last + (months.length > 1 ? last - months[months.length - 2] : 12)
  return MONTHS[next % 12] + " " + Math.floor(next / 12)
}

// Monatlich, wenn die letzten beiden Buchungen eines Postens einen Monat auseinander liegen. Dann zaehlt der letzte Betrag
function monthlyRate(name) {
  const month = b => b.when[0] * 12 + b.when[1]
  const all = bookings.filter(b => isCost(b) && costName(b) === name).sort((a, b) => month(a) - month(b))
  return all.length > 1 && month(all[all.length - 1]) - month(all[all.length - 2]) === 1 ? all[all.length - 1].value : 0
}

function costList(list) {
  if (!list.length) return [el("div", "Für " + year + " sind noch keine laufenden Kosten gebucht.", "m-total")]
  const items = new Map()
  for (const b of list) {
    const item = items.get(costName(b)) || { sum: 0, category: b.category }
    item.sum += b.value
    items.set(costName(b), item)
  }
  for (const [name, item] of items) item.sum = monthlyRate(name) * 12 || item.sum
  const total = [...items.values()].reduce((a, item) => a + item.sum, 0)
  const month = v => euro(Math.round(v / 12 * 100) / 100)
  const table = el("table", "", "m-table")
  const row = (cells, tag, cls) => {
    const tr = el("tr", "", cls)
    cells.forEach((c, i) => {
      const td = el(tag, typeof c === "string" ? c : "", i === 1 ? "m-next" : "")
      if (typeof c !== "string") td.append(...c)
      tr.append(td)
    })
    table.append(tr)
  }
  row(["Posten", "Nächste Zahlung", "pro Monat", "pro Jahr"], "th")
  for (const [name, item] of [...items].sort((a, b) => b[1].sum - a[1].sum)) {
    const next = nextPayment(name)
    row([[el("b", name), el("small", item.category), el("small", "nächste Zahlung " + next, "m-phone")], next, month(item.sum), euro(item.sum)], "td")
  }
  row(["Zusammen", "", month(total), euro(total)], "td", "m-sum")
  return [table, el("div", "Die nächste Zahlung ist aus den bisherigen Buchungen geschätzt.", "m-hint")]
}

// Die gesamte Buchhaltung eines Jahres mit Einnahmen, Ausgaben und Gewinn
function ledger() {
  const list = bookings.filter(b => b.when[0] === year).sort((a, b) => a.when[1] - b.when[1] || a.when[2] - b.when[2])
  if (!list.length) return [el("div", "Für " + year + " ist noch nichts gebucht.", "m-total")]
  const sum = match => list.filter(match).reduce((a, b) => a + b.value, 0)
  const earned = sum(isIncome), spent = sum(b => b.type === "Ausgabe")
  const two = n => String(n).padStart(2, "0")
  const table = el("table", "", "m-table m-ledger")
  const row = (cells, tag, cls) => {
    const tr = el("tr", "", cls)
    for (const c of cells) {
      const td = el(tag, typeof c === "string" ? c : "")
      if (typeof c !== "string") td.append(...c)
      tr.append(td)
    }
    table.append(tr)
  }
  row(["Datum", "Buchung", "Betrag"], "th")
  // Monatliche Posten stehen als eine Zeile mit der Summe des Jahres, am Datum der letzten Abbuchung
  const monthly = b => isCost(b) && monthlyRate(costName(b)) ? list.filter(o => isCost(o) && costName(o) === costName(b)) : []
  for (let b of list) {
    const group = monthly(b)
    if (group.length > 1) {
      if (b !== group[group.length - 1]) continue
      const names = group.map(o => MONTHS[o.when[1]])
      b = { ...b, what: costName(b), number: group.length + " Abbuchungen " + names[0] + " bis " + names[names.length - 1], value: group.reduce((a, o) => a + o.value, 0) }
    }
    const out = b.type === "Ausgabe"
    row([two(b.when[2]) + "." + two(b.when[1] + 1) + ".",
      [el("b", b.what), el("small", [b.type, b.category, b.number].filter(Boolean).join(", "))],
      euro(out ? -b.value : b.value)], "td", out ? "m-out" : "m-in")
  }
  const sums = el("div", "", "m-sums")
  for (const [name, value] of [["Einnahmen", earned], ["Ausgaben", spent], ["Gewinn", earned - spent]]) {
    const box = el("div", "")
    const rounded = Math.round(value * 100) / 100
    box.append(el("small", name), el("strong", euro(rounded), name === "Ausgaben" || rounded < 0 ? "m-red" : rounded > 0 ? "m-green" : ""))
    sums.append(box)
  }
  const parts = [sums, table]
  if (bookUrl.startsWith("https://")) {
    const link = el("a", "Excel öffnen", "m-hint")
    link.href = bookUrl
    link.target = "_blank"
    link.rel = "noopener"
    parts.push(link)
  }
  return parts
}

async function loadPlan() {
  if (todo) return loadTodo()
  status("Lade Daten ...")
  const parts = await Promise.all(customerPlans.map(p => Promise.all([
    graph("/planner/plans/" + p.id + "/buckets"),
    graph("/planner/plans/" + p.id + "/tasks")
  ])))
  const buckets = parts.flatMap(p => p[0])
  const tasks = parts.flatMap(p => p[1])
  // Die Reihenfolge in der Board Ansicht steht in einem eigenen Datensatz je Aufgabe
  const token = await getToken()
  await Promise.all(tasks.filter(t => t.percentComplete < 100).map(async t => {
    const res = await fetch("https://graph.microsoft.com/v1.0/planner/tasks/" + t.id + "/bucketTaskBoardFormat",
      { headers: { Authorization: "Bearer " + token } })
    if (res.status === 404) { t.hint = ""; return }  // ganz neue Aufgabe
    if (!res.ok) throw new Error("Graph Fehler " + res.status)
    t.hint = (await res.json()).orderHint || ""
  }))
  const report = [await fillWorkshopStarts(tasks), await prepareWorkshops(buckets, tasks)].filter(Boolean).join(". ")
  if (todo || files || money) return  // inzwischen zu "To-Do" oder "Dateien" gewechselt
  render(buckets, tasks)
  status([report, notice].filter(Boolean).join(". "))
  notice = ""
}

async function findPlans() {
  const found = new Map(), errors = []
  for (const path of ["/groups/" + TEAM + "/planner/plans", "/me/planner/plans"]) {
    try {
      for (const p of await graph(path)) {
        if ((p.container && p.container.containerId || p.owner) === TEAM) found.set(p.id, p)
      }
    } catch (e) { errors.push(e.message) }
  }
  customerPlans = [...found.values()].filter(p => p.id !== TODO_PLAN && !IGNORE.test(p.title.trim()))
    .map(p => ({ id: p.id, name: p.title.trim() }))
    .sort((a, b) => a.name.localeCompare(b.name, "de", { numeric: true }))
  if (!customerPlans.length) throw new Error("Keine Kundenpläne gefunden." + (errors.length ? " " + errors.join(" | ") : ""))
}

async function start() {
  await getApp()
  if (!app.getAllAccounts().length) {
    await app.loginRedirect({ scopes: SCOPES })  // Anmeldung im selben Fenster, funktioniert auch am Handy
    return
  }
  await findPlans()
  $("tabs").hidden = false
  watchMail()
  // Finanzen sieht nur der Besitzer des OneDrive
  fileApi("/me/drive?$select=id").then(d => { owner = d.id === DRIVE; $("money").hidden = !owner }, () => {})
  $("login").hidden = true
  await loadPlan()
}

const run = fn => () => fn().catch(e => status(e.message))
$("login").onclick = run(start)
// Schon angemeldet (z. B. nach der Rueckkehr von Microsoft): sofort laden
run(async () => { await getApp(); if (app.getAllAccounts().length) await start() })().finally(() => window.psReady())

// Beim Laden oben bleiben und nicht automatisch nach unten springen
if ("scrollRestoration" in history) history.scrollRestoration = "manual"
addEventListener("load", () => setTimeout(() => window.scrollTo({ top: 0, behavior: "instant" }), 100))
})()
}
const lib = document.createElement("script")
lib.src = "https://cdn.jsdelivr.net/npm/@azure/msal-browser@3/lib/msal-browser.min.js"
lib.onload = main
lib.onerror = main
document.head.append(lib)
})()
