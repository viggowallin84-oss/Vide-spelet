import bpy, math, os
from mathutils import Vector

# Koffes gula monsterskapbil - stylized low-poly game asset
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials):
    pass

def mat(name, color, metallic=0.0, rough=0.65):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    bs=m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value=(*color,1)
    bs.inputs["Metallic"].default_value=metallic
    bs.inputs["Roughness"].default_value=rough
    return m

yellow=mat("Solgul lack",(1.0,.62,.015),.22,.3)
yellow2=mat("Ljusgul detaljer",(1.0,.78,.08),.15,.35)
rubber=mat("Svart gummi",(.018,.022,.03),.05,.82)
tread=mat("Dackmonster",(.045,.05,.06),.05,.9)
glass=mat("Blaglas",(.08,.42,.62),.35,.2)
metal=mat("Borstat stal",(.28,.34,.39),.75,.3)
dark=mat("Mork metall",(.07,.085,.1),.7,.35)
white=mat("Stralkastare",(.9,.95,1),.15,.2)
red=mat("Bakljus",(.8,.015,.02),.1,.3)
orange=mat("Verktyg orange",(1,.18,.015),.1,.5)

def bevel(obj, amount=.08, segments=2):
    if amount:
        mod=obj.modifiers.new("Mjuka kanter","BEVEL"); mod.width=amount; mod.segments=segments
        obj.modifiers.new("Vagda normaler","WEIGHTED_NORMAL")
    return obj

def cube(name, loc, scale, material, bev=.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o=bpy.context.object; o.name=name; o.dimensions=scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(material); return bevel(o,bev)

def cyl(name, loc, radius, depth, material, rot=(0,0,0), vertices=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rot)
    o=bpy.context.object; o.name=name; o.data.materials.append(material); bevel(o,.025,2); return o

# Local axes: length along Y, front at negative Y
# Main van body and raised cab
cube("Kaross - skåp", (0,.25,1.72), (2.35,3.55,2.25), yellow,.18)
cube("Motorhuv", (0,-2.05,1.35), (2.28,1.35,1.35), yellow,.14)
cube("Frontpanel", (0,-2.74,1.18), (2.18,.16,.68), dark,.04)
cube("Tak", (0,-1.92,2.55), (2.35,1.55,.18), yellow2,.08)
# Windshield and side windows
cube("Vindruta", (0,-2.735,2.02), (1.92,.035,.72), glass,.035)
for x in (-1.19,1.19):
    cube("Sidoruta hytt", (x,-1.92,2.02), (.035,1.05,.66), glass,.025)
    cube("Sidoruta skåp", (x,.05,2.05), (.035,1.35,.78), glass,.025)
    cube("Spegelarm", (x*1.1,-2.05,1.82), (.18,.12,.1), dark,.025)
    cube("Sidospegel", (x*1.2,-2.08,1.87), (.13,.22,.25), metal,.035)
# Front grille, bumper, lamps
cube("Grill", (0,-2.84,.93), (.92,.08,.28), metal,.025)
for x in (-.82,.82):
    cube("Strålkastare", (x,-2.84,1.55), (.42,.09,.28), white,.05)
    cube("Blinkers", (x,-2.845,1.28), (.22,.08,.12), orange,.025)
cube("Framstötfångare", (0,-2.9,.68), (2.48,.28,.28), rubber,.07)
cube("Bakstötfångare", (0,2.08,.72), (2.45,.25,.25), rubber,.06)
for x in (-.9,.9):
    cube("Bakljus", (x,2.12,1.25), (.22,.08,.48), red,.035)
# Monster wheels, axle positions
wheel_y=(-1.85,1.25)
for y in wheel_y:
  for x in (-1.28,1.28):
    # Wheel cylinder axis along X
    cyl("Monsterdäck", (x,y,.92), .88,.48,tread,(0,math.pi/2,0),32)
    cyl("Fälg", (x*1.015,y,.92), .48,.51,metal,(0,math.pi/2,0),24)
    cyl("Nav", (x*1.03,y,.92), .19,.54,yellow2,(0,math.pi/2,0),20)
    # chunky tread blocks around circumference
    for i in range(14):
      a=2*math.pi*i/14
      bx=x*1.0; by=y+math.sin(a)*.89; bz=.92+math.cos(a)*.89
      block=cube("Grov däckklack",(bx,by,bz),(.53,.24,.22),rubber,.035)
      block.rotation.x=a
# Fender arches represented by chunky guards
for x in (-1.18,1.18):
  for y in wheel_y:
    cube("Hjulskärm",(x,y,1.88),(.16,1.65,.18),dark,.07)
# Roof rack and equipment
for x in (-.82,.82):
  cube("Takräcke fot",(x,.1,2.9),(.12,2.25,.12),dark,.025)
cube("Takräcke fram",(0,-.98,2.9),(1.8,.12,.12),metal,.025)
cube("Takräcke bak",(0,1.18,2.9),(1.8,.12,.12),metal,.025)
cube("Verktygslåda",(0,.25,2.98),(1.0,.7,.25),orange,.05)
# side ladder and tools
for x in (-1.28,1.28):
  for y in (-.4,.75):
    cyl("Stegpinnar",(x,y,1.45),.045,.72,metal,(math.pi/2,0,0),12)
  cube("Stegsida",(x,-.4,1.45),(.07,.08,.95),metal,.02)
# rear cargo tools / visible roof details
cube("Verktygslåda bak",(0,1.7,2.45),(1.3,.32,.28),orange,.04)
# Side branding plaques
for x in (-1.205,1.205):
    plaque=cube("Koffe emblem",(x,.25,1.7),(.035,1.55,.5),yellow2,.025)
    # stylized black lightning bolt on plaque
    for yy,zz,sy,sz in ((-.18,1.82,.16,.38),(.08,1.62,.16,.38),(.32,1.42,.16,.38)):
        cube("Blixtdekal",(x*1.018,yy,zz),(.02,sy,sz),dark,.005)
# exhaust stacks
for x in (-.75,.75):
    cyl("Avgasrör",(x,1.55,2.35),.11,.8,metal,(0,0,0),16)
# origin near ground center
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    o.select_set(True)
bpy.context.view_layer.objects.active=bpy.context.scene.objects[0]
# Apply transforms for reliable GLB export
for o in bpy.context.selected_objects:
    if o.type=='MESH':
        bpy.context.view_layer.objects.active=o
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
# Set origin at world origin; export selected mesh objects
os.makedirs("assets/models",exist_ok=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath("assets/models/koffe_monster van.glb"), export_format='GLB', use_selection=False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath("assets/models/koffe_monster van.blend"))
