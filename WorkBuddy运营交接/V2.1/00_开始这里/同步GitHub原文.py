# Optional: run on authorized local computer with git + private repo access. No repo writes.
import json, pathlib, subprocess, tempfile, zipfile
root=pathlib.Path(__file__).resolve().parents[1]
manifest=json.loads((root/'00_开始这里/仓库来源索引.json').read_text(encoding='utf-8'))
output=root/'10_GitHub原文快照';output.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(prefix='buzhiban_git_') as temp:
    def git(*args, **kwargs):
        return subprocess.run(['git','-C',temp,*args],check=True,**kwargs)
    git('init','--quiet');git('remote','add','origin',manifest['repository']+'.git')
    for snap in manifest['snapshots']:
        sha=snap['commit'];dest=output/snap['branch'].replace('/','__')/sha
        try:
            git('fetch','--depth=1','origin',sha)
        except subprocess.CalledProcessError:
            print('Cannot fetch exact commit; use source URLs or authorized checkout:',snap['branch']);continue
        for item in snap['files']:
            target=dest/item['path'];target.parent.mkdir(parents=True,exist_ok=True)
            if target.exists():
                print('Preserved existing file:',target);continue
            try:
                result=git('show',sha+':'+item['path'],stdout=subprocess.PIPE)
                target.write_bytes(result.stdout)
            except subprocess.CalledProcessError: print('Missing:',item['path'])
print('Completed read-only retrieval; review any errors. No push or merge performed.')
