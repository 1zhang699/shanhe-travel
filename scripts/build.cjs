const fs=require('node:fs')
const {compile}=require('@vue/compiler-dom')
const QR=require('qrcode')
const read=path=>fs.readFileSync(path,'utf8')
const src=read('src/template.html')
const render='const render=(Vue=>{'+compile(src,{mode:'function',hoistStatic:true}).code+'})(Vue);'
const scripts=[read('node_modules/vue/dist/vue.runtime.global.prod.js'),render,read('src/local.js'),read('src/app.js')]
const markup=scripts.map(s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>').join('\n')
function build(embedded){
 let shell=read('src/shell.html').replace('/*LOCAL_STYLE*/',()=>read('src/local.css'))
 if(embedded)shell=shell.replace(/<link [^>]*>/g,'').replace('<body>','<body data-offline="true">')
 return shell.replace('<!--APP-->',()=>markup)
}
fs.mkdirSync('build',{recursive:true})
const html=build(false)
fs.writeFileSync('docs/index.html',html)
fs.writeFileSync('build/index.html',build(true))
const digest=require('node:crypto').createHash('sha256').update(html).update(read('docs/manifest.webmanifest')).digest('hex').slice(0,14)
fs.writeFileSync('docs/sw.js',read('src/sw.js').replace('BUILD_ID',digest))
QR.toFile('docs/qr.png','https://1zhang699.github.io/shanhe-travel/',{width:444,margin:3,errorCorrectionLevel:'M',color:{dark:'#123c32'}}).catch(error=>{console.error(error);process.exitCode=1})
