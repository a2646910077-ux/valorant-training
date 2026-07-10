import { useMemo } from 'react';

const ROOM_SIZE = 20;

export const TrainingRange = () => {
  const gridLines = useMemo(() => {
    const lines = [];
    const step = 4;
    for (let i = -ROOM_SIZE / 2 + step; i < ROOM_SIZE / 2; i += step) {
      lines.push(
        <mesh key={"h-" + i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, i]}>
          <planeGeometry args={[ROOM_SIZE, 0.05]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.3} />
        </mesh>,
        <mesh key={"v-" + i} rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[i, 0.01, 0]}>
          <planeGeometry args={[ROOM_SIZE, 0.05]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.3} />
        </mesh>
      );
    }
    return lines;
  }, []);

  const wallGridLines = useMemo(() => {
    const lines = [];
    const step = 4;
    const half = ROOM_SIZE / 2;
    
    for (let i = -half + step; i < half; i += step) {
      lines.push(
        <mesh key={"wall-back-h-" + i} position={[0, i, -half + 0.01]}>
          <planeGeometry args={[ROOM_SIZE, 0.05]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.2} />
        </mesh>,
        <mesh key={"wall-back-v-" + i} rotation={[0, 0, Math.PI / 2]} position={[i, 0, -half + 0.01]}>
          <planeGeometry args={[ROOM_SIZE, 0.05]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.2} />
        </mesh>,
        <mesh key={"wall-front-h-" + i} position={[0, i, half - 0.01]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[ROOM_SIZE, 0.05]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.2} />
        </mesh>,
        <mesh key={"wall-front-v-" + i} rotation={[0, Math.PI, Math.PI / 2]} position={[i, 0, half - 0.01]}>
          <planeGeometry args={[ROOM_SIZE, 0.05]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.2} />
        </mesh>,
        <mesh key={"wall-left-h-" + i} rotation={[0, Math.PI / 2, 0]} position={[-half + 0.01, i, 0]}>
          <planeGeometry args={[ROOM_SIZE, 0.05]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.2} />
        </mesh>,
        <mesh key={"wall-left-v-" + i} rotation={[-Math.PI / 2, Math.PI / 2, 0]} position={[-half + 0.01, 0, i]}>
          <planeGeometry args={[ROOM_SIZE, 0.05]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.2} />
        </mesh>,
        <mesh key={"wall-right-h-" + i} rotation={[0, -Math.PI / 2, 0]} position={[half - 0.01, i, 0]}>
          <planeGeometry args={[ROOM_SIZE, 0.05]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.2} />
        </mesh>,
        <mesh key={"wall-right-v-" + i} rotation={[-Math.PI / 2, -Math.PI / 2, 0]} position={[half - 0.01, 0, i]}>
          <planeGeometry args={[ROOM_SIZE, 0.05]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.2} />
        </mesh>
      );
    }
    return lines;
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshBasicMaterial color="#FFFFFF" side={2} />
      </mesh>
      
      {gridLines}

      <mesh position={[0, ROOM_SIZE / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshBasicMaterial color="#FFFFFF" side={2} />
      </mesh>

      <mesh position={[0, 0, -ROOM_SIZE / 2]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshBasicMaterial color="#FFFFFF" side={2} />
      </mesh>

      <mesh position={[0, 0, ROOM_SIZE / 2]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshBasicMaterial color="#FFFFFF" side={2} />
      </mesh>

      <mesh position={[-ROOM_SIZE / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshBasicMaterial color="#FFFFFF" side={2} />
      </mesh>

      <mesh position={[ROOM_SIZE / 2, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshBasicMaterial color="#FFFFFF" side={2} />
      </mesh>

      {wallGridLines}

      <ambientLight intensity={1} />
    </group>
  );
};