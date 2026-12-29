const fs=require('node:fs');
const read=name=>fs.readFileSync(name,'utf8');
const code=read('index.html').split('<script>')[1].split('</script>')[0];
new Function('require',[read('dom.cjs'),code,read('ui-tests.js')].join('\n'))(require);
