// Original vector scenes. All coordinates are illustrative.
function illustration(index, id) {
  const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('')
  const path = (d,c)=>`<path d="${d}" fill="${c}"/>`
  const rect = (x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
  const lime='#c2fa64'
  const box=(x,y,w,h,label)=>`<g class="overlay">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#beff6109" stroke="${lime}" stroke-width="3"/>
    ${rect(x,y-30,label.length*13+20,30,lime)}
    <text x="${x+10}" y="${y-8}" fill="#121b17">${label}</text></g>`
  const sky=rect(0,0,800,480,`url(#sky${id})`)+
    '<circle cx="610" cy="125" r="60" fill="#fff3c3"/>'+
    ['#96aaa0','#658683','#365951','#1c403b'].map((c,j)=>path('M0 380 '+repeat(82,i=>'L'+i*10+' '+(160+j*35+Math.sin(i*.14+j)*32+Math.cos(i*.32+j)*10+Math.sin(i*42)*4))+'V480H0Z',c)).join('')
  const smoke=(x,y,scale,c)=>`<g transform="translate(${x} ${y}) scale(${scale})" filter="url(#blur${id})">${repeat(32,i=>`<circle cx="${-i*5}" cy="${-i*2+Math.sin(i)*9}" r="${12+i*.95}" opacity="${.75-i*.022}" fill="${c}"/>`)}</g>`
  const wheel=x=>`<g transform="translate(${x} 357)">${[34,19,11,5].map((r,i)=>`<circle r="${r}" fill="${['#101819','#82918a','#364243','#b1bab4'][i]}"/>`).join('')}</g>`
  const truck=sky+rect(0,294,800,186,'#424c4a')+rect(0,297,800,6,'#d3d4bf')+
    repeat(6,i=>rect(i*162,425,97,9,'#c9cdc2'))+
    '<ellipse cx="476" cy="386" rx="220" ry="13" fill="#1a2726"/>'+
    rect(270,314,380,40,'#172626')+rect(284,161,243,154,'#c3c7b7')+
    repeat(19,i=>rect(293+i*12,166,5,143,'#9ba89e'))+rect(284,308,243,9,'#65736d')+
    path('M537 211H610L648 272V339H537Z','#f18a42')+
    path('M550 222H603L632 269H550Z','#243e41')+path('M560 224H603L620 252Z','#557776')+
    rect(550,279,19,5,'#653f30')+rect(627,307,21,12,'#ffedb0')+rect(632,332,25,17,'#aab4ad')+
    wheel(331)+wheel(409)+wheel(588)+smoke(264,349,1,'#17201e')+
    box(263,147,410,256,'TRUCK')+box(64,222,192,148,'SMOKE')
  const field=sky+rect(0,284,800,196,'#b4aa65')+
    repeat(30,i=>path(`M${i*40-220} 284l19 0 L${i*96-1040} 480h-60Z`,i%3?'#717c49':'#8e9051'))+
    path('M400 332L412 284L428 315L454 265L471 330Z','#ff9c42')+
    smoke(442,300,1.32,'#e2e4d6')+box(188,140,300,204,'POSSIBLE FIRE')
  const drone=rect(0,0,800,480,'#324e39')+`<g transform="rotate(-24 400 240)">`+
    repeat(48,i=>rect(i%8*140-160,Math.floor(i/8)*150-210,134,143,['#87964f','#536e3d','#8e874f','#385b42','#68814c'][i*7%5]))+
    repeat(150,i=>rect(i*8-200,-250,2,1050,'#143b3033'))+
    rect(-180,238,1200,32,'#c5b792')+rect(522,-300,25,1200,'#c5b792')+
    path('M240 112H457L484 225H220L233 175Z','#cc905b')+rect(573,305,135,96,'#b2784d')+'</g>'+
    box(173,94,300,220,'SOIL')+box(570,168,192,168,'SOIL')
  const chip=rect(0,0,800,480,'#1b3934')+repeat(4,j=>`<g transform="rotate(${90*j} 400 240)">${repeat(13,i=>`<path d="M${304+i*16} 140v-30l${(i-6)*12} -46v-240" stroke="#629079" fill="none" stroke-width="3"/>${rect(301+i*16,112,7,28,'#e0bb74')}`)}</g>`)+
    rect(290,130,220,220,'#101b1a')+rect(306,146,188,188,'#2f4342')+
    '<text x="400" y="252" text-anchor="middle" font-size="36" fill="#faf6e9">RK3588</text>'+box(262,96,276,288,'RKNN')
  return `<svg viewBox="0 0 800 480" role="img" aria-label="原创示意图，非实测画面" font-family="Consolas, monospace" font-size="21" font-weight="bold">
    <defs><linearGradient id="sky${id}" x2="0" y2="1"><stop stop-color="#79a9b7"/><stop offset=".45" stop-color="#f9ddaf"/></linearGradient>
    <filter id="blur${id}"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="noise${id}"><feTurbulence baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter></defs>
    ${[truck,field,drone,chip][index]}
    <rect width="800" height="480" filter="url(#noise${id})" opacity=".14"/>
    ${rect(22,22,175,36,'#101412da')}<text x="35" y="47" fill="#fff">示意图 / 0${index+1}</text></svg>`
}

