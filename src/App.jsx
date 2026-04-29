import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

/* ===== SCROLL ANIMATION HOOK ===== */
function useScrollAnimation() {
  const ref = useRef(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    )
    const elements = ref.current?.querySelectorAll('.animate-on-scroll')
    elements?.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return ref
}

/* ===== 3D TILT HOOK ===== */
function useTilt3D(intensity = 15) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const handleMouseMove = (e) => {
      const rect = el.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const centerX = rect.width / 2
      const centerY = rect.height / 2
      const rotateX = ((y - centerY) / centerY) * -intensity
      const rotateY = ((x - centerX) / centerX) * intensity
      el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`
    }

    const handleMouseLeave = () => {
      el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    }

    el.addEventListener('mousemove', handleMouseMove)
    el.addEventListener('mouseleave', handleMouseLeave)
    return () => {
      el.removeEventListener('mousemove', handleMouseMove)
      el.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [intensity])

  return ref
}

/* ===== PARTICLE CANVAS ===== */
function ParticleField() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId
    let particles = []

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    class Particle {
      constructor() {
        this.reset()
      }
      reset() {
        this.x = Math.random() * canvas.width
        this.y = Math.random() * canvas.height
        this.size = Math.random() * 2 + 0.5
        this.speedX = (Math.random() - 0.5) * 0.4
        this.speedY = (Math.random() - 0.5) * 0.4
        this.opacity = Math.random() * 0.5 + 0.1
        this.hue = Math.random() > 0.5 ? 239 : 270
      }
      update() {
        this.x += this.speedX
        this.y += this.speedY
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1
      }
      draw() {
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.opacity})`
        ctx.fill()
      }
    }

    for (let i = 0; i < 80; i++) {
      particles.push(new Particle())
    }

    const drawLines = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `rgba(99, 102, 241, ${0.08 * (1 - dist / 120)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => { p.update(); p.draw() })
      drawLines()
      animId = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="particle-canvas" />
}

/* ===== FLOATING 3D SHAPES ===== */
function FloatingShapes() {
  return (
    <div className="floating-shapes">
      <div className="shape shape-1">
        <div className="cube">
          <div className="cube-face cube-front"></div>
          <div className="cube-face cube-back"></div>
          <div className="cube-face cube-right"></div>
          <div className="cube-face cube-left"></div>
          <div className="cube-face cube-top"></div>
          <div className="cube-face cube-bottom"></div>
        </div>
      </div>
      <div className="shape shape-2">
        <div className="ring-3d"></div>
      </div>
      <div className="shape shape-3">
        <div className="pyramid">
          <div className="pyramid-face pyramid-front"></div>
          <div className="pyramid-face pyramid-right"></div>
          <div className="pyramid-face pyramid-back"></div>
          <div className="pyramid-face pyramid-left"></div>
          <div className="pyramid-base"></div>
        </div>
      </div>
      <div className="shape shape-4">
        <div className="sphere-3d"></div>
      </div>
      <div className="shape shape-5">
        <div className="cube cube-small">
          <div className="cube-face cube-front"></div>
          <div className="cube-face cube-back"></div>
          <div className="cube-face cube-right"></div>
          <div className="cube-face cube-left"></div>
          <div className="cube-face cube-top"></div>
          <div className="cube-face cube-bottom"></div>
        </div>
      </div>
    </div>
  )
}

/* ===== NAVBAR ===== */
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
      const sections = ['home', 'about', 'experience', 'skills', 'projects', 'education', 'certifications', 'contact']
      for (const id of [...sections].reverse()) {
        const el = document.getElementById(id)
        if (el && window.scrollY >= el.offsetTop - 200) {
          setActiveSection(id)
          break
        }
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const links = [
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'education', label: 'Education' },
    { id: 'contact', label: 'Contact' },
  ]

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} id="navbar">
      <div className="nav-inner">
        <a href="#home" className="nav-logo">{'<SK />'}</a>
        <ul className={`nav-links ${mobileOpen ? 'open' : ''}`}>
          {links.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                className={activeSection === link.id ? 'active' : ''}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>
    </nav>
  )
}

/* ===== HERO ===== */
function Hero() {
  const [typedText, setTypedText] = useState('')
  const fullText = 'QA Automation Engineer'
  const heroCardRef = useTilt3D(12)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    let i = 0
    const interval = setInterval(() => {
      setTypedText(fullText.slice(0, i + 1))
      i++
      if (i >= fullText.length) clearInterval(interval)
    }, 60)
    return () => clearInterval(interval)
  }, [])

  const handleMouseMove = useCallback((e) => {
    setMousePos({ x: e.clientX, y: e.clientY })
  }, [])

  return (
    <section className="hero" id="home" onMouseMove={handleMouseMove}>
      <ParticleField />
      <FloatingShapes />

      {/* Mouse follow glow */}
      <div
        className="mouse-glow"
        style={{ left: mousePos.x, top: mousePos.y }}
      />

      <div className="container hero-container">
        {/* LEFT: Text content */}
        <div className="hero-left">
          <div className="hero-badge">
            <span className="pulse-dot"></span>
            Available for Opportunities
          </div>

          <h1 className="hero-title">
            <span className="hero-greeting">Hello, I'm</span>
            <span className="hero-name">
              <span className="gradient-text-animated">Saran Kumar M</span>
            </span>
          </h1>

          <div className="hero-role-wrapper">
            <div className="hero-role-line"></div>
            <p className="hero-role">{typedText}<span className="cursor-blink">|</span></p>
          </div>

          <p className="hero-description">
            I don't just test software — I build systems that prevent failures at scale.
            Specialized in automation frameworks using Java, Selenium, TestNG, and Cucumber,
            delivering a 45% reduction in regression cycles. Strong in API validation,
            defect ownership, and driving production-ready, reliable releases.
          </p>

          <div className="hero-actions">
            <a href="#contact" className="btn-primary btn-3d">
              <span className="btn-content">✉ Get In Touch</span>
              <span className="btn-shine"></span>
            </a>
            <a href="#projects" className="btn-outline btn-3d-outline">
              <span className="btn-content">⭡ View Projects</span>
            </a>
            <a href="https://www.linkedin.com/in/sarankumar-m26/" target="_blank" rel="noopener noreferrer" className="btn-linkedin btn-3d-outline">
              <span className="btn-content">in LinkedIn</span>
            </a>
          </div>

          {/* Scroll indicator */}
          <div className="scroll-indicator">
            <div className="scroll-mouse">
              <div className="scroll-wheel"></div>
            </div>
            <span>Scroll to explore</span>
          </div>
        </div>

        {/* RIGHT: 3D Interactive Card */}
        <div className="hero-right">
          <div className="hero-3d-card" ref={heroCardRef}>
            <div className="card-3d-glow"></div>
            <div className="card-3d-inner">
              <div className="card-3d-header">
                <div className="card-3d-dots">
                  <span></span><span></span><span></span>
                </div>
                <span className="card-3d-filename">profile.json</span>
              </div>
              <div className="card-3d-body">
                <div className="code-ln"><span className="ln-num">1</span><span className="bracket">{'{'}</span></div>
                <div className="code-ln"><span className="ln-num">2</span>&nbsp;&nbsp;<span className="key">"name"</span>: <span className="string">"Saran Kumar M"</span>,</div>
                <div className="code-ln"><span className="ln-num">3</span>&nbsp;&nbsp;<span className="key">"role"</span>: <span className="string">"QA Automation Engineer"</span>,</div>
                <div className="code-ln"><span className="ln-num">4</span>&nbsp;&nbsp;<span className="key">"location"</span>: <span className="string">"Chennai, IN"</span>,</div>
                <div className="code-ln"><span className="ln-num">5</span>&nbsp;&nbsp;<span className="key">"expertise"</span>: [</div>
                <div className="code-ln"><span className="ln-num">6</span>&nbsp;&nbsp;&nbsp;&nbsp;<span className="string">"Selenium + Java"</span>,</div>
                <div className="code-ln"><span className="ln-num">7</span>&nbsp;&nbsp;&nbsp;&nbsp;<span className="string">"BDD Cucumber"</span>,</div>
                <div className="code-ln"><span className="ln-num">8</span>&nbsp;&nbsp;&nbsp;&nbsp;<span className="string">"TestNG"</span>,</div>
                <div className="code-ln"><span className="ln-num">9</span>&nbsp;&nbsp;&nbsp;&nbsp;<span className="string">"API Testing"</span>,</div>
                <div className="code-ln"><span className="ln-num">10</span>&nbsp;&nbsp;&nbsp;&nbsp;<span className="string">"Playwright"</span></div>
                <div className="code-ln"><span className="ln-num">11</span>&nbsp;&nbsp;],</div>
                <div className="code-ln"><span className="ln-num">12</span>&nbsp;&nbsp;<span className="key">"testCases"</span>: <span className="string">"120+"</span>,</div>
                <div className="code-ln"><span className="ln-num">13</span>&nbsp;&nbsp;<span className="key">"status"</span>: <span className="string status-ready">"✓ Ready to hire"</span></div>
                <div className="code-ln"><span className="ln-num">14</span><span className="bracket">{'}'}</span></div>
              </div>
            </div>

            {/* 3D floating badges around the card */}
            <div className="floating-badge badge-1">
              <span>🧪</span> Selenium + Java
            </div>
            <div className="floating-badge badge-2">
              <span>⚙️</span> BDD Cucumber
            </div>
            <div className="floating-badge badge-3">
              <span>📊</span> JIRA & Agile
            </div>
          </div>

          {/* Stats ring */}
          <div className="hero-stats-ring">
            <div className="stat-orb stat-orb-1">
              <div className="stat-orb-value">120+</div>
              <div className="stat-orb-label">Tests</div>
            </div>
            <div className="stat-orb stat-orb-2">
              <div className="stat-orb-value">45%</div>
              <div className="stat-orb-label">Faster</div>
            </div>
            <div className="stat-orb stat-orb-3">
              <div className="stat-orb-value">60+</div>
              <div className="stat-orb-label">Defects</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ===== ABOUT ===== */
function About() {
  const ref = useScrollAnimation()
  const cardRef1 = useTilt3D(8)
  const cardRef2 = useTilt3D(8)
  const cardRef3 = useTilt3D(8)
  const cardRef4 = useTilt3D(8)

  const highlights = [
    { icon: '📍', label: 'Location', value: 'Chennai, India', ref: cardRef1 },
    { icon: '🎓', label: 'Degree', value: 'B.E. CSE — 8.01', ref: cardRef2 },
    { icon: '🔧', label: 'Focus', value: 'QA Automation', ref: cardRef3 },
    { icon: '🚀', label: 'Stack', value: 'Selenium · Java · BDD · TestNG · Playwright', ref: cardRef4 },
  ]

  return (
    <section id="about" ref={ref}>
      <div className="container">
        <div className="section-header animate-on-scroll">
          <div className="section-tag">About Me</div>
          <h2 className="section-title">Crafting Quality, Automating Confidence</h2>
          <p className="section-subtitle">
            Ensuring every release ships with precision — through rigorous testing and scalable automation
          </p>
        </div>
        <div className="about-grid">
          <div className="about-text animate-on-scroll">
            <p className="about-hook">
              I break applications on purpose — so users never experience them broken.
            </p>
            <p>
              QA Automation Engineer focused on delivering reliable, scalable software through
              a blend of manual precision and automation efficiency.
            </p>
            <p>
              Skilled in designing risk-based test strategies and building maintainable automation
              frameworks using <strong>Java, Selenium WebDriver, TestNG, and Cucumber (BDD)</strong>.
              Hands-on experience in API testing using <strong>Postman</strong>, with basic exposure
              to Rest Assured. Proficient in defect lifecycle management using <strong>JIRA</strong>
              within Agile environments.
            </p>
            <p>
              Built reusable automation components and executed end-to-end test suites for critical
              workflows like login, checkout, and user management — improving test coverage and
              reducing manual effort. Experienced in functional, regression, API, and cross-browser testing.
            </p>
            <p>
              Basic exposure to <strong>Playwright</strong>, expanding capabilities in modern automation tools.
              Seeking opportunities to contribute to high-quality product delivery through strong
              testing practices and smart automation.
            </p>
            <div className="about-highlights">
              {highlights.map((h, i) => (
                <div className="highlight-item card-3d-hover" key={i} ref={h.ref}>
                  <div className="highlight-icon">{h.icon}</div>
                  <div className="highlight-label">{h.label}</div>
                  <div className="highlight-value">{h.value}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="about-visual animate-on-scroll">
            <div className="about-card-stack">
              <div className="code-card card-3d-hover">
                <div className="code-card-dots">
                  <span></span><span></span><span></span>
                </div>
                <div className="code-line"><span className="bracket">{'{'}</span></div>
                <div className="code-line">&nbsp;&nbsp;<span className="key">"name"</span>: <span className="string">"Saran Kumar M"</span>,</div>
                <div className="code-line">&nbsp;&nbsp;<span className="key">"role"</span>: <span className="string">"QA Automation Engineer"</span>,</div>
                <div className="code-line">&nbsp;&nbsp;<span className="key">"location"</span>: <span className="string">"Chennai, India"</span>,</div>
                <div className="code-line">&nbsp;&nbsp;<span className="key">"skills"</span>: [</div>
                <div className="code-line">&nbsp;&nbsp;&nbsp;&nbsp;<span className="string">"Selenium + Java"</span>,</div>
                <div className="code-line">&nbsp;&nbsp;&nbsp;&nbsp;<span className="string">"BDD Cucumber"</span>,</div>
                <div className="code-line">&nbsp;&nbsp;&nbsp;&nbsp;<span className="string">"TestNG"</span>,</div>
                <div className="code-line">&nbsp;&nbsp;&nbsp;&nbsp;<span className="string">"API Testing"</span>,</div>
                <div className="code-line">&nbsp;&nbsp;&nbsp;&nbsp;<span className="string">"Playwright"</span>,</div>
                <div className="code-line">&nbsp;&nbsp;&nbsp;&nbsp;<span className="string">"JIRA, Git, Jenkins"</span></div>
                <div className="code-line">&nbsp;&nbsp;],</div>
                <div className="code-line">&nbsp;&nbsp;<span className="key">"passion"</span>: <span className="string">"Quality Automation"</span>,</div>
                <div className="code-line">&nbsp;&nbsp;<span className="key">"status"</span>: <span className="string">"🟢 Open to Work"</span></div>
                <div className="code-line"><span className="bracket">{'}'}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ===== EXPERIENCE ===== */
function Experience() {
  const ref = useScrollAnimation()
  const experiences = [
    {
      role: 'Software Test Engineer Intern',
      company: 'Sutherland Global Services',
      date: 'Jan 2026 – Feb 2026',
      type: 'Automation & Manual Testing',
      points: [
        'Automated 120+ test cases using Selenium, Java, and Cucumber — reducing regression effort by 45%',
        'Architected a POM-based framework improving test reusability and maintainability by 40%',
        'Designed BDD feature files and step definitions for clear, business-readable test scenarios',
        'Identified and documented 35+ critical defects, collaborating directly with the dev team for resolution',
        'Validated REST APIs using Postman and gained hands-on exposure to Rest Assured',
        'Managed defect lifecycle end-to-end in JIRA; actively participated in Agile Scrum ceremonies',
        'Generated detailed Allure execution reports to support release sign-off decisions',
      ],
    },
    {
      role: 'QA Testing Intern',
      company: 'Codenatives Pvt Ltd',
      date: 'Jun 2025 – Jul 2025',
      type: 'Manual Testing',
      points: [
        'Executed comprehensive end-to-end testing across login, signup, and contact modules',
        'Designed 80+ test cases covering positive, negative, and edge-case scenarios',
        'Identified and tracked 25+ defects with thorough documentation in JIRA',
        'Verified UI consistency and cross-browser compatibility across major browsers',
        'Performed API testing using Postman and applied TestNG for basic automation coverage',
        'Validated edge-case behaviors and boundary conditions to harden application robustness',
      ],
    },
  ]

  return (
    <section id="experience" ref={ref}>
      <div className="container">
        <div className="section-header animate-on-scroll">
          <div className="section-tag">Experience</div>
          <h2 className="section-title">Professional Journey</h2>
          <p className="section-subtitle">Delivering quality through hands-on industry experience</p>
        </div>
        <div className="timeline stagger-children">
          {experiences.map((exp, i) => (
            <div className="timeline-item animate-on-scroll" key={i}>
              <div className="timeline-dot"></div>
              <div className="timeline-card card-3d-hover">
                <div className="timeline-header">
                  <div>
                    <div className="timeline-role">{exp.role}</div>
                    <div className="timeline-company">{exp.company}</div>
                    <div className="timeline-type-badge">{exp.type}</div>
                  </div>
                  <div className="timeline-date">{exp.date}</div>
                </div>
                <ul className="timeline-points">
                  {exp.points.map((point, j) => (
                    <li key={j}>{point}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ===== SKILLS ===== */
function Skills() {
  const ref = useScrollAnimation()
  const skillCategories = [
    {
      icon: '⚡',
      title: 'Automation & Frameworks',
      color: 'cyan',
      skills: ['Selenium WebDriver', 'TestNG', 'BDD / Cucumber', 'Page Object Model', 'Allure Reports', 'Playwright', 'Rest Assured'],
    },
    {
      icon: '🧪',
      title: 'Testing Expertise',
      color: 'purple',
      skills: ['Integration Testing', 'System Testing', 'Smoke Testing', 'Sanity Testing', 'Functional Testing', 'API Testing', 'UI & Cross-Browser Testing', 'End-to-End (E2E) Testing', 'Regression Testing'],
    },
    {
      icon: '💻',
      title: 'Languages & Databases',
      color: 'emerald',
      skills: ['Java', 'Python', 'SQL / MySQL'],
    },
    {
      icon: '🌐',
      title: 'API & Web',
      color: 'amber',
      skills: ['Postman', 'REST APIs', 'JSON', 'HTTP Methods', 'Status Codes'],
    },
    {
      icon: '🛠️',
      title: 'Tools & DevOps',
      color: 'indigo',
      skills: ['JIRA', 'Zephyr', 'Git', 'GitHub', 'Jenkins', 'IntelliJ IDEA', 'VS Code'],
    },
    {
      icon: '📐',
      title: 'Concepts & Methodologies',
      color: 'rose',
      skills: ['SDLC', 'STLC', 'Agile / Scrum', 'Waterfall', 'Defect Lifecycle', 'OOP'],
    },
  ]

  return (
    <section id="skills" ref={ref}>
      <div className="container">
        <div className="section-header animate-on-scroll">
          <div className="section-tag">Skills</div>
          <h2 className="section-title">Technical Skills</h2>
          <p className="section-subtitle">Technologies, frameworks, and methodologies I work with daily</p>
        </div>
        <div className="skills-grid-6 stagger-children">
          {skillCategories.map((cat, i) => (
            <div className={`skill-card skill-card--${cat.color} card-3d-hover animate-on-scroll`} key={i}>
              <div className="skill-card-icon">{cat.icon}</div>
              <h3 className="skill-card-title">{cat.title}</h3>
              <div className="skill-tags">
                {cat.skills.map((skill, j) => (
                  <span className="skill-tag" key={j}>{skill}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ===== PROJECTS ===== */
function Projects() {
  const ref = useScrollAnimation()
  const projects = [
    {
      num: '01',
      title: 'Learning Management System (LMS)',
      subtitle: 'Comprehensive QA across admin, student & payment modules',
      points: [
        'Designed and executed 100+ test cases covering admin and student portal workflows',
        'Validated the complete end-to-end course enrollment, progress tracking, and completion flow',
        'Tested payment gateway integrations — successful transactions, failures, and edge cases',
        'Performed API validation using Postman across all LMS endpoints',
        'Identified and reported 30+ defects; verified mobile responsiveness across breakpoints',
      ],
      tags: ['Manual Testing', 'API Testing', 'Postman', 'Regression', 'Payment Flows', 'Mobile Testing'],
    },
    {
      num: '02',
      title: 'AI-Based Web Development Platform',
      subtitle: 'Testing real-time AI code generation and live preview features',
      points: [
        'Tested AI-driven code generation features — validating prompt accuracy and output correctness',
        'Validated real-time collaboration features for concurrent multi-user editing scenarios',
        'Executed the full prompt-to-code-to-live-preview workflow as an end-to-end test suite',
        'Identified and documented 25+ defects across AI, collaboration, and rendering modules',
        'Verified consistency of live code preview rendering against generated outputs',
      ],
      tags: ['E2E Testing', 'AI Feature Testing', 'Real-Time Collab', 'Defect Reporting', 'UI Validation'],
    },
  ]

  return (
    <section id="projects" ref={ref}>
      <div className="container">
        <div className="section-header animate-on-scroll">
          <div className="section-tag">Projects</div>
          <h2 className="section-title">Featured Work</h2>
          <p className="section-subtitle">Real-world QA projects demonstrating end-to-end testing capability</p>
        </div>
        <div className="projects-grid stagger-children">
          {projects.map((proj, i) => (
            <div className="project-card card-3d-hover animate-on-scroll" key={i}>
              <div className="project-number">{proj.num}</div>
              <h3 className="project-title">{proj.title}</h3>
              <p className="project-subtitle">{proj.subtitle}</p>
              <ul className="project-desc">
                {proj.points.map((point, j) => (
                  <li key={j}>{point}</li>
                ))}
              </ul>
              <div className="project-tags">
                {proj.tags.map((tag, j) => (
                  <span className="project-tag" key={j}>{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ===== EDUCATION ===== */
function Education() {
  const ref = useScrollAnimation()
  const educations = [
    {
      year: '2022 – Present',
      degree: 'B.E. Computer Science and Engineering',
      school: 'Anna University — Tagore Engineering College, Chennai',
      cgpa: 'CGPA: 8.01',
    },
    {
      year: '2020 – 2022',
      degree: 'Higher Secondary Certificate — Computer Science',
      school: "St. Anne's Matriculation Higher Secondary School, Chennai",
      cgpa: null,
    },

  ]

  return (
    <section id="education" ref={ref}>
      <div className="container">
        <div className="section-header animate-on-scroll">
          <div className="section-tag">Education</div>
          <h2 className="section-title">Academic Background</h2>
          <p className="section-subtitle">My educational journey and academic achievements</p>
        </div>
        <div className="education-grid stagger-children">
          {educations.map((edu, i) => (
            <div className="education-card card-3d-hover animate-on-scroll" key={i}>
              <div className="edu-year">{edu.year}</div>
              <div className="edu-degree">{edu.degree}</div>
              <div className="edu-school">{edu.school}</div>
              {edu.cgpa && <div className="edu-cgpa">🎖 {edu.cgpa}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ===== CERTIFICATIONS ===== */
function Certifications() {
  const ref = useScrollAnimation()
  const certs = [
    { name: 'Front-End Technologies', org: 'LinkedIn Learning', icon: '💻' },
    { name: 'Introduction to MongoDB', org: 'Simplilearn', icon: '🍃' },
  ]

  return (
    <section id="certifications" ref={ref}>
      <div className="container">
        <div className="section-header animate-on-scroll">
          <div className="section-tag">Certifications</div>
          <h2 className="section-title">Credentials & Learning</h2>
          <p className="section-subtitle">Continuously upskilling through industry-recognized certifications</p>
        </div>
        <div className="certs-grid stagger-children">
          {certs.map((cert, i) => (
            <div className="cert-item card-3d-hover animate-on-scroll" key={i}>
              <div className="cert-icon">{cert.icon}</div>
              <div className="cert-info">
                <div className="cert-name">{cert.name}</div>
                <div className="cert-org">{cert.org}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ===== CONTACT ===== */
function Contact() {
  const ref = useScrollAnimation()
  return (
    <section id="contact" ref={ref}>
      <div className="container">
        <div className="contact-content">
          <div className="section-tag animate-on-scroll">Contact</div>
          <h2 className="contact-title animate-on-scroll">Let's Work Together</h2>
          <p className="contact-subtitle animate-on-scroll">
            I'm actively looking for QA / Automation Engineering opportunities.
            Let's connect and build something reliable together!
          </p>
          <div className="contact-cards animate-on-scroll">
            <a href="mailto:sarankumar2629@gmail.com" className="contact-card card-3d-hover" id="contact-email">
              <div className="contact-card-icon">✉</div>
              <div className="contact-card-info">
                <div className="contact-card-label">Email</div>
                <div className="contact-card-value">sarankumar2629@gmail.com</div>
              </div>
            </a>
            <a href="tel:+919087565902" className="contact-card card-3d-hover" id="contact-phone">
              <div className="contact-card-icon">📱</div>
              <div className="contact-card-info">
                <div className="contact-card-label">Phone</div>
                <div className="contact-card-value">+91 90875 65902</div>
              </div>
            </a>
            <a href="https://www.linkedin.com/in/sarankumar-m26/" target="_blank" rel="noopener noreferrer" className="contact-card card-3d-hover" id="contact-linkedin">
              <div className="contact-card-icon contact-card-icon--linkedin">in</div>
              <div className="contact-card-info">
                <div className="contact-card-label">LinkedIn</div>
                <div className="contact-card-value">sarankumar-m26</div>
              </div>
            </a>
            <div className="contact-card card-3d-hover" id="contact-location">
              <div className="contact-card-icon">📍</div>
              <div className="contact-card-info">
                <div className="contact-card-label">Location</div>
                <div className="contact-card-value">Chennai, India</div>
              </div>
            </div>
          </div>
          <a href="mailto:sarankumar2629@gmail.com" className="btn-primary btn-3d animate-on-scroll" id="contact-cta">
            <span className="btn-content">✉ Send Me a Message</span>
            <span className="btn-shine"></span>
          </a>
        </div>
      </div>
    </section>
  )
}

/* ===== FOOTER ===== */
function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <p>© {new Date().getFullYear()} Saran Kumar M — QA Automation Engineer · Chennai, India · Built with <span className="heart">♥</span> using React</p>
      </div>
    </footer>
  )
}

/* ===== MAIN APP ===== */
function App() {
  return (
    <>
      {/* Animated background orbs */}
      <div className="bg-orbs">
        <div className="bg-orb"></div>
        <div className="bg-orb"></div>
        <div className="bg-orb"></div>
      </div>

      <Navbar />
      <Hero />
      <About />
      <Experience />
      <Skills />
      <Projects />
      <Education />
      <Certifications />
      <Contact />
      <Footer />
    </>
  )
}

export default App
