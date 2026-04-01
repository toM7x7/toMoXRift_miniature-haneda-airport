import { RigidBody } from '@react-three/rapier'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import {
  EntryLogBoard,
  Interactable,
  SpawnPoint,
  TagBoard,
  useInstanceState,
} from '@xrift/world-components'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CatmullRomCurve3,
  Group,
  MathUtils,
  Mesh,
  Object3D,
  Vector3,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export interface WorldProps {
  position?: [number, number, number]
  scale?: number
}

type OperationMode = 'normal' | 'peak' | 'night'

interface AirportOperationState {
  mode: OperationMode
  lastModeChangedAt: number | null
}

const AIRPORT_STATE_KEY = 'miniature-haneda-airport:operation'
const TAG_STATE_KEY = 'miniature-haneda-airport:tags'
const PLATEAU_ASSET_URL = '/plateau/haneda.glb'
const PLATEAU_TRANSFORM = {
  position: [0, 0.03, 0] as [number, number, number],
  rotation: [0, Math.PI, 0] as [number, number, number],
  scale: 0.01,
}

const MODE_CONFIG: Record<
  OperationMode,
  {
    label: string
    speed: number
    planeCount: number
    ambientIntensity: number
    sunIntensity: number
    sky: string
    runwayLightIntensity: number
  }
> = {
  normal: {
    label: 'NORMAL OPS',
    speed: 1,
    planeCount: 2,
    ambientIntensity: 0.45,
    sunIntensity: 1.2,
    sky: '#89B7E6',
    runwayLightIntensity: 1.2,
  },
  peak: {
    label: 'PEAK TRAFFIC',
    speed: 1.28,
    planeCount: 3,
    ambientIntensity: 0.55,
    sunIntensity: 1.4,
    sky: '#9DC4EC',
    runwayLightIntensity: 1.4,
  },
  night: {
    label: 'NIGHT OPS',
    speed: 0.82,
    planeCount: 2,
    ambientIntensity: 0.2,
    sunIntensity: 0.45,
    sky: '#0A1834',
    runwayLightIntensity: 2.8,
  },
}

const TAG_OPTIONS = [
  { id: 'view', label: 'Best View', color: '#3B82F6' },
  { id: 'timing', label: 'Good Timing', color: '#10B981' },
  { id: 'crowded', label: 'Crowded', color: '#F59E0B' },
  { id: 'night', label: 'Night Ops', color: '#A855F7' },
]

function createFlightCurve(index: number): CatmullRomCurve3 {
  const lane = index * 1.35
  return new CatmullRomCurve3(
    [
      new Vector3(-18 - index, 0.7, 11 - lane),
      new Vector3(-6, 0.7, 10 - lane),
      new Vector3(8, 0.7, 6 - lane * 0.65),
      new Vector3(19, 1.1, 1 - lane * 0.4),
      new Vector3(27, 5.8, -3.5 - lane * 0.25),
      new Vector3(7, 8.2, -16 - lane),
      new Vector3(-16, 7.4, -14.8 - lane),
      new Vector3(-28, 5.5, 1 + lane * 0.4),
      new Vector3(-21, 2.1, 8 + lane * 0.5),
      new Vector3(-11, 0.9, 2 + lane * 0.25),
    ],
    true,
    'catmullrom',
    0.12
  )
}

