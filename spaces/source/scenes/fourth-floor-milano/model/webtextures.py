"""Produce smaller texture maps for the WebGL model. Requires Pillow."""
import json, struct, sys
from io import BytesIO
from PIL import Image

raw = sys.stdin.buffer.read()
size = struct.unpack_from('<I', raw, 12)[0]
scene = json.loads(raw[20:20+size])
data = raw[28+size:]
images = {i['bufferView']:i for i in scene['images']}
stream = bytearray()
for index, view in enumerate(scene['bufferViews']):
    start = view.get('byteOffset', 0)
    segment = data[start:start+view['byteLength']]
    if index in images:
        image = Image.open(BytesIO(segment))
        name = images[index].get('name','').lower()
        limit = 1024 if 'oak' in name else 768 if 'limestone' in name else 512
        limit = max(limit, min(1024, images[index].get('extras',{}).get('tourSize',0)))
        image.thumbnail((limit,limit), Image.Resampling.LANCZOS)
        encoded = BytesIO()
        image.convert('RGB').save(encoded,format='JPEG',quality=91 if 'nor' in name else 88,subsampling=0,optimize=True)
        segment = encoded.getvalue()
        images[index]['mimeType'] = 'image/jpeg'
    view.update(byteOffset=len(stream),byteLength=len(segment))
    stream.extend(segment)
    stream.extend(bytes(-len(stream)%4))
scene['buffers'][0]['byteLength'] = len(stream)
meta = json.dumps(scene,separators=(',',':')).encode()
meta += b' '*(-len(meta)%4)
out = sys.stdout.buffer
out.write(struct.pack('<4sIII4s',b'glTF',2,28+len(meta)+len(stream),len(meta),b'JSON'))
out.write(meta)
out.write(struct.pack('<I4s',len(stream),b'BIN\0'))
out.write(stream)
