import bpy
from pathlib import Path
p=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(p/'starship.glb'))
bpy.ops.wm.save_as_mainfile(filepath=str(p/'starship.blend'))
