import bpy, math, sys
from mathutils import Vector
def lin(h): 
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return [(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in v]+[1]
COL=dict(amber='#EBA546',mist='#88B7E1',sage='#A0BCA5',sand='#BEA68E',ivory='#F4EBE2',navy='#2C4186')
def reset(w,h,ow,loc,rot,s=48):
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=s; S.cycles.use_denoising=True; S.render.film_transparent=True; S.render.resolution_x=w; S.render.resolution_y=h; S.view_settings.view_transform='Standard'; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=ow; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=rot; S.collection.objects.link(o); S.camera=o
    W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(1,.97,.93,1); W.node_tree.nodes['Background'].inputs[1].default_value=.55; return S
def light(loc,size,power,col=(1,1,1),tgt=(0,0,0)):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=col; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def mat(name,color=None,img=None,rough=.5,metal=0,spec=.4,bump=0,scale=60):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Specular IOR Level'].default_value=spec
    if color: b.inputs['Base Color'].default_value=color
    if img: n=t.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(img); t.links.new(n.outputs[0],b.inputs['Base Color'])
    if bump: n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=6; k=t.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value=bump; k.inputs['Distance'].default_value=.02; t.links.new(n.outputs[0],k.inputs['Height']); t.links.new(k.outputs[0],b.inputs['Normal'])
    return m
def lathe(prof,name,m,seg=96):
    V=[];F=[];UV=[]; n=len(prof)
    for i in range(seg+1):
        a=2*math.pi*i/seg-math.pi/2-math.pi
        for r,z in prof: V.append((r*math.cos(a),r*math.sin(a),z)); UV.append((i/seg,(z-prof[0][1])/(prof[-1][1]-prof[0][1]+1e-9)))
    for i in range(seg):
        for j in range(n-1): F.append((i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1))
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); u=me.uv_layers.new()
    for l in me.loops: u.data[l.index].uv=UV[l.vertex_index]
    for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new(name,me); me.materials.append(m); bpy.context.scene.collection.objects.link(o); return o
def crayon(c,L=7.6):
    wax=mat('wax'+c,lin(COL[c]),rough=.42,spec=.5,bump=.25,scale=14); sl=mat('sl'+c,img=f'//sl-{c}.png' if False else f'/home/claude/v3art/r3d/sl-{c}.png',rough=.72,spec=.25,bump=.12,scale=90)
    a=lathe([(.0,-.35),(.44,-.35),(.47,-.32),(.47,L),(.47,L+.32),(.455,L+.4),(.40,L+.46),(.36,L+.5),(.155,L+1.62),(.13,L+1.7),(.07,L+1.75),(0,L+1.76)],'w',wax); b=lathe([(.5,0),(.5,L)],'s',sl); s=b.modifiers.new('t','SOLIDIFY'); s.thickness=.02; s.offset=1
    b.parent=a; return a
job=sys.argv[-1]
if job.startswith('cray-'):
    c=job[5:]; S=reset(230,2030,10.4,(0,-20,4.25),(math.pi/2,0,0)); S.render.resolution_x=230; S.render.resolution_y=2030; crayon(c); light((-5,-7,9),4,620,(1,.96,.9),(0,0,5)); light((6,-5,3),5,170,(.85,.92,1),(0,0,4)); light((1.5,-9,6),1,60,(1,1,1),(0,0,6))
elif job=='box':
    S=reset(1500,520,7.5,(0,-20,1.3),(math.pi/2,0,0)); w,h=3.55,2.45
    pts=[(-w,0),(w,0),(w,h)]+[(1.75,h)]+[(1.75*math.cos(a),h-.95*math.sin(a)) for a in [i*math.pi/28 for i in range(1,28)]]+[(-1.75,h),(-w,h)]
    me=bpy.data.meshes.new('b'); me.from_pydata([(x,0,z) for x,z in pts],[],[tuple(range(len(pts)))]); u=me.uv_layers.new()
    for l in me.loops: v=me.vertices[l.vertex_index].co; u.data[l.index].uv=((v.x+w)/(2*w),v.z/h)
    o=bpy.data.objects.new('b',me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat('card',lin(COL['amber']),rough=.8,spec=.2,bump=.18,scale=60)); s=o.modifiers.new('t','SOLIDIFY'); s.thickness=.09; b=o.modifiers.new('v','BEVEL'); b.width=.03; b.segments=3
    light((-5,-7,8),4,620,(1,.96,.9),(0,0,1)); light((6,-5,3),5,170,(.85,.92,1),(0,0,1))
