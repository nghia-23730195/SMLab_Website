from pathlib import Path
import math,sys,subprocess
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,'.stem-tools')
import imageio_ffmpeg
out=Path('public/stem')
for n,name in [(3,'lang-tru-tam-giac'),(6,'lang-tru-luc-giac')]:
    vertices=[(round(15*math.cos(i*2*math.pi/n),5),round(15*math.sin(i*2*math.pi/n),5),z) for z in [0,20] for i in range(n)]
    faces=[list(range(n,0,-1)),list(range(n+1,2*n+1))]
    for i in range(n):
        a,b=i+1,(i+1)%n+1
        faces.append([a,b,b+n,a+n])
    (out/(name+'.obj')).write_text('# mm\n'+''.join('v %s %s %s\n'%v for v in vertices)+''.join('f '+' '.join(map(str,f))+'\n' for f in faces))
def font(size):
    return ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',size)
fonts=[font(n) for n in [24,44,30]]
for key,title,steps in [
 ('led','Đo chu kỳ nhấp nháy',['Mở NhipDen.ino và chọn bo Arduino Uno.','Nạp chương trình. Quan sát đèn L trên bo.','Đo từ lúc đèn bật đến lần bật tiếp theo.','Đổi halfPeriod từ 500 thành 250 rồi nạp lại.']),
 ('sin','Đọc đồ thị trên ESP32',['Mở SongSin.ino và chọn đúng bo ESP32.','Nạp mã, mở Serial Plotter ở 115200 baud.','Đếm số mẫu giữa hai đỉnh liên tiếp.','100 khoảng × 20 ms ≈ 2 giây mỗi chu kỳ.'])]:
    proc=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x540','-r','12','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',str(out/(key+'.mp4'))],stdin=subprocess.PIPE)
    for frame in range(240):
        t=frame/12
        step=frame//60
        im=Image.new('RGB',(960,540),'#102945')
        d=ImageDraw.Draw(im)
        def label(x,y,text,k=0,color='white'):
            d.text((x,y),text,font=fonts[k],fill=color)
        label(48,32,'SM-LAB    /    THỰC HÀNH STEM                                     0%d   /   04'%(step+1),0,'#72e4d1')
        label(48,85,title,1)
        d.rounded_rectangle((48,162,912,394),18,'#183d60')
        if key=='led':
            half=0.25 if step==3 else 0.5
            on=int(t/half)%2==0
            d.ellipse((120,201,270,351),fill='#ffdb54' if on else '#38516a',outline='white',width=3)
            label(334,218,'BẬT' if on else 'TẮT',2)
            label(334,282,'Chu kỳ = 2 × %d ms = %d ms'%(half*1000,half*2000))
        else:
            for x in range(80,901,100):d.line((x,190,x,368),'#446286')
            d.line((80,278,880,278),'#99afc2')
            d.line([(x,278-78*math.sin(math.pi*((x-80)/200+t))) for x in range(80,881)],'#72e4d1',5)
        label(48,434,steps[step],2)
        d.rectangle((0,532,4*(frame+1),540),'#72e4d1')
        proc.stdin.write(im.tobytes())
    proc.stdin.close()
    assert proc.wait()==0
