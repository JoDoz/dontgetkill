export function Lighting() {
  return (
    <>
      <color attach="background" args={["#070b1a"]} />
      <fog attach="fog" args={["#070b1a", 10, 28]} />
      <ambientLight intensity={0.45} color="#9aa7ff" />
      <directionalLight
        castShadow
        position={[8, 16, 6]}
        intensity={1.15}
        color="#d7ddff"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <hemisphereLight args={["#6f7dff", "#120c24", 0.35]} />
    </>
  );
}
