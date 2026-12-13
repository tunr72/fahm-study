const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inline=text=>escape(text).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>');
export function richHTML(text) {
  const lines=String(text).split('\n'),out=[];
  for(let i=0;i<lines.length;i++){
    if(lines[i].includes('|')&&i+1<lines.length&&/^\s*\|?\s*:?-{3,}/.test(lines[i+1])&&lines[i+1].includes('|')){
      const cells=line=>line.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(x=>x.trim());const header=cells(lines[i]);i++;
      const rows=[];while(i+1<lines.length&&lines[i+1].includes('|')&&lines[i+1].trim()){rows.push(cells(lines[++i]));}
      out.push('<div class="table-scroll"><table><thead><tr>'+header.map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+header.map((_,n)=>'<td>'+inline(row[n]||'')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');
    }else out.push(inline(lines[i]).replace(/^#{1,4}\s+(.+)$/,'<strong>$1</strong>'));
  }return out.join('\n');
}
export function renderMath(root) {if(!root||!window.renderMathInElement)return;window.renderMathInElement(root,{delimiters:[{left:'$$',right:'$$',display:true},{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false},{left:'$',right:'$',display:false}],trust:false,throwOnError:false,maxSize:10,maxExpand:500,strict:'ignore',errorCallback:()=>{}});}
