(function(){
  'use strict';
  var form=document.getElementById('search-form');
  if(!form) return;
  var results=document.getElementById('results'),status=document.getElementById('search-status'),facetsEl=document.getElementById('search-facets'),pagination=document.getElementById('pagination');
  var params=new URLSearchParams(location.search);
  var path=(location.pathname||'').replace(/\/+$/,'');
  var deptDefault=form.dataset.defaultDept||'', familyDefault=form.dataset.defaultFamily||'';
  if(path.indexOf('/search/')===0){deptDefault=deptDefault||path.slice(8);}
  var fields=['q','family','dept','coll','country','tax_family','type_status','page'];
  function current(){
    var o={};
    fields.forEach(function(k){var el=document.getElementById(k);var v=(el&&el.value)||params.get(k)||'';if(v)o[k]=v;});
    if(!o.dept&&deptDefault)o.dept=deptDefault;
    if(!o.family&&familyDefault)o.family=familyDefault;
    if(!o.page)o.page='1';
    return o;
  }
  function syncForm(p){
    ['q','family','dept','coll','country'].forEach(function(k){var el=document.getElementById(k);if(el&&p[k]!==undefined && !el.matches(':focus'))el.value=p[k]||'';});
  }
  function link(url,q){return url+'?'+new URLSearchParams(Object.assign({},q,{page:undefined})).toString();}
  function renderFacets(facets,q){
    if(!facetsEl) return;
    facetsEl.innerHTML='';
    [['dept','Department'],['coll','Collection code'],['tax_family','Family'],['type_status','Type status'],['country','Country']].forEach(function(pair){
      var kind=pair[0],label=pair[1],arr=(facets&&facets[kind])||[];
      if(!arr.length) return;
      var wrap=document.createElement('div');wrap.className='facet-group';
      var title=document.createElement('span');title.className='facet-label';title.textContent=label;wrap.appendChild(title);
      arr.slice(0,8).forEach(function(f){
        var a=document.createElement('a');a.className='facet-chip';a.href=link('/search',Object.assign({},q,{page:'1',[kind]:f.value}));
        a.textContent=f.value;a.setAttribute('aria-label',label+' '+f.value+' ('+f.count+')');
        var b=document.createElement('b');b.textContent=f.count;a.appendChild(b);wrap.appendChild(a);
      });
      facetsEl.appendChild(wrap);
    });
  }
  function renderPagination(total,page,perPage,q){
    if(!pagination) return; pagination.innerHTML='';
    var pages=Math.min(500,Math.ceil(total/perPage));
    if(pages<=1) return;
    function btn(label,p,currentPage){
      var b=document.createElement('button');b.type='button';b.textContent=label;
      if(currentPage)b.setAttribute('aria-current','page');
      if(p<1||p>pages||p===page)b.disabled=true;
      b.addEventListener('click',function(){var np=Object.assign({},q,{page:String(p)});syncForm(np);run(np,true);});
      pagination.appendChild(b);
    }
    btn('First',1);btn('Previous',page-1);
    var start=Math.max(1,page-2),end=Math.min(pages,start+4);start=Math.max(1,end-4);
    for(var i=start;i<=end;i++)btn(String(i),i,i===page);
    btn('Next',page+1);btn('Last',pages);
    var span=document.createElement('span');span.className='muted';span.textContent='Page '+page+' of '+pages.toLocaleString();pagination.appendChild(span);
  }
  var reqSeq=0;
  function run(q,updateUrl){
    var seq=++reqSeq;
    var api=new URLSearchParams();Object.keys(q).forEach(function(k){if(q[k]&&k!=='page'&&k!=='per_page')api.set(k,q[k]);});
    api.set('page',q.page||'1');api.set('per_page','20');
    if(updateUrl){
      var u=new URLSearchParams();Object.keys(q).forEach(function(k){if(q[k])u.set(k,q[k]);});
      history.replaceState(null,'','/search'+(u.toString()?'?'+u.toString():''));
    }
    status.textContent='Searching…';
    fetch('/api/search?'+api.toString(),{headers:{'Accept':'application/json'}})
      .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||('HTTP '+r.status));return j;});})
      .then(function(data){
        if(seq!==reqSeq) return;
        results.innerHTML='';
        status.textContent=data.total.toLocaleString()+' record'+(data.total===1?'':'s')+(data.q?' matching “'+data.q+'”':'');
        renderFacets(data.facets,q);
        (data.results||[]).forEach(function(r){
          var li=document.createElement('li');
          var meta=document.createElement('p');meta.className='result-meta';
          meta.textContent=[r.family,r.dept,r.cat?('Catalogue '+r.cat):'',r.occ?('Occurrence '+r.occ):''].filter(Boolean).join(' · ');
          var h=document.createElement('h2');h.className='result-title';
          var a=document.createElement('a');a.href=r.url;a.textContent=r.title||r.id;h.appendChild(a);
          var sum=document.createElement('p');sum.className='result-summary';
          sum.textContent=[r.sci,r.loc,r.country,r.type_status].filter(Boolean).join(' · ');
          li.appendChild(meta);li.appendChild(h);if(sum.textContent)li.appendChild(sum);results.appendChild(li);
        });
        renderPagination(data.total,data.page,data.per_page,q);
      })
      .catch(function(e){if(seq!==reqSeq)return;results.innerHTML='';status.textContent='Search service unavailable: '+e.message;});
  }
  form.addEventListener('submit',function(ev){
    ev.preventDefault();var q=current();q.page='1';run(q,true);
  });
  ['family','dept','coll','country'].forEach(function(k){
    var el=document.getElementById(k);
    if(el&&el.tagName==='SELECT')el.addEventListener('change',function(){var q=current();q.page='1';run(q,true);});
  });
  var initial=current();syncForm(initial);run(initial,false);
})();
