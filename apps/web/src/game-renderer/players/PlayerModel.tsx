import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { PLAYER_COLORS } from "@maze/shared";
import { walkBob } from "./PlayerAnimations";

type Props = {
  x: number;
  y: number;
  direction: number;
  colorIndex: number;
  alive: boolean;
  name: string;
  moving: boolean;
};

export function PlayerModel({ x, y, direction, colorIndex, alive, moving }: Props) {
  const group = useRef<Group>(null);
  const color = PLAYER_COLORS[colorIndex] ?? PLAYER_COLORS[0];

  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.position.set(x, walkBob(clock.elapsedTime, moving && alive), y);
    group.current.rotation.y = -direction + Math.PI / 2;
    group.current.visible = true;
    group.current.scale.setScalar(alive ? 1 : 0.7);
  });

  return (
    <group ref={group}>
      <mesh castShadow position={[0, 0.38, 0]}>
        <capsuleGeometry args={[0.22, 0.28, 6, 10]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0, 0.78, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color="#f3e9ff" />
      </mesh>
      <mesh position={[-0.07, 0.8, 0.16]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color="#1a1230" />
      </mesh>
      <mesh position={[0.07, 0.8, 0.16]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color="#1a1230" />
      </mesh>
    </group>
  );
}
