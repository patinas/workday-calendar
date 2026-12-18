const labels={
 da:{home:'Beregner',guide:'Vejledning',year:'Arbejdsdage 2026',method:'Metode',privacy:'Privatliv',language:'Sprog',skip:'Gå til indhold',reading:'Læs også'},
 en:{home:'Calculator',guide:'Guide',year:'Working days 2026',method:'Method',privacy:'Privacy',language:'Language',skip:'Skip to content',reading:'Related pages'},
};
const routes={guide:'guide/',year:'working-days-2026/',method:'method/',privacy:'privacy/'};
const related={guide:['year','method'], 'working-days-2026':['guide','method'], method:['guide','year']};
export function readingNav(l,path){const w=labels[l];return `<nav class="ui-reading-nav" aria-label="${l==='da'?'Beregner og vejledning':'Calculator and guides'}"><a href="/${l}/">${w.home}</a>${Object.entries(routes).map(([key,href])=>`<a href="/${l}/${href}"${path===href?' aria-current="page"':''}>${w[key]}</a>`).join('')}</nav>`;}
export function readingLanguages(l,path){const w=labels[l];return `<nav class="ui-language" aria-label="${w.language}">${['da','en'].map(k=>`<a href="/${k}/${path}" lang="${k}" hreflang="${k}"${l===k?' aria-current="page"':''} aria-label="${k==='da'?'Dansk':'English'}">${k.toUpperCase()}</a>`).join('')}</nav>`;}
export function readingBody(l,path,body){const w=labels[l], topic=path.slice(0,-1), links=related[topic];
 return `<a class="skip-link" href="#article-content">${w.skip}</a><div class="reading-layout${links?'':' reading-single'}${topic==='working-days-2026'?' reading-working-days-2026':''}"><div class="reading-card" id="article-content" tabindex="-1">${body}</div>${links?`<aside class="reading-related" aria-labelledby="related-heading"><h2 id="related-heading">${w.reading}</h2><ul>${links.map(k=>`<li><a href="/${l}/${routes[k]}">${w[k]}<span aria-hidden="true">›</span></a></li>`).join('')}</ul><a class="reading-action" href="/${l}/">${l==='da'?'Åbn arbejdsdagsberegneren':'Open the working day calculator'}</a></aside>`:''}</div>`;
}
