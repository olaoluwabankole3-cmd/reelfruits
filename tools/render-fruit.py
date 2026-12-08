"""Render 3D reliefs textured with the fresh-fruit photography."""
import math
from pathlib import Path
import sys

import bpy

photo_dir, frames = map(Path, sys.argv[sys.argv.index("--") + 1:])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 8
scene.cycles.use_denoising = False
scene.render.threads_mode = "FIXED"
scene.render.threads = 7
scene.render.resolution_x = 1152
scene.render.resolution_y = 384
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"

bpy.ops.object.camera_add(location=(0, 0, 14))
scene.camera = bpy.context.object
scene.camera.data.type = "ORTHO"
scene.camera.data.ortho_scale = 9

def photo_relief(fruit, position):
    photo = bpy.data.images.load(str(photo_dir / f"{fruit}.png"))
    depth = bpy.data.images.load(str(photo_dir / f"{fruit}-depth.png"))
    depth.colorspace_settings.name = "Non-Color"
    heights = list(depth.pixels)
    steps = 80
    vertices = []
    uv = []
    for y in range(steps + 1):
        for x in range(steps + 1):
            u, v = x / steps, y / steps
            sample = (int(v * 511) * 512 + int(u * 511)) * 4
            vertices.append(((u - .5) * 2.9, (v - .5) * 2.9, heights[sample] * .63))
            uv.append((u, v))
    row = steps + 1
    faces = []
    for y in range(steps):
        for x in range(steps):
            index = y * row + x
            faces.append((index, index + 1, index + row + 1, index + row))
    mesh = bpy.data.meshes.new(f"{fruit} relief")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    layer = mesh.uv_layers.new()
    for polygon in mesh.polygons:
        for index in polygon.loop_indices:
            layer.data[index].uv = uv[mesh.loops[index].vertex_index]
    obj = bpy.data.objects.new(fruit, mesh)
    scene.collection.objects.link(obj)
    obj.location.x = position

    material = bpy.data.materials.new(f"{fruit} photograph")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    nodes.clear()
    image = nodes.new("ShaderNodeTexImage")
    image.image = photo
    empty = nodes.new("ShaderNodeBsdfTransparent")
    surface = nodes.new("ShaderNodeEmission")
    mix = nodes.new("ShaderNodeMixShader")
    output = nodes.new("ShaderNodeOutputMaterial")
    links = material.node_tree.links
    links.new(image.outputs["Color"], surface.inputs["Color"])
    links.new(image.outputs["Alpha"], mix.inputs[0])
    links.new(empty.outputs[0], mix.inputs[1])
    links.new(surface.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], output.inputs["Surface"])
    mesh.materials.append(material)
    return obj

fruits = [photo_relief(name, (index - 1) * 3) for index, name in
          enumerate(("mango", "pineapple", "coconut"))]
frames.mkdir(parents=True, exist_ok=True)
for frame in range(24):
    phase = frame * math.tau / 24
    for i, fruit in enumerate(fruits):
        fruit.rotation_euler = (
            math.sin(phase + i * .23) * .19,
            math.sin(phase + i * .41) * .50,
            math.cos(phase + i * .28) * .10,
        )
    scene.render.filepath = str(frames / f"{frame:02d}.png")
    bpy.ops.render.render(write_still=True)
