import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight,
  CircleHelp, Code2, ExternalLink, Github, Globe2, LockKeyhole, Play,
  Rocket, ShieldCheck, Sparkles, Terminal, X, Zap, AlertTriangle, Database,
} from "lucide-react";
import logo from "../assets/logo.png";
import demoVideo from "../assets/LaunchAlly.mp4";

const questions = [
  {
    title: "What are you trying to launch?",
    hint: "We'll use this to understand the shape of your project.",
    options: [
      { value: "static", label: "A website or landing page", detail: "HTML, CSS, static site", icon: Globe2 },
      { value: "frontend", label: "A frontend application", detail: "React, Vite, Next.js", icon: Code2 },
      { value: "fullstack", label: "A full-stack application", detail: "Frontend, backend or database", icon: Terminal },
      { value: "unsure", label: "I'm not sure yet", detail: "Help me figure it out", icon: CircleHelp },
    ],
  },
  {
    title: "Where is your project right now?",
    hint: "No technical knowledge required.",
    options: [
      { value: "github", label: "It's already on GitHub", detail: "I can share or connect a repository", icon: Github },
      { value: "local", label: "It's on my computer", detail: "I haven't put it on GitHub yet", icon: Terminal },
      { value: "builder", label: "I built it with an AI tool", detail: "Lovable, Bolt, Replit or similar", icon: Sparkles },
      { value: "none", label: "I don't have a project yet", detail: "I'm still exploring", icon: CircleHelp },
    ],
  },
  {
    title: "What is stopping you from going live?",
    hint: "Choose the closest answer. You can change it later.",
    options: [
      { value: "setup", label: "I don't know how to deploy it", detail: "The setup feels too technical", icon: Rocket },
      { value: "error", label: "Deployment keeps failing", detail: "I get errors or a failed build", icon: Code2 },
      { value: "domain", label: "I need a domain and hosting", detail: "I want a public website", icon: Globe2 },
      { value: "security", label: "I want to understand security", detail: "I want sensible protection in place", icon: ShieldCheck },
    ],
  },
  {
    title: "What kind of help would be most useful?",
    hint: "This helps us suggest the next step—not a binding quote.",
    options: [
      { value: "guided", label: "Guide me through it", detail: "I want to do it myself with clear steps", icon: Sparkles },
      { value: "done", label: "Help me get it live", detail: "I'd rather have someone help with setup", icon: Zap },
      { value: "learn", label: "Explain what's going wrong", detail: "I want to understand and fix the issue", icon: CircleHelp },
    ],
  },
];

const buildLaunchResult = (answers) => {
  const project = answers[0] || "unsure";
  const location = answers[1] || "none";
  const blocker = answers[2] || "setup";
  const help = answers[3] || "guided";

  const profiles = {
    static: {
      title: "A static website is probably the simplest place to start.",
      summary: "If your project is mainly HTML, CSS, images and browser-side JavaScript, it may be publishable as a static site without running your own application server.",
      requirements: ["Find the folder that contains your website files.", "Check whether the project needs a build step or can be published as-is.", "Choose a host that supports custom domains and HTTPS."],
      watchout: "If the site uses forms, authentication, server-side code or a database, it may need additional services beyond static hosting."
    },
    frontend: {
      title: "Check the build setup before choosing where to publish.",
      summary: "A React, Vite or Next.js frontend usually needs the correct install command, build command and output directory. Those settings depend on the repository, not just the framework name.",
      requirements: ["Identify the package manager from the lockfile.", "Confirm the build script in package.json.", "Confirm the output folder and any required environment variables."],
      watchout: "A frontend that calls an API may also depend on a separate backend. Publishing the frontend alone won't make that backend available."
    },
    fullstack: {
      title: "Map the whole application before deploying it.",
      summary: "A full-stack project may contain a frontend, backend, database, background jobs and secrets. These parts need to be identified and configured together.",
      requirements: ["Separate frontend and backend responsibilities.", "List required environment variables without sharing their secret values.", "Identify the database and any persistent storage or background jobs."],
      watchout: "A static-site host alone is not enough for every full-stack application. Hosting compatibility must be checked before promising a deployment."
    },
    unsure: {
      title: "Start by identifying what your project actually contains.",
      summary: "You don't need to know the technical category. A repository review can help identify the framework, build process and whether the project needs a backend or database.",
      requirements: ["Find the project folder or GitHub repository.", "Look for a README and package/configuration files.", "Describe what visitors should be able to do on the finished website."],
      watchout: "Don't choose a hosting plan until you know whether the project is static, frontend-only or full-stack."
    }
  };
  const profile = profiles[project] || profiles.unsure;
  const blockerAdvice = {
    setup: "Your main need is guided setup. The useful next step is to check the repository and turn the required settings into a short, understandable checklist.",
    error: "Your main need is troubleshooting. Keep the exact build or deployment error, the build log around the first failure, and the repository's build settings. Avoid changing several settings at once.",
    domain: "Your main need is publishing and domain setup. You'll need access to the domain's DNS settings and a host that can issue HTTPS for your domain.",
    security: "Your main need is a safe baseline. Start with HTTPS, protected secrets, least-privilege access and the hosting provider's available abuse/bot controls. A quiz cannot assess whether your live site is secure."
  };
  const sourceAdvice = {
    github: "Because the project is already on GitHub, the next useful step is to inspect its repository structure and configuration files.",
    local: "Because the project is still on your computer, first put it in a Git repository and make sure no .env files, passwords or API keys are committed.",
    builder: "AI-built projects still need a normal project check. Export or connect the generated code, then verify its framework, build settings and any external services it uses.",
    none: "You don't need deployment yet. First decide what the site should do and create a small working project; hosting decisions can come after that."
  };
  const helpAdvice = {
    guided: "Best fit: a guided checklist you can follow yourself, with plain-language explanations for each setting.",
    done: "Best fit: a scoped setup review. Before anyone charges you, confirm the framework, hosting route, access required, deliverables and what is excluded.",
    learn: "Best fit: a diagnostic review that explains the first failing step and gives you a prioritised fix list rather than changing files without explanation."
  };
  const next = blockerAdvice[blocker] || blockerAdvice.setup;
  return {
    ...profile,
    source: sourceAdvice[location] || sourceAdvice.none,
    blocker: next,
    help: helpAdvice[help] || helpAdvice.guided,
    projectLabel: questions[0].options.find((o) => o.value === project)?.label || "Not sure yet",
    sourceLabel: questions[1].options.find((o) => o.value === location)?.label || "Not specified",
    blockerLabel: questions[2].options.find((o) => o.value === blocker)?.label || "Project guidance",
    helpLabel: questions[3].options.find((o) => o.value === help)?.label || "Guidance"
  };
};

