export async function optimizeImageFile(file,maxDimension=2400,quality=0.9) {
  if(typeof createImageBitmap!=="function") {
    console.warn("Image optimization is unavailable in this browser; the original image will be uploaded.");
    return file;
  }
  let bitmap;
  try {
    bitmap=await createImageBitmap(file);
  } catch(error) {
    console.warn("Image optimization could not decode this file; the original image will be uploaded.",error);
    return file;
  }
  try {
    const scale=Math.min(1,maxDimension/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext("2d");
    if(!context)throw new Error("Image optimization is unavailable because a 2D canvas could not be created.");
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const optimized=await new Promise((resolve,reject)=>{
      canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("The browser could not encode the optimized image.")),"image/webp",quality);
    });
    canvas.width=0;
    canvas.height=0;
    if(optimized.type!=="image/webp"||optimized.size>=file.size)return file;
    const name=file.name.replace(/\.[^.]+$/,"")+".webp";
    return new File([optimized],name,{type:"image/webp",lastModified:file.lastModified});
  } finally {
    bitmap.close?.();
  }
}
