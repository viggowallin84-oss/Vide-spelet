import bpy, math, sys, os
from mathutils import Vector

# Koffes van – vanlig gul skåpbil med originalets proportioner.
argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
out = argv[0] if argv else "assets/koffes_monsterskapbil.glb"
os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for d in bpy.data.materials: bpy.data.materials.remove(d)

def mat(name, color, metallic=0.0, rough=.5):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1); p.inputs["Metallic"].default_value=metallic; p.inputs["Roughness"].default_value=rough
    return m
yellow=mat("Koffes solgula billack",(1,.62,.012),.32,.27)
dark=mat("Svart stötfångarplast",(.018,.022,.028),0,.72)
rubber=mat("Däckgummi",(.012,.014,.018),0,.88)
glass=mat("Tonat blågrått glas",(.055,.20,.27),.25,.16)
metal=mat("Mörk grillmetall",(.10,.13,.16),.75,.28)
chrome=mat("Aluminium",(.68,.72,.75),.82,.2)
lamp=mat("Strålkastarglas",(1,.83,.48),.15,.18)
red=mat("Bakljus",(.65,.012,.018),.1,.22)
white=mat("Ljus dekor",(.96,.92,.78),.05,.35)
black=mat("Svart gummi/plast",(.025,.03,.035),0,.6)

def cube(name, loc, scale, material, bevel=.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        b=o.modifiers.new("Rundade karosskanter","BEVEL"); b.width=bevel; b.segments=4
        o.modifiers.new("Mjuka normala","WEIGHTED_NORMAL")
    o.data.materials.append(material); return o
def cyl(name, loc, radius, depth, material, rot=(0,math.pi/2,0), vertices=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rot)
    o=bpy.context.object; o.name=name; o.data.materials.append(material)
    for p in o.data.polygons:p.use_smooth=True
    return o

# X = bredd, Y = längd (front -Y), Z = höjd. Karossen hålls låg och hjulen normala.
# Huvudkaross och separat, rundad förarhytt.
cube("Gul skåpbilskaross",(0,.05,1.63),(2.62,4.62,1.92),yellow,.19)
cube("Förarhytt",(0,-2.03,1.67),(2.60,1.70,1.98),yellow,.18)
# Vindruta och sidorutor – placerade utanpå karossen.
cube("Stor vindruta",(0,-2.895,2.13),(2.22,.035,.86),glass,.075)
for x in (-1.315,1.315):
    cube("Främre sidoruta",(x,-2.10,2.12),(.035,1.05,.78),glass,.055)
    cube("Sidospegel fäste",(x*1.04,-2.55,1.98),(.12,.22,.13),black,.035)
    cube("Sidospegel glas",(x*1.10,-2.57,2.00),(.20,.29,.22),glass,.055)
    # Smal skyddslist och diskret tröskel.
    cube("Sidolist",(x,0,1.12),(.045,3.55,.105),black,.025)
    cube("Tröskel",(x,-.15,.78),(.10,2.7,.12),metal,.025)
# Skjutdörr på båda sidor: tunna sömmar, handtag och diskreta paneler.
for x in (-1.326,1.326):
    for y in (-.72,1.10):
        cube("Dörrskarv",(x,y,1.72),(.012,.018,1.48),metal,.004)
    cube("Dörrhandtag",(x*1.012,.35,2.12),(.035,.25,.07),chrome,.025)
    cube("Bakre sidofönster",(x,.98,2.18),(.035,.92,.58),glass,.05)
    cube("Fönsterlist",(x*1.012,.98,2.18),(.018,1.00,.66),black,.045)
# Front med grill, emblem, stötfångare och lampor.
cube("Främre stötfångare",(0,-3.00,.82),(2.78,.30,.30),dark,.09)
cube("Grillram",(0,-3.015,1.34),(1.18,.065,.42),black,.035)
for i in range(7):
    cube("Grillribba",(0,-3.055,1.18+i*.052),(1.02,.025,.018),chrome,.008)
for x in (-.99,.99):
    cube("Strålkastare",(x,-3.02,1.57),(.42,.075,.29),lamp,.065)
    cube("Blinkers",(x,-3.025,1.39),(.25,.06,.09),red,.025)
cube("Främre registreringsskylt",(0,-3.17,.91),(.72,.025,.16),white,.025)
# Bakdörrar, gångjärn, lampor och stötfångare.
cube("Bakre stötfångare",(0,2.43,.80),(2.78,.30,.28),dark,.08)
for x in (-.98,.98):
    cube("Bakljus",(x,2.405,1.65),(.22,.07,.55),red,.045)
    for z in (1.45,1.62,1.80):
        cube("Bakljusdetalj",(x,2.45,z),(.14,.025,.045),lamp,.01)
for x in (-.012,.012):
    cube("Bakdörrsskarv",(x,2.375,1.78),(.018,.018,1.45),metal,.004)
for x in (-1.0,1.0):
    for z in (.95,2.45):
        cube("Bakdörrsgångjärn",(x,2.40,z),(.10,.06,.22),chrome,.02)
cube("Bakre registreringsskylt",(0,2.46,1.12),(.72,.025,.16),white,.02)
# Normala, mindre hjul – inga monsterdäck eller upphöjd fjädring.
for y in (-1.62,1.48):
    for x in (-1.31,1.31):
        cyl("Vanligt svart däck",(x,y,.70),.49,.25,rubber,vertices=64)
        cyl("Silverfälg",(x*1.005,y,.70),.295,.265,chrome,vertices=48)
        cyl("Fälgcentrum",(x*1.01,y,.70),.115,.28,metal,vertices=32)
        for k in range(8):
            a=2*math.pi*k/8
            cyl("Fälgbult",(x*1.012,y+math.sin(a)*.205,.70+math.cos(a)*.205),.025,.29,black,vertices=12)
# Små hjulhuskanter som följer hjulens storlek.
for x in (-1.315,1.315):
    for y in (-1.62,1.48):
        bpy.ops.mesh.primitive_torus_add(major_radius=.51,minor_radius=.045,major_segments=48,minor_segments=10,location=(x,y,.70),rotation=(0,math.pi/2,0))
        o=bpy.context.object; o.name="Hjulhuslist"; o.data.materials.append(black)
# Taket är rent – ingen takräcke eller verktygslåda. Lägg till diskreta takdetaljer.
cube("Taklist vänster",(-1.18,.0,2.61),(.045,3.75,.055),chrome,.02)
cube("Taklist höger",(1.18,.0,2.61),(.045,3.75,.055),chrome,.02)
# Dörrlister och ett diskret emblem på sidorna.
for x in (-1.342,1.342):
    cube("Koffes diskreta sidodekor",(x,-.95,1.55),(.018,.68,.10),white,.02)
# Avgasrör under bakre delen.
cyl("Avgasrör",(1.05,2.05,.42),.065,.42,metal,rot=(0,0,0),vertices=24)

# Exportera endast fordonsmodellen.
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if o.type not in {'CAMERA','LIGHT'}: o.select_set(True)
bpy.context.view_layer.objects.active=next(o for o in bpy.context.scene.objects if o.select_get())
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True)
print("Exported:",out)
