import { useEffect, useState } from 'react'
import { preparePrompt } from './services/promptService.js'
import { ParticleAgent } from './components/ui/particle-agent.tsx'

const icons = {
  video: <><rect x="3" y="5" width="13" height="14" rx="3" /><path d="m16 10 5-3v10l-5-3" /><path d="m8 9 4 3-4 3z" /></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
  text: <><path d="M5 5h14M5 10h14M5 15h9M5 20h12" /></>,
  code: <><path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 4l-4 16" /></>,
  business: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
  learn: <><path d="M12 7v14M3 5.5A2.5 2.5 0 0 1 5.5 3H12v18H5.5A2.5 2.5 0 0 0 3 23zM21 5.5A2.5 2.5 0 0 0 18.5 3H12v18h6.5A2.5 2.5 0 0 1 21 23z" /></>,
  sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.1L12 19l-2-5.9L4 11l6-2.2zM19 14l1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1z" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
}

function Icon({ name, size = 20, className = '' }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

const useCases = [
  { icon: 'video', title: 'Видео и контент', text: 'Идеи для YouTube, сценарии, видеоконцепции и запросы для сервисов создания видео.' },
  { icon: 'image', title: 'Изображения и дизайн', text: 'Визуальные концепции, иллюстрации, дизайн-идеи и промпты для изображений.' },
  { icon: 'text', title: 'Тексты и коммуникация', text: 'Статьи, посты, описания, сценарии, письма и редакторские задачи.' },
  { icon: 'code', title: 'Код и разработка', text: 'Сайты, приложения, прототипы и помощь с техническими задачами.' },
  { icon: 'business', title: 'Бизнес и маркетинг', text: 'Исследование идей, позиционирование, аудитория, стратегия и реклама.' },
  { icon: 'learn', title: 'Обучение и исследования', text: 'Объяснение сложных тем, учебные планы, анализ и структура информации.' },
]

const benefits = [
  ['Понимает смысл, а не только слова', 'Ориентируется на желаемый результат и помогает раскрыть суть задачи.'],
  ['Уточняет только необходимое', 'Задаёт конкретные вопросы, только если ответы повлияют на итог.'],
  ['Подходит для разных задач', 'Можно начать с любой идеи — от текста до прототипа.'],
  ['Учитывает выбранную платформу', 'Структуру запроса можно адаптировать под инструмент.'],
  ['Экономит время на формулировках', 'Помогает быстрее перейти от задумки к ясному запросу.'],
  ['Понятен начинающим', 'Не нужны технические знания или опыт создания промптов.'],
]

const questions = [
  ['Что такое Young Startup?', 'Это платформа, которая помогает превращать обычные описания задач в структурированные промпты для разных ИИ-инструментов.'],
  ['Нужно ли уметь писать профессиональные промпты?', 'Нет. Достаточно описать обычными словами, чего ты хочешь добиться. Сервис поможет структурировать запрос.'],
  ['Для каких задач можно создавать промпты?', 'Для текстов, изображений, видео, кода, дизайна, бизнеса, обучения и многих других направлений.'],
  ['Что делать, если я не знаю, какой ИИ выбрать?', 'Можно указать, что ты пока не определился. Young Startup сможет предложить подходящий инструмент, если эта функция доступна в текущей версии сервиса.'],
  ['Зачем нужны уточняющие вопросы?', 'Они помогают понять важные детали задумки. Сервис задаёт их только тогда, когда ответы действительно повлияют на качество промпта.'],
  ['Young Startup сам создаёт видео, изображения или сайты?', 'Основная задача Young Startup — подготовить промпт для выбранного ИИ-инструмента. Конечный результат создаётся в соответствующем сервисе.'],
  ['Можно ли использовать готовый промпт в другом ИИ?', 'Да, промпт можно скопировать и попробовать в другом инструменте. Для лучшего соответствия его может потребоваться адаптировать.'],
  ['Нужно ли платить за использование?', 'Условия доступа и тарифы будут объявлены отдельно.'],
]

function Eyebrow({ children, light = false }) {
  return <p className={`eyebrow${light ? ' eyebrow-light' : ''}`}><span className="eyebrow-dot" />{children}</p>
}

function PromptWorkspace() {
  const [idea, setIdea] = useState('')
  const [platform, setPlatform] = useState('auto')
  const [status, setStatus] = useState('idle')
  const [consent, setConsent] = useState(false)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState([])
  const [prompt, setPrompt] = useState('')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!idea.trim()) {
      setStatus('validation')
      return
    }
    if (!consent) {
      setStatus('consent-required')
      return
    }
    setStatus('loading')
    setPrompt('')
    setCopied(false)
    setCopyError(false)
    try {
      const result = await preparePrompt({ idea: idea.trim(), platform, answers })
      if (result.type === 'rate_limit') {
        setStatus('rate_limit')
      } else if (result.type === 'questions') {
        setQuestions(result.questions)
        setAnswers(result.questions.map(() => ''))
        setStatus('questions')
      } else {
        setPrompt(result.prompt)
        setQuestions([])
        setStatus('success')
      }
    } catch (error) {
      const code = error?.code || 'error'
      if (code === 'timeout') setStatus('timeout')
      else if (code === 'network_error') setStatus('network-error')
      else if (code === 'api_unavailable') setStatus('api-unavailable')
      else if (['provider_error', 'empty_response'].includes(code)) setStatus('service-unavailable')
      else setStatus('error')
    }
  }

  async function copyPrompt() {
    setCopied(false)
    setCopyError(false)
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
    } catch {
      setCopyError(true)
    }
  }

  return (
    <div className="workspace-wrap">
      <div className="workspace-orbit orbit-one" />
      <div className="workspace-orbit orbit-two" />
      <div className="workspace-card">
        <h2>С чего начнём?</h2>
        <p className="workspace-desc">Расскажи своими словами, какой результат хочешь получить. Мы поможем превратить твою задумку в понятный запрос для ИИ.</p>
        <form onSubmit={handleSubmit} noValidate>
          <label className="sr-only" htmlFor="idea">Опиши, что хочешь создать</label>
          <textarea id="idea" value={idea} onChange={(event) => { setIdea(event.target.value); setQuestions([]); setAnswers([]); setCopied(false); setCopyError(false); setConsent(false); setStatus('idle') }} placeholder="Например: «Хочу создать минималистичный сайт для своего бренда одежды в тёплых цветах…»" rows="4" aria-describedby="idea-status" />
          <div className="form-bottom">
            <label className="platform-label" htmlFor="platform">Для какого ИИ готовим промпт? <span>(необязательно)</span></label>
            <div className="select-wrap"><select id="platform" value={platform} onChange={(event) => { setPlatform(event.target.value); setQuestions([]); setAnswers([]); setCopied(false); setCopyError(false); setStatus('idle') }}><option value="auto">Подобрать автоматически</option><option>ChatGPT</option><option>Claude</option><option>Gemini</option><option>Midjourney</option><option>Kling</option><option>Veo</option></select><span className="select-chevron">⌄</span></div>
          </div>
          {status === 'questions' && <div className="clarification-fields"><h3>Хочу уточнить несколько деталей</h3>{questions.map((question, index) => <label key={`${question}-${index}`}>{question}<input value={answers[index] ?? ''} onChange={(event) => setAnswers((current) => current.map((answer, answerIndex) => answerIndex === index ? event.target.value : answer))} /></label>)}</div>}
          <label className="provider-consent"><input type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); if (status === 'consent-required') setStatus('idle') }} /><span>Я согласен отправить запрос в Vireonix. Сервис может хранить данные и использовать их для обучения. Не отправляй личные данные, секреты и конфиденциальную информацию. <a href="https://vireonix.ai/privacy" target="_blank" rel="noreferrer">Подробнее о данных</a>.</span></label>
          <button className="button button-primary workspace-submit" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Анализируем твою идею…' : status === 'questions' ? 'Ответить и продолжить' : 'Подготовить промпт'} <Icon name="arrow" size={18} /></button>
          <p id="idea-status" className={`form-status${['validation', 'consent-required', 'error', 'timeout', 'network-error', 'api-unavailable', 'service-unavailable'].includes(status) || copyError ? ' form-status-error' : ''}`} role="status" aria-live="polite">{status === 'validation' ? 'Опиши свою задачу, чтобы мы могли помочь' : status === 'consent-required' ? 'Подтверди отправку запроса в Vireonix' : status === 'loading' ? 'Анализируем твою идею…' : status === 'rate_limit' ? 'Бесплатный лимит сейчас исчерпан. Попробуй позже.' : status === 'timeout' ? 'Сервис долго отвечает. Повтори запрос через минуту.' : status === 'network-error' ? 'Нет соединения с сервером. Проверь интернет и попробуй снова.' : status === 'api-unavailable' ? 'Сервер генерации не подключён. Проверь настройки хостинга.' : status === 'service-unavailable' ? 'ИИ-сервис временно недоступен. Попробуй ещё раз чуть позже.' : status === 'error' ? 'Не удалось обработать запрос. Попробуй ещё раз.' : copyError ? 'Не удалось скопировать. Выдели и скопируй текст вручную.' : status === 'success' && copied ? 'Промпт скопирован' : status === 'success' ? 'Твой промпт готов' : ''}</p>
          {status === 'success' && <div className="prompt-result"><pre>{prompt}</pre><button type="button" className="copy-button" onClick={copyPrompt}>{copied ? 'Скопировано ✓' : copyError ? 'Попробовать ещё раз' : 'Скопировать промпт'}</button></div>}
        </form>
      </div>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || !('IntersectionObserver' in window)) return

    const revealTargets = document.querySelectorAll(
      '.hero h1, .hero-lead, .hero-actions, .section-heading h2, .section-heading > p, .solution-copy h2, .solution-copy > p, .platform-copy h2, .platform-copy > p, .audience-intro h2, .audience-intro > p, .mission-inner h2, .mission-inner > p, .faq-intro h2, .faq-intro > p, .final-cta h2, .final-cta p',
    )
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('text-float-in-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -28px 0px' })

    revealTargets.forEach((target) => {
      target.classList.add('text-float-in')
      observer.observe(target)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <>
      <a className="skip-link" href="#main-content">Перейти к содержанию</a>
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#top" aria-label="Young Startup — на главную" onClick={closeMenu}><span className="brand-mark"><span /></span><span className="brand-name">young<span>startup</span></span></a>
          <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
          <nav id="main-nav" className={`main-nav${menuOpen ? ' nav-open' : ''}`} aria-label="Главная навигация" onKeyDown={(event) => { if (event.key === 'Escape') closeMenu() }}>
            <a href="#how-it-works" onClick={closeMenu}>Как это работает</a><a href="#capabilities" onClick={closeMenu}>Возможности</a><a href="#audience" onClick={closeMenu}>Для кого</a><a href="#faq" onClick={closeMenu}>Вопросы</a>
            <a className="button button-small" href="#workspace" onClick={closeMenu}>Создать промпт <Icon name="arrow" size={16} /></a>
          </nav>
        </div>
      </header>

      <main id="main-content">
        <section className="hero section-shell" id="top">
          <div className="container hero-grid">
            <div className="hero-copy">
              <Eyebrow>ТВОЯ ИДЕЯ. НАША ПОМОЩЬ. СИЛА ИИ.</Eyebrow>
              <h1>Твоя идея заслуживает <span>идеального промпта.</span></h1>
              <p className="hero-lead">Опиши, что хочешь создать, — Young Startup поможет разобраться в задаче и подготовить точный запрос для выбранного ИИ.</p>
              <div className="hero-actions"><a className="button button-primary" href="#workspace">Создать промпт <Icon name="arrow" size={18} /></a><a className="text-link" href="#how-it-works">Как это работает <span>↓</span></a></div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="hero-accretion" />
              <ParticleAgent state="idle" followCursor className="hero-particle-agent" />
            </div>
          </div>
        </section>

        <section className="workspace-section section-shell" id="workspace">
          <div className="container workspace-section-inner"><PromptWorkspace /></div>
        </section>

        <section className="problem section-padding" id="problem">
          <div className="container">
            <div className="section-heading narrow-heading"><Eyebrow>ЗНАКОМАЯ СИТУАЦИЯ?</Eyebrow><h2>Ты знаешь, чего хочешь.<br /><span>Но как объяснить это ИИ?</span></h2><p>Качество ответа часто зависит от того, насколько понятно сформулирована задача. Не всегда легко подобрать слова, добавить контекст и учесть особенности конкретного инструмента.</p></div>
            <div className="problem-grid">
              <article className="problem-card"><span className="card-index">01 / СТАРТ</span><div className="problem-mark mark-question">?</div><h3>Не знаешь,<br />с чего начать</h3><p>Есть идея, но сложно превратить её в понятный и последовательный запрос.</p></article>
              <article className="problem-card problem-card-tint"><span className="card-index">02 / РЕЗУЛЬТАТ</span><div className="problem-mark mark-sun">✳</div><h3>Получаешь<br />не тот результат</h3><p>Слишком общий промпт может упустить важные детали, стиль или ограничения.</p></article>
              <article className="problem-card"><span className="card-index">03 / ПРОЦЕСС</span><div className="problem-mark mark-loop">↻</div><h3>Тратишь время<br />на переделки</h3><p>Приходится снова и снова менять формулировки, чтобы приблизиться к задумке.</p></article>
            </div>
          </div>
        </section>

        <section className="solution section-padding" id="solution">
          <div className="container solution-panel"><div className="solution-orb" /><div className="solution-copy"><Eyebrow light>ЗДЕСЬ ПОЯВЛЯЕТСЯ YOUNG STARTUP</Eyebrow><h2>Просто расскажи,<br />что задумал.</h2><p>Young Startup помогает выделить главное и собрать из обычного описания структурированный промпт. Если важной информации не хватает, сервис уточнит детали.</p><p className="solution-note">Тебе не нужно учиться говорить на языке ИИ.<br /><strong>Начни говорить на своём.</strong></p><a className="solution-link" href="#how-it-works">Узнать, как это работает <Icon name="arrow" size={18} /></a></div><div className="solution-art" aria-hidden="true"><div className="art-ring ring-a" /><div className="art-ring ring-b" /><div className="art-card art-card-back"><span className="art-dash" /><span className="art-dash short" /><span className="art-dash" /></div><div className="art-card art-card-front"><span className="art-sparkle">✳</span><span className="art-line" /><span className="art-line medium" /><span className="art-line short" /><span className="art-divider" /><span className="art-line medium" /></div><span className="art-tag">идея <b>→</b> запрос</span></div></div>
        </section>

        <section className="how section-padding" id="how-it-works">
          <div className="container"><div className="section-heading"><Eyebrow>ВСЁ ПРОЩЕ, ЧЕМ КАЖЕТСЯ</Eyebrow><h2>От идеи до готового промпта —<br /><span>несколько простых шагов.</span></h2></div><div className="steps-grid"><article className="step-card"><span className="step-number">01</span><span className="step-doodle">↗</span><h3>Опиши идею</h3><p>Расскажи обычными словами, что ты хочешь создать, решить или узнать.</p></article><article className="step-card"><span className="step-number">02</span><span className="step-doodle">⌕</span><h3>ИИ разберётся в задаче</h3><p>Сервис поможет определить цель и понять, каких деталей может не хватать.</p></article><article className="step-card"><span className="step-number">03</span><span className="step-doodle">✳</span><h3>Уточним важное</h3><p>Если это действительно необходимо, появятся несколько коротких вопросов.</p></article><article className="step-card"><span className="step-number">04</span><span className="step-doodle">↗</span><h3>Получи готовый промпт</h3><p>Скопируй структурированный запрос и используй его в подходящем сервисе ИИ.</p></article></div></div>
        </section>

        <section className="capabilities section-padding" id="capabilities">
          <div className="container"><div className="section-heading capabilities-heading"><Eyebrow>ОДНА ПЛАТФОРМА — МНОЖЕСТВО ВОЗМОЖНОСТЕЙ</Eyebrow><h2>Для любой идеи.<br /><span>Для твоего следующего проекта.</span></h2><p>От создания видео до разработки сайта — начни с того, что хочешь объяснить искусственному интеллекту.</p></div><div className="usecase-grid">{useCases.map((item, index) => <article className="usecase-card" key={item.title}><div className="usecase-top"><span className="usecase-icon"><Icon name={item.icon} size={23} /></span><span className="usecase-number">0{index + 1}</span></div><h3>{item.title}</h3><p>{item.text}</p><span className="usecase-arrow">↗</span></article>)}</div><p className="usecase-note"><span>✳</span> Это только примеры. Начать можно с любой задачи, которую ты хочешь объяснить ИИ.</p></div>
        </section>

        <section className="platforms section-padding" id="platforms"><div className="container platforms-grid"><div className="platform-copy"><Eyebrow>ИИ-ИНСТРУМЕНТЫ РАЗНЫЕ. ТВОЯ ИДЕЯ — ОДНА.</Eyebrow><h2>Промпт должен подходить не только задаче, <span>но и инструменту.</span></h2><p>Разные платформы ИИ работают по-разному. Young Startup помогает адаптировать структуру запроса под выбранный инструмент. А если ты ещё не определился, можно начать с автоматического подбора.</p><a className="text-link platform-link" href="#workspace">Подобрать автоматически <span>↗</span></a></div><div className="platform-showcase"><div className="platform-showcase-head"><span>ОДНА ЗАДУМКА</span><span>РАЗНЫЕ ИНСТРУМЕНТЫ</span></div><div className="platform-idea"><span className="idea-orbit">✳</span><div><span className="platform-idea-label">НАЧНИ С ИДЕИ</span><strong>«Хочу создать…»</strong></div><span className="idea-arrow">↘</span></div><div className="platform-chips"><span>ChatGPT</span><span>Claude</span><span>Gemini</span><span>Midjourney</span><span>Kling</span><span>Veo</span></div><p className="platform-legal">Названия принадлежат соответствующим правообладателям. Их упоминание не означает официального партнёрства или одобрения Young Startup.</p></div></div></section>

        <section className="benefits section-padding"><div className="container"><div className="section-heading"><Eyebrow>МЕНЬШЕ СЛОЖНОСТИ. БОЛЬШЕ ВОЗМОЖНОСТЕЙ.</Eyebrow><h2>Почему Young Startup?</h2></div><div className="benefits-grid">{benefits.map(([title, text], index) => <article className="benefit" key={title}><span className="benefit-icon"><Icon name="check" size={18} /></span><div><span className="benefit-index">0{index + 1}</span><h3>{title}</h3><p>{text}</p></div></article>)}</div></div></section>

        <section className="audience section-padding" id="audience"><div className="container audience-grid"><div className="audience-intro"><Eyebrow>СОЗДАН ДЛЯ ТЕХ, КТО ХОЧЕТ СОЗДАВАТЬ</Eyebrow><h2>Неважно,<br />на каком этапе <span>ты находишься.</span></h2><p>Ты можешь только задумываться о первом проекте или уже работать над большим продуктом. Young Startup поможет сформулировать следующий шаг.</p></div><div className="audience-list"><div><span className="audience-num">01</span><p><strong>Начинаешь собственный проект?</strong> Сформулируй идею и преврати её в понятный запрос.</p><span className="audience-arrow">↗</span></div><div><span className="audience-num">02</span><p><strong>Создаёшь контент?</strong> Подготовь основу для сценария, визуала или видео.</p><span className="audience-arrow">↗</span></div><div><span className="audience-num">03</span><p><strong>Работаешь с дизайном?</strong> Опиши желаемый стиль и собери структурированный промпт.</p><span className="audience-arrow">↗</span></div><div><span className="audience-num">04</span><p><strong>Разрабатываешь продукт?</strong> Подготовь запрос для кода, архитектуры или прототипа.</p><span className="audience-arrow">↗</span></div><div><span className="audience-num">05</span><p><strong>Учишься новому?</strong> Попроси ИИ объяснить сложную тему в подходящем формате.</p><span className="audience-arrow">↗</span></div><div><span className="audience-num">06</span><p><strong>Только знакомишься с ИИ?</strong> Начни с обычного описания своей задачи.</p><span className="audience-arrow">↗</span></div></div></div></section>

        <section className="mission section-padding"><div className="container mission-inner"><span className="mission-mark">✳</span><Eyebrow>НАЧИНАЕТСЯ С ИДЕИ</Eyebrow><h2>Большие идеи не должны останавливаться из-за <span>сложных формулировок.</span></h2><p>Мы верим, что искусственный интеллект должен быть доступным инструментом для каждого. Не нужно быть специалистом, чтобы создавать, пробовать новое и воплощать свои задумки.</p><div className="mission-bottom"><span>Твоя идея — отправная точка.<br /><strong>Young Startup поможет найти нужные слова.</strong></span><span className="mission-scribble" aria-hidden="true">↗</span></div></div></section>

        <section className="faq section-padding" id="faq"><div className="container faq-grid"><div className="faq-intro"><Eyebrow>ЕСТЬ ВОПРОСЫ?</Eyebrow><h2>Всё важное —<br /><span>коротко и ясно.</span></h2><p>Не нашёл ответа? Начни с описания своей идеи — без сложных терминов.</p><a className="text-link" href="#workspace">Перейти к форме <span>↗</span></a></div><div className="faq-list">{questions.map(([question, answer], index) => <details className="faq-item" key={question}><summary><span className="faq-index">0{index + 1}</span><span>{question}</span><span className="faq-plus" aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></div></section>

        <section className="final-cta"><div className="container final-cta-inner"><Eyebrow light>ТВОЯ СЛЕДУЮЩАЯ ИДЕЯ НАЧИНАЕТСЯ ЗДЕСЬ</Eyebrow><h2>Не усложняй.<br /><span>Просто расскажи, что хочешь создать.</span></h2><p>Начни с идеи. Остальное можно уточнить по пути.</p><a className="button button-cream" href="#workspace">Создать свой промпт <Icon name="arrow" size={18} /></a><span className="cta-deco cta-deco-one" aria-hidden="true">✳</span><span className="cta-deco cta-deco-two" aria-hidden="true">↗</span></div></section>
      </main>

      <footer className="site-footer"><div className="container footer-main"><a className="brand footer-brand" href="#top"><span className="brand-mark"><span /></span><span className="brand-name">young<span>startup</span></span></a><p className="footer-tagline">Твоя идея — точный промпт.</p><nav className="footer-nav" aria-label="Навигация в подвале"><a href="#how-it-works">Как это работает</a><a href="#capabilities">Возможности</a><a href="#faq">Вопросы</a></nav><a className="back-top" href="#top" aria-label="Вернуться наверх">↑</a></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Young Startup. Все права защищены.</span><span>Сделано для идей, которым есть куда расти <b>✳</b></span></div></footer>
    </>
  )
}

export default App
