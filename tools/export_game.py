# Run with Blender in background mode. Leave published assets untouched.
import os, sys, runpy
from pathlib import Path
import bpy
base = Path(__file__).resolve().parent
sys.path.insert(0, str(base))
dest = base.parent / '_dev' / 'export'
dest.mkdir(parents=True, exist_ok=True)
os.chdir(dest)
assert '校园分块' in bpy.data.collections and not bpy.data.libraries
for name in ('export_hd.py', 'export.py'):
    runpy.run_path(str(base / name), run_name='__main__')
