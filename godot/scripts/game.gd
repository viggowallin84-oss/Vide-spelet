extends Node3D

# Första spelbara Godot-grunden för Vide-spelet.
# All geometri skapas proceduralt så projektet går att starta utan externa tillgångar.

const ZONES := [
	{"name":"Ängen", "ground":Color("#5cae46"), "enemy":Color("#9b59b6"), "hp":2},
	{"name":"Skogen", "ground":Color("#2e6b3a"), "enemy":Color("#2e86de"), "hp":8},
	{"name":"Öknen", "ground":Color("#d9b26a"), "enemy":Color("#e67e22"), "hp":24},
	{"name":"Lavalandet", "ground":Color("#4a2a2a"), "enemy":Color("#e74c3c"), "hp":70}
]
const LANE_WIDTH := 62.0
const ZONE_LENGTH := 100.0

var van: Node3D
var vide: Node3D
var camera: Camera3D
var hud: Label
var message: Label
var enemies: Array[Dictionary] = []
var bullets: Array[Dictionary] = []
var coins: Array[Node3D] = []
var speed := 0.0
var heading := 0.0
var health := 100.0
var money := 0
var fire_cooldown := 0.0
var game_time := 0.0
var paused := false
var boss_spawned := false
var boss_hp := 800.0
var upgrades := {"motor":1, "armor":1, "weapon":1, "wheels":1}
var rng := RandomNumberGenerator.new()

func _ready() -> void:
	rng.randomize()
	_build_world()
	_build_van()
	_build_camera()
	_build_ui()
	_spawn_enemies()
	_show_message("Vide! Elsa är försvunnen. Hoppa in i Koffes gula monsterbil!", 5.0)

func _process(delta: float) -> void:
	if paused:
		return
	game_time += delta
	fire_cooldown = maxf(0.0, fire_cooldown - delta)
	_update_van(delta)
	_update_bullets(delta)
	_update_enemies(delta)
	_update_camera(delta)
	_update_hud()

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_cancel"):
		paused = not paused
		_show_message("Paus" if paused else "Nu kör vi!", 2.0)
	if event.is_action_pressed("shoot") and not paused:
		_fire()
	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT and not paused:
		_fire()

func _build_world() -> void:
	var world_env := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color("#315c9b")
	sky_mat.sky_horizon_color = Color("#b9d8ed")
	sky_mat.ground_bottom_color = Color("#293b2b")
	sky_mat.ground_horizon_color = Color("#a5b88c")
	sky.sky_material = sky_mat
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#b9c9e2")
	env.ambient_light_energy = 0.75
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	world_env.environment = env
	add_child(world_env)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48.0, -28.0, 0.0)
	sun.light_energy = 1.5
	sun.shadow_enabled = true
	add_child(sun)

	for i in range(ZONES.size()):
		var z_center := -50.0 - float(i) * ZONE_LENGTH
		_add_box("Zon " + str(i + 1), Vector3(LANE_WIDTH * 2.0, 1.0, ZONE_LENGTH), Vector3(0, -0.6, z_center), ZONES[i].ground)
		_add_zone_decor(i, z_center)

	# Koffes verkstad och startplatta.
	_add_box("Verkstaden", Vector3(18, 7, 1.0), Vector3(-19, 3.0, 3), Color("#263b68"))
	_add_box("Verkstadsport", Vector3(9, 5, 0.35), Vector3(-19, 2.5, 2.3), Color("#4776a8"))
	_add_box("Verkstadsskylt", Vector3(12, 1.5, 0.25), Vector3(-19, 6.7, 2.0), Color("#ffcc18"))
	_add_box("Väg", Vector3(12, 0.08, 430), Vector3(0, 0.02, -190), Color("#55545a"))

	# Vattendraget mellan skogen och öknen.
	_add_box("Vattnet", Vector3(90, 0.12, 26), Vector3(0, 0.0, -180), Color("#258bd0"), 0.3)
	# Lavaberget och slottet i fjärran.
	_add_box("Lavaberget", Vector3(84, 15, 70), Vector3(0, 7, -390), Color("#21151b"))
	_add_box("Slottets mur", Vector3(76, 8, 2), Vector3(0, 19, -435), Color("#343044"))
	for x in [-35.0, -18.0, 18.0, 35.0]:
		_add_tower(Vector3(x, 15, -435))
	_add_box("Elsas plattform", Vector3(10, 0.6, 8), Vector3(0, 15, -420), Color("#49404d"))
	_add_box("Elsas bur", Vector3(3.0, 4.2, 3.0), Vector3(0, 17.4, -420), Color("#8995a8"), 0.45)

