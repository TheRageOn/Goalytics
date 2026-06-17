'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useScrollProgress } from '@/hooks/useScrollProgress'

/* ─────────────────────────────────────────────────────────────────
   Camera keyframes — dramatic cinematic movements
   ───────────────────────────────────────────────────────────────── */
const KEYFRAMES = [
  { 
    pos: [0, 180, 400],    
    look: [0, 0, 0],
    lightIntensity: 2.5,
    particleSpeed: 0.00008
  },
  { 
    pos: [-200, 60, 200],  
    look: [150, 30, 0],
    lightIntensity: 3.5,
    particleSpeed: 0.00012
  },
  { 
    pos: [180, 80, -150],    
    look: [-100, 20, -200],
    lightIntensity: 4.0,
    particleSpeed: 0.00015
  },
  { 
    pos: [50, 120, -280], 
    look: [0, 0, -350],
    lightIntensity: 3.0,
    particleSpeed: 0.0001
  },
]

export default function StadiumCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scrollRef = useRef(0)
  const progress = useScrollProgress()

  // keep scroll in a ref so the animation loop can read it without re-renders
  useEffect(() => { scrollRef.current = progress }, [progress])

  useEffect(() => {
    if (typeof window === 'undefined' || !canvasRef.current) return

    /* ── Renderer ─────────────────────────────────────────────── */
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
    })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x0A0906, 1)

    /* ── Scene & Camera ───────────────────────────────────────── */
    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(0x0A0906, 450, 1400)

    const camera = new THREE.PerspectiveCamera(
      50, window.innerWidth / window.innerHeight, 1, 2000
    )
    camera.position.set(0, 180, 400)
    camera.lookAt(0, 0, 0)

    /* ── Lights & Stadium Poles ─────────────────────────────────── */
    const ambient = new THREE.AmbientLight(0x0A0906, 0.3)
    scene.add(ambient)

    // Add dramatic directional light from above
    const mainLight = new THREE.DirectionalLight(0xC9A84C, 0.8)
    mainLight.position.set(0, 300, 100)
    scene.add(mainLight)

    const corners = [
      { x: -500, z: -300 },
      { x: 500, z: -300 },
      { x: -500, z: 300 },
      { x: 500, z: 300 }
    ]

    const pointLights: THREE.PointLight[] = []
    const poleGeom = new THREE.BoxGeometry(4, 120, 4)
    const headGeom = new THREE.BoxGeometry(25, 10, 10)
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x2E2B26, metalness: 0.6, roughness: 0.4 })

    corners.forEach(pos => {
      // Light Pole
      const pole = new THREE.Mesh(poleGeom, ironMat)
      pole.position.set(pos.x, 60, pos.z)
      pole.castShadow = true
      scene.add(pole)

      // Floodlight Head
      const head = new THREE.Mesh(headGeom, ironMat)
      const armDir = pos.x > 0 ? -1 : 1
      head.position.set(pos.x + (15 * armDir), 120, pos.z)
      scene.add(head)

      // Primary Light Source
      const light = new THREE.PointLight(0xC9A84C, 3.5, 900, 1.3)
      light.position.set(pos.x + (20 * armDir), 120, pos.z)
      scene.add(light)
      pointLights.push(light)

      // Add secondary warm glow
      const warmGlow = new THREE.PointLight(0xFF8C00, 1.5, 400, 2)
      warmGlow.position.set(pos.x + (20 * armDir), 118, pos.z)
      scene.add(warmGlow)
    })

    /* ── Pitch ────────────────────────────────────────────────── */
    const pitchGeo = new THREE.PlaneGeometry(1000, 600)
    const pitchMat = new THREE.MeshStandardMaterial({
      color: 0x2A4A2A,
      roughness: 0.85,
      metalness: 0.15,
      emissive: 0x0A1A0A,
      emissiveIntensity: 0.1,
    })
    const pitch = new THREE.Mesh(pitchGeo, pitchMat)
    pitch.rotation.x = -Math.PI / 2
    pitch.receiveShadow = true
    scene.add(pitch)

    /* ── Pitch Markings ───────────────────────────────────────── */
    const lineY = 0.1
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xEDE8DF,
      transparent: true,
      opacity: 0.6,
    })

    // helper: push a line segment
    const lineVerts: number[] = []
    function seg(x1: number, z1: number, x2: number, z2: number) {
      lineVerts.push(x1, lineY, z1, x2, lineY, z2)
    }

    // Halfway line
    seg(0, -300, 0, 300)

    // Centre circle
    const circleR = 70
    for (let i = 0; i < 64; i++) {
      const a1 = (i / 64) * Math.PI * 2
      const a2 = ((i + 1) / 64) * Math.PI * 2
      seg(
        Math.cos(a1) * circleR, Math.sin(a1) * circleR,
        Math.cos(a2) * circleR, Math.sin(a2) * circleR
      )
    }

    // Penalty boxes
    // Left penalty box
    seg(-500, -140, -280, -140)
    seg(-280, -140, -280, 140)
    seg(-280, 140, -500, 140)
    // Right penalty box
    seg(500, -140, 280, -140)
    seg(280, -140, 280, 140)
    seg(280, 140, 500, 140)

    // 6-yard boxes
    seg(-500, -50, -425, -50)
    seg(-425, -50, -425, 50)
    seg(-425, 50, -500, 50)
    seg(500, -50, 425, -50)
    seg(425, -50, 425, 50)
    seg(425, 50, 500, 50)
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3))
    const lines = new THREE.LineSegments(lineGeo, lineMat)
    scene.add(lines)

    /* ── Particles (dust field) ───────────────────────────────── */
    const PARTICLE_COUNT = 1200
    const particlePositions = new Float32Array(PARTICLE_COUNT * 3)
    const particleVelocities = new Float32Array(PARTICLE_COUNT * 3)
    
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particlePositions[i * 3]     = (Math.random() - 0.5) * 800  // x: -400..400
      particlePositions[i * 3 + 1] = 2 + Math.random() * 120      // y: 2..122
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 600  // z: -300..300
      
      // Random velocities for organic movement
      particleVelocities[i * 3]     = (Math.random() - 0.5) * 0.02
      particleVelocities[i * 3 + 1] = (Math.random() - 0.5) * 0.01
      particleVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02
    }
    
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.Float32BufferAttribute(particlePositions, 3))
    const particleMat = new THREE.PointsMaterial({
      color: 0xC9A84C,
      size: 1.5,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const dustField = new THREE.Points(particleGeo, particleMat)
    scene.add(dustField)

    /* ── Camera lerp state ────────────────────────────────────── */
    const currentPos = new THREE.Vector3(0, 180, 400)
    const currentLook = new THREE.Vector3(0, 0, 0)
    const targetPos = new THREE.Vector3()
    const targetLook = new THREE.Vector3()
    let targetLightIntensity = 2.5
    let currentLightIntensity = 2.5
    let targetParticleSpeed = 0.00008
    let currentParticleSpeed = 0.00008

    function updateCamera() {
      let p = scrollRef.current
      if (typeof p !== 'number' || Number.isNaN(p)) {
        p = 0
      }
      p = Math.max(0, Math.min(1, p))

      const totalSegments = KEYFRAMES.length - 1
      const rawIndex = p * totalSegments
      const i = Math.min(Math.floor(rawIndex), totalSegments - 1)
      const t = rawIndex - i

      const kA = KEYFRAMES[i]
      const kB = KEYFRAMES[Math.min(i + 1, KEYFRAMES.length - 1)]

      if (!kA || !kB) return

      // Smooth easing for camera movement
      const easeT = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t

      targetPos.set(
        kA.pos[0] + (kB.pos[0] - kA.pos[0]) * easeT,
        kA.pos[1] + (kB.pos[1] - kA.pos[1]) * easeT,
        kA.pos[2] + (kB.pos[2] - kA.pos[2]) * easeT,
      )
      targetLook.set(
        kA.look[0] + (kB.look[0] - kA.look[0]) * easeT,
        kA.look[1] + (kB.look[1] - kA.look[1]) * easeT,
        kA.look[2] + (kB.look[2] - kA.look[2]) * easeT,
      )

      targetLightIntensity = kA.lightIntensity + (kB.lightIntensity - kA.lightIntensity) * easeT
      targetParticleSpeed = kA.particleSpeed + (kB.particleSpeed - kA.particleSpeed) * easeT

      currentPos.lerp(targetPos, 0.035)
      currentLook.lerp(targetLook, 0.035)
      currentLightIntensity += (targetLightIntensity - currentLightIntensity) * 0.02
      currentParticleSpeed += (targetParticleSpeed - currentParticleSpeed) * 0.02

      camera.position.copy(currentPos)
      camera.lookAt(currentLook)
    }

    /* ── Animation loop ───────────────────────────────────────── */
    let frameId: number
    let elapsedTime = 0

    function animate() {
      frameId = requestAnimationFrame(animate)
      const deltaTime = 0.016 // ~60fps
      elapsedTime += deltaTime

      // Dynamic stadium light pulsing with more drama
      pointLights.forEach((l, i) => {
        const baseIntensity = currentLightIntensity
        const pulse = Math.sin(elapsedTime * 0.4 + i * 1.2) * 0.3
        l.intensity = baseIntensity + pulse
      })

      // Organic particle movement
      const positions = dustField.geometry.attributes.position.array as Float32Array
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3
        
        // Drift particles
        positions[i3] += particleVelocities[i3]
        positions[i3 + 1] += particleVelocities[i3 + 1]
        positions[i3 + 2] += particleVelocities[i3 + 2]
        
        // Boundary wrapping for seamless loop
        if (positions[i3] > 400) positions[i3] = -400
        if (positions[i3] < -400) positions[i3] = 400
        if (positions[i3 + 1] > 122) positions[i3 + 1] = 2
        if (positions[i3 + 1] < 2) positions[i3 + 1] = 122
        if (positions[i3 + 2] > 300) positions[i3 + 2] = -300
        if (positions[i3 + 2] < -300) positions[i3 + 2] = 300
      }
      dustField.geometry.attributes.position.needsUpdate = true

      // Dust field rotation based on scroll
      dustField.rotation.y += currentParticleSpeed

      // Camera
      updateCamera()

      renderer.render(scene, camera)
    }
    animate()

    /* ── Resize ────────────────────────────────────────────────── */
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', handleResize)

    /* ── Cleanup ───────────────────────────────────────────────── */
    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', handleResize)
      renderer.dispose()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 1,
        pointerEvents: 'none',
        display: 'block',
      }}
    />
  )
}
