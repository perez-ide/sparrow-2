"""
Headless Blender 5.2+ 3D Pass Generator for Sparrow Promo Ad
Run via:
  /Applications/Blender.app/Contents/MacOS/Blender -b -P remotion/scripts/generate_3d_phone.py
"""

import bpy
import math
import os

OUTPUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../public/blender_pass")
)
os.makedirs(OUTPUT_DIR, exist_ok=True)

# 1. Reset factory scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# 2. Configure 9:16 Vertical Render Settings (1080x1920 @ 30fps, RGBA Transparent)
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x = 1080
scene.render.resolution_y = 1920
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 120
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.filepath = os.path.join(OUTPUT_DIR, "frame_")

# 3. Studio Camera (50mm lens with subtle Depth of Field)
cam_data = bpy.data.cameras.new("SparrowAdCamera")
cam_data.lens = 50
cam_data.dof.use_dof = True
cam_data.dof.focus_distance = 3.2
cam_data.dof.aperture_fstop = 2.8
cam_obj = bpy.data.objects.new("SparrowAdCamera", cam_data)
scene.collection.objects.link(cam_obj)
scene.camera = cam_obj
cam_obj.location = (0.0, -3.2, 0.25)
cam_obj.rotation_euler = (math.radians(85), 0.0, 0.0)

# 4. Studio Lighting (Warm Key Light + Forest Green Fill + Amber Rim Light)
key_light = bpy.data.lights.new(name="KeyLight", type="AREA")
key_light.energy = 320
key_light.size = 2.2
key_obj = bpy.data.objects.new(name="KeyLight", object_data=key_light)
key_obj.location = (2.0, -2.2, 2.5)
scene.collection.objects.link(key_obj)

rim_light = bpy.data.lights.new(name="AmberRimLight", type="SPOT")
rim_light.energy = 550
rim_light.color = (0.96, 0.65, 0.14)  # #F5A623 brandPrimary
rim_obj = bpy.data.objects.new(name="AmberRimLight", object_data=rim_light)
rim_obj.location = (-2.0, 1.8, 1.4)
scene.collection.objects.link(rim_obj)

green_fill = bpy.data.lights.new(name="ForestFillLight", type="AREA")
green_fill.energy = 180
green_fill.color = (0.12, 0.36, 0.23)  # #1F5D3A brandSecondary
green_obj = bpy.data.objects.new(name="ForestFillLight", object_data=green_fill)
green_obj.location = (-2.2, -1.5, -1.0)
scene.collection.objects.link(green_obj)

# 5. Create 3D Smartphone Chassis with Chamfered Bevel
bpy.ops.mesh.primitive_cube_add(scale=(0.44, 0.032, 0.90))
phone = bpy.context.active_object
phone.name = "SparrowPhoneChassis"

bevel = phone.modifiers.new(name="Bevel", type="BEVEL")
bevel.width = 0.035
bevel.segments = 8

mat = bpy.data.materials.new(name="AnodizedChassis")
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
if bsdf:
    bsdf.inputs["Base Color"].default_value = (0.06, 0.09, 0.07, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.88
    bsdf.inputs["Roughness"].default_value = 0.22
phone.data.materials.append(mat)

# 6. Keyframe Smooth Orbital Entrance (Frames 1 -> 120)
phone.rotation_euler = (math.radians(14), math.radians(-10), math.radians(-32))
phone.keyframe_insert(data_path="rotation_euler", frame=1)

phone.rotation_euler = (math.radians(4), math.radians(0), math.radians(-8))
phone.keyframe_insert(data_path="rotation_euler", frame=120)

print(f"Configured Sparrow 3D pass. Output path: {OUTPUT_DIR}")
