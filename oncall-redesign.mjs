export function redesignOnCall(source, version) {
  let result=source.replace(/<asp:Content\b[^>]*>/i,m=>m+'\n<div class="brand-oncall">');
  result=result.replace('</asp:Content>','</div><script src="OnCallEnhancements.js?brand='+version+'" type="text/javascript"></script></asp:Content>');
  result=result.replace('class="toolbar" style="min-width:1270px;"','class="toolbar brand-oncall-tools"');
  const labels=['SHIFT','ASSIGNMENT','VIEWS','SCHEDULES','TOOLS'];let index=0;
  result=result.replace(/<div class="toolstrip(?: rightBorder)?">/g,m=>m.slice(0,-1)+' data-group="'+labels[index++]+'">');
  if(index!==5)throw Error('Unexpected On Call toolbar groups');
  result=result.replace('>Filter</asp:HyperLink>','>Role Filter</asp:HyperLink>').replace('>SpreadSheet</asp:LinkButton>','>Reports</asp:LinkButton>').replace('>By Resource</asp:LinkButton>','>By Contact</asp:LinkButton>');
  result=result.replace('<li runat="server" id="liByResource">','<li><a href="#" data-brand-by-role="true">By Role</a></li><li runat="server" id="liByResource">');
  var movedReports=0;
  result=result.replace(/(<li runat="server" id="liSpreadSheet">[\s\S]*?<\/li>)(\s*<\/ul>\s*<\/div>)/,function(all,menu,end){movedReports++;return end+'<div class="toolstrip rightBorder" data-group="REPORTS"><ul>'+menu+'</ul></div>';});
  if(movedReports!==1)throw Error('Reports menu could not be separated');
  result=result.replace('</asp:Content>','<script src="OnCallReports.js?brand='+version+'" type="text/javascript"></script></asp:Content>');
  const tips={lnkBtnAssign:'1. Select a Day on the calendar\n2. Select a Shift under Shift Assignments\n3. Select a Contact\n4. Click Assign',lnkBtnOverride:'Override is used to cover a portion of a shift.\n\n1. Select a shift - Shift Assignments\n2. Click Override\n3. Enter the Start Date/Time (Must be after the start of the shift)\n4. Enter the End Date/Time (Must be before the end of the shift)\n5. Select Contact\n6. Click Save',lnkBtnUnassign:'1. Select a shift - Shift Assignments\n2. Click Unassign'};
  for(const [id,tip] of Object.entries(tips)) result=result.replace(new RegExp('<asp:LinkButton\\b[^>]*ID="'+id+'"[^>]*>'),m=>m.slice(0,-1)+' ToolTip="'+tip.replaceAll('\n','&#10;')+'">');
  result=result.replace('<asp:Panel ID="pnlListView"','<h2 class="brand-assignment-title">Shift Assignments</h2><asp:Panel ID="pnlListView"');
  result=result.replace(/<div><span>Comment:<\/span>(\s*<uc5:ComboBox ID="cboOverrideComment"[^>]*\/>)/,'<div class="brand-hide-override-comment"><span>Comment:</span>$1');
  if(!result.includes('brand-hide-override-comment'))throw Error('Override comment field not found');
  return result;
}
