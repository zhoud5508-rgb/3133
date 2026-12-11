import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const patterns=[
 {id:'JS-HARDCODED-SECRET',severity:'medium',re:/\b(?:password|secret|api[_-]?key)\s*:\s*["'][^"']{8,}["']/i},
 {id:'JS-CORS-WILDCARD',severity:'medium',re:/(?:origin\s*:\s*["']\*["']|Access-Control-Allow-Origin[^\n]*["']\*["'])/i},
 {id:'JS-INNERHTML',severity:'high',re:/\.innerHTML\s*=/i},
 {id:'JS-DYNAMIC-EVAL',severity:'high',re:/\beval\s*\(/},
 {id:'JS-SHELL-EXEC',severity:'high',re:/(?:child_process\.exec|(?<![.\w])exec)\s*\(/},
 {id:'JS-STACK-TRACE-RESPONSE',severity:'medium',re:/\bstack\s*:\s*(?:err|error|e)\.stack|res\.(?:send|json)\([^\n]*\.stack/},
];
async function walk(dir){let out=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else if(/\.m?js$/i.test(e.name)&&!e.name.startsWith('.'))out.push(p)}return out}
const files=[...await walk(path.join(root,'examples')),...await walk(path.join(root,'assets'))];
const results=[];
for(const file of files){let src;try{src=await fs.readFile(file,'utf8')}catch{continue}const lines=src.split(/\r?\n/);for(let i=0;i<lines.length;i++)for(const rule of patterns)if(rule.re.test(lines[i]))results.push({rule_id:rule.id,severity:rule.severity,path:path.relative(root,file).replaceAll('\\','/'),line:i+1,snippet:lines[i].trim().slice(0,240)})}
const report={scanner:'CareShield lightweight static pattern scanner',version:'1.0.0',runtime:process.version,generated:new Date().toISOString(),scope:'JavaScript/MJS source under the project examples/ and assets/ directories',files_scanned:files.length,rules:patterns.length,results};
await fs.writeFile(path.join(root,'docs','SAST-FINDINGS.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({files_scanned:files.length,rules:patterns.length,findings:results.length,by_rule:Object.fromEntries(patterns.map(r=>[r.id,results.filter(f=>f.rule_id===r.id).length]))},null,2));
