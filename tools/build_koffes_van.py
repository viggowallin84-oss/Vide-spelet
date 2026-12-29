import bpy, math, sys, os
from mathutils import Vector

# Koffes gula monsterskåpbil – procedural Blender generator
argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
out = argv[0] if argv else "assets/koffes_monsterskapbil.glb"
os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for d in bpy.data.materials: bpy.data.materials.remove(d)

def mat(name, color, metallic=0.0, rough=.55):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF"); p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Metallic"].default_value=metallic; p.inputs["Roughness"].default_value=rough
    return m
yellow=mat("Solgul lack",(1,.62,.015),.35,.28); dark=mat("Gummi",(0.018,.02,.025),0,.8)
glass=mat("Blåtonat glas",(.08,.35,.48),.25,.18); metal=mat("Mörk metall",(.12,.15,.18),.75,.3)
chrome=mat("Ljus metall",(.65,.72,.76),.8,.22); lamp=mat("Strålkastare",(1,.85,.42),.2,.18)
red=mat("Bakljus",(.65,.015,.01),.1,.25); white=mat("Dekal",(.95,.9,.72),0,.4)
def cube(name, loc, scale, material, bevel=.08):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod=o.modifiers.new("Mjuka karosskanter","BEVEL"); mod.width=bevel; mod.segments=3
        o.modifiers.new("Ytfinish","WEIGHTED_NORMAL")
    o.data.materials.append(material); return o
def cyl(name, loc, radius, depth, material, rot=(math.pi/2,0,0), vertices=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rot)
    o=bpy.context.object; o.name=name; o.data.materials.append(material)
    for p in o.data.polygons:p.use_smooth=True
    return o
# X bredd, Y längd (front = -Y), Z höjd
cube("Kaross – gul skåpbil",(0,0,1.75),(2.65,4.7,2.0),yellow,.22)
cube("Förarhytt",(0,-2.05,1.85),(2.62,1.65,2.05),yellow,.2)
cube("Vindruta",(0,-2.9,2.32),(2.18,.035,.92),glass,.07)
for x in (-1.34,1.34):
    cube("Sidoruta",(x,-2.02,2.32),(.035,1.05,.78),glass,.05)
    cube("Sidospegel",(x*1.12,-2.55,2.08),(.22,.32,.24),dark,.06)
    cube("Nedre sidolist",(x,0,1.12),(.08,3.8,.16),metal,.04)
# front bumper, grille, lamps
cube("Främre stötfångare",(0,-3.02,.85),(2.9,.35,.35),dark,.1)
cube("Grill",(0,-3.035,1.35),(1.05,.06,.42),metal,.04)
for x in (-.98,.98):
    cube("Strålkastare",(x,-3.04,1.62),(.42,.07,.32),lamp,.08)
    cube("Bakljus",(x,2.38,1.75),(.24,.08,.52),red,.05)
cube("Bakre stötfångare",(0,2.48,.8),(2.85,.32,.32),dark,.08)
# chunky monster wheels with named groups for game animation
for axle,y in enumerate((-1.65,1.55)):
    for side,x in enumerate((-1.42,1.42)):
        bpy.ops.object.empty_add(type='PLAIN_AXES', location=(x,y,.88)); hub=bpy.context.object; hub.name=("Fram" if axle==0 else "Bak")+("_vänster" if side==0 else "_höger")+"_HJUL"
        tire=cyl("Monsterdäck", (x,y,.88),.88,.48,dark,vertices=48); tire.parent=hub; tire.matrix_parent_inverse=hub.matrix_world.inverted()
        rim=cyl("Fälg", (x,y,.88),.48,.51,chrome,vertices=32); rim.parent=hub; rim.matrix_parent_inverse=hub.matrix_world.inverted()
        center=cyl("Nav", (x,y,.88),.2,.54,metal,vertices=24); center.parent=hub; center.matrix_parent_inverse=hub.matrix_world.inverted()
        # raised tread blocks around tire
        for k in range(16):
            a=2*math.pi*k/16
            b=cube("Däckmönster",(x+math.cos(a)*.87,y,.88+math.sin(a)*.87),(.22,.55,.16),dark,.035)
            b.rotation_euler[1]=-a; b.parent=hub; b.matrix_parent_inverse=hub.matrix_world.inverted()
# roof rack and cargo tools
cube("Takräcke – botten",(0,-.05,2.84),(1.65,2.2,.12),metal,.05)
for x in (-.78,.78):
    cube("Takräcke – skena",(x,-.05,3.02),(.1,2.35,.22),dark,.04)
for y in (-1.12,1.02): cube("Takräcke – tvärstag",(0,y,3.02),(1.7,.12,.2),metal,.04)
# cargo/tool silhouette on roof
cube("Verktygslåda på taket",(.0,.2,3.23),(.85,.75,.32),yellow,.08)
# side branding
for x in (-1.345,1.345):
    cube("Dekal – guldfärgad sidopanel",(x,0,1.92),(.025,2.2,.5),yellow,.015)
# exhaust
cyl("Avgasrör",(1.12,1.8,.55),.09,.75,metal,rot=(0,0,0),vertices=20)
# ground not exported
# camera/light for a useful saved blend preview
bpy.ops.object.camera_add(location=(8,-10,7)); cam=bpy.context.object; cam.name="Preview Camera"
direction=Vector((0,0,1.3))-cam.location; cam.rotation_euler=direction.to_track_quat('-Z','Y').to_euler(); cam.data.lens=52; bpy.context.scene.camera=cam
bpy.ops.object.light_add(type='AREA', location=(2,-4,8)); key=bpy.context.object; key.data.energy=1500; key.data.shape='DISK'; key.data.size=7
key.rotation_euler=(Vector((0,0,1))-key.location).to_track_quat('-Z','Y').to_euler()
# export only model objects, not camera/light
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if o.type not in {'CAMERA','LIGHT'}: o.select_set(True)
bpy.context.view_layer.objects.active=next(o for o in bpy.context.scene.objects if o.select_get())
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True)
print("Exported:",out)