export default function Landing() {
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const result = useMemo(() => buildLaunchResult(answers), [answers]);
  const progress = showResult ? 100 : ((activeQuestion + 1) / questions.length) * 100;

  const chooseAnswer = (value) => setAnswers((current) => ({ ...current, [activeQuestion]: value }));
  const nextQuestion = () => {
    if (!answers[activeQuestion]) return;
    if (activeQuestion === questions.length - 1) setShowResult(true);
    else setActiveQuestion((current) => current + 1);
  };
  const resetQuiz = () => {
    setAnswers({});
    setActiveQuestion(0);
    setShowResult(false);
  };

  return (
    <div className="la-page">
      <style>{styles}</style>
      <header className="la-nav">
        <div className="la-nav-inner">
          <Link className="la-brand" to="/" aria-label="LaunchAlly home">
            <img src={logo} alt="" />
            <span>LaunchAlly</span>
          </Link>
          <nav className={`la-nav-links ${mobileMenu ? "is-open" : ""}`} aria-label="Main navigation">
            <a href="#how-it-works" onClick={() => setMobileMenu(false)}>How it works</a>
            <a href="#repository-check" onClick={() => setMobileMenu(false)}>Repository check</a>
            <a href="#use-cases" onClick={() => setMobileMenu(false)}>Who it's for</a>
            <a href="#pricing" onClick={() => setMobileMenu(false)}>Pricing</a>
            <Link to="/login" onClick={() => setMobileMenu(false)}>Log in</Link>
            <Link className="la-nav-cta" to="/register" onClick={() => setMobileMenu(false)}>Get started <ArrowUpRight size={15} /></Link>
          </nav>
          <button className="la-menu-toggle" onClick={() => setMobileMenu((v) => !v)} aria-label="Toggle navigation">
            {mobileMenu ? <X /> : <span>☰</span>}
          </button>
        </div>
      </header>

      <main>
        <section className="la-hero">
          <div className="la-hero-glow" />
          <div className="la-container la-hero-grid">
            <div className="la-hero-copy">
              <div className="la-eyebrow"><span className="la-live-dot" /> REPOSITORY CHECKS · DEPLOYMENT · PROJECT WORKSPACE</div>
              <h1>Your project is built.<br /><span>Let’s get it live.</span></h1>
              <p className="la-hero-lead">Connect a public GitHub repository. LaunchAlly checks how the project is put together, identifies its build setup and helps you work through the steps to deployment, without making you decode every setting yourself.</p>
              <div className="la-hero-actions">
                <a className="la-button la-button-primary" href="#repository-check">See repository analysis <ArrowRight size={17} /></a>
                <button className="la-button la-button-ghost" onClick={() => setShowVideo(true)}><Play size={16} fill="currentColor" /> Watch the demo</button>
              </div>
              <div className="la-trust-line"><span><Check size={14} /> Repository-aware setup</span><span><Check size={14} /> Clearer build information</span><span><Check size={14} /> You stay in control</span></div>
            </div>
            <div className="la-demo-wrap">
              <div className="la-demo-top"><span className="la-window-dots"><i /><i /><i /></span><span>launchally / project overview</span><span className="la-demo-status"><b /> Preview</span></div>
              <div className="la-demo-screen">
                <div className="la-demo-sidebar"><div className="la-mini-logo"><img src={logo} alt="" /></div><div className="la-side-line active" /><div className="la-side-line" /><div className="la-side-line short" /><div className="la-side-bottom" /></div>
                <div className="la-demo-content">
                  <div className="la-demo-heading"><div><small>PROJECT OVERVIEW</small><strong>my-awesome-website</strong></div><span className="la-status-pill"><i /> Example</span></div>
                  <div className="la-demo-url"><Globe2 size={15} /><span>your-project.example</span><ArrowUpRight size={14} /></div>
                  <div className="la-deploy-flow"><div className="la-flow-step done"><span><Github size={17} /></span><b>Repository</b><small>Connected</small></div><div className="la-flow-connector done" /><div className="la-flow-step done"><span><Code2 size={17} /></span><b>Configuration</b><small>Checked</small></div><div className="la-flow-connector" /><div className="la-flow-step"><span><Rocket size={17} /></span><b>Go live</b><small>Next step</small></div></div>
                  <div className="la-demo-bottom"><div><small>DEPLOYMENT CHECK</small><strong><ShieldCheck size={16} /> Build settings identified</strong></div><span className="la-demo-check"><Check size={18} /></span></div>
                </div>
              </div>
              <div className="la-demo-caption"><Sparkles size={14} /> Example interface · your results come from your repository</div>
            </div>
          </div>
          <a className="la-scroll-cue" href="#how-it-works">Explore how it works <ArrowDown size={14} /></a>
        </section>

        <section className="la-section la-problem" id="the-problem">
          <div className="la-container">
            <div className="la-section-heading la-heading-centered">
              <span className="la-kicker">The part nobody tells you about</span>
              <h2>Building is exciting.<br /><span>Getting it live can get messy.</span></h2>
              <p>Your idea might be ready—but deployment can introduce a whole new set of unfamiliar decisions.</p>
            </div>
            <div className="la-problem-grid">
              <article className="la-problem-card"><span className="la-visual-icon"><Github size={21}/></span><div><h3>Where do I even start?</h3><p>Repositories, frameworks, build commands and hosting choices can feel like a different language when all you want is to publish your project.</p></div><span className="la-problem-index">01</span></article>
              <article className="la-problem-card"><span className="la-visual-icon"><AlertTriangle size={21}/></span><div><h3>Why did the deployment fail?</h3><p>A failed build often gives you logs without explaining what matters, where the problem starts or what to try next.</p></div><span className="la-problem-index">02</span></article>
              <article className="la-problem-card"><span className="la-visual-icon"><Database size={21}/></span><div><h3>What else does my project need?</h3><p>Environment variables, APIs, databases and domains can turn a simple website launch into several disconnected tasks.</p></div><span className="la-problem-index">03</span></article>
            </div>
            <div className="la-problem-note"><Sparkles size={17}/><span>LaunchAlly is designed to make those steps easier to understand—without pretending every project is identical.</span></div>
          </div>
        </section>

        <section className="la-section la-how" id="how-it-works">
          <div className="la-container">
            <div className="la-section-heading"><span className="la-kicker">A simpler process</span><h2>Three steps. Less guesswork.</h2><p>You focus on what you're building. We'll help make the path to launch easier to understand.</p></div>
            <div className="la-steps-grid">
              <article className="la-step-card"><div className="la-step-number">01</div><div className="la-step-icon"><Github size={23} /></div><h3>Connect</h3><p>Start with your GitHub project. If you're not sure how it's structured, the project check helps identify what we're working with.</p><span className="la-step-tag">Your project</span></article>
              <article className="la-step-card featured"><div className="la-step-number">02</div><div className="la-step-icon"><Sparkles size={23} /></div><h3>Configure</h3><p>Understand the framework, build settings and requirements before trying to publish. Get clear explanations instead of cryptic errors.</p><span className="la-step-tag">A clear setup</span></article>
              <article className="la-step-card"><div className="la-step-number">03</div><div className="la-step-icon"><Rocket size={23} /></div><h3>Go live</h3><p>Deploy through a supported hosting route, then get a clear handover so you know where your website lives and what to do next.</p><span className="la-step-tag">Your live website</span></article>
            </div>
          </div>
        </section>

        <section className="la-section la-repository" id="repository-check">
          <div className="la-container la-repository-layout">
            <div className="la-repository-copy">
              <span className="la-kicker">Start with the code you already have</span>
              <h2>Not another generic checklist.<br /><span>A look at your actual project.</span></h2>
              <p>Once you create an account and add a public GitHub repository as a project, LaunchAlly analyses its structure and looks for the information needed to plan a deployment.</p>
              <ul className="la-repository-list">
                <li><Check size={16}/> Detects supported frameworks and project type</li>
                <li><Check size={16}/> Identifies package manager and build commands</li>
                <li><Check size={16}/> Shows output settings, warnings and deployment route</li>
              </ul>
              <Link className="la-button la-button-primary" to="/register">Create a free account <ArrowUpRight size={16}/></Link>
              <small className="la-repository-note">Repository analysis currently supports public GitHub repositories. Private repository access and unsupported project types need separate handling.</small>
            </div>
            <div className="la-analysis-card" aria-label="Illustrative example of repository analysis">
              <div className="la-analysis-top"><span><Github size={16}/> REPOSITORY ANALYSIS</span><b>EXAMPLE RESULT</b></div>
              <div className="la-analysis-repo"><div className="la-analysis-avatar">GH</div><div><strong>your-project</strong><small>main branch · public repository</small></div><span className="la-analysis-tag">Checked</span></div>
              <div className="la-analysis-fields">
                <div><small>PROJECT TYPE</small><strong>Frontend application</strong></div>
                <div><small>FRAMEWORK</small><strong>Vite / React</strong></div>
                <div><small>PACKAGE MANAGER</small><strong>npm</strong></div>
                <div><small>BUILD COMMAND</small><strong><code>npm run build</code></strong></div>
                <div><small>OUTPUT DIRECTORY</small><strong><code>dist</code></strong></div>
                <div><small>DEPLOYMENT ROUTE</small><strong>Supported route detected</strong></div>
              </div>
              <div className="la-analysis-warning"><AlertTriangle size={15}/><span><strong>What needs attention?</strong><small>Warnings and project-specific requirements are shown when detected.</small></span></div>
              <p className="la-analysis-caption">Illustrative example only. Actual findings depend on the repository.</p>
            </div>
          </div>
        </section>

        <section className="la-section la-use-cases" id="use-cases">
          <div className="la-container">
            <div className="la-section-heading"><span className="la-kicker">Made for people building things</span><h2>Wherever you are in your build, start here.</h2><p>Different projects have different launch needs. LaunchAlly helps you understand the next step for yours.</p></div>
            <div className="la-use-grid">
              <article className="la-use-card la-use-featured"><div className="la-use-art art-ai"><span className="art-window"><i></i><i></i><i></i><b>your-app/</b><em>✦ generated project</em><small>src&nbsp;&nbsp; package.json&nbsp;&nbsp; README</small></span><span className="art-spark">✦</span></div><div className="la-use-body"><span className="la-use-label">01 / AI BUILDERS</span><h3>You made it with AI. Now make sense of the launch.</h3><p>For projects created with tools like Lovable, Bolt or Replit. Understand the generated project and what it needs before publishing.</p><a href="#launch-check">Check an AI-built project <ArrowUpRight size={15}/></a></div></article>
              <article className="la-use-card"><div className="la-use-art art-founder"><div className="art-browser"><span></span><span></span><span></span><b>your-idea.com</b><div className="art-browser-lines"><i></i><i></i><i></i></div></div><div className="art-orbit">↗</div></div><div className="la-use-body"><span className="la-use-label">02 / INDIE FOUNDERS</span><h3>Get your first product online.</h3><p>For solo founders and makers who want to focus on their product instead of getting lost in hosting configuration.</p><a href="#how-it-works">See how it works <ArrowUpRight size={15}/></a></div></article>
              <article className="la-use-card"><div className="la-use-art art-dev"><div className="art-terminal"><span>terminal — project</span><code><i>$</i> npm run build</code><code className="terminal-ok">✓ build completed</code><code><i>$</i> ready to deploy</code></div></div><div className="la-use-body"><span className="la-use-label">03 / DEVELOPERS</span><h3>Spend less time guessing at deployment errors.</h3><p>For developers who want repository checks, clearer configuration context and a more understandable deployment workflow.</p><a href="#launch-check">Get a project checklist <ArrowUpRight size={15}/></a></div></article>
              <article className="la-use-card"><div className="la-use-art art-team"><div className="art-team-card"><span className="team-avatar">A</span><span className="team-avatar second">M</span><span className="team-avatar third">J</span><b>One shared project space</b><small>Projects · deployments · team</small></div></div><div className="la-use-body"><span className="la-use-label">04 / SMALL TEAMS</span><h3>Keep projects and people organised.</h3><p>For small teams that need a shared place to manage projects, deployment activity and team access.</p><a href="#pricing">Compare plans <ArrowUpRight size={15}/></a></div></article>
            </div>
          </div>
        </section>

        <section className="la-section la-product-view" id="product-experience">
          <div className="la-container la-product-layout">
            <div className="la-product-copy"><span className="la-kicker">A clearer project workspace</span><h2>See what matters.<br /><span>Know what to do next.</span></h2><p>See the information that matters before you deploy: what the project uses, how it builds, which output it creates and what may need attention.</p><div className="la-product-points"><div><span><Check size={15}/></span><p><strong>Repository analysis</strong><small>Identify project type, framework, package manager and build setup.</small></p></div><div><span><Check size={15}/></span><p><strong>Deployment status</strong><small>Follow supported deployments and review their status.</small></p></div><div><span><Check size={15}/></span><p><strong>Actionable feedback</strong><small>See warnings and understand which settings may need attention.</small></p></div></div><a className="la-text-link" href="#launch-check">Find your next step <ArrowRight size={16}/></a></div>
            <div className="la-product-visual"><div className="la-product-window"><div className="la-product-window-top"><span className="la-window-dots"><i/><i/><i/></span><small>LAUNCHALLY / WORKSPACE</small><span className="la-product-avatar">A</span></div><div className="la-product-window-body"><aside><b>LA</b><i className="active"></i><i></i><i></i><i></i></aside><div className="la-product-main"><div className="la-product-title"><div><small>OVERVIEW</small><strong>My projects</strong></div><span>+ New project</span></div><div className="la-product-metrics"><div><small>PROJECTS</small><b>04</b><em>Across your teams</em></div><div><small>DEPLOYMENTS</small><b>12</b><em>Recent activity</em></div></div><div className="la-product-list"><div className="la-product-list-head"><b>Recent projects</b><small>View all ↗</small></div><div><i className="project-dot purple"></i><span><b>my-website</b><small>React · main branch</small></span><em>● Live</em></div><div><i className="project-dot green"></i><span><b>saas-dashboard</b><small>Next.js · main branch</small></span><em>● Ready</em></div><div><i className="project-dot orange"></i><span><b>portfolio-site</b><small>Static · production</small></span><em>● Live</em></div></div><div className="la-product-insight"><Sparkles size={14}/><span><b>Next step</b><small>Review the build settings before your next deployment.</small></span></div></div></div></div><p className="la-product-caption">Illustrative interface concept. Your actual dashboard shows your account's real projects and deployment data.</p></div>
          </div>
        </section>

        <section className="la-section la-quiz-section" id="launch-check">
          <div className="la-container la-quiz-layout">
            <div className="la-quiz-intro"><span className="la-kicker">No repository yet?</span><h2>Build a starting plan first.</h2><p>If you are still shaping the idea or have not put your code on GitHub, answer a few questions and get a practical checklist. Already have a repository? Use the real repository analysis above.</p><div className="la-quiz-benefit"><span><Check size={15} /> Takes about a minute</span><span><Check size={15} /> No technical knowledge needed</span><span><Check size={15} /> No commitment</span></div></div>
            <div className="la-quiz-card">
              {!showResult ? <>
                <div className="la-quiz-top"><span>YOUR PROJECT STARTER PLAN</span><span>{activeQuestion + 1} / {questions.length}</span></div>
                <div className="la-progress"><span style={{ width: `${progress}%` }} /></div>
                <div className="la-quiz-question"><h3>{questions[activeQuestion].title}</h3><p>{questions[activeQuestion].hint}</p></div>
                <div className="la-options">
                  {questions[activeQuestion].options.map(({ value, label, detail, icon: Icon }) => (
                    <button key={value} className={`la-option ${answers[activeQuestion] === value ? "selected" : ""}`} onClick={() => chooseAnswer(value)}>
                      <span className="la-option-icon"><Icon size={18} /></span><span className="la-option-copy"><strong>{label}</strong><small>{detail}</small></span><span className="la-radio" />
                    </button>
                  ))}
                </div>
                <div className="la-quiz-controls">
                  <button className="la-back-button" onClick={() => activeQuestion === 0 ? resetQuiz() : setActiveQuestion((v) => v - 1)} disabled={activeQuestion === 0}><ChevronLeft size={16} /> Back</button>
                  <button className="la-button la-button-primary la-next-button" onClick={nextQuestion} disabled={!answers[activeQuestion]}>{activeQuestion === questions.length - 1 ? "See my result" : "Continue"} <ChevronRight size={16} /></button>
                </div>
              </> : <div className="la-result">
                <div className="la-result-icon"><Check size={25} /></div><span className="la-kicker">YOUR STARTING PLAN</span><h3>{result.title}</h3><p>{result.summary}</p>
                <div className="la-result-summary"><div><small>PROJECT TYPE</small><strong>{result.projectLabel}</strong></div><div><small>WHERE IT IS NOW</small><strong>{result.sourceLabel}</strong></div><div><small>MAIN CHALLENGE</small><strong>{result.blockerLabel}</strong></div><div><small>HELP PREFERENCE</small><strong>{result.helpLabel}</strong></div></div>
                <div className="la-result-detail"><strong><Check size={14}/> Your practical next steps</strong><ul>{result.requirements.map((item) => <li key={item}>{item}</li>)}</ul></div>
                <div className="la-result-detail"><strong><CircleHelp size={14}/> What to consider</strong><p>{result.watchout}</p><p>{result.source}</p><p>{result.blocker}</p><p>{result.help}</p></div>
                <div className="la-result-actions"><Link className="la-button la-button-primary" to="/register">Continue to LaunchAlly <ArrowRight size={16} /></Link><button className="la-back-button" onClick={resetQuiz}>Retake check</button></div>
                <small className="la-disclaimer">This plan is based on your answers. For a technical repository analysis, add a public GitHub project to your LaunchAlly workspace. This questionnaire does not inspect code or perform a security audit.</small>
              </div>}
            </div>
          </div>
        </section>

        <section className="la-section la-rescue-section" id="pricing">
          <div className="la-container">
            <div className="la-section-heading">
              <span className="la-kicker">Simple, transparent plans</span>
              <h2>Start free. Upgrade to Pro when you're ready.</h2>
              <p>Use LaunchAlly for free while you get started. Move to Pro when you need more deployment capacity and access to supported hosting features.</p>
            </div>
            <div className="la-pricing-grid la-pricing-two">
              <article className="la-plan-card">
                <span className="la-price-label">START BUILDING</span>
                <h3>Free</h3>
                <div className="la-price">€0 <small>/ forever</small></div>
                <p>Build your workspace freely and use five deployments every month.</p>
                <ul>
                  <li><Check size={15}/> Unlimited teams and projects</li>
                  <li><Check size={15}/> 5 deployments per month across your account</li>
                  <li><Check size={15}/> Team collaboration</li>
                  <li><Check size={15}/> Up to 3 active members per team</li>
                  <li><Check size={15}/> Repository analysis and deployment logs</li>
                </ul>
                <Link className="la-button la-button-ghost la-full-button" to="/register">Create a free account <ArrowUpRight size={16}/></Link>
              </article>
              <article className="la-plan-card la-plan-featured">
                <span className="la-price-label">ONE PLAN. FULL ACCESS.</span>
                <h3>Pro</h3>
                <div className="la-price">€7 <small>/ month</small></div>
                <p>One simple plan for unlimited deployment and LaunchAlly hosting features.</p>
                <ul>
                  <li><Check size={15}/> Unlimited deployments</li>
                  <li><Check size={15}/> Unlimited teams and projects</li>
                  <li><Check size={15}/> Unlimited team members and invitations</li>
                  <li><Check size={15}/> Access to supported deployment routes</li>
                  <li><Check size={15}/> LaunchAlly hosting access for supported projects</li>
                  <li><Check size={15}/> Advanced deployment insights and troubleshooting</li>
                </ul>
                <Link className="la-button la-button-primary la-full-button" to="/register">Get LaunchAlly Pro <ArrowUpRight size={16}/></Link>
              </article>
            </div>
            <p className="la-pricing-footnote">Five free deployments are shared across your account each calendar month, regardless of how many teams or projects you create. Pro includes unlimited LaunchAlly deployments. Third-party infrastructure usage, domain registration, databases and other provider charges may be billed separately and are not unlimited.</p>
          </div>
        </section>

        <section className="la-section la-principles">
          <div className="la-container"><div className="la-section-heading"><span className="la-kicker">Built around clarity</span><h2>Technology should feel manageable.</h2><p>LaunchAlly is focused on making the launch process easier to understand—not asking you to become a DevOps engineer.</p></div><div className="la-principles-grid"><div><ShieldCheck size={22} /><h3>Security-conscious</h3><p>We aim to use established hosting and security providers rather than inventing infrastructure from scratch.</p></div><div><CircleHelp size={22} /><h3>Clear explanations</h3><p>Understand what a setting means and what a deployment error is asking you to fix.</p></div><div><Zap size={22} /><h3>Practical first steps</h3><p>Start with what your project actually needs. Avoid unnecessary configuration and features.</p></div></div></div>
        </section>

        <section className="la-bottom-cta"><div className="la-container"><span className="la-kicker">Ready when you are</span><h2>Make your next launch<br /><span>feel a little simpler.</span></h2><p>Start with the Launch Check and find the next step for your project.</p><a className="la-button la-button-primary" href="#repository-check">See repository analysis <ArrowRight size={17} /></a></div></section>

        <section className="la-section la-faq" id="faq">
          <div className="la-container la-faq-layout">
            <div className="la-faq-intro"><span className="la-kicker">A few useful answers</span><h2>Good questions.<br /><span>Clear answers.</span></h2><p>Still deciding whether LaunchAlly fits your project? Start here.</p><a className="la-text-link" href="#footer-contact">Contact LaunchAlly <ArrowUpRight size={15}/></a></div>
            <div className="la-faq-list">
              <details><summary>What kinds of projects can I use LaunchAlly with?<span>+</span></summary><p>LaunchAlly is designed for supported web projects, including common frontend frameworks and selected full-stack setups. Compatibility depends on the repository structure, build process, runtime and external services required.</p></details>
              <details><summary>Do I need to understand deployment?<span>+</span></summary><p>No. LaunchAlly is intended to make project setup and deployment easier to understand. Some projects still require technical configuration, and we aim to explain what needs attention rather than hide important details.</p></details>
              <details><summary>What is included in the Free plan?<span>+</span></summary><p>Free includes unlimited teams and projects, five deployments per account each month, team collaboration and up to three active members per team.</p></details>
              <details><summary>What do I get with Pro?<span>+</span></summary><p>Pro costs €7 per month and includes unlimited LaunchAlly deployments, unlimited teams and projects, unlimited team members and access to supported LaunchAlly hosting features. Third-party infrastructure, domain and database charges may be separate.</p></details>
              <details><summary>Is LaunchAlly a replacement for Vercel or Cloudflare?<span>+</span></summary><p>LaunchAlly is focused on making repository analysis, deployment setup and project management easier to understand. It does not claim to replace the global infrastructure of providers such as Vercel or Cloudflare. The available deployment and hosting routes depend on the integrations currently supported by LaunchAlly.</p></details>
              <details><summary>Does €7 include unlimited hosting usage?<span>+</span></summary><p>Pro includes access to LaunchAlly's supported hosting and deployment features. It does not mean unlimited third-party compute, storage, bandwidth, domains or database usage. Any provider usage charges must be shown clearly before you incur them.</p></details>
              <details><summary>Does LaunchAlly analyse my actual repository?<span>+</span></summary><p>Yes. When you create a project with a supported public GitHub repository, LaunchAlly analyses the repository structure and identifies project type, supported framework, package manager, build settings, output directory and potential warnings. The optional project planner is a separate questionnaire and does not inspect code. Repository analysis is not a security audit or a guarantee that every project can be deployed.</p></details>
            </div>
          </div>
        </section>
      </main>

      <footer className="la-footer">
        <div className="la-container la-footer-main">
          <div className="la-footer-brand"><Link className="la-brand" to="/"><img src={logo} alt=""/><span>LaunchAlly</span></Link><p>Repository checks and clearer deployment steps for people building websites and apps.</p></div>
          <div className="la-footer-column"><b>Explore</b><a href="#how-it-works">How it works</a><a href="#use-cases">Who it's for</a><a href="#launch-check">Launch Check</a><a href="#pricing">Pricing</a></div>
          <div className="la-footer-column"><b>Account</b><Link to="/register">Create account</Link><Link to="/login">Log in</Link><a href="#faq">FAQ</a></div>
          <div className="la-footer-column" id="footer-contact"><b>Get in touch</b><a href="https://x.com/LaunchAllyceo" target="_blank" rel="noreferrer">Message us on X <ArrowUpRight size={12}/></a><a href="#faq">Read the FAQs</a><Link to="/register">Create an account</Link><span>Have a question about launching your project? Reach out on X.</span></div>
        </div>
        <div className="la-container la-footer-bottom"><span>© {new Date().getFullYear()} LaunchAlly. All rights reserved.</span><a className="la-x-link" href="https://x.com/LaunchAllyceo" target="_blank" rel="noreferrer">Follow @LaunchAllyceo on X <ArrowUpRight size={12}/></a></div>
      </footer>

      {showVideo && <div className="la-modal-backdrop" role="presentation" onClick={() => setShowVideo(false)}><div className="la-video-modal" role="dialog" aria-modal="true" aria-label="LaunchAlly product demo" onClick={(event) => event.stopPropagation()}><div className="la-modal-header"><strong>See how LaunchAlly works</strong><button onClick={() => setShowVideo(false)} aria-label="Close video"><X /></button></div><video src={demoVideo} controls autoPlay playsInline /><p>This is a product demonstration. Actual compatibility and deployment results depend on the project.</p></div></div>}
    </div>
  );
}

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');
:root{scroll-behavior:smooth}.la-page{--bg:#080a13;--panel:#101321;--panel2:#14182a;--line:rgba(255,255,255,.09);--muted:#a1a8bc;--purple:#e15b55;--pink:#f19a78;background:var(--bg);color:#f7f7fc;font-family:'DM Sans',Inter,system-ui,sans-serif;overflow:hidden}.la-page *{box-sizing:border-box}.la-container{width:min(1160px,calc(100% - 48px));margin:0 auto}.la-nav{position:sticky;top:0;z-index:50;background:rgba(8,10,19,.78);backdrop-filter:blur(20px);border-bottom:1px solid var(--line)}.la-nav-inner{width:min(1240px,calc(100% - 48px));height:76px;margin:auto;display:flex;align-items:center;justify-content:space-between}.la-brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:white;font:800 19px Manrope,sans-serif;letter-spacing:-.7px}.la-brand img{width:34px;height:34px;object-fit:contain}.la-nav-links{display:flex;align-items:center;gap:30px}.la-nav-links a,.la-footer a{color:#b4b8c9;text-decoration:none;font-size:13px;font-weight:600;transition:color .2s}.la-nav-links a:hover,.la-footer a:hover{color:white}.la-nav-links .la-nav-cta{display:inline-flex;align-items:center;gap:7px;background:#e46a5f;color:#0c0b18;padding:12px 17px;border-radius:10px;font-weight:800}.la-menu-toggle{display:none;background:none;border:0;color:white;font-size:24px}.la-hero{position:relative;padding:100px 0 50px;min-height:690px;background:radial-gradient(ellipse at 75% 12%,rgba(128,99,255,.18),transparent 35%),radial-gradient(ellipse at 8% 38%,rgba(221,122,255,.1),transparent 30%),#080a13}.la-hero-glow{position:absolute;width:480px;height:480px;right:-180px;top:100px;background:#795fff;filter:blur(180px);opacity:.13;pointer-events:none}.la-hero-grid{position:relative;display:grid;grid-template-columns:1fr 1.03fr;gap:65px;align-items:center}.la-eyebrow,.la-kicker{display:inline-flex;align-items:center;gap:9px;color:#f0a08a;font-size:11px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase}.la-eyebrow{padding:9px 13px;border:1px solid rgba(168,147,255,.25);background:rgba(153,129,255,.08);border-radius:100px;letter-spacing:.7px;text-transform:none;font-size:12px}.la-live-dot,.la-demo-status b{width:7px;height:7px;border-radius:50%;background:#79e6b1;box-shadow:0 0 12px #79e6b1}.la-hero h1,.la-bottom-cta h2{font:800 clamp(45px,5.3vw,70px)/1.04 Manrope,sans-serif;letter-spacing:-3.8px;margin:27px 0 22px}.la-hero h1 span,.la-bottom-cta h2 span{background:linear-gradient(100deg,#f08a72 10%,#f3a17d 85%);-webkit-background-clip:text;background-clip:text;color:transparent}.la-hero-lead{font-size:17px;line-height:1.8;color:#a8aec1;max-width:530px;margin:0}.la-hero-actions{display:flex;align-items:center;gap:13px;margin-top:32px;flex-wrap:wrap}.la-button{min-height:48px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:0 19px;border-radius:11px;text-decoration:none;border:0;font:700 13px 'DM Sans',sans-serif;cursor:pointer;transition:transform .2s,filter .2s,background .2s}.la-button:hover{transform:translateY(-2px);filter:brightness(1.08)}.la-button-primary{background:linear-gradient(105deg,#e46a5f,#f19a78);color:#100d20;box-shadow:0 10px 35px rgba(151,123,255,.2)}.la-button-ghost{background:rgba(255,255,255,.045);border:1px solid var(--line);color:#f0effa}.la-trust-line{display:flex;gap:20px;flex-wrap:wrap;margin-top:27px;color:#858da5;font-size:11px}.la-trust-line span{display:flex;align-items:center;gap:6px}.la-trust-line svg{color:#86e0b7}.la-demo-wrap{border:1px solid rgba(202,190,255,.2);background:linear-gradient(145deg,rgba(26,28,49,.97),rgba(12,14,25,.98));border-radius:19px;padding:12px;box-shadow:0 35px 100px rgba(0,0,0,.4),0 0 65px rgba(142,115,255,.12);transform:perspective(1200px) rotateY(-4deg) rotateX(2deg)}.la-demo-top{height:36px;display:flex;align-items:center;justify-content:space-between;padding:0 8px;color:#8289a0;font-size:9px}.la-window-dots{display:flex;gap:4px}.la-window-dots i{width:6px;height:6px;border-radius:50%;background:#4b5065}.la-demo-status{display:flex;align-items:center;gap:6px;color:#9da5ba}.la-demo-status b{width:5px;height:5px}.la-demo-screen{display:flex;min-height:300px;border:1px solid rgba(255,255,255,.07);border-radius:12px;overflow:hidden;background:#0d1020}.la-demo-sidebar{width:53px;border-right:1px solid var(--line);padding:16px 12px;display:flex;align-items:center;flex-direction:column;gap:17px}.la-mini-logo img{width:23px;height:23px;object-fit:contain}.la-side-line{height:6px;width:23px;border-radius:5px;background:#30354c}.la-side-line.active{background:#a18eff}.la-side-line.short{width:15px}.la-side-bottom{margin-top:auto;width:22px;height:22px;border-radius:50%;background:#282d43}.la-demo-content{padding:22px 22px 17px;flex:1;min-width:0}.la-demo-heading{display:flex;justify-content:space-between;align-items:center;gap:10px}.la-demo-heading small,.la-demo-bottom small{display:block;color:#777f99;font-size:8px;letter-spacing:1.2px;margin-bottom:6px}.la-demo-heading strong{font:700 16px Manrope}.la-status-pill{font-size:9px;color:#8ee4b8;background:rgba(71,190,131,.1);border:1px solid rgba(71,190,131,.2);border-radius:30px;padding:6px 9px}.la-status-pill i{display:inline-block;width:5px;height:5px;background:#7de0aa;border-radius:50%;margin-right:5px}.la-demo-url{display:flex;align-items:center;gap:9px;margin-top:18px;padding:11px 12px;border:1px solid var(--line);border-radius:8px;color:#a9b0c5;font-size:10px}.la-demo-url span{flex:1}.la-deploy-flow{display:flex;align-items:center;margin:29px 0 27px}.la-flow-step{display:flex;flex-direction:column;align-items:center;gap:7px;min-width:72px;color:#737b93}.la-flow-step>span{width:39px;height:39px;border:1px solid #343951;background:#171b2d;border-radius:11px;display:grid;place-items:center}.la-flow-step.done>span{border-color:rgba(163,143,255,.5);background:rgba(156,137,255,.13);color:#c4b8ff}.la-flow-step b{font-size:9px;color:#dce0ee}.la-flow-step small{font-size:8px;color:#7e879e}.la-flow-connector{height:1px;background:#343951;flex:1;margin-top:-30px}.la-flow-connector.done{background:linear-gradient(90deg,#9b8cff,#45405f)}.la-demo-bottom{border:1px solid rgba(126,220,174,.17);background:rgba(67,160,119,.07);border-radius:9px;padding:11px 13px;display:flex;align-items:center;justify-content:space-between}.la-demo-bottom strong{display:flex;align-items:center;gap:7px;font-size:10px;color:#b8e9d0}.la-demo-check{width:26px;height:26px;display:grid;place-items:center;background:rgba(91,204,147,.15);border-radius:50%;color:#85e0b1}.la-demo-caption{display:flex;align-items:center;gap:7px;color:#838ba3;font-size:9px;padding:12px 5px 1px}.la-demo-caption svg{color:#b9a8ff}.la-scroll-cue{display:flex;align-items:center;justify-content:center;gap:9px;color:#788098;text-decoration:none;font-size:10px;margin-top:55px}.la-section{padding:105px 0}.la-section-heading{text-align:center;max-width:660px;margin:0 auto 48px}.la-section-heading h2,.la-quiz-intro h2,.la-rescue-copy h2{font:800 clamp(32px,4vw,47px)/1.12 Manrope,sans-serif;letter-spacing:-2px;margin:14px 0}.la-section-heading p,.la-quiz-intro>p{color:#969eb4;font-size:15px;line-height:1.8;margin:0}.la-how{background:#0b0d18}.la-steps-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:17px}.la-step-card{position:relative;padding:29px 27px 25px;border:1px solid var(--line);border-radius:15px;background:linear-gradient(145deg,#111525,#0d101c);min-height:265px}.la-step-card.featured{border-color:rgba(169,146,255,.38);background:linear-gradient(145deg,rgba(46,37,77,.55),#111321)}.la-step-number{position:absolute;right:25px;top:25px;color:#535b74;font:700 12px Manrope}.la-step-icon{width:46px;height:46px;border:1px solid rgba(169,146,255,.24);background:rgba(155,137,255,.1);color:#f0a08a;border-radius:12px;display:grid;place-items:center;margin-bottom:24px}.la-step-card h3,.la-principles-grid h3{font:700 20px Manrope;margin:0 0 10px}.la-step-card p,.la-principles-grid p{font-size:13px;line-height:1.75;color:#969eb3;margin:0}.la-step-tag{display:inline-block;margin-top:19px;color:#f0a08a;font-size:10px;font-weight:700}.la-quiz-section{background:radial-gradient(ellipse at 15% 50%,rgba(134,105,255,.11),transparent 38%),#080a13}.la-quiz-layout{display:grid;grid-template-columns:.8fr 1.2fr;gap:75px;align-items:center}.la-quiz-intro h2{font-size:clamp(34px,4vw,48px)}.la-quiz-benefit{display:grid;gap:13px;margin-top:28px;color:#c1c5d5;font-size:12px}.la-quiz-benefit span{display:flex;align-items:center;gap:9px}.la-quiz-benefit svg{color:#89dfb6}.la-quiz-card{background:linear-gradient(145deg,#171a2c,#101321);border:1px solid rgba(186,170,255,.22);border-radius:18px;padding:28px;box-shadow:0 30px 90px rgba(0,0,0,.25);min-height:510px}.la-quiz-top{display:flex;justify-content:space-between;color:#929ab0;font-size:9px;font-weight:800;letter-spacing:1.3px}.la-progress{height:3px;background:#2c3044;border-radius:5px;margin:15px 0 28px;overflow:hidden}.la-progress span{display:block;height:100%;background:linear-gradient(90deg,#9d8aff,#e0a5ff);transition:width .25s}.la-quiz-question h3{font:700 23px Manrope;letter-spacing:-.6px;margin:0 0 8px}.la-quiz-question p{color:#9098ae;font-size:12px;margin:0 0 20px}.la-options{display:grid;gap:9px}.la-option{width:100%;display:flex;align-items:center;gap:12px;text-align:left;background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:12px;color:#f4f3fb;cursor:pointer;transition:.18s}.la-option:hover{border-color:rgba(172,153,255,.45);background:rgba(159,137,255,.06)}.la-option.selected{border-color:#a894ff;background:rgba(158,137,255,.12)}.la-option-icon{width:34px;height:34px;border-radius:9px;background:#25243d;color:#f0a08a;display:grid;place-items:center;flex-shrink:0}.la-option-copy{display:grid;gap:3px;flex:1}.la-option-copy strong{font-size:11px}.la-option-copy small{color:#8e96ad;font-size:9px}.la-radio{width:15px;height:15px;border:1px solid #656c84;border-radius:50%;flex-shrink:0}.la-option.selected .la-radio{border:4px solid #b2a1ff;background:#17162b}.la-quiz-controls{display:flex;justify-content:space-between;align-items:center;margin-top:22px}.la-back-button{display:inline-flex;align-items:center;gap:5px;background:none;border:0;color:#a0a7bb;font:600 11px 'DM Sans';cursor:pointer}.la-back-button:disabled{opacity:.3;cursor:default}.la-next-button{min-height:41px;padding:0 15px;font-size:11px}.la-next-button:disabled{opacity:.38;cursor:not-allowed;transform:none}.la-result{display:flex;flex-direction:column;align-items:flex-start;min-height:450px;justify-content:center}.la-result-icon{width:49px;height:49px;border-radius:14px;background:rgba(101,211,154,.13);color:#8be3b5;display:grid;place-items:center;margin-bottom:22px}.la-result h3{font:700 25px/1.2 Manrope;letter-spacing:-.8px;margin:12px 0}.la-result>p{font-size:13px;color:#a0a8bb;line-height:1.8;margin:0}.la-result-summary{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;margin:24px 0}.la-result-summary>div{background:rgba(255,255,255,.04);border:1px solid var(--line);padding:12px;border-radius:9px;min-width:0}.la-result-summary small{display:block;color:#7f88a0;font-size:8px;letter-spacing:1px;margin-bottom:7px}.la-result-summary strong{font-size:10px;line-height:1.4}.la-result-actions{display:flex;align-items:center;gap:15px;flex-wrap:wrap}.la-result-actions .la-button{font-size:11px;min-height:42px}.la-disclaimer{color:#747d95;font-size:9px;line-height:1.5;margin-top:18px}.la-rescue-section{padding-top:50px;background:#0b0d18}.la-rescue-card{display:grid;grid-template-columns:1.35fr .65fr;gap:45px;padding:48px;border:1px solid rgba(176,157,255,.2);border-radius:19px;background:radial-gradient(ellipse at 80% 10%,rgba(153,126,255,.15),transparent 40%),linear-gradient(140deg,#171a2b,#101321)}.la-rescue-copy h2{font-size:39px}.la-rescue-copy>p{color:#a1a8bc;font-size:13px;line-height:1.8;max-width:590px}.la-rescue-copy ul{list-style:none;padding:0;margin:23px 0;display:grid;gap:13px}.la-rescue-copy li{display:flex;align-items:center;gap:10px;color:#d5d8e5;font-size:12px}.la-rescue-copy li svg{color:#8de0b5;flex-shrink:0}.la-rescue-copy .la-scope-note{font-size:10px;color:#818aa2}.la-price-panel{align-self:center;background:rgba(8,10,20,.62);border:1px solid var(--line);border-radius:14px;padding:25px}.la-price-label{color:#f0a08a;font-size:9px;letter-spacing:1.2px;font-weight:800}.la-price{font:800 43px Manrope;letter-spacing:-2px;margin-top:14px}.la-price small{font:500 11px 'DM Sans';color:#9aa2b6;letter-spacing:0}.la-price-panel>p{color:#929bb0;font-size:10px;margin:5px 0 20px}.la-full-button{width:100%;min-height:43px;font-size:11px}.la-price-panel>small{display:block;color:#737d95;font-size:9px;line-height:1.6;margin-top:13px}.la-principles{background:#0b0d18;padding-top:70px}.la-principles-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:30px}.la-principles-grid>div{border-top:1px solid var(--line);padding-top:22px}.la-principles-grid svg{color:#b5a5ff;margin-bottom:17px}.la-principles-grid h3{font-size:16px}.la-bottom-cta{text-align:center;padding:100px 0 110px;background:radial-gradient(ellipse at 50% 100%,rgba(139,109,255,.19),transparent 50%),#080a13}.la-bottom-cta h2{font-size:clamp(39px,5vw,58px);margin:18px 0}.la-bottom-cta p{color:#9da5b9;font-size:13px;margin:0 0 26px}.la-footer{border-top:1px solid var(--line);background:#080a13}.la-footer-inner{min-height:90px;display:flex;align-items:center;justify-content:space-between;gap:20px}.la-footer-inner>span{font-size:10px;color:#6f7890}.la-footer-inner>div{display:flex;gap:20px}.la-footer .la-brand{font-size:15px}.la-footer .la-brand img{width:27px;height:27px}.la-modal-backdrop{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.78);backdrop-filter:blur(10px);display:grid;place-items:center;padding:20px}.la-video-modal{width:min(850px,100%);background:#111424;border:1px solid var(--line);border-radius:16px;padding:17px;box-shadow:0 25px 100px #000}.la-modal-header{display:flex;align-items:center;justify-content:space-between;padding:2px 3px 14px;font:700 14px Manrope}.la-modal-header button{background:none;border:0;color:white;cursor:pointer}.la-video-modal video{width:100%;max-height:70vh;background:#05060a;border-radius:9px}.la-video-modal>p{color:#8f98ae;font-size:10px;margin:12px 2px 2px}
.la-result-detail{width:100%;margin:0 0 12px;padding:14px 15px;border:1px solid var(--line);border-radius:11px;background:rgba(255,255,255,.025)}.la-result-detail>strong{display:flex;align-items:center;gap:7px;color:#d9d4f5;font-size:11px}.la-result-detail>strong svg{color:#8de0b5}.la-result-detail ul{margin:11px 0 0;padding-left:18px;display:grid;gap:7px;color:#aeb5c8;font-size:11px;line-height:1.55}.la-result-detail p{color:#aeb5c8;font-size:11px;line-height:1.65;margin:10px 0 0}.la-pricing-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;align-items:stretch}.la-pricing-grid.la-pricing-two{grid-template-columns:repeat(2,minmax(0,1fr));max-width:850px;margin:0 auto}.la-plan-card{display:flex;flex-direction:column;min-width:0;padding:27px 24px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(145deg,#141829,#0f1220)}.la-plan-card.la-plan-featured{border-color:rgba(176,157,255,.55);box-shadow:0 18px 55px rgba(109,83,205,.13);background:radial-gradient(ellipse at 50% 0,rgba(153,126,255,.15),transparent 55%),linear-gradient(145deg,#191a30,#101321)}.la-plan-card h3{font:800 24px Manrope;margin:17px 0 0}.la-plan-card .la-price{font:800 40px Manrope;letter-spacing:-2px;margin-top:8px}.la-plan-card .la-price small{font:500 11px 'DM Sans';color:#9aa2b6;letter-spacing:0}.la-plan-card>p{min-height:38px;color:#9da5ba;font-size:12px;line-height:1.6}.la-plan-card ul{list-style:none;padding:0;margin:13px 0 23px;display:grid;gap:12px;flex:1}.la-plan-card li{display:flex;align-items:flex-start;gap:8px;color:#c5cada;font-size:11px;line-height:1.5}.la-plan-card li svg{color:#8de0b5;flex-shrink:0;margin-top:1px}.la-plan-card>small{color:#808aa2;font-size:9px;line-height:1.55;margin-top:12px}.la-pricing-footnote{max-width:850px;margin:25px auto 0;text-align:center;color:#808aa2;font-size:10px;line-height:1.7}
@media(max-width:900px){.la-pricing-grid.la-pricing-two{grid-template-columns:1fr;max-width:540px}.la-hero-grid{grid-template-columns:1fr;gap:55px}.la-hero-copy{text-align:center}.la-hero-lead{margin:auto}.la-hero-actions,.la-trust-line{justify-content:center}.la-demo-wrap{width:min(650px,100%);margin:auto;transform:none}.la-quiz-layout{grid-template-columns:1fr;gap:35px}.la-quiz-intro{text-align:center}.la-quiz-benefit{display:flex;justify-content:center;flex-wrap:wrap}.la-rescue-card{grid-template-columns:1fr;gap:25px}.la-price-panel{max-width:420px;width:100%}.la-pricing-grid{grid-template-columns:1fr;max-width:540px;margin:auto}.la-plan-card>p{min-height:0}}
@media(max-width:680px){.la-container,.la-nav-inner{width:calc(100% - 34px)}.la-nav-inner{height:67px}.la-menu-toggle{display:block}.la-nav-links{display:none;position:absolute;top:67px;left:0;right:0;padding:20px 22px 24px;background:#0c0e1a;border-bottom:1px solid var(--line);align-items:stretch;gap:18px;flex-direction:column}.la-nav-links.is-open{display:flex}.la-nav-links .la-nav-cta{justify-content:center}.la-hero{padding:70px 0 35px;min-height:0}.la-hero h1{font-size:46px;letter-spacing:-2.8px}.la-hero-lead{font-size:14px}.la-hero-actions{flex-direction:column}.la-hero-actions .la-button{width:100%}.la-demo-content{padding:15px 12px}.la-demo-screen{min-height:260px}.la-demo-sidebar{width:39px;padding:13px 8px}.la-demo-heading strong{font-size:12px}.la-flow-step{min-width:55px}.la-flow-step>span{width:33px;height:33px}.la-flow-step b{font-size:8px}.la-flow-step small{font-size:7px}.la-section{padding:75px 0}.la-section-heading{margin-bottom:32px}.la-section-heading h2,.la-quiz-intro h2{font-size:34px}.la-steps-grid,.la-principles-grid{grid-template-columns:1fr}.la-step-card{min-height:0}.la-quiz-card{padding:20px;min-height:0}.la-quiz-question h3{font-size:20px}.la-result-summary{grid-template-columns:1fr}.la-result{min-height:0}.la-rescue-card{padding:27px 22px}.la-rescue-copy h2{font-size:32px}.la-price-panel{padding:21px}.la-bottom-cta{padding:75px 0}.la-bottom-cta h2{font-size:42px;letter-spacing:-2px}.la-footer-inner{padding:22px 0;flex-direction:column;align-items:flex-start}.la-footer-inner>div{padding-bottom:4px}.la-demo-wrap{padding:8px}.la-demo-caption{font-size:8px}.la-scroll-cue{margin-top:35px}}
@media(prefers-reduced-motion:reduce){.la-page *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}

/* Chapter 1 refinement: clearer visual hierarchy, problem/use-case storytelling, product preview and FAQ */
.la-heading-centered{text-align:center;max-width:760px;margin-left:auto;margin-right:auto}
.la-heading-centered h2 span,.la-product-copy h2 span,.la-faq-intro h2 span{background:linear-gradient(100deg,#b5a2ff 5%,#e0a4ff 95%);-webkit-background-clip:text;background-clip:text;color:transparent}
.la-problem{background:radial-gradient(ellipse at 50% 0,rgba(132,106,230,.09),transparent 58%),#0a0c17}
.la-problem-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px}
.la-problem-card{position:relative;display:flex;flex-direction:column;gap:22px;min-height:235px;padding:25px;border:1px solid rgba(255,255,255,.085);border-radius:16px;background:linear-gradient(145deg,rgba(25,29,48,.92),rgba(14,17,29,.95));overflow:hidden;transition:transform .25s,border-color .25s}
.la-problem-card:hover{transform:translateY(-4px);border-color:rgba(177,157,255,.38)}
.la-visual-icon{width:43px;height:43px;display:grid;place-items:center;border-radius:13px;color:#c0b1ff;background:rgba(164,140,255,.12);border:1px solid rgba(164,140,255,.16)}
.la-problem-card h3{font:700 17px Manrope;margin:0 0 9px}.la-problem-card p{color:#9ba4ba;font-size:12px;line-height:1.75;margin:0;max-width:340px}.la-problem-index{position:absolute;right:20px;top:24px;color:rgba(180,166,255,.23);font:800 25px Manrope}
.la-problem-note{display:flex;align-items:center;justify-content:center;gap:10px;margin:26px auto 0;padding:14px 18px;max-width:760px;border:1px solid rgba(171,151,255,.16);border-radius:12px;background:rgba(145,120,255,.055);color:#c4c8d8;font-size:11px;line-height:1.6;text-align:center}.la-problem-note svg{color:#f0a08a;flex-shrink:0}
.la-use-cases{background:#0b0d18}.la-use-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px}.la-use-card{overflow:hidden;border:1px solid rgba(255,255,255,.085);border-radius:17px;background:linear-gradient(145deg,#15192a,#101321);transition:transform .25s,border-color .25s}.la-use-card:hover{transform:translateY(-4px);border-color:rgba(176,157,255,.35)}
.la-use-art{height:185px;position:relative;display:grid;place-items:center;overflow:hidden;background:radial-gradient(ellipse at 50% 100%,rgba(143,118,255,.2),transparent 65%),#121629}.la-use-art:before,.la-use-art:after{content:"";position:absolute;border:1px solid rgba(180,164,255,.1);border-radius:50%;width:260px;height:260px}.la-use-art:after{width:340px;height:340px}.art-window{position:relative;z-index:1;display:grid;gap:9px;width:62%;padding:17px 19px;border:1px solid rgba(192,178,255,.2);border-radius:12px;background:rgba(12,15,28,.91);box-shadow:0 18px 45px rgba(0,0,0,.3);transform:rotate(-3deg)}.art-window i,.art-browser>span{width:6px;height:6px;display:inline-block;margin-right:4px;border-radius:50%;background:#e98a78}.art-window b{font-size:11px;color:#e5e0ff}.art-window em{font-size:10px;color:#b5a6ff;font-style:normal}.art-window small{font-size:8px;color:#818ba5}.art-spark{position:absolute;z-index:2;right:21%;top:23%;color:#f3a17d;font-size:27px;text-shadow:0 0 22px #b79bff;animation:la-float 4s ease-in-out infinite}
.art-browser{position:relative;z-index:1;width:65%;height:120px;padding:13px;border:1px solid rgba(186,170,255,.22);border-radius:11px;background:rgba(12,15,28,.92);box-shadow:0 18px 45px rgba(0,0,0,.3);transform:rotate(2deg)}.art-browser>span{background:#8ee0b6}.art-browser b{display:block;margin-top:12px;color:#e7e5f4;font-size:12px}.art-browser-lines{display:grid;gap:6px;margin-top:12px}.art-browser-lines i{height:5px;width:85%;border-radius:5px;background:rgba(184,169,255,.25)}.art-browser-lines i:nth-child(2){width:60%}.art-browser-lines i:nth-child(3){width:72%}.art-orbit{position:absolute;right:18%;top:24%;width:42px;height:42px;display:grid;place-items:center;border-radius:50%;background:#e46a5f;color:#151126;font-size:22px;box-shadow:0 0 35px rgba(164,139,255,.4)}
.art-terminal{position:relative;z-index:1;width:70%;padding:17px;border:1px solid rgba(150,225,190,.18);border-radius:11px;background:#0b1118;box-shadow:0 18px 45px rgba(0,0,0,.3);display:grid;gap:11px}.art-terminal>span{color:#7e8ba0;font-size:9px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.08)}.art-terminal code{font:10px ui-monospace,monospace;color:#c7cde0}.art-terminal code i{color:#b7a3ff;font-style:normal}.art-terminal .terminal-ok{color:#8ce0b5}
.art-team-card{position:relative;z-index:1;width:66%;padding:20px;border:1px solid rgba(180,162,255,.18);border-radius:12px;background:rgba(15,18,33,.93);box-shadow:0 18px 45px rgba(0,0,0,.3)}.team-avatar{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#e46a5f;color:#17132a;border:2px solid #171a2a;font-weight:800;font-size:11px}.team-avatar.second{margin-left:-9px;background:#8dddb8}.team-avatar.third{margin-left:-9px;background:#efb5d4}.art-team-card b,.art-team-card small{display:block}.art-team-card b{margin-top:15px;color:#ece9fb;font-size:12px}.art-team-card small{margin-top:5px;color:#8e98ae;font-size:9px}
.la-use-body{padding:22px 23px 24px}.la-use-label{color:#f0a08a;font-size:9px;font-weight:800;letter-spacing:1.2px}.la-use-body h3{font:700 19px/1.3 Manrope;letter-spacing:-.4px;margin:12px 0 9px;color:#f1effb}.la-use-body p{min-height:58px;margin:0;color:#9da6bb;font-size:11px;line-height:1.75}.la-use-body a,.la-text-link{display:inline-flex;align-items:center;gap:7px;margin-top:17px;color:#f3b39c;text-decoration:none;font-size:11px;font-weight:700}.la-use-body a:hover,.la-text-link:hover{color:#fff}
.la-product-view{background:radial-gradient(ellipse at 85% 50%,rgba(137,113,237,.11),transparent 45%),#090b15;overflow:hidden}.la-product-layout{display:grid;grid-template-columns:.85fr 1.15fr;align-items:center;gap:65px}.la-product-copy h2,.la-faq-intro h2{font:800 clamp(34px,4.2vw,48px)/1.12 Manrope;letter-spacing:-1.9px;margin:16px 0}.la-product-copy>p,.la-faq-intro>p{color:#9ca5ba;font-size:13px;line-height:1.8}.la-product-points{display:grid;gap:16px;margin:25px 0}.la-product-points>div{display:flex;align-items:flex-start;gap:11px}.la-product-points>div>span{display:grid;place-items:center;width:25px;height:25px;flex-shrink:0;border-radius:8px;background:rgba(139,221,179,.12);color:#8ddfb5}.la-product-points p{display:grid;gap:4px;margin:0}.la-product-points strong{font-size:12px;color:#e7e8f2}.la-product-points small{font-size:10px;line-height:1.6;color:#929bb1}.la-product-visual{min-width:0}.la-product-window{border:1px solid rgba(185,169,255,.2);border-radius:15px;overflow:hidden;background:#111626;box-shadow:0 30px 90px rgba(0,0,0,.36);transform:perspective(1200px) rotateY(-5deg) rotateX(2deg)}.la-product-window-top{height:42px;display:flex;align-items:center;justify-content:space-between;padding:0 15px;border-bottom:1px solid rgba(255,255,255,.07);background:#151a2b}.la-product-window-top>small{font-size:8px;letter-spacing:1px;color:#828da5}.la-product-avatar{width:22px;height:22px;display:grid;place-items:center;border-radius:50%;background:#e46a5f;color:#17132b;font-size:9px;font-weight:800}.la-product-window-body{display:grid;grid-template-columns:48px 1fr;min-height:330px}.la-product-window-body aside{display:flex;flex-direction:column;align-items:center;gap:20px;padding:17px 0;border-right:1px solid rgba(255,255,255,.06);background:#101525}.la-product-window-body aside b{color:#f0a08a;font-size:10px}.la-product-window-body aside i{width:17px;height:17px;border-radius:5px;background:rgba(255,255,255,.08)}.la-product-window-body aside i.active{background:rgba(172,150,255,.35);outline:1px solid rgba(172,150,255,.4)}.la-product-main{padding:20px;min-width:0}.la-product-title{display:flex;justify-content:space-between;align-items:center;gap:12px}.la-product-title>div{display:grid;gap:4px}.la-product-title small,.la-product-metrics small{font-size:7px;letter-spacing:1px;color:#7e89a2}.la-product-title strong{font:700 17px Manrope;color:#f0eef9}.la-product-title>span{padding:7px 10px;border-radius:6px;background:#e46a5f;color:#17132a;font-size:8px;font-weight:800}.la-product-metrics{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:17px 0}.la-product-metrics>div{display:grid;gap:5px;padding:12px;border:1px solid rgba(255,255,255,.07);border-radius:8px;background:rgba(255,255,255,.025)}.la-product-metrics b{font:800 22px Manrope;color:#f1effb}.la-product-metrics em{font-style:normal;color:#7f8ba3;font-size:8px}.la-product-list{padding:12px;border:1px solid rgba(255,255,255,.07);border-radius:8px;background:rgba(255,255,255,.02)}.la-product-list-head{display:flex;justify-content:space-between;margin-bottom:10px}.la-product-list-head b{font-size:9px;color:#dfe1ed}.la-product-list-head small{font-size:8px;color:#e98a78}.la-product-list>div:not(.la-product-list-head){display:flex;align-items:center;gap:9px;padding:9px 0;border-top:1px solid rgba(255,255,255,.05)}.project-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0}.project-dot.purple{background:#f19a78}.project-dot.green{background:#82dcb0}.project-dot.orange{background:#efb878}.la-product-list>div>span{display:grid;gap:3px;flex:1;min-width:0}.la-product-list>div>span b{font-size:8px;color:#dfe1ed}.la-product-list>div>span small{font-size:7px;color:#7e89a2}.la-product-list>div>em{font-style:normal;color:#8ddfb5;font-size:7px}.la-product-insight{display:flex;gap:9px;align-items:center;margin-top:12px;padding:10px;border-radius:8px;background:rgba(157,134,255,.09);color:#f0a08a}.la-product-insight span{display:grid;gap:3px}.la-product-insight b{font-size:8px}.la-product-insight small{font-size:7px;color:#9ea7bc}.la-product-caption{text-align:center;color:#747f98;font-size:9px;line-height:1.5;margin:13px 0 0}
.la-faq{background:#0a0c16;padding-top:85px;padding-bottom:85px}.la-faq-layout{display:grid;grid-template-columns:.7fr 1.3fr;gap:70px}.la-faq-list{border-top:1px solid var(--line)}.la-faq-list details{border-bottom:1px solid var(--line);padding:0 3px}.la-faq-list summary{display:flex;align-items:center;justify-content:space-between;gap:15px;list-style:none;padding:19px 0;color:#e8e7f2;font-size:12px;font-weight:700;cursor:pointer}.la-faq-list summary::-webkit-details-marker{display:none}.la-faq-list summary span{color:#f0a08a;font-size:20px;font-weight:400;transition:transform .2s}.la-faq-list details[open] summary span{transform:rotate(45deg)}.la-faq-list details p{max-width:650px;margin:0;padding:0 25px 19px 0;color:#9da6bb;font-size:11px;line-height:1.8}
.la-footer{background:#070910}.la-footer-main{display:grid;grid-template-columns:1.5fr 1fr 1fr 1.2fr;gap:35px;padding-top:48px;padding-bottom:42px}.la-footer-brand p{max-width:230px;color:#858fa6;font-size:10px;line-height:1.7}.la-footer-column{display:flex;flex-direction:column;align-items:flex-start;gap:11px}.la-footer-column b{margin-bottom:4px;color:#e6e5f0;font-size:10px}.la-footer-column a,.la-footer-column span{color:#8993a9;text-decoration:none;font-size:10px;line-height:1.65}.la-footer-column a:hover{color:#c4b5ff}.la-footer-bottom{display:flex;justify-content:space-between;gap:20px;padding-top:17px;padding-bottom:20px;border-top:1px solid rgba(255,255,255,.07);color:#6e7890;font-size:9px}

.la-repository{background:linear-gradient(180deg,#0b0d17,#101019);border-top:1px solid rgba(255,255,255,.045);border-bottom:1px solid rgba(255,255,255,.045)}
.la-repository-layout{display:grid;grid-template-columns:.92fr 1.08fr;align-items:center;gap:64px}
.la-repository-copy h2{font:800 clamp(34px,4.2vw,49px)/1.1 Manrope,sans-serif;letter-spacing:-1.9px;margin:17px 0}
.la-repository-copy h2 span{color:#f08a72}
.la-repository-copy>p{max-width:510px;color:#aab0c0;font-size:14px;line-height:1.85}
.la-repository-list{display:grid;gap:13px;padding:0;margin:24px 0 27px;list-style:none}
.la-repository-list li{display:flex;align-items:flex-start;gap:10px;color:#d9d9e3;font-size:12px;line-height:1.55}
.la-repository-list svg{color:#f08a72;flex-shrink:0;margin-top:1px}
.la-repository-note{display:block;max-width:490px;margin-top:13px;color:#7f899e;font-size:10px;line-height:1.65}
.la-analysis-card{padding:21px;border:1px solid rgba(235,126,105,.24);border-radius:16px;background:linear-gradient(145deg,#171923,#10131d);box-shadow:0 24px 70px rgba(0,0,0,.32),0 0 50px rgba(220,95,80,.07)}
.la-analysis-top,.la-analysis-repo{display:flex;align-items:center;justify-content:space-between;gap:12px}
.la-analysis-top{padding-bottom:17px;border-bottom:1px solid rgba(255,255,255,.08);color:#e9a08c;font-size:9px;font-weight:800;letter-spacing:1.2px}
.la-analysis-top span{display:flex;align-items:center;gap:8px}
.la-analysis-top b{font-size:8px;color:#8992a7;letter-spacing:1px}
.la-analysis-repo{justify-content:flex-start;padding:18px 0}
.la-analysis-avatar{width:37px;height:37px;display:grid;place-items:center;border-radius:10px;background:rgba(228,106,95,.15);color:#f19a78;font-size:11px;font-weight:800}
.la-analysis-repo>div:nth-child(2){display:grid;gap:4px;flex:1;min-width:0}
.la-analysis-repo strong{font-size:13px;color:#f0eef2}.la-analysis-repo small{font-size:9px;color:#8992a7}
.la-analysis-tag{padding:5px 8px;border:1px solid rgba(133,219,177,.2);border-radius:20px;color:#8bd9b2;font-size:8px;font-weight:700}
.la-analysis-fields{display:grid;grid-template-columns:1fr 1fr;border:1px solid rgba(255,255,255,.07);border-radius:10px;overflow:hidden}
.la-analysis-fields>div{display:grid;gap:6px;padding:13px;border-bottom:1px solid rgba(255,255,255,.06)}
.la-analysis-fields>div:nth-child(odd){border-right:1px solid rgba(255,255,255,.06)}
.la-analysis-fields>div:nth-last-child(-n+2){border-bottom:0}
.la-analysis-fields small{font-size:8px;letter-spacing:1px;color:#818ba1}
.la-analysis-fields strong{font-size:11px;color:#e6e5ec;font-weight:650;overflow-wrap:anywhere}
.la-analysis-fields code{color:#f0a08a;font-size:10px}
.la-analysis-warning{display:flex;align-items:flex-start;gap:10px;margin-top:13px;padding:12px;border-radius:9px;background:rgba(239,177,111,.08);color:#efb16f}
.la-analysis-warning span{display:grid;gap:4px}.la-analysis-warning strong{font-size:10px}.la-analysis-warning small{font-size:9px;line-height:1.5;color:#a7a5a2}
.la-analysis-caption{margin:12px 0 0;text-align:right;color:#737e94;font-size:8px}
.la-x-link{display:inline-flex;align-items:center;gap:5px;color:#8993a9;text-decoration:none}
.la-x-link:hover{color:#f0a08a}
@media(max-width:900px){.la-repository-layout{grid-template-columns:1fr;gap:35px}.la-repository-copy{max-width:680px}.la-analysis-card{max-width:700px;width:100%;margin:auto}}
@media(max-width:560px){.la-analysis-card{padding:14px}.la-analysis-fields>div{padding:10px}.la-analysis-fields strong{font-size:10px}.la-repository-copy h2{font-size:34px}.la-repository-copy>p{font-size:12px}.la-repository-list li{font-size:11px}}

@keyframes la-float{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-8px) rotate(8deg)}}
@media(max-width:900px){.la-problem-grid{grid-template-columns:1fr}.la-problem-card{min-height:0;display:grid;grid-template-columns:43px 1fr;gap:15px;align-items:start}.la-problem-card>div{padding-right:25px}.la-problem-index{top:22px}.la-product-layout{grid-template-columns:1fr;gap:38px}.la-product-copy{max-width:650px}.la-product-window{transform:none}.la-faq-layout{grid-template-columns:1fr;gap:28px}.la-faq-intro{max-width:650px}.la-footer-main{grid-template-columns:1.3fr 1fr 1fr;}.la-footer-column:last-child{grid-column:2/4}}
@media(max-width:680px){.la-problem-grid{gap:10px}.la-problem-card{padding:19px;grid-template-columns:37px 1fr}.la-visual-icon{width:37px;height:37px}.la-problem-card h3{font-size:15px}.la-problem-card p{font-size:11px}.la-problem-note{align-items:flex-start;text-align:left;font-size:10px}.la-use-grid{grid-template-columns:1fr}.la-use-art{height:165px}.la-use-body{padding:19px}.la-use-body h3{font-size:18px}.la-use-body p{min-height:0}.la-product-copy h2,.la-faq-intro h2{font-size:36px}.la-product-window-body{grid-template-columns:37px 1fr;min-height:0}.la-product-main{padding:13px}.la-product-title strong{font-size:14px}.la-product-metrics{gap:7px}.la-product-metrics>div{padding:9px}.la-product-metrics b{font-size:19px}.la-product-list{padding:9px}.la-product-window-top{padding:0 10px}.la-product-window-top>small{font-size:7px}.la-faq{padding-top:65px;padding-bottom:65px}.la-faq-list summary{font-size:11px;padding:17px 0}.la-footer-main{grid-template-columns:1fr 1fr;gap:28px;padding-top:35px;padding-bottom:30px}.la-footer-brand{grid-column:1/3}.la-footer-column:last-child{grid-column:1/3}.la-footer-bottom{flex-direction:column;gap:7px}.la-hero .la-trust-line{gap:9px 14px}}
@media(prefers-reduced-motion:reduce){.la-problem-card,.la-use-card,.art-spark,.la-faq-list summary span{transition:none!important;animation:none!important}}

`;