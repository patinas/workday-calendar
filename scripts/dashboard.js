export const dashboardBrand=(l,t)=>`<a class="brand" href="/${l}/" aria-label="DayFjord: ${t.name}"><svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true"><path fill="#fff" d="M8 8h32l16 16v16L40 56H8V8zm14 12v24h13l9-9v-6l-9-9H22z"/><path fill="#a995ff" d="M32 50h24v6H32z"/></svg><span class="brand-name">DayFjord<span class="brand-tool">${l==='da'?'Arbejdsdagsberegner':'Working day calculator'}</span></span></a>`;
export function modes(l,t){return `<div class="ui-modes"><div role="group" aria-label="${l==='da'?'Beregningstype':'Calculation mode'}" class="ui-mode-switch"><button type="button" data-mode="count" aria-pressed="true">${t.count}</button><button type="button" data-mode="add" aria-pressed="false">${t.add}</button></div><details class="ui-rule"><summary>${l==='da'?'Regel for læg arbejdsdage til':'How adding working days works'}</summary><p>${t.amountHelp}</p></details></div>`;}
export function langs(l){return `<div class="ui-language" role="group" aria-label="${l==='da'?'Sprog':'Language'}">${['da','en'].map(k=>`<button type="button" lang="${k}" data-ui-language="${k}" aria-pressed="${k===l}" aria-label="${k==='da'?'Dansk':'English'}">${k.toUpperCase()}</button>`).join('')}</div>`;}
export function dashboard(l,t,optional){const da=l==='da';return `<a class="skip-link" href="#calculator">${da?'Gå til beregner':'Skip to calculator'}</a>
<div class="ui-layout">
  <section class="ui-form" aria-labelledby="ui-form-heading">
    <h1 id="ui-form-heading">${t.count}</h1>
    <form id="calculator" novalidate>
      <div class="fields ui-dates">
        <div class="field"><label for="start">${t.start}</label><input type="date" id="start" min="1900-01-01" max="2099-12-31" required></div>
        <div class="field" id="end-field"><label for="end">${t.end}</label><input type="date" id="end" min="1900-01-01" max="2099-12-31" required></div>
        <div class="field" id="amount-field" hidden><label for="amount">${t.amount}</label><input type="number" id="amount" min="-2600" max="2600" step="1" value="10" aria-describedby="amount-help"></div>
      </div>
      <p id="amount-help" class="help" hidden>${t.amountHelp}</p>
      <div id="endpoints"><label class="check"><input id="include-start" type="checkbox" checked>${da?'Medregn startdato':t.includeStart}</label><label class="check"><input id="include-end" type="checkbox" checked>${da?'Medregn slutdato':t.includeEnd}</label></div>
      <fieldset class="ui-workweek"><legend>${da?'Arbejdsdage':'Working weekdays'}</legend><div class="week">${[1,2,3,4,5,6,0].map(d=>`<label><input data-weekday="${d}" type="checkbox" ${d>0&&d<6?'checked':''}><span>${t.weekdays[d].toLowerCase()}${da?'.':''}</span></label>`).join('')}</div></fieldset>
      <label class="check ui-holidays"><input id="denmark" type="checkbox" checked>${da?'Udelad danske helligdage':'Exclude Danish public holidays'}</label>
      <details class="ui-days-off"><summary>${da?'Fridage og ekstra datoer':'Days off and extra dates'} (<span id="ui-extra-count">0</span>)</summary><p class="help">${t.optionalHelp}</p>${optional.map(([d,name])=>`<label class="check"><input type="checkbox" data-extra="${d}">${name}</label>`).join('')}<div class="field"><label for="extra">${t.extra}</label><textarea id="extra" placeholder="2026-12-24" spellcheck="false" aria-describedby="ui-extra-help"></textarea><p class="help" id="ui-extra-help">${t.extraHelp}</p></div></details>
      <div id="error" role="alert" tabindex="-1" class="error" hidden></div>
      <button class="primary" type="submit">${t.calculate}</button>
    </form>
  </section>
  <aside class="ui-result-stack">
    <section class="ui-result" aria-live="polite" aria-atomic="true">
      <div id="result-empty"><h2>${t.ready}</h2><p id="ui-ready-text">${t.readyText}</p></div>
      <div id="result-content" hidden>
        <div class="ui-result-top"><h2 id="result-title">${t.result}</h2><span id="ui-excluded-badge"></span></div>
        <p class="ui-result-line"><span id="main-result" class="number"></span> <span id="main-label"></span></p>
        <p id="ui-result-context"></p>
      </div>
    </section>
    <div class="ui-result-card" id="result-actions" hidden>
      <div id="ui-count-rows"><ol class="ui-day-tiles" id="ui-day-tiles"></ol><p class="ui-preview-note" id="ui-preview-note"></p></div>
      <div id="metrics" class="ui-metrics"><span><strong id="total-result"></strong> ${t.total}</span><span><strong id="excluded-result"></strong> ${da?'udeladt':'excluded'}</span></div>
      <details id="excluded-details" hidden><summary>${da?'Se udeladte datoer':t.details}</summary><p id="no-excluded">${t.empty}</p><table id="excluded-table"><thead><tr><th>${t.start}</th><th>${t.reason}</th></tr></thead><tbody id="excluded-body"></tbody></table></details>
      <div class="actions ui-exports"><span id="export-actions"><button id="csv" type="button" aria-label="${t.csv}">CSV</button><button id="ics" type="button" aria-label="${t.ics}">${da?'Kalender':'Calendar'} (ICS)</button></span><button id="copy" type="button">${t.copy}</button></div>
      <p id="export-help" class="help">${t.exportHelp}</p><p id="status" role="status"></p>
    </div>
  </aside>
</div>
<p class="ui-local">${da?'Beregnes på din enhed. Kun til planlægning.':'Calculated on your device. For planning only.'}</p>
<p class="ui-ad">${da?'Annonceplads (inaktiv)':'Ad space (inactive)'}</p>
<details class="ui-faq"><summary>${t.faq}</summary><p>${t.guideText}</p>${[1,2,3,4,5].map(i=>`<details><summary>${t['q'+i]}</summary><p>${t['a'+i]}</p></details>`).join('')}</details>`;}
