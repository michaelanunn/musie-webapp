export const avatarJpeg = async (file: File): Promise<Blob> => {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Choose a JPG, PNG or WebP picture.');
  if (file.size > 10*1024*1024) throw new Error('Choose a picture smaller than 10 MB.');
  const image = await createImageBitmap(file);
  try {
    const canvas=document.createElement('canvas'); canvas.width=512;canvas.height=512;
    const context=canvas.getContext('2d'); if(!context)throw new Error('Could not prepare this picture.');
    const size=Math.min(image.width,image.height);
    context.fillStyle='#ffffff';context.fillRect(0,0,512,512);
    context.drawImage(image,(image.width-size)/2,(image.height-size)/2,size,size,0,0,512,512);
    return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Could not prepare this picture.')),'image/jpeg',0.85));
  } finally { image.close(); }
};
