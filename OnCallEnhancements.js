(function () {
    'use strict';
    function enhance() {
        var root=document.querySelector('.brand-oncall');
        if(!root)return;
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
                if(j && contact>=0 && row.cells[contact]){
                    var text=row.cells[contact].textContent.replace(/\u00a0/g,' ').trim();
                    var unassigned=!text || /^(not assigned|unassigned)$/i.test(text);
                    row.classList.toggle('brand-unassigned',unassigned);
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
            var color=cell.style.backgroundColor.replace(/\s/g,'').toLowerCase();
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
    }
    if(window.Sys && Sys.Application)Sys.Application.add_load(enhance);
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance);else enhance();
}());
