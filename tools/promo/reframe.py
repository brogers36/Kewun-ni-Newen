"""Dec 11: the second trailer (fewer spoilers) reframed for vertical (1080x1920) and square (1080x1080) feeds: a static frame with the
woven bands, logo, tagline and where to play, the trailer in the middle. ffmpeg overlays it (the video is not re-drawn)."""
import subprocess, sys
from PIL import Image
sys.argv=['x','/dev/null']
import learn as Lm
def card(Wd, Hd, vy, items, lg):
    img = Image.new('RGB', (Wd, Hd), Lm.BG).convert('RGBA'); Lm.band(img, 40 if Hd < 1500 else 70) if False else None
    from PIL import ImageDraw
    d = ImageDraw.Draw(img); vh = round(Wd * 9 / 16)
    for k in range(200):
        a = int(40 * (1 - k / 200)); d.rectangle([0, vy - k, Wd, vy + vh + k], outline=(Lm.BG[0] + a // 2, Lm.BG[1] + a // 5, Lm.BG[2] + a // 2))
    Lm.W = Wd
    Lm.band(img, 40 if Hd < 1500 else 70); Lm.band(img, Hd - (66 if Hd < 1500 else 96))
    Lm.logo(img, Wd / 2, lg[0], lg[1])
    Lm.text(img, items)
    d = ImageDraw.Draw(img); d.rectangle([0, vy, Wd, vy + vh], fill=(0, 0, 0, 0))
    return img
F, GOLD, CREAM, BLUE = Lm.F, Lm.GOLD, Lm.CREAM, Lm.BLUE
V = card(1080, 1920, 656, [((540, 470), 'Un RPG para aprender\nmapudungun', F(54), CREAM, 1, 'mm'),
                           ((540, 1400), 'Gratis · sin anuncios', F(58), GOLD, 1, 'mm'), ((540, 1490), 'navegador · Android · iPhone', F(44), CREAM, 1, 'mm'),
                           ((540, 1640), 'brogers36.github.io\n/Kewun-ni-Newen', F(48), BLUE, 1, 'mm')], (300, 5))
V.save('frame_v.png')
S = card(1080, 1080, 236, [((540, 190), 'Un RPG para aprender mapudungun', F(40), CREAM, 1, 'mm'),
                           ((540, 900), 'Gratis · navegador · Android · iPhone', F(36), GOLD, 1, 'mm'), ((540, 960), 'brogers36.github.io/Kewun-ni-Newen', F(36), BLUE, 1, 'mm')], (540, 120, ) if False else (120, 3))
S.save('frame_s.png')
src = '/home/claude/trailer2/trailer.mp4'
for fr, out, y in (('frame_v.png', 'Kewun_Newen_trailer_vertical.mp4', 656), ('frame_s.png', 'Kewun_Newen_trailer_cuadrado.mp4', 236)):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-i', fr, '-i', src, '-filter_complex',
                    '[1:v]scale=1080:608:flags=lanczos[v];[0:v][v]overlay=0:%d:shortest=1,format=yuv420p[o]' % y, '-map', '[o]', '-map', '1:a',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-c:a', 'copy', '-movflags', '+faststart', out], check=True)
print('ok')
