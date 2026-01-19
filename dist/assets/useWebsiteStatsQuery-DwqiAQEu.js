<<<<<<<< HEAD:dist/assets/useWebsiteStatsQuery-w2aJLvK7.js
import{b as m,a as f}from"./useFilterParameters-3OdzCTfR.js";import{f as y}from"./index-BzJdgQFI.js";function b(e,n){const{get:o,useQuery:i}=y(),{startAt:t,endAt:s,unit:r,timezone:a}=m(),u=f();return i({queryKey:["websites:stats",{websiteId:e,startAt:t,endAt:s,unit:r,timezone:a,...u}],queryFn:()=>o(`/websites/${e}/stats`,{startAt:t,endAt:s,unit:r,timezone:a,...u}),enabled:!!e,...n})}export{b as u};
========
import{b as m,a as f}from"./useFilterParameters-BDUCtH74.js";import{f as y}from"./index-BSRRQE0O.js";function b(e,n){const{get:o,useQuery:i}=y(),{startAt:t,endAt:s,unit:r,timezone:a}=m(),u=f();return i({queryKey:["websites:stats",{websiteId:e,startAt:t,endAt:s,unit:r,timezone:a,...u}],queryFn:()=>o(`/websites/${e}/stats`,{startAt:t,endAt:s,unit:r,timezone:a,...u}),enabled:!!e,...n})}export{b as u};
>>>>>>>> 12865fb (feat: remove style  theme and opt styles):dist/assets/useWebsiteStatsQuery-DwqiAQEu.js
