(function () {
    'use strict';
    var tooltip=document.createElement('div');
    tooltip.id='brand-oncall-tooltip';
    tooltip.className='brand-oncall-tooltip';
    tooltip.setAttribute('role','tooltip');
    tooltip.hidden=true;
    var active=null;
    function hideTip(){tooltip.hidden=true;if(active)active.removeAttribute('aria-describedby');active=null;}
    function showTip(link){
        if(!document.body.contains(tooltip))document.body.appendChild(tooltip);
        active=link;tooltip.textContent=link.getAttribute('data-brand-instructions');
        tooltip.hidden=false;link.setAttribute('aria-describedby',tooltip.id);
        var rect=link.getBoundingClientRect();
        tooltip.style.left=Math.max(8,Math.min(rect.left,window.innerWidth-tooltip.offsetWidth-8))+'px';
        var top=rect.bottom+8;
        if(top+tooltip.offsetHeight>window.innerHeight-8)top=Math.max(8,rect.top-tooltip.offsetHeight-8);
        tooltip.style.top=top+'px';
    }
    document.addEventListener('mouseover',function(e){var link=e.target.closest('[data-brand-instructions]');if(link)showTip(link);else if(!tooltip.contains(e.target))hideTip();});
    document.addEventListener('focusin',function(e){var link=e.target.closest('[data-brand-instructions]');if(link)showTip(link);else hideTip();});
    document.addEventListener('focusout',function(e){if(e.target===active)hideTip();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')hideTip();});
    window.addEventListener('scroll',hideTip,true);
    window.addEventListener('resize',hideTip);
    function enhance() {
        hideTip();
        var root=document.querySelector('.brand-oncall');
        if(!root)return;
        var schedules=root.querySelector('li[id$="liSchedules"]');
        if(schedules){
            var links=Array.prototype.slice.call(schedules.querySelectorAll('ul a')).filter(function(link){var name=link.textContent.trim().toLowerCase();return name!=='schedules'&&name!=='select schedule…'&&name!=='select schedule...';});
            if(links.length){
                var oldSelect=schedules.querySelector('.brand-schedule-select');if(oldSelect)oldSelect.remove();
                var scheduleSelect=document.createElement('select');scheduleSelect.className='brand-schedule-select';
                scheduleSelect.setAttribute('aria-label','Select schedule');
                var heading=root.querySelector('h2');var current=heading?heading.textContent.trim():'';
                links.forEach(function(link,index){var name=link.textContent.trim();scheduleSelect.add(new Option(name,String(index)));if(name===current)scheduleSelect.value=String(index);});
                scheduleSelect.addEventListener('change',function(){if(scheduleSelect.value!==''){scheduleSelect.disabled=true;links[Number(scheduleSelect.value)].click();}});
                schedules.classList.add('brand-native-schedules');schedules.appendChild(scheduleSelect);
            }
        }
        var reports=root.querySelector('li[id$="liSpreadSheet"]');
        if(reports){
            var reportLinks=Array.prototype.slice.call(reports.querySelectorAll('ul a')).filter(function(link){return link.textContent.trim().toLowerCase()!=='reports';});
            if(reportLinks.length){
                var oldReport=reports.querySelector('.brand-report-select');if(oldReport)oldReport.remove();
                var reportSelect=document.createElement('select');reportSelect.className='brand-report-select';reportSelect.setAttribute('aria-label','Select report');
                reportSelect.add(new Option('Select report…',''));
                reportLinks.forEach(function(link,index){reportSelect.add(new Option(link.textContent.trim(),String(index)));});
                reportSelect.addEventListener('change',function(){if(reportSelect.value!=='')reportLinks[Number(reportSelect.value)].click();});
                reports.classList.add('brand-native-reports');reports.appendChild(reportSelect);
            }
        }
        ['lnkBtnAssign','lnkBtnOverride','lnkBtnUnassign'].forEach(function(id){
            var link=root.querySelector('[id$="'+id+'"]');
            if(link && link.title){link.setAttribute('data-brand-instructions',link.title);link.removeAttribute('title');}
        });
        var grid=root.querySelector('table[id$="gridList"]');
        if(grid && grid.rows.length){
            var hidden=[], contact=-1;
            var headings=grid.rows[0].cells;
            for(var i=0;i<headings.length;i++){
                var label=headings[i].textContent.trim().toLowerCase();
                if(label==='call order'||label==='comment')hidden.push(i);
                if(label==='contact')contact=i;
            }
            for(var j=0;j<grid.rows.length;j++){
                var row=grid.rows[j];
                hidden.forEach(function(col){if(row.cells[col])row.cells[col].style.display='none';});
                if(j){
                    var selectLink=row.querySelector('a[href*="Select$"]');
                    if(row.onclick || selectLink){
                        var first=Array.prototype.find.call(row.cells,function(cell){return cell.style.display!=='none';});
                        var radio=row.querySelector('input.brand-shift-select');
                        if(first && !radio){
                            radio=document.createElement('input');radio.type='radio';
                            radio.name=grid.id+'_shiftSelection';radio.className='brand-shift-select';
                            radio.setAttribute('aria-label','Select shift '+row.textContent.replace(/\s+/g,' ').trim());
                            radio.addEventListener('click',(function(shift,link){return function(event){
                                event.stopPropagation();
                                if(shift.onclick)shift.click();else if(link)link.click();
                            };})(row,selectLink));
                            first.insertBefore(radio,first.firstChild);
                        }
                        if(radio)radio.checked=row.classList.contains('gridRowSelected');
                    }
                }
                if(j && contact>=0 && row.cells[contact]){
                    var text=row.cells[contact].textContent.replace(/\u00a0/g,' ').trim();
                    var unassigned=!text || /^(not assigned|unassigned)$/i.test(text);
                    row.classList.toggle('brand-unassigned',unassigned);
                    row.classList.toggle('brand-assigned',!unassigned);
                    if(unassigned && !text){
                        var label=row.cells[contact].querySelector('span');
                        if(label)label.textContent='Not assigned';
                    }
                }
            }
        }
        // Match the existing calendar's coverage values to the preview palette.
        var calendar=root.querySelector('table[id$="OCCalendar"]');
        if(calendar)calendar.querySelectorAll('td').forEach(function(cell){
            if(cell.querySelector('table'))return;
            var color=window.getComputedStyle(cell).backgroundColor.replace(/\s/g,'').toLowerCase();
            var coverageLink=cell.querySelector('a');
            if(coverageLink){
                var linkColor=window.getComputedStyle(coverageLink).backgroundColor.replace(/\s/g,'').toLowerCase();
                if(['rgb(40,197,103)','rgb(255,165,0)','rgb(237,103,103)'].indexOf(linkColor)!==-1)color=linkColor;
            }
            if(color==='rgb(40,197,103)'||color==='#28c567')cell.classList.add('brand-coverage-full');
            if(color==='rgb(255,165,0)'||color==='#ffa500')cell.classList.add('brand-coverage-partial');
            if(color==='rgb(237,103,103)'||color==='#ed6767')cell.classList.add('brand-coverage-none');
        });
        root.querySelectorAll('.oncallLeft div[style]').forEach(function(el){
            var color=el.style.backgroundColor.replace(/\s/g,'').toLowerCase();
            if(color==='rgb(40,197,103)')el.classList.add('brand-coverage-full');
            if(color==='rgb(255,165,0)')el.classList.add('brand-coverage-partial');
            if(color==='rgb(237,103,103)')el.classList.add('brand-coverage-none');
        });
        var month=root.querySelector('[id$="pnlMonthView"]');
        if(month)month.querySelectorAll('[bgcolor],[style*="background"]').forEach(function(el){
            var bg=window.getComputedStyle(el).backgroundColor.replace(/\s/g,'').toLowerCase();
            if(['rgb(128,255,128)','rgb(0,255,0)','rgb(144,238,144)'].indexOf(bg)>=0)el.classList.add('brand-month-assigned');
            if(bg==='rgb(73,133,169)')el.classList.add('brand-month-selected');
        });
        // Legacy month entries have fixed heights designed for single-line text.
        // Only decorate the outer colored entry; nested cells must not become cards.
        if(month)month.querySelectorAll('.brand-month-assigned,.brand-month-selected').forEach(function(el){
            var parent=el.parentElement.closest('.brand-month-assigned,.brand-month-selected');
            if(parent){el.classList.remove('brand-month-assigned','brand-month-selected');el.style.setProperty('background','transparent','important');}
            el.style.setProperty('height','auto','important');
            el.style.setProperty('max-height','none','important');
            el.style.setProperty('overflow','visible','important');
        });
    }
    if(window.Sys && Sys.Application)Sys.Application.add_load(enhance);
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance);else enhance();
}());
