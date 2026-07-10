import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useThree } from '@react-three/fiber';

export const Target = ({ position, onHit, isMoving = false, speed = 0.02 }) => {
  const meshRef = useRef();
  const [isVisible, setIsVisible] = useState(true);
  const [hitFlash, setHitFlash] = useState(false);
  const { scene } = useThree();
  const originalY = position.y;
  const directionRef = useRef(1);

  useEffect(() => {
    setIsVisible(true);
    setHitFlash(false);
  }, [position]);

  const handleClick = (e) => {
    e.stopPropagation();
    if (!isVisible || hitFlash) return;
    
    setHitFlash(true);
    setTimeout(() => {
      setIsVisible(false);
      onHit();
    }, 150);
  };

  useFrame(() => {
    if (meshRef.current && isVisible) {
      if (isMoving) {
        meshRef.current.position.y += speed * directionRef.current;
        if (meshRef.current.position.y > originalY + 1.5 || meshRef.current.position.y < originalY) {
          directionRef.current *= -1;
        }
      }
      meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <mesh 
      ref={meshRef} 
      position={position} 
      onClick={handleClick}
      visible={isVisible}
    >
      <cylinderGeometry args={[0.3, 0.3, 0.05, 32]} />
      <meshStandardMaterial 
        color={hitFlash ? '#ffffff' : '#FF4655'} 
        emissive={hitFlash ? '#FF4655' : '#FF0000'}
        emissiveIntensity={hitFlash ? 2 : 0.5}
      />
      <mesh position={[0, 0, 0.03]}>
        <circleGeometry args={[0.25, 32]} />
        <meshStandardMaterial color="#0F1923" />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <circleGeometry args={[0.1, 32]} />
        <meshStandardMaterial color="#FF4655" />
      </mesh>
    </mesh>
  );
};
