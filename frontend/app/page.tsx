'use client'

import { useEffect } from 'react'
import Navbar from '@/components/Navbar'
import StadiumCanvas from '@/components/StadiumCanvas'
import HeroSection from '@/components/HeroSection'
import HowItWorks from '@/components/HowItWorks'
import TodaysMatch from '@/components/TodaysMatch'
import Leaderboard from '@/components/Leaderboard'
import Footer from '@/components/Footer'

export default function Home() {
  // Reveal animations using Intersection Observer
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px',
    }

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active')
        }
      })
    }, observerOptions)

    document.querySelectorAll('.reveal').forEach((el) => {
      revealObserver.observe(el)
    })

    return () => {
      revealObserver.disconnect()
    }
  }, [])

  return (
    <div style={{ position: 'relative', width: '100vw', overflowX: 'hidden' }}>
      {/* Navigation */}
      <Navbar />

      {/* Fixed Three.js canvas — always present in background */}
      <StadiumCanvas />

      {/* Main Content Flow */}
      <main style={{ position: 'relative', zIndex: 10, width: '100%' }}>
        <HeroSection />
        <HowItWorks />
        <TodaysMatch />
        <Leaderboard />
        <Footer />
      </main>
    </div>
  )
}