elif job=='rings':
    P=.5; n=4; S=reset(480,330,P*n,(0,0,20),(0,0,0),64); S.render.resolution_x=480; S.render.resolution_y=330 # y up on screen
    pap=mat('p',lin('#FDFAF3'),rough=.9,spec=.1); steel=mat('st',(.62,.64,.68,1),rough=.24,metal=1); dark=mat('d',(.05,.055,.09,1),rough=1)
    for k in range(4):
        bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-3+.0-.012*k,-.02*k)); o=bpy.context.object; o.scale=(20,6.24-.0*k,1); o.data.materials.append(pap)
    for i in range(-8,9):
        x=(i+.5)*P; bpy.ops.mesh.primitive_plane_add(size=1,location=(x,-.24,.003)); o=bpy.context.object; o.scale=(.27,.16,1); o.data.materials.append(dark)
        for dx in(-.062,.062):
            cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.03; cu.bevel_resolution=6; sp=cu.splines.new('NURBS'); q=[(math.cos(a)*.27+.03,math.sin(a)*.25) for a in [math.pi*(-.02)+k*math.pi*1.12/14 for k in range(15)]]; sp.points.add(len(q)-1); 
            for p,(yy,zz) in zip(sp.points,q): p.co=(x+dx,-yy+.02,zz+.02,1)
            sp.use_endpoint_u=True; sp.order_u=4; o=bpy.data.objects.new('c',cu); cu.materials.append(steel); bpy.context.scene.collection.objects.link(o)
    light((-4,5,7),3,520,(1,.96,.9)); light((5,-3,5),5,150,(.85,.92,1)); bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.75
elif job.startswith('lay-'):
    c=job[4:]; S=reset(560,560,9.6,(0,0,30),(0,0,0),56); bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.5)); bpy.context.object.is_shadow_catcher=True
    from mathutils import Matrix
    r={'amber':-.62,'mist':.95,'sage':2.3}[c]; L=5.4; o=crayon(c,L); d=Vector((math.cos(r),math.sin(r),0))*(-(L+1.4)/2)
    o.matrix_world=Matrix.Translation(d)@Matrix.Rotation(r,4,'Z')@Matrix.Rotation(math.pi/2,4,'Y')@Matrix.Rotation(1.0,4,'Z')
    light((-7,8,13),3,1700,(1,.95,.88)); light((8,-5,9),6,300,(.85,.92,1))
elif job=='pencil':
    S=reset(900,100,9.3,(4.35,-20,0),(math.pi/2,0,0)); S.render.resolution_x=900; S.render.resolution_y=100
    from mathutils import Matrix
    body=mat('b',lin(COL['amber']),rough=.3,spec=.6); wood=mat('w',lin('#E9CFA6'),rough=.8,bump=.2,scale=40); lead=mat('l',(.035,.04,.055,1),rough=.45); met=mat('m',(.75,.76,.8,1),rough=.25,metal=1); er=mat('e',lin(COL['mist']),rough=.8)
    R=Matrix.Rotation(math.pi/2,4,'Y')
    for prof,m,seg in(([(0,0),(.05,.06),(.115,.3)],lead,48),([(.115,.3),(.4,1.28)],wood,48),([(.4,1.24),(.4,7.7)],body,6),([(.42,7.6),(.42,8.15)],met,48),([(.38,8.1),(.38,8.5),(.33,8.6),(0,8.62)],er,48)):
        o=lathe(prof,'x',m,seg); 
        if seg==6:
            for p in o.data.polygons: p.use_smooth=False
        o.matrix_world=R@Matrix.Rotation(.26,4,'Z')
    light((1,-7,8),4,520,(1,.96,.9),(4,0,0)); light((8,-6,-2),5,120,(.85,.92,1),(4,0,0))
bpy.context.scene.render.filepath=f'/home/claude/v3art/r3d/{job}.png'; bpy.ops.render.render(write_still=True)