function FlightPlane({
  index,
  mode,
  visible,
}: {
  index: number
  mode: OperationMode
  visible: boolean
}) {
  const groupRef = useRef<Group>(null)
  const targetRef = useRef(new Vector3())
  const curve = useMemo(() => createFlightCurve(index), [index])
  const phase = useMemo(() => index * 0.27, [index])

  useFrame((state) => {
    const group = groupRef.current
    if (!group || !visible) return

    const speed = MODE_CONFIG[mode].speed
    const t = (state.clock.elapsedTime * 0.025 * speed + phase) % 1
    const point = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t).normalize()
    targetRef.current.copy(point).add(tangent)

    group.position.copy(point)
    group.lookAt(targetRef.current)
    group.rotation.z = MathUtils.lerp(group.rotation.z, tangent.y * 0.3, 0.1)
  })

  if (!visible) return null

  return (
    <group ref={groupRef}>
      <mesh castShadow>
        <capsuleGeometry args={[0.18, 1.5, 6, 14]} />
        <meshStandardMaterial color="#f2f5f7" metalness={0.3} roughness={0.45} />
      </mesh>
      <mesh position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <boxGeometry args={[0.06, 2.3, 0.22]} />
        <meshStandardMaterial color="#d0d8df" />
      </mesh>
      <mesh position={[0.72, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <boxGeometry args={[0.04, 0.9, 0.16]} />
        <meshStandardMaterial color="#d0d8df" />
      </mesh>
      <mesh position={[-0.83, 0.12, 0]} castShadow>
        <coneGeometry args={[0.12, 0.42, 10]} />
        <meshStandardMaterial color="#ef4444" emissive="#3f0000" emissiveIntensity={0.25} />
      </mesh>
    </group>
  )
}

function ModeButton({
  id,
  label,
  active,
  color,
  onChange,
  position,
}: {
  id: string
  label: string
  active: boolean
  color: string
  onChange: () => void
  position: [number, number, number]
}) {
  return (
    <group position={position}>
      <Interactable
        id={id}
        interactionText={`Switch to ${label}`}
        onInteract={onChange}
      >
        <mesh castShadow>
          <boxGeometry args={[1.25, 0.24, 0.55]} />
          <meshStandardMaterial
            color={active ? color : '#334155'}
            emissive={active ? color : '#000000'}
            emissiveIntensity={active ? 0.35 : 0}
            metalness={0.2}
            roughness={0.45}
          />
        </mesh>
      </Interactable>
      <Text
        position={[0, 0.01, 0.29]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.12}
        color={active ? '#ffffff' : '#d4d4d8'}
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  )
}

function OperationConsole({
  mode,
  onChangeMode,
  position,
}: {
  mode: OperationMode
  onChangeMode: (next: OperationMode) => void
  position: [number, number, number]
}) {
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh receiveShadow>
          <boxGeometry args={[5.8, 1.2, 2.1]} />
          <meshStandardMaterial color="#0f172a" roughness={0.75} metalness={0.1} />
        </mesh>
      </RigidBody>

      <Text
        position={[0, 0.55, 0.95]}
        rotation={[-Math.PI / 5, 0, 0]}
        fontSize={0.25}
        color="#e2e8f0"
        anchorX="center"
        anchorY="middle"
      >
        TRAFFIC CONTROL
      </Text>
      <Text
        position={[0, 0.27, 0.92]}
        rotation={[-Math.PI / 5, 0, 0]}
        fontSize={0.17}
        color="#93c5fd"
        anchorX="center"
        anchorY="middle"
      >
        ACTIVE: {MODE_CONFIG[mode].label}
      </Text>

      <ModeButton
        id="ops-normal"
        label="NORMAL"
        active={mode === 'normal'}
        color="#16a34a"
        position={[-1.7, 0.72, 0.12]}
        onChange={() => onChangeMode('normal')}
      />
      <ModeButton
        id="ops-peak"
        label="PEAK"
        active={mode === 'peak'}
        color="#f59e0b"
        position={[0, 0.72, 0.12]}
        onChange={() => onChangeMode('peak')}
      />
      <ModeButton
        id="ops-night"
        label="NIGHT"
        active={mode === 'night'}
        color="#6366f1"
        position={[1.7, 0.72, 0.12]}
        onChange={() => onChangeMode('night')}
      />
    </group>
  )
}

