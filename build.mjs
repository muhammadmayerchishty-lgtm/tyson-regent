import {mkdir,copyFile,readdir,cp} from "node:fs/promises"
const dev=process.argv.includes("--dev")
if(dev){
 await import("./serve.mjs")
}else{
 await mkdir("dist",{recursive:true})
 await copyFile("store.html","dist/index.html")
 await cp("public/images","dist/public/images",{recursive:true})
 for(const folder of ["frames","models"]){
  try{await cp(folder,"dist/"+folder,{recursive:true})}catch{}
 }
 console.log("Built TYSON static storefront.")
}
