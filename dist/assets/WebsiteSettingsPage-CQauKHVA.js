import{a0 as i,as as o,u as n,h as c,j as s,R as m,x as l,A as x,a as d,at as p,ar as j,C as g}from"./index-D7gI9Rw4.js";import{W as u}from"./WebsiteSettings-BjzX3Xe8.js";import"./Panel-DobnESdj.js";import"./ActionForm-oDsi5fvc.js";import"./useUserTeamsQuery-DgQio-rB.js";import"./WebsiteDeleteForm-DzVYaWEj.js";import"./TypeConfirmationForm-dnt964_1.js";import"./useDeleteQuery-BTVIj_x1.js";/**
 * @license lucide-react v0.543.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h=[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]],b=i("arrow-left",h);function f(){const e=o(),{formatMessage:t,labels:a}=n(),{renderUrl:r}=c();return s.jsxs(s.Fragment,{children:[s.jsx(m,{marginTop:"6",children:s.jsx(l,{to:r(`/websites/${e.id}`),children:s.jsx(x,{icon:s.jsx(b,{}),label:t(a.website)})})}),s.jsx(d,{title:e==null?void 0:e.name,description:e==null?void 0:e.domain,icon:s.jsx(p,{})})]})}function v({websiteId:e}){return s.jsx(j,{websiteId:e,children:s.jsxs(g,{margin:"2",children:[s.jsx(f,{}),s.jsx(u,{websiteId:e})]})})}export{v as WebsiteSettingsPage};
