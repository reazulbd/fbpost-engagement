"""Finds ffmpeg: the installed one, else the one that ships with Remotion."""
import shutil,subprocess,sys
def cmd(tool='ffmpeg'): return [tool] if shutil.which(tool) else ['npx','remotion',tool]
def run(args,tool='ffmpeg'):
    r=subprocess.run(cmd(tool)+args,capture_output=True,text=True)
    if r.returncode: sys.exit(f'{tool} failed: '+r.stderr[-1500:])
    return r.stdout+r.stderr