func _add_zone_decor(zone_index: int, center_z: float) -> void:
	for i in range(32):
		var x := rng.randf_range(-LANE_WIDTH + 4.0, LANE_WIDTH - 4.0)
		var z := center_z + rng.randf_range(-46.0, 46.0)
		if zone_index == 0 or zone_index == 1:
			var trunk := _add_cylinder("Trädstam", 0.35, 3.0, Vector3(x, 1.5, z), Color("#62432d"))
			var crown := _add_sphere("Trädkrona", 1.7 if zone_index == 0 else 2.1, Vector3(x, 3.8, z), Color("#367b3d") if zone_index == 0 else Color("#1e5130"))
		elif zone_index == 2:
			_add_cone("Kaktus", 0.65, 2.8, Vector3(x, 1.4, z), Color("#3d8245"))
		else:
			_add_cone("Lavasten", rng.randf_range(1.0, 2.5), rng.randf_range(3.0, 7.0), Vector3(x, 2.0, z), Color("#171018"))

func _build_van() -> void:
	van = Node3D.new()
	van.name = "Koffes gula monsterbil"
	add_child(van)
	_add_box("Gul kaross", Vector3(3.0, 2.0, 4.5), Vector3(0, 1.6, 0), Color("#ffcc18"), 0.12, van)
	_add_box("Förarhytt", Vector3(2.8, 1.4, 1.7), Vector3(0, 2.8, -1.0), Color("#f5b900"), 0.12, van)
	_add_box("Vindruta", Vector3(2.35, 0.85, 0.08), Vector3(0, 2.9, -1.88), Color("#8bd6ef"), 0.1, van)
	_add_box("Stötfångare", Vector3(3.15, 0.28, 0.35), Vector3(0, 0.75, -2.25), Color("#33343a"), 0.05, van)
	for x in [-1.6, 1.6]:
		for z in [-1.45, 1.4]:
			var wheel := _add_cylinder("Monsterdäck", 0.68, 0.48, Vector3(x, 0.7, z), Color("#17191f"), van)
			wheel.rotation.z = PI / 2.0
			_add_cylinder("Fälg", 0.32, 0.5, Vector3(x * 1.01, 0.7, z), Color("#c7cbd0"), van).rotation.z = PI / 2.0
	# Taklucka, kanon och Vide.
	_add_cylinder("Kanonbas", 0.62, 0.25, Vector3(0, 3.65, 0.1), Color("#41414b"), van)
	var cannon := _add_cylinder("Takkanon", 0.18, 2.1, Vector3(0, 3.85, -0.8), Color("#252631"), van)
	cannon.rotation.x = PI / 2.0
	vide = _make_person("Vide", Color("#d83b36"), van, Vector3(0, 3.55, 0.85), true)
	_add_box("Kanonmynning", Vector3(0.42, 0.42, 0.2), Vector3(0, 3.85, -1.9), Color("#171820"), 0.08, van)

func _build_camera() -> void:
	camera = Camera3D.new()
	camera.name = "Följekamera"
	camera.current = true
	camera.fov = 62.0
	add_child(camera)
	camera.global_position = Vector3(0, 9, 13)
	camera.look_at(Vector3(0, 1, -8), Vector3.UP)

func _build_ui() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	hud = Label.new()
	hud.position = Vector2(22, 18)
	hud.add_theme_font_size_override("font_size", 23)
	hud.add_theme_color_override("font_color", Color.WHITE)
	layer.add_child(hud)
	message = Label.new()
	message.position = Vector2(0, 78)
	message.size = Vector2(1280, 70)
	message.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	message.add_theme_font_size_override("font_size", 26)
	message.add_theme_color_override("font_color", Color("#fff1a8"))
	layer.add_child(message)
	var help := Label.new()
	help.text = "W/S: kör   A/D: sväng   Mellanslag: skjut   Esc: paus"
	help.position = Vector2(22, 670)
	help.add_theme_font_size_override("font_size", 17)
	layer.add_child(help)

