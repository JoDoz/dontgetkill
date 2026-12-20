import { useFrame, useThree } from "@react-three/fiber";
import { mazeWorldSize } from "@maze/shared";

type Props = {
  x: number;
  y: number;
};

export function GameCamera({ x, y }: Props) {
  const { camera } = useThree();
  const size = mazeWorldSize();

  useFrame(() => {
    const targetX = x;
    const targetZ = y;
    camera.position.x += (targetX - camera.position.x) * 0.08;
    camera.position.z += (targetZ + 7.6 - camera.position.z) * 0.08;
    camera.position.y += (11.4 - camera.position.y) * 0.08;
    camera.lookAt(targetX, 0.4, targetZ);
    camera.position.x = Math.max(-2, Math.min(size.width + 2, camera.position.x));
  });

  return null;
}
