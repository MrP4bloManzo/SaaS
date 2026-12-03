const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

test('published assets contain only the neutral product identity',()=>{
  function scan(dir){
    for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
      const file=path.join(dir,entry.name);
      assert.doesNotMatch(entry.name,/fieldconnect/i,file);
      if(entry.isDirectory())scan(file);
      else if(/\.(html|js|css|svg)$/.test(entry.name)&&!file.includes(path.sep+'vendor'+path.sep))assert.doesNotMatch(fs.readFileSync(file,'utf8'),/fieldconnect/i,file);
    }
  }
  scan(path.join(__dirname,'../public'));
  assert.ok(fs.existsSync(path.join(__dirname,'../public/assets/brand-mark.svg')));
});
