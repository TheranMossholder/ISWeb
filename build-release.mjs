import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateRawSync, deflateRawSync } from 'node:zlib';
const root = path.dirname(fileURLToPath(import.meta.url));
export async function buildRelease(input, version='v0.21') {
const {redesignOnCall}=await import(new URL('./oncall-redesign.mjs?release='+version,import.meta.url).href);
if(!/^v\d+\.\d+$/.test(version))throw Error('Version must use v0.03 format');
const archiveName='ISWeb-Branding-Public-'+version+'.zip';
if (!input) throw Error('Usage: node build-release.mjs path/to/ISWeb_Upgrade.zip');
const zip = await fs.readFile(input);
const files = new Map();
let end = zip.length - 22;
while (end >= Math.max(0, zip.length - 65557) && zip.readUInt32LE(end) !== 0x06054b50) end--;
if (end < 0) throw Error('ZIP directory missing');
let pos = zip.readUInt32LE(end + 16);
for (let i=0; i<zip.readUInt16LE(end+10); i++) {
  if (zip.readUInt32LE(pos)!==0x02014b50) throw Error('Invalid ZIP directory');
  const method=zip.readUInt16LE(pos+10), size=zip.readUInt32LE(pos+20);
  const nl=zip.readUInt16LE(pos+28), el=zip.readUInt16LE(pos+30), cl=zip.readUInt16LE(pos+32);
  const name=zip.subarray(pos+46,pos+46+nl).toString(), offset=zip.readUInt32LE(pos+42);
  if (/\.(aspx|master|css|htm|html)$/i.test(name)) {
    const start=offset+30+zip.readUInt16LE(offset+26)+zip.readUInt16LE(offset+28);
    const bytes=zip.subarray(start,start+size);
    files.set(name, method===0?bytes:method===8?inflateRawSync(bytes):Buffer.alloc(0));
  }
  pos+=46+nl+el+cl;
}
const get = name => { const b=files.get('ISWeb_Upgrade/'+name); if(!b?.length)throw Error('Missing source '+name); return b.toString(); };
const brands=JSON.parse(await fs.readFile(path.join(root,'brands.json'),'utf8'));
if(brands.length!==7)throw Error('Expected seven brands');
const strip='<div class="brand-family" aria-label="Our answering service brands">'+brands.map(b=>'<div class="brand-mark"><img src="Images/Brands/'+b.file+'" alt="'+b.name+'" /></div>').join('')+'</div>';
const entries=[];
const add=(name,data)=>entries.push([name,Buffer.isBuffer(data)?data:Buffer.from(data)]);
const ids=s=>[...s.matchAll(/\bID="([^"]+)"/g)].map(m=>m[1]).join('|');
const portalTitle='Client Messaging and On Call Portal';
const logoutDestination='https://custlogin.newtownanswering.com/';
for(const name of ['Default.aspx','Login.aspx','UserMain.Master','LogOff.aspx','Logout.htm','SessionEnd.htm']) {
  const original=get(name);
  let result=original.replace('<link href="StyleSheet.css" rel="stylesheet" type="text/css" />','<link href="StyleSheet.css" rel="stylesheet" type="text/css" /><link href="BrandOverrides.css" rel="stylesheet" type="text/css" />')
    .replace('<h1>Intelligent Series</h1>',strip+'<h1>'+portalTitle+'</h1>')
    .replace('ID="Image3"','ID="Image3" CssClass="legacy-brand-logo"');
  result=result.replace(/<title>[^<]*<\/title>/,'<title>'+portalTitle+'</title>');
  if(name==='Default.aspx'||name==='Login.aspx') result=result.replace('<body','<body class="brand-login"').replace('<br />\r\n                    <table','<h2>Welcome back</h2><p>Sign in to access your account.</p>\r\n                    <table');
  if(name==='LogOff.aspx'||name==='Logout.htm'||name==='SessionEnd.htm') {
    result=result.replace(/\bIS\s+Web(?:\s+application)?\b/gi,portalTitle);
    result=result.replace('</head>','<meta http-equiv="refresh" content="3;url='+logoutDestination+'" />\r\n</head>')
      .replace('<body>','<body class="brand-login">')
      .replace(/To (?:Login(?: again)?|Log back in) <a href="default.aspx">Click here<\/a>/,'Redirecting in 3 seconds. <a href="'+logoutDestination+'">Continue to the portal</a>');
    if(name==='SessionEnd.htm') result=result.replace('<p><img src="Images/Biglogo.jpg" /></p>','').replace('<div style="margin-left:10px;">','<div class="box"><h2>Your session has ended</h2>').replace('Your web session has ended.','Your session for the '+portalTitle+' has ended.');
    if(name==='Logout.htm') result=result.replace('<p><img src="Images/Biglogo.jpg" /></p>','').replace('    You have logged out','    <div class="box"><h2>You have signed out</h2>You have logged out').replace('</body>','</div></body>');
    if(!result.includes('content="3;url='+logoutDestination+'"'))throw Error('Logout redirect missing');
    if(/IS\s*Web\s+application/i.test(result))throw Error('Old logout wording remains');
    result=result.replace('</head>','<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate" />\r\n<!-- Branding release '+version+' -->\r\n</head>');
  }
  if(name==='SessionEnd.htm') result=entries.find(([entryName])=>entryName==='Logout.htm')[1].toString();
  if(ids(original)!==ids(result))throw Error('Server controls changed');
  if((result.match(/class="brand-mark"/g)||[]).length!==7||!result.includes('href="BrandOverrides.css"'))throw Error('Branding missing');
  add(name,result);
  if(name==='Logout.htm') add('Logout.html',result);
}
// Set the actual Web Forms style properties as well as CSS. This avoids
// depending on generated client IDs or the browser's cached stylesheet.
const onCallOriginal=get('OnCall.aspx');
let bannerCount=0, monthCount=0;
const onCall=onCallOriginal.replace(/<asp:Panel\b[^>]*\bID="pnlComment"[^>]*>/gi, tag=>{
  bannerCount++;
  return tag.replace('BackColor="#84BED6"','BackColor="#4c2842"').replace('CssClass="allBorder"','CssClass="allBorder brand-oncall-banner"');
}).replace('<TitleStyle BackColor="#4985A9" ForeColor="#FFFFFF" />',()=>{
  monthCount++;
  return '<TitleStyle BackColor="#4c2842" ForeColor="#FFFFFF" CssClass="brand-oncall-month" />';
});
if(bannerCount!==1||monthCount!==1||ids(onCall)!==ids(onCallOriginal))throw Error('Unexpected OnCall template; branding not applied');
const redesigned=redesignOnCall(onCall,version);
if(ids(redesigned)!==ids(onCallOriginal))throw Error('Redesign changed server control IDs');
add('OnCall.aspx',redesigned);
add('OnCallEnhancements.js',await fs.readFile(path.join(root,'OnCallEnhancements.js')));
add('OnCallReports.js',await fs.readFile(path.join(root,'OnCallReports.js')));
for(const entry of entries) if(/\.(aspx|master|htm|html)$/i.test(entry[0])) entry[1]=Buffer.from(entry[1].toString().replaceAll('href="StyleSheet.css"','href="StyleSheet.css?brand='+version+'"').replaceAll('href="BrandOverrides.css"','href="BrandOverrides.css?brand='+version+'"'));
const css=(await fs.readFile(path.join(root,'BrandOverrides.css'),'utf8'))+'\n'+(await fs.readFile(path.join(root,'OnCallRedesign.css'),'utf8'));
add('BrandOverrides.css',css);
// Shared styles reach standalone pages that also use the original stylesheet.
add('StyleSheet.css',get('StyleSheet.css')+'\r\n/* IS Web universal branding */\r\n'+css);
for(const brand of brands)add('Images/Brands/'+brand.file,await fs.readFile(path.join(root,'assets',brand.file)));
const table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
const crc=b=>{let c=0xffffffff;for(const n of b)c=table[(c^n)&255]^(c>>>8);return(c^0xffffffff)>>>0;};
const local=[],central=[];let offset=0;
for(const [name,data] of entries){
 const n=Buffer.from(name), packed=deflateRawSync(data), checksum=crc(data);
 const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(8,8);h.writeUInt16LE(0x21,12);h.writeUInt32LE(checksum,14);h.writeUInt32LE(packed.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(n.length,26);
 local.push(h,n,packed);
 const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(8,10);c.writeUInt16LE(0x21,14);c.writeUInt32LE(checksum,16);c.writeUInt32LE(packed.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);central.push(c,n);offset+=h.length+n.length+packed.length;
}
const directory=Buffer.concat(central), footer=Buffer.alloc(22);footer.writeUInt32LE(0x06054b50);footer.writeUInt16LE(entries.length,8);footer.writeUInt16LE(entries.length,10);footer.writeUInt32LE(directory.length,12);footer.writeUInt32LE(offset,16);
await fs.mkdir(path.join(root,'release'),{recursive:true});
await fs.writeFile(path.join(root,'release',archiveName),Buffer.concat([...local,directory,footer]));
for(const [name,data] of entries){const dest=path.join(root,'release','Public',name);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,data);}
console.log('Built overlay ZIP: '+entries.length+' files; seven logos; original server control IDs preserved.');
return {files:entries.length, zip:path.join(root,'release',archiveName)};
}
if (typeof process !== 'undefined' && process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildRelease(process.argv[2],process.argv[3]);
