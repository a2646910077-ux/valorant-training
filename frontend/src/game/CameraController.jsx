import { useEffect, useRef, useCallback } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '../context/GameContext';

export const CameraController = () => {
  const { camera, gl, scene } = useThree();
  const { settings } = useGame();
  const yawObject = useRef(new THREE.Object3D());
  const pitchObject = useRef(new THREE.Object3D());
  
  const forward = useRef(new THREE.Vector3(0, 0, -1));
  const right = useRef(new THREE.Vector3(1, 0, 0));
  const tempPos = useRef(new THREE.Vector3());

  useEffect(() => {
    pitchObject.current.add(camera);
    yawObject.current.add(pitchObject.current);
    scene.add(yawObject.current);

    yawObject.current.position.copy(camera.position);
    camera.position.set(0, 0, 0);

    const handleClick = () => {
      if (document.pointerLockElement !== gl.domElement) {
        gl.domElement.requestPointerLock();
      }
    };

    gl.domElement.addEventListener('click', handleClick);

    return () => {
      gl.domElement.removeEventListener('click', handleClick);
      scene.remove(yawObject.current);
      pitchObject.current.remove(camera);
      yawObject.current.remove(pitchObject.current);
    };
  }, [camera, gl, scene]);

  const handleMouseMove = useCallback((e) => {
    if (document.pointerLockElement !== gl.domElement) return;

    const sensitivity = settings.mouseSensitivity || 1;
    const lookSpeed = sensitivity * 0.002;
    const maxDelta = 50;
    
    const deltaX = Math.max(-maxDelta, Math.min(maxDelta, e.movementX));
    const deltaY = Math.max(-maxDelta, Math.min(maxDelta, e.movementY));

    yawObject.current.rotation.y -= deltaX * lookSpeed;
    pitchObject.current.rotation.x += deltaY * lookSpeed;
    pitchObject.current.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitchObject.current.rotation.x));
  }, [gl, settings.mouseSensitivity]);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (document.pointerLockElement !== gl.domElement) return;

      const sensitivity = settings.mouseSensitivity || 1;
      const moveSpeed = sensitivity * 0.05;

      forward.current.set(0, 0, -1).applyQuaternion(yawObject.current.quaternion);
      right.current.set(1, 0, 0).applyQuaternion(yawObject.current.quaternion);

      switch (e.code) {
        case 'KeyW':
          tempPos.current.copy(forward.current).multiplyScalar(moveSpeed);
          yawObject.current.position.add(tempPos.current);
          break;
        case 'KeyS':
          tempPos.current.copy(forward.current).multiplyScalar(moveSpeed);
          yawObject.current.position.sub(tempPos.current);
          break;
        case 'KeyA':
          tempPos.current.copy(right.current).multiplyScalar(moveSpeed);
          yawObject.current.position.sub(tempPos.current);
          break;
        case 'KeyD':
          tempPos.current.copy(right.current).multiplyScalar(moveSpeed);
          yawObject.current.position.add(tempPos.current);
          break;
        case 'Space':
          yawObject.current.position.y += moveSpeed;
          break;
        case 'ShiftLeft':
          yawObject.current.position.y -= moveSpeed;
          break;
        default:
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [gl, settings.mouseSensitivity]);

  return null;
};