func _update_van(delta: float) -> void:
	var throttle := Input.get_action_strength("drive_forward") - Input.get_action_strength("drive_back")
	var steer := Input.get_action_strength("steer_left") - Input.get_action_strength("steer_right")
	var max_speed := 20.0 + float(upgrades.motor) * 2.0
	speed = move_toward(speed, throttle * max_speed, delta * 26.0)
	heading += steer * delta * (1.7 + float(upgrades.wheels) * 0.08)
	van.position.x -= sin(heading) * speed * delta
	van.position.z -= cos(heading) * speed * delta
	van.position.x = clampf(van.position.x, -LANE_WIDTH + 2.0, LANE_WIDTH - 2.0)
	van.rotation.y = heading
	for child in van.get_children():
		if child.name == "Monsterdäck":
			child.rotate_x(-speed * delta * 0.6)

func _fire() -> void:
	if fire_cooldown > 0.0:
		return
	fire_cooldown = maxf(0.18, 0.62 - float(upgrades.weapon) * 0.07)
	var shot := _add_sphere("Skott", 0.22, van.global_position + Vector3(0, 2.4, -2.2), Color("#ffe45b"))
	bullets.append({"node":shot, "life":2.0, "direction":Vector3(-sin(heading), 0, -cos(heading))})
	_show_message("PANG!", 0.35)

func _update_bullets(delta: float) -> void:
	for i in range(bullets.size() - 1, -1, -1):
		var b: Dictionary = bullets[i]
		var node: Node3D = b.node
		b.life -= delta
		node.position += b.direction * 42.0 * delta
		var hit := false
		for e in enemies:
			if is_instance_valid(e.node) and node.global_position.distance_to(e.node.global_position + Vector3.UP) < 1.8:
				e.hp -= 18.0 + float(upgrades.weapon) * 5.0
				hit = true
				if e.hp <= 0.0:
					_destroy_enemy(e)
				break
		if hit or b.life <= 0.0:
			node.queue_free()
			bullets.remove_at(i)

func _spawn_enemies() -> void:
	for zone_i in range(ZONES.size()):
		for i in range(9):
			var z := -float(zone_i) * ZONE_LENGTH - rng.randf_range(15.0, 90.0)
			var x := rng.randf_range(-LANE_WIDTH + 7.0, LANE_WIDTH - 7.0)
			_spawn_enemy(zone_i, Vector3(x, 0, z), false)
	_spawn_enemy(3, Vector3(0, 0, -395), true)

func _spawn_enemy(zone_i: int, pos: Vector3, boss: bool) -> void:
	var root := Node3D.new()
	root.name = "Monsterkungen" if boss else "Monster"
	add_child(root)
	root.position = pos
	var color: Color = Color("#29202d") if boss else ZONES[zone_i].enemy
	var scale_factor := 2.6 if boss else rng.randf_range(0.9, 1.3)
	root.scale = Vector3.ONE * scale_factor
	_add_sphere("Kropp", 1.1, Vector3(0, 1.2, 0), color, root)
	_add_sphere("Huvud", 0.78, Vector3(0, 2.45, 0.1), color, root)
	for x in [-0.38, 0.38]:
		_add_sphere("Vitt öga", 0.25, Vector3(x, 2.55, 0.78), Color.WHITE, root)
		_add_sphere("Pupill", 0.12, Vector3(x, 2.55, 0.98), Color("#15131a"), root)
		_add_cone("Horn", 0.22, 0.9, Vector3(x * 1.7, 3.25, 0.0), Color("#f1e4c7"), root)
	enemies.append({"node":root, "hp":800.0 if boss else float(ZONES[zone_i].hp) * 12.0, "boss":boss, "zone":zone_i})

func _update_enemies(delta: float) -> void:
	for e in enemies:
		if not is_instance_valid(e.node):
			continue
		if e.boss:
			e.node.position.y = absf(sin(game_time * 2.2)) * 0.8
			if van.position.distance_to(e.node.position) < 5.0:
				health -= delta * 9.0
		else:
			e.node.position.y = absf(sin(game_time * 3.0 + e.node.position.x)) * 0.2
			e.node.look_at(Vector3(van.position.x, e.node.position.y, van.position.z), Vector3.UP)
		if health <= 0.0:
			health = 100.0 + float(upgrades.armor) * 35.0
			van.position = Vector3(0, 0, 0)
			speed = 0.0
			_show_message("Bilen behöver repareras! Tillbaka till starten.", 3.0)

