#target photoshop
app.displayDialogs = DialogModes.NO;
function c(r,g,b){var x=new SolidColor();x.rgb.red=r;x.rgb.green=g;x.rgb.blue=b;return x;}
function hex(s){return c(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16));}
function findByName(container,name){
  for(var i=0;i<container.layers.length;i++){
    var l=container.layers[i];
    if(l.name===name) return l;
    if(l.typename==='LayerSet'){var r=findByName(l,name);if(r)return r;}
  }
  return null;
}
function grp(doc,name,pos){var g=doc.layerSets.add();g.name=name;if(pos===0)g.move(doc,ElementPlacement.PLACEATBEGINNING);return g;}
function roundedRectSelection(doc,x,y,w,h,r){
  var pts=[];
  function arc(cx,cy,a0,a1){for(var i=0;i<=6;i++){var a=a0+(a1-a0)*i/6;pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}}
  arc(x+r,y+r,Math.PI,Math.PI*1.5);
  arc(x+w-r,y+r,Math.PI*1.5,Math.PI*2);
  arc(x+w-r,y+h-r,0,Math.PI*0.5);
  arc(x+r,y+h-r,Math.PI*0.5,Math.PI);
  doc.selection.select(pts,SelectionType.REPLACE,0,false);
}
function setEffects(frameColor,frameSize,frameOpacity,shadowColor,shadowOpacity,shadowDist,shadowBlur){
  var ref=new ActionReference();
  ref.putEnumerated(charIDToTypeID('Lyr '),charIDToTypeID('Ordn'),charIDToTypeID('Trgt'));
  var d=new ActionDescriptor(); d.putReference(charIDToTypeID('null'),ref);
  var fx=new ActionDescriptor(); fx.putBoolean(stringIDToTypeID('masterFXSwitch'),true);
  if(frameSize>0){
    var fr=new ActionDescriptor();
    fr.putBoolean(stringIDToTypeID('enabled'),true);
    fr.putEnumerated(stringIDToTypeID('style'),stringIDToTypeID('frameStyle'),stringIDToTypeID('outsetFrame'));
    fr.putEnumerated(stringIDToTypeID('paintType'),stringIDToTypeID('frameFill'),stringIDToTypeID('solidColor'));
    fr.putEnumerated(stringIDToTypeID('mode'),stringIDToTypeID('blendMode'),stringIDToTypeID('normal'));
    fr.putUnitDouble(stringIDToTypeID('opacity'),stringIDToTypeID('percentUnit'),frameOpacity);
    fr.putUnitDouble(stringIDToTypeID('size'),stringIDToTypeID('pixelsUnit'),frameSize);
    var fc=new ActionDescriptor();
    fc.putDouble(charIDToTypeID('Rd  '),frameColor.rgb.red);
    fc.putDouble(charIDToTypeID('Grn '),frameColor.rgb.green);
    fc.putDouble(charIDToTypeID('Bl  '),frameColor.rgb.blue);
    fr.putObject(stringIDToTypeID('color'),stringIDToTypeID('RGBColor'),fc);
    fx.putObject(stringIDToTypeID('frameFX'),stringIDToTypeID('frameFX'),fr);
  }
  if(shadowOpacity>0){
    var sh=new ActionDescriptor();
    sh.putBoolean(stringIDToTypeID('enabled'),true);
    sh.putEnumerated(stringIDToTypeID('mode'),stringIDToTypeID('blendMode'),stringIDToTypeID('multiply'));
    var sc=new ActionDescriptor();
    sc.putDouble(charIDToTypeID('Rd  '),shadowColor.rgb.red);
    sc.putDouble(charIDToTypeID('Grn '),shadowColor.rgb.green);
    sc.putDouble(charIDToTypeID('Bl  '),shadowColor.rgb.blue);
    sh.putObject(stringIDToTypeID('color'),stringIDToTypeID('RGBColor'),sc);
    sh.putUnitDouble(stringIDToTypeID('opacity'),stringIDToTypeID('percentUnit'),shadowOpacity);
    sh.putBoolean(stringIDToTypeID('useGlobalAngle'),false);
    sh.putUnitDouble(stringIDToTypeID('localLightingAngle'),stringIDToTypeID('angleUnit'),120);
    sh.putUnitDouble(stringIDToTypeID('distance'),stringIDToTypeID('pixelsUnit'),shadowDist);
    sh.putUnitDouble(stringIDToTypeID('chokeMatte'),stringIDToTypeID('pixelsUnit'),0);
    sh.putUnitDouble(stringIDToTypeID('blur'),stringIDToTypeID('pixelsUnit'),shadowBlur);
    sh.putUnitDouble(stringIDToTypeID('noise'),stringIDToTypeID('percentUnit'),0);
    fx.putObject(stringIDToTypeID('dropShadow'),stringIDToTypeID('dropShadow'),sh);
  }
  d.putObject(stringIDToTypeID('to'),stringIDToTypeID('layerEffects'),fx);
  executeAction(stringIDToTypeID('set'),d,DialogModes.NO);
}
function placeAsset(doc,group,name,path,x,y,w,h,opacity,blend){
  var p=new ActionDescriptor();
  p.putPath(charIDToTypeID('null'),new File(path));
  p.putEnumerated(charIDToTypeID('FTcs'),charIDToTypeID('QCSt'),charIDToTypeID('Qcsa'));
  executeAction(charIDToTypeID('Plc '),p,DialogModes.NO);
  var l=doc.activeLayer; l.name=name;
  var b=l.bounds, cw=b[2].as('px')-b[0].as('px'), ch=b[3].as('px')-b[1].as('px');
  l.resize(w/cw*100,h/ch*100,AnchorPosition.TOPLEFT);
  b=l.bounds; l.translate(x-b[0].as('px'),y-b[1].as('px'));
  l.move(group,ElementPlacement.INSIDE);
  l.opacity=opacity; if(blend) l.blendMode=blend;
  return l;
}
function addText(doc,group,name,content,x,y,font,size,color,align,tracking,frameCol,frameSize,shCol,shOp){
  var l=doc.artLayers.add(); l.kind=LayerKind.TEXT; l.name=name;
  l.textItem.kind=TextType.POINTTEXT;
  l.textItem.contents=content; l.textItem.font=font;
  l.textItem.size=size; l.textItem.color=color;
  l.textItem.justification=align;
  if(tracking) l.textItem.tracking=tracking;
  l.textItem.position=[x,y];
  l.move(group,ElementPlacement.INSIDE);
  doc.activeLayer=l;
  setEffects(frameCol||null,frameSize||0,100,shCol||null,shOp||0,2,5);
  return l;
}
function fitTextToWidth(l,maxW,minSize){
  minSize=minSize||8; // pt，未传时默认不低于 8pt
  var sz=l.textItem.size.as('pt'), guard=0;
  while((l.bounds[2].as('px')-l.bounds[0].as('px'))>maxW && sz>minSize && guard<20){
    sz=sz*0.94; l.textItem.size=sz; guard++;
  }
  return l;
}
