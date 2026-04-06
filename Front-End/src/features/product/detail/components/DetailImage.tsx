'use client';
import React from 'react';

export default React.memo(function DetailImage({ images }: { images: string[] }) {
  return (
    <div className="w-full overflow-y-auto pr-4 md:w-1/2">
      <div className="flex flex-col gap-4">
        {images.map((url, idx) => (
          <img key={idx} src={url} alt={`product-${idx}`} className="w-full object-cover" />
        ))}
      </div>
    </div>
  );
});