func _destroy_enemy(e: Dictionary) -> void:
	if e.boss:
		_show_message("Monsterkungen besegrad! Nu räddar vi Elsa!", 6.0)
	else:
		money += 10
		_spawn_coin(e.node.global_position)
	e.node.queue_free()
	enemies.erase(e)

func _spawn_coin(pos: Vector3) -> void:
	var coin := _add_sphere("Mynt", 0.35, pos + Vector3.UP * 1.4, Color("#ffd43b"))
	coins.append(coin)

func _update_camera(delta: float) -> void:
	var target := van.global_position + Vector3(sin(heading) * 11.0, 8.5, cos(heading) * 12.0)
	camera.global_position = camera.global_position.lerp(target, minf(1.0, delta * 4.0))
	camera.look_at(van.global_position + Vector3(0, 2.0, -5.0), Vector3.UP)

func _update_hud() -> void:
	var zone_i := clampi(int(floor(-van.position.z / ZONE_LENGTH)), 0, 3)
	hud.text = "❤️  %d     🪙  %d     ⚙ Motor %d   🛡 Pansar %d   💥 Vapen %d\n%s   |   %.1f s" % [roundi(health), money, upgrades.motor, upgrades.armor, upgrades.weapon, ZONES[zone_i].name, game_time]

func _show_message(text_value: String, seconds: float) -> void:
	message.text = text_value
	await get_tree().create_timer(seconds).timeout
	if is_instance_valid(message) and message.text == text_value:
		message.text = ""

func _add_box(label_text: String, size: Vector3, pos: Vector3, color: Color, roughness: float = 0.85, parent: Node3D = null) -> MeshInstance3D:
	var mesh := BoxMesh.new()
	mesh.size = size
	return _add_mesh(label_text, mesh, pos, color, parent, roughness)

func _add_cylinder(label_text: String, radius: float, height: float, pos: Vector3, color: Color, parent: Node3D = null) -> MeshInstance3D:
	var mesh := CylinderMesh.new()
	mesh.top_radius = radius
	mesh.bottom_radius = radius
	mesh.height = height
	mesh.radial_segments = 20
	return _add_mesh(label_text, mesh, pos, color, parent)

func _add_sphere(label_text: String, radius: float, pos: Vector3, color: Color, parent: Node3D = null) -> MeshInstance3D:
	var mesh := SphereMesh.new()
	mesh.radius = radius
	mesh.height = radius * 2.0
	mesh.radial_segments = 20
	mesh.rings = 12
	return _add_mesh(label_text, mesh, pos, color, parent)

func _add_cone(label_text: String, radius: float, height: float, pos: Vector3, color: Color, parent: Node3D = null) -> MeshInstance3D:
	var mesh := CylinderMesh.new()
	mesh.top_radius = 0.0
	mesh.bottom_radius = radius
	mesh.height = height
	mesh.radial_segments = 10
	return _add_mesh(label_text, mesh, pos, color, parent)

func _add_tower(pos: Vector3) -> void:
	_add_cylinder("Slottstorn", 2.1, 15.0, pos + Vector3(0, 7.5, 0), Color("#342033"))
	_add_cone("Tornspira", 3.0, 5.0, pos + Vector3(0, 17.5, 0), Color("#7d1735"))

func _make_person(label_text: String, shirt: Color, parent: Node3D, pos: Vector3, child: bool) -> Node3D:
	var person := Node3D.new()
	person.name = label_text
	person.position = pos
	parent.add_child(person)
	_add_cylinder("Kropp", 0.38 if child else 0.48, 1.0, Vector3(0, 0.65, 0), shirt, person)
	_add_sphere("Huvud", 0.4, Vector3(0, 1.45, 0), Color("#f0c49d"), person)
	_add_sphere("Hår", 0.42, Vector3(0, 1.66, 0.03), Color("#b98a4f"), person)
	_add_sphere("Öga", 0.07, Vector3(-0.15, 1.47, 0.35), Color("#24364a"), person)
	_add_sphere("Öga", 0.07, Vector3(0.15, 1.47, 0.35), Color("#24364a"), person)
	return person

func _add_mesh(label_text: String, mesh: Mesh, pos: Vector3, color: Color, parent: Node3D = null, roughness: float = 0.8) -> MeshInstance3D:
	var instance := MeshInstance3D.new()
	instance.name = label_text
	instance.mesh = mesh
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	material.roughness = roughness
	material.metallic = 0.08
	instance.material_override = material
	instance.position = pos
	(parent if parent != null else self).add_child(instance)
	return instance
