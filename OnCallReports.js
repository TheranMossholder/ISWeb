(function(){
    'use strict';
    var roleMode=false;
    var contactMode=false;
    try{roleMode=sessionStorage.getItem('brandRoleReport')==='yes';}catch(ignore){}
    try{contactMode=sessionStorage.getItem('brandContactReport')==='yes';}catch(ignore){}
    function visible(el){return !!(el.offsetWidth||el.offsetHeight||el.getClientRects().length);}
    function setup(){
        var root=document.querySelector('.brand-oncall');if(!root)return;
        var grid=root.querySelector('table[id$="gridList"]');
        var sheet=root.querySelector('[id$="pnlSheetView"]');
        var week=root.querySelector('[id$="pnlWeekView"]'), month=root.querySelector('[id$="pnlMonthView"]');
        var period=week&&visible(week)?'Week':month&&visible(month)?'Month':'Day';
        var target=grid&&visible(grid)?grid:sheet&&visible(sheet)?sheet:roleMode&&period==='Week'?week:roleMode&&period==='Month'?month:null;
        var old=document.getElementById('brand-report-controls');if(old)old.remove();
        if(!target)return;
        var bar=document.createElement('div');bar.id='brand-report-controls';bar.className='brand-report-controls';
        var select=null;
        if(target===sheet && contactMode){
            var contactTable=Array.prototype.find.call(sheet.querySelectorAll('table'),function(t){return visible(t)&&t.rows.length&&t.rows[0].cells.length>1;});
            if(contactTable){
                var contactLabel=document.createElement('label');contactLabel.textContent='By Contact: ';
                var contactSelect=document.createElement('select');contactSelect.setAttribute('aria-label','Select report contact');contactSelect.add(new Option('All contacts',''));
                Array.prototype.forEach.call(contactTable.rows[0].cells,function(cell,index){if(index){var name=cell.textContent.trim();if(name)contactSelect.add(new Option(name,String(index)));}});
                function filterContact(){
                    var column=contactSelect.value?Number(contactSelect.value):-1;
                    Array.prototype.forEach.call(contactTable.rows,function(row,index){
                        Array.prototype.forEach.call(row.cells,function(cell,col){cell.style.display=column<0||col===0||col===column?'':'none';});
                        row.hidden=!!index&&column>=0&&(!row.cells[column]||!row.cells[column].textContent.replace(/\u00a0/g,' ').trim());
                    });
                    try{sessionStorage.setItem('brandReportContact',contactSelect.value?contactSelect.options[contactSelect.selectedIndex].text:'');}catch(ignore){}
                }
                contactSelect.addEventListener('change',filterContact);
                try{var saved=sessionStorage.getItem('brandReportContact');Array.prototype.forEach.call(contactSelect.options,function(option){if(saved&&option.text===saved)contactSelect.value=option.value;});}catch(ignore){}
                filterContact();contactLabel.appendChild(contactSelect);bar.appendChild(contactLabel);select=contactSelect;
            }
        }
        if(roleMode && target!==sheet){
            var periodLabel=document.createElement('label');periodLabel.textContent='Period: ';
            var periodSelect=document.createElement('select');periodSelect.setAttribute('aria-label','Role report period');
            ['Day','Week','Month'].forEach(function(value){periodSelect.add(new Option(value,value));});periodSelect.value=period;
            periodSelect.addEventListener('change',function(){var suffix=periodSelect.value==='Day'?'lnkBtnList':'lnkBtn'+periodSelect.value;var action=root.querySelector('[id$="'+suffix+'"]');if(action)action.click();});
            periodLabel.appendChild(periodSelect);bar.appendChild(periodLabel);
            var label=document.createElement('label');label.textContent='By Role: ';
            select=document.createElement('select');select.setAttribute('aria-label','Select report role');
            select.add(new Option('All loaded roles',''));
            var roleIndex=-1;if(grid&&grid.rows.length)Array.prototype.forEach.call(grid.rows[0].cells,function(c,i){if(c.textContent.trim().toLowerCase()==='role')roleIndex=i;});
            var filter=root.querySelector('[id$="chkBoxRoleFilter"]');
            var options=filter?Array.prototype.map.call(filter.querySelectorAll('input[type=checkbox]'),function(box){var lab=filter.querySelector('label[for="'+box.id+'"]');return {box:box,name:lab?lab.textContent.trim():box.value};}):[];
            var roles=options.map(function(item){return item.name;});
            if(!roles.length&&roleIndex>=0)Array.prototype.slice.call(grid.rows,1).forEach(function(row){if(row.cells[roleIndex]){var role=row.cells[roleIndex].textContent.trim();if(role&&roles.indexOf(role)<0)roles.push(role);}});
            roles.sort().forEach(function(role){select.add(new Option(role,role));});
            select.options[0].text='All roles';
            var checked=options.filter(function(item){return item.box.checked;});if(checked.length===1)select.value=checked[0].name;
            select.addEventListener('change',function(){
                if(options.length){
                    options.forEach(function(item){item.box.checked=!!select.value&&item.name===select.value;});
                    var apply=root.querySelector('[id$="'+(select.value?'btnFilter':'btnClearFilter')+'"]');if(apply)apply.click();
                }else if(grid&&target===grid&&roleIndex>=0)Array.prototype.slice.call(grid.rows,1).forEach(function(row){row.hidden=!!select.value&&!!row.cells[roleIndex]&&row.cells[roleIndex].textContent.trim()!==select.value;});
            });
            if(!options.length&&target!==grid){select.disabled=true;select.options[0].text='Use Role Filter to select a role';}
            label.appendChild(select);bar.appendChild(label);
        }
        function currentTable(){return target===grid?grid:contactMode&&contactTable?contactTable:Array.prototype.find.call(target.querySelectorAll('table'),visible);}
        function snapshot(){
            var table=currentTable();if(!table)return null;
            var copy=table.cloneNode(true);
            Array.prototype.forEach.call(copy.querySelectorAll('tr'),function(row){if(row.hidden){row.remove();return;}Array.prototype.forEach.call(row.cells,function(cell){if(cell.style.display==='none')cell.remove();});});
            copy.querySelectorAll('input,button,script').forEach(function(el){el.remove();});
            copy.querySelectorAll('a').forEach(function(a){a.replaceWith(document.createTextNode(a.textContent));});
            return copy;
        }
        function button(text,action){var b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',action);bar.appendChild(b);}
        button('Download for Excel (CSV)',function(){
            var table=snapshot();if(!table)return;
            function quote(text){text=text.replace(/\s+/g,' ').trim();if(/^[=+\-@\t\r]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';}
            var csv=Array.prototype.map.call(table.rows,function(row){return Array.prototype.map.call(row.cells,function(c){return quote(c.textContent);}).join(',');}).join('\r\n');
            var url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));var a=document.createElement('a');a.href=url;a.download='OnCall-loaded-report.csv';a.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);
        });
        button('Print / Save as PDF',function(){
            var table=snapshot();if(!table)return;
            var frame=document.createElement('iframe');frame.style.cssText='position:fixed;width:1px;height:1px;left:-10000px;';frame.title='On Call report print view';document.body.appendChild(frame);
            var doc=frame.contentDocument;doc.open();doc.write('<!doctype html><html><head><title>On Call report</title><style>@page{size:landscape;margin:12mm}body{font:11px Arial;color:#352431}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px;color:#352431!important;background:white!important}h1{font-size:18px}</style></head><body><h1>Client Messaging and On Call Portal</h1></body></html>');doc.close();
            var note=doc.createElement('p');note.textContent=(select&&select.value?(contactMode&&target===sheet?'Contact: '+select.options[select.selectedIndex].text:'Role: '+select.value)+'. ':'')+'Export of the currently loaded '+(roleMode&&target!==sheet?period.toLowerCase()+' report.':'report.');doc.body.appendChild(note);doc.body.appendChild(doc.importNode(table,true));
            frame.contentWindow.addEventListener('afterprint',function(){frame.remove();},{once:true});frame.contentWindow.focus();frame.contentWindow.print();
        });
        var note=document.createElement('small');note.textContent='Exports include only the displayed, loaded data.';bar.appendChild(note);
        if(target===grid)target.parentElement.insertBefore(bar,target);else target.insertBefore(bar,target.firstChild);
    }
    document.addEventListener('click',function(e){
        var menu=e.target.closest('a');if(menu&&/lnkBtnByResource$/.test(menu.id)){contactMode=true;try{sessionStorage.setItem('brandContactReport','yes');}catch(ignore){}}
        if(menu&&/lnkBtnByShift$/.test(menu.id)){contactMode=false;try{sessionStorage.removeItem('brandContactReport');}catch(ignore){}}
        var link=e.target.closest('[data-brand-by-role]');if(!link)return;e.preventDefault();roleMode=true;contactMode=false;try{sessionStorage.setItem('brandRoleReport','yes');sessionStorage.removeItem('brandContactReport');}catch(ignore){}var list=document.querySelector('.brand-oncall [id$="lnkBtnList"]');if(list)list.click();else setup();
    });
    if(window.Sys&&Sys.Application)Sys.Application.add_load(setup);
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
}());
