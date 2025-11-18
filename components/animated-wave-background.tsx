'use client'

import { useEffect, useRef } from 'react'

export function AnimatedWaveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let time = 0

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const drawWaves = () => {
      ctx.fillStyle = '#0a0a0a'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const waveCount = 3
      const colors = [
        'rgba(59, 130, 246, 0.1)', // blue
        'rgba(139, 92, 246, 0.1)', // purple
        'rgba(236, 72, 153, 0.1)', // pink
      ]

      for (let i = 0; i < waveCount; i++) {
        ctx.beginPath()
        ctx.moveTo(0, canvas.height / 2)

        const frequency = 0.01 + i * 0.005
        const amplitude = 50 + i * 30
        const speed = 0.02 + i * 0.01
        const yOffset = canvas.height / 2 + (i - 1) * 100

        for (let x = 0; x < canvas.width; x += 2) {
          const y =
            yOffset +
            Math.sin(x * frequency + time * speed) * amplitude +
            Math.cos(x * frequency * 0.7 + time * speed * 1.3) * amplitude * 0.5

          ctx.lineTo(x, y)
        }

        ctx.lineTo(canvas.width, canvas.height)
        ctx.lineTo(0, canvas.height)
        ctx.closePath()

        ctx.fillStyle = colors[i]
        ctx.fill()
      }

      // Add some particles/glow effects
      for (let i = 0; i < 20; i++) {
        const x = ((time * 10 + i * 200) % (canvas.width + 200)) - 100
        const y =
          canvas.height / 2 +
          Math.sin(time * 0.5 + i) * 100 +
          Math.cos(time * 0.3 + i * 0.5) * 50

        ctx.beginPath()
        ctx.arc(x, y, 2, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(59, 130, 246, ${0.3 + Math.sin(time + i) * 0.2})`
        ctx.fill()
      }

      time += 0.02
      animationFrameId = requestAnimationFrame(drawWaves)
    }

    drawWaves()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10"
      style={{ background: '#0a0a0a' }}
    />
  )
}
