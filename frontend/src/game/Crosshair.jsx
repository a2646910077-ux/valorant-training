import { useState, useEffect } from 'react';

export const Crosshair = ({ hit }) => {
  const [isHit, setIsHit] = useState(false);

  useEffect(() => {
    if (hit) {
      setIsHit(true);
      const timer = setTimeout(() => setIsHit(false), 300);
      return () => clearTimeout(timer);
    }
  }, [hit]);

  return (
    <div className='crosshair'>
      <div className='relative'>
        <div className='absolute w-1 h-1 bg-white rounded-full top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2' />
      </div>
    </div>
  );
};
