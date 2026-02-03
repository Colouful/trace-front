const o=e=>{if(!Array.isArray(e))return[];const n=e.reduce((t,{y:r})=>t+r,0);return e.map(({x:t,y:r,...c})=>({x:t,y:r,z:n?r/n*100:0,...c}))};export{o as p};
