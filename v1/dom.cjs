const assertUI=require('node:assert/strict'), fs=require('fs');
class Element {
 constructor(){this.style={};this.children=[]}
 append(b){this.children.push(b)}
 setAttribute(k,v){this[k]=v}
 set innerHTML(v){this.markup=v;this.children=Array.from(v.matchAll(/<button /g),()=>new Element())}
 get innerHTML(){return this.markup}
 querySelectorAll(){return this.children}
 insertAdjacentHTML(where,v){this.markup+=v}
 replaceChildren(){this.children=[]}
 click(){if(!this.disabled)this.onclick()}
 close(){this.open=false}
 showModal(){this.open=true}
}
const nodes={},document={querySelector(id){return nodes[id]??=new Element()},createElement(){return new Element()},addEventListener(k,fn){this[k]=fn}};
