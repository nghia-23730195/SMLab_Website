import sharp from "sharp";
import {mkdir} from "node:fs/promises";
import {fileURLToPath} from "node:url";

const dir = fileURLToPath(new URL("../public/images/projects/",import.meta.url));
await mkdir(dir,{recursive:true});
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const ink="#102f4c", white="#f6fcff", teal="#0c918d", blue="#1874a9", sun="#ffad3b";
const rect=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const path=(d,c,w=5)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`;
const panel=(x,y,w,h,fill)=>rect(x,y+9,w,h,14,ink)+rect(x,y,w,h,14,fill);
const label=(x,y,t,c=ink,size=18)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" font-weight="bold" letter-spacing="2" fill="${c}">${t}</text>`;
async function render(name,id,title,art,bg,shade){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 800 450">
 <defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.25" fill="${shade}" opacity=".24"/></pattern></defs>
 ${rect(0,0,800,450,0,bg)}${rect(0,0,800,450,0,"url(#grid)")}
 ${rect(32,28,56,32,8,ink)}${label(48,50,id,white)}${label(104,51,title)}
 <ellipse cx="409" cy="378" rx="285" ry="22" fill="${shade}" opacity=".13"/>
 ${art}</svg>`;
 await sharp(Buffer.from(svg)).png({palette:true,quality:96}).toFile(dir+name+".png");
}

// Digital physics lab with an oscilloscope, leads and a light sensor.
await render("physics-lab","01","STEM  /  IoT",
 path("M340 315V365Q340 390 375 390H555Q585 390 585 368V320",ink,8)+
 panel(106,113,388,235,blue)+rect(126,133,264,188,10,ink)+
 repeat(8,i=>path("M"+(147+i*32)+" 144v164","#245271",1.6))+
 repeat(6,i=>path("M136 "+(155+i*28)+"h244","#245271",1.6))+
 path("M138 228 Q168 116 198 228T258 228T318 228T378 228","#70f5c8",6)+
 path("M138 280h35v-34h47v34h48v-34h47v34h58",sun,3)+
 repeat(3,i=>dot(440,161+i*60,22,ink)+dot(440,158+i*60,17,white)+path("M440 "+(158+i*60)+"l7 -9",ink,4))+
 panel(548,306,132,46,teal)+rect(601,234,26,74,4,ink)+
 dot(614,206,55,ink)+dot(614,206,46,white)+dot(614,206,28,sun)+
 repeat(7,i=>{const a=(i-3)*0.45;return path("M"+(614+Math.sin(a)*73)+" "+(206-Math.cos(a)*73)+"l"+Math.sin(a)*19+" "+(-Math.cos(a)*19),sun,7)}),
 "#e5f6fc",blue);

const joint=(x,y)=>dot(x,y,43,ink)+dot(x,y,35,white)+dot(x,y,22,blue)+dot(x,y,9,ink);
const arm=(d)=>path(d,ink,69)+path(d,sun,55)+path(d,"#ffda81",11);
await render("robotics","02","ROBOTICS",
 panel(134,335,228,38,ink)+rect(175,302,148,36,8,blue)+
 arm("M249 303L355 122L554 195")+joint(249,303)+joint(355,122)+joint(554,195)+
 path("M554 195l50 28v33",ink,25)+rect(566,247,76,26,6,blue)+
 path("M572 271l-17 18 16 22M636 271l17 18-16 22",ink,11)+
 rect(577,295,54,48,5,teal)+rect(579,295,50,10,4,"#52c4ba")+
 panel(470,343,247,28,blue)+repeat(6,i=>dot(493+i*40,359,7,white))+
 path("M142 284A108 108 0 0 1 212 200M185 193l27 7-13 25",teal,5),
 "#fff4de","#a67536");

await render("iot-enclosure","03","IoT  /  3D",
 panel(91,144,216,185,blue)+rect(112,166,174,140,10,ink)+
 repeat(4,i=>dot(126+(i%2)*144,181+Math.floor(i/2)*109,6,white))+
 rect(175,311,48,14,3,white)+path("M321 232h26m-10 -10 10 10-10 10",ink,4)+
 panel(361,117,173,218,teal)+repeat(9,i=>dot(377,143+i*20,4,sun)+dot(518,143+i*20,4,sun))+
 repeat(5,i=>path("M396 "+(185+12*i)+"h104M"+(424+i*12)+" 164v106",white,5))+
 rect(407,175,82,83,6,ink)+rect(421,189,54,54,4,"#315574")+dot(431,201,4,white)+
 rect(422,305,52,37,4,ink)+rect(431,312,34,23,4,white)+
 path("M398 147h15v-13h15v13h15v-13h15v13h16v-13h16",sun,5)+
 path("M548 232h26m-10 -10 10 10-10 10",ink,4)+
 panel(590,135,155,194,blue)+repeat(5,i=>rect(622,166+i*15,91,6,3,ink))+
 dot(667,273,13,ink)+dot(667,273,7,"#85ffe2"),
 "#dff5ed",teal);

