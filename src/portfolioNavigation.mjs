export const sneekePreviewUrl='/?play=sneeke';
export function isSneekePreview({pathname,search}){
 return pathname==='/'&&new URLSearchParams(search).get('play')==='sneeke';
}
export function withoutSneeke({pathname,search,hash}){
 const query=new URLSearchParams(search);
 query.delete('play');
 const rest=query.toString();
 return {pathname,search:rest?'?'+rest:'',hash};
}
export function toggleView(current,selected){
 return selected===current?'minimal':selected;
}
