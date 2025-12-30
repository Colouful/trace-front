import{a0 as f,u as j,j as t,R as h,I as m,p as x,C as y,L as g,aD as d}from"./index-DKu1EGGI.js";/**
 * @license lucide-react v0.543.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]],M=f("triangle-alert",k);function A(){const{formatMessage:e,messages:n}=j();return t.jsxs(h,{alignItems:"center",justifyContent:"center",gap:!0,children:[t.jsx(m,{children:t.jsx(M,{})}),t.jsx(x,{children:e(n.error)})]})}function b({data:e,error:n,isEmpty:a,isLoading:r,isFetching:s,loadingIcon:u="dots",loadingPlacement:i="absolute",renderEmpty:c=()=>t.jsx(d,{}),children:l,...p}){const o=a??E(e);return r||s?t.jsx(y,{position:"relative",height:"100%",width:"100%",...p,children:t.jsx(g,{icon:u,placement:i})}):n?t.jsx(A,{}):!n&&!r&&!s&&o?c():!r&&!s&&!n&&!o?l:null}function E(e){return e?Array.isArray(e)?e.length<=0:typeof e=="object"?Object.keys(e).length<=0:!!e:!1}export{b as L};
