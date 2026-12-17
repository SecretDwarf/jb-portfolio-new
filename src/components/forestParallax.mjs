const depth={sky:18,mountain:29,ridge:42,woodland:74,foreground:116};
export function forestDepthOffsets(scrollY,viewportHeight,reducedMotion=false){
 const y=Number.isFinite(scrollY)?Math.max(0,scrollY):0;
 const h=Number.isFinite(viewportHeight)&&viewportHeight>0?viewportHeight:720;
 const progress=reducedMotion||y===0?0:1-Math.exp(-y/(h*1.15));
 return Object.fromEntries(Object.entries(depth).map(([name,pixels])=>[name,progress?(-pixels*progress):0]));
}
