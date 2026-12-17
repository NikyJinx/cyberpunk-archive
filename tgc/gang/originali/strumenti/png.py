import zlib,struct,numpy as np
def png(f,a):
    a=np.clip(a,0,255).astype(np.uint8)
    if a.ndim==2:a=np.dstack([a]*3)
    h,w,c=a.shape;r=np.zeros((h,1+w*c),np.uint8);r[:,1:]=a.reshape(h,-1)
    k=lambda t,d:struct.pack(">I",len(d))+t+d+struct.pack(">I",zlib.crc32(t+d))
    open(f,"wb").write(b"\x89PNG\r\n\x1a\n"+k(b"IHDR",struct.pack(">2I5B",w,h,8,6 if c==4 else 2,0,0,0))+k(b"IDAT",zlib.compress(r.tobytes(),3))+k(b"IEND",b""))
