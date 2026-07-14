import { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const createCircleTexture = (color) => {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  
  ctx.clearRect(0, 0, 128, 128);
  
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 60);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.8, color);
  gradient.addColorStop(1, 'transparent');
  
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
};

export const SageTarget = ({ position, targetId, isMoving, onMount }) => {
  const targetRef = useRef();
  const [isHit, setIsHit] = useState(false);
  const basePosition = position;
  
  const circleTexture = useMemo(() => createCircleTexture('#00BFFF'), []);

  useEffect(() => {
    if (targetRef.current && targetId) {
      targetRef.current.userData.targetId = targetId;
      targetRef.current.userData.isTarget = true;
      
      if (onMount) {
        return onMount(targetId, targetRef.current);
      }
    }
  }, [targetId, onMount]);

  useFrame((state) => {
    if (targetRef.current && isMoving) {
      targetRef.current.position.x = basePosition[0] + Math.sin(state.clock.elapsedTime * 1.0) * 3;
      targetRef.current.position.y = basePosition[1];
      targetRef.current.position.z = basePosition[2];
    }
  });

  return (
    <sprite 
      ref={targetRef}
      position={position}
      scale={[0.6, 0.6, 1]}
    >
      <spriteMaterial 
        map={circleTexture}
        transparent
        opacity={isHit ? 0.5 : 1}
      />
    </sprite>
  );
};