function RunwayLights({ mode }: { mode: OperationMode }) {
  const groupRef = useRef<Group>(null)

  useFrame((state) => {
    const group = groupRef.current
    if (!group) return
    const pulse = mode === 'night' ? 0.5 + Math.sin(state.clock.elapsedTime * 3.2) * 0.5 : 1
    const baseIntensity = MODE_CONFIG[mode].runwayLightIntensity * pulse

    for (const child of group.children) {
      if (child instanceof Mesh) {
        const material = child.material
        if ('emissiveIntensity' in material) {
          material.emissiveIntensity = baseIntensity
        }
      }
    }
  })

  const points = useMemo(() => {
    const generated: Array<[number, number, number]> = []
    for (let index = 0; index < 11; index += 1) {
      const x = -25 + index * 5
      generated.push([x, 0.13, -3.3], [x, 0.13, 3.3])
    }
    return generated
  }, [])

  return (
    <group ref={groupRef}>
      {points.map((point, index) => (
        <mesh key={index} position={point}>
          <sphereGeometry args={[0.12, 10, 10]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive={mode === 'night' ? '#a5b4fc' : '#94a3b8'}
            emissiveIntensity={MODE_CONFIG[mode].runwayLightIntensity}
          />
        </mesh>
      ))}
    </group>
  )
}

function PlateauHanedaSeam({ onReadyChange }: { onReadyChange: (ready: boolean) => void }) {
  const [scene, setScene] = useState<Object3D | null>(null)

  useEffect(() => {
    let disposed = false
    const loader = new GLTFLoader()

    loader.load(
      PLATEAU_ASSET_URL,
      (gltf) => {
        if (disposed) return
        gltf.scene.traverse((child) => {
          if (child instanceof Mesh) {
            child.castShadow = false
            child.receiveShadow = true
          }
        })
        setScene(gltf.scene)
        onReadyChange(true)
      },
      undefined,
      () => {
        if (disposed) return
        setScene(null)
        onReadyChange(false)
      }
    )

    return () => {
      disposed = true
    }
  }, [onReadyChange])

  if (!scene) return null

  return (
    <group
      position={PLATEAU_TRANSFORM.position}
      rotation={PLATEAU_TRANSFORM.rotation}
      scale={PLATEAU_TRANSFORM.scale}
    >
      <primitive object={scene} />
    </group>
  )
}

export const World: React.FC<WorldProps> = ({ position = [0, 0, 0], scale = 1 }) => {
  const [opsState, setOpsState] = useInstanceState<AirportOperationState>(AIRPORT_STATE_KEY, {
    mode: 'normal',
    lastModeChangedAt: null,
  })
  const [plateauReady, setPlateauReady] = useState(false)
  const currentMode = opsState.mode
  const modeConfig = MODE_CONFIG[currentMode]

  const setMode = (nextMode: OperationMode) => {
    setOpsState((prev) => {
      if (prev.mode === nextMode) return prev
      return {
        mode: nextMode,
        lastModeChangedAt: Date.now(),
      }
    })
  }

  return (
    <group position={position} scale={scale}>
      <color attach="background" args={[modeConfig.sky]} />
      <fog attach="fog" args={[modeConfig.sky, 48, 175]} />

      <ambientLight intensity={modeConfig.ambientIntensity} />
      <directionalLight
        position={[28, 36, 22]}
        intensity={modeConfig.sunIntensity}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={120}
        shadow-camera-left={-56}
        shadow-camera-right={56}
        shadow-camera-top={56}
        shadow-camera-bottom={-56}
      />
      <hemisphereLight
        args={[
          currentMode === 'night' ? '#1e293b' : '#dbeafe',
          currentMode === 'night' ? '#0b1120' : '#1f2937',
          currentMode === 'night' ? 0.22 : 0.5,
        ]}
      />

      {/* Spawn: giant observation deck */}
      <group position={[0, 3.15, 24]}>
        <SpawnPoint yaw={180} />
      </group>

      {/* Core world collision and deck */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[150, 150]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.95} metalness={0} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 2.2, 24]} receiveShadow castShadow>
          <boxGeometry args={[26, 1, 9]} />
          <meshStandardMaterial color="#111827" roughness={0.75} metalness={0.12} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 1.2, 20.1]} receiveShadow castShadow>
          <boxGeometry args={[26, 1.4, 1]} />
          <meshStandardMaterial color="#374151" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* Runway and taxiway (gameplay layer) */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[56, 0.06, 7.6]} />
          <meshStandardMaterial color="#111827" roughness={0.92} />
        </mesh>
      </RigidBody>
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[51, 0.44]} />
        <meshStandardMaterial color="#e2e8f0" emissive="#cbd5e1" emissiveIntensity={0.1} />
      </mesh>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 0.025, 9.6]} receiveShadow>
          <boxGeometry args={[43, 0.05, 4.2]} />
          <meshStandardMaterial color="#334155" roughness={0.95} />
        </mesh>
      </RigidBody>

      {/* Gameplay-neutral visual shell replacement seam */}
      <group visible={!plateauReady}>
        <mesh position={[-15, 1.25, 16]} castShadow receiveShadow>
          <boxGeometry args={[9, 2.5, 3.4]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
        </mesh>
        <mesh position={[-6, 1.5, 17.4]} castShadow receiveShadow>
          <boxGeometry args={[7, 3, 2.2]} />
          <meshStandardMaterial color="#dbe4ef" roughness={0.6} />
        </mesh>
        <mesh position={[-24, 2.4, 18]} castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.95, 4.8, 12]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.5} metalness={0.15} />
        </mesh>
      </group>
      <PlateauHanedaSeam onReadyChange={setPlateauReady} />

      {/* Aircraft motion visible immediately from spawn */}
      <FlightPlane index={0} mode={currentMode} visible />
      <FlightPlane index={1} mode={currentMode} visible={modeConfig.planeCount >= 2} />
      <FlightPlane index={2} mode={currentMode} visible={modeConfig.planeCount >= 3} />
      <RunwayLights mode={currentMode} />

      {/* Social and operation area */}
      <OperationConsole mode={currentMode} onChangeMode={setMode} position={[-10, 2.45, 22]} />

      <TagBoard
        title="Spotting Notes"
        instanceStateKey={TAG_STATE_KEY}
        tags={TAG_OPTIONS}
        columns={2}
        position={[9.8, 3.2, 22.9]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={1}
      />
      <EntryLogBoard
        position={[9.4, 3.05, 20.7]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={1}
        stateNamespace="miniature-haneda-airport:entry-log"
      />

      {/* Overview hints and PLATEAU seam guide */}
      <Text
        position={[0, 4.55, 20.9]}
        rotation={[0, 0, 0]}
        fontSize={0.62}
        color="#f8fafc"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.03}
        outlineColor="#0f172a"
      >
        MINIATURE HANEDA OPS
      </Text>
      <Text
        position={[0, 3.9, 20.85]}
        fontSize={0.24}
        color="#bfdbfe"
        anchorX="center"
        anchorY="middle"
      >
        Use the control board to switch NORMAL / PEAK / NIGHT
      </Text>
      {!plateauReady && (
        <Text
          position={[-8.6, 3.75, 24.25]}
          rotation={[0, Math.PI / 2, 0]}
          fontSize={0.16}
          color="#fde68a"
          anchorX="left"
          anchorY="middle"
        >
          PLATEAU seam: place asset at /public/plateau/haneda.glb
        </Text>
      )}

      {/* Safety boundary */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 1.6, -30]} castShadow>
          <boxGeometry args={[70, 3.2, 1.6]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[-35, 1.6, 0]} castShadow>
          <boxGeometry args={[1.6, 3.2, 62]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[35, 1.6, 0]} castShadow>
          <boxGeometry args={[1.6, 3.2, 62]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
      </RigidBody>
    </group>
  )
}
