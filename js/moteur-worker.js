// École d’échecs — fil séparé pour que le moteur ne bloque pas l’affichage
importScripts('moteur.js');
onmessage=e=>{const d=e.data;let r=null;try{r=E[d.cmd](...d.args)}catch(x){}postMessage({id:d.id,r})};
