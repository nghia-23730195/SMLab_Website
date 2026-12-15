from pathlib import Path
import math,sys,subprocess
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,'.stem-tools')
import imageio_ffmpeg
out=Path('public/stem')
ink='#123655'
blue='#166e9f'
mint='#0c8c7c'
gold='#e98229'
fonts={n:ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf",n) for n in (23,28,36,44)}
for slug,title in [('diem-tua','Bập bênh cân bằng'),('mat-phang-nghieng','Đường dốc thử ma sát'),('cau-vom','Cầu vòm parabol')]:
    ff=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','25','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart',str(out/(slug+'-demo.mp4'))],stdin=subprocess.PIPE)
    for i in range(200):
        t=i/25
        im=Image.new('RGB',(1280,720),'#eff5fa')
        d=ImageDraw.Draw(im)
        def label(x,y,text,n=28,c=ink,anchor='mm'):
            d.text((x,y),text,fill=c,font=fonts[n],anchor=anchor)
        label(70,50,'SM-LAB   /   MÔ PHỎNG HỌC CỤ',23,mint,'lm')
        label(70,112,title,44,ink,'lm')
        d.rounded_rectangle((65,170,1215,577),radius=26,fill='white')
        if slug=='diem-tua':
            d.polygon([(520,525),(632,396),(648,396),(760,525)],fill=blue)
            x=10-5*min(1,max(0,(t-1)/4))
            a=math.radians(10*(x-5)/5)
            def pt(s,h):
                return (640+s*math.cos(a)-h*math.sin(a),396+s*math.sin(a)+h*math.cos(a))
            def rect(lo,hi,u,v,c):
                d.polygon([pt(lo,u),pt(hi,u),pt(hi,v),pt(lo,v)],fill=c)
            rect(-460,460,-20,0,ink)
            for j in range(-15,16):rect(j*30-1,j*30+1,-20,-8,'white')
            for k,count in [(-10,1),(x,2)]:
                for j in range(count):rect(k*30-32,k*30+32,-44-24*j,-22-24*j,gold)
                label(*pt(k*30,-100),f'{count} xu',28)
                label(*pt(k*30,36),f'{abs(k):.1f} cm',28,mint)
            note='Hai đồng xu cách tâm 5 cm cân bằng với một đồng xu cách tâm 10 cm.'
        elif slug=='mat-phang-nghieng':
            d.polygon([(205,522),(1021,182),(1021,536),(205,536)],fill=blue)
            a=math.atan2(5,12)
            dt=max(0,(t%4)-0.8)
            mu=.12 if t<4 else .6
            dist=min(100,4905*max(0,math.sin(a)-mu*math.cos(a))*(dt/8)**2)
            x=205+(100-dist)*6.8*math.cos(a)
            y=522-(100-dist)*6.8*math.sin(a)
            d.polygon([(x+u*math.cos(a)-v*math.sin(a),y-u*math.sin(a)-v*math.cos(a)) for u,v in [(0,0),(95,0),(95,53),(0,53)]],fill=gold)
            label(322,240,'Ma sát nhỏ' if t<4 else 'Ma sát lớn',36)
            label(322,288,'Chuyển động chậm 8 lần',23,mint)
            note='Cùng một góc nghiêng, thay đổi bề mặt tiếp xúc và so sánh quãng trượt.'
        else:
            d.polygon([(160,525)]+[(240+j*40,525-256*j*(20-j)/100) for j in range(21)]+[(1120,525),(1120,205),(160,205)],fill=blue)
            d.line((240,525,1040,525),ink,4)
            j=min(4,int(t/1.6))
            for k in range(j+1):
                x=240+k*200
                h=[0,24,32,24,0][k]
                d.line((x,525,x,525-8*h),gold,6)
                d.ellipse((x-8,517-8*h,x+8,533-8*h),fill=gold)
                label(x,550,str(k*25),23)
                label(x,490-8*h,str(h)+' mm',23,'white')
            note='Đo chiều cao tại 5 vị trí trên nhịp 100 mm. Hai phía có đối xứng không?'
        label(640,638,note,28)
        d.rectangle((70,688,1210,693),fill='#c7dce9')
        d.rectangle((70,688,70+1140*i/199,693),fill=mint)
        ff.stdin.write(im.tobytes())
    ff.stdin.close()
    if ff.wait():raise RuntimeError(slug)

