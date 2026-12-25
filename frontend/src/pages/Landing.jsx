import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight,
  CircleHelp, Code2, ExternalLink, Github, Globe2, LockKeyhole, Play,
  Rocket, ShieldCheck, Sparkles, Terminal, X, Zap,
} from "lucide-react";
import logo from "../assets/logo.png";
import demoVideo from "../assets/DeployAlly.mp4";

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

const resultCopy = {
  static: {
    title: "A simple static-site launch is likely your best starting point.",
    body: "A static website can often be published without managing a server. The exact setup depends on the files and build process in your project.",
  },
  frontend: {
    title: "Let's check your frontend build before launch.",
    body: "The important details are the framework, package manager, build command and output folder. LaunchAlly can help inspect these before a supported deployment.",
  },
  fullstack: {
    title: "Your project may need more than static hosting.",
    body: "A full-stack app can need a backend runtime, environment variables or a database. We should check the architecture before recommending a hosting setup.",
  },
  unsure: {
    title: "Start with a project check—not infrastructure jargon.",
    body: "You don't need to know the technical category yet. We can start by looking at what you've built and what you want visitors to be able to do.",
  },
};

export default function Landing() {
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const selectedProject = answers[0] || "unsure";
  const result = useMemo(() => resultCopy[selectedProject] || resultCopy.unsure, [selectedProject]);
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
            <a href="#launch-check" onClick={() => setMobileMenu(false)}>Launch check</a>
            <a href="#launch-rescue" onClick={() => setMobileMenu(false)}>Launch Rescue</a>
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
              <div className="la-eyebrow"><span className="la-live-dot" /> A clearer way to get your project online</div>
              <h1>Your project deserves<br /><span>a smoother launch.</span></h1>
              <p className="la-hero-lead">From repository to live website, without getting lost in deployment settings. Understand what your project needs and get help with the next step.</p>
              <div className="la-hero-actions">
                <a className="la-button la-button-primary" href="#launch-check">Check my project <ArrowRight size={17} /></a>
                <button className="la-button la-button-ghost" onClick={() => setShowVideo(true)}><Play size={16} fill="currentColor" /> Watch the demo</button>
              </div>
              <div className="la-trust-line"><span><Check size={14} /> Clear setup guidance</span><span><Check size={14} /> No infrastructure jargon</span></div>
            </div>
            <div className="la-demo-wrap">
              <div className="la-demo-top"><span className="la-window-dots"><i /><i /><i /></span><span>launchally / project overview</span><span className="la-demo-status"><b /> Preview</span></div>
              <div className="la-demo-screen">
                <div className="la-demo-sidebar"><div className="la-mini-logo"><img src={logo} alt="" /></div><div className="la-side-line active" /><div className="la-side-line" /><div className="la-side-line short" /><div className="la-side-bottom" /></div>
                <div className="la-demo-content">
                  <div className="la-demo-heading"><div><small>PROJECT OVERVIEW</small><strong>my-awesome-website</strong></div><span className="la-status-pill"><i /> Ready</span></div>
                  <div className="la-demo-url"><Globe2 size={15} /><span>your-project.example</span><ArrowUpRight size={14} /></div>
                  <div className="la-deploy-flow"><div className="la-flow-step done"><span><Github size={17} /></span><b>Repository</b><small>Connected</small></div><div className="la-flow-connector done" /><div className="la-flow-step done"><span><Code2 size={17} /></span><b>Configuration</b><small>Checked</small></div><div className="la-flow-connector" /><div className="la-flow-step"><span><Rocket size={17} /></span><b>Go live</b><small>Next step</small></div></div>
                  <div className="la-demo-bottom"><div><small>DEPLOYMENT CHECK</small><strong><ShieldCheck size={16} /> Configuration looks ready</strong></div><span className="la-demo-check"><Check size={18} /></span></div>
                </div>
              </div>
              <div className="la-demo-caption"><Sparkles size={14} /> A preview of the simple experience we're building</div>
            </div>
          </div>
          <a className="la-scroll-cue" href="#how-it-works">Explore how it works <ArrowDown size={14} /></a>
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

        <section className="la-section la-quiz-section" id="launch-check">
          <div className="la-container la-quiz-layout">
            <div className="la-quiz-intro"><span className="la-kicker">Interactive project check</span><h2>Not sure where to start?</h2><p>Answer four quick questions. Get a practical starting recommendation for your project—without needing to know deployment terminology.</p><div className="la-quiz-benefit"><span><Check size={15} /> Takes about a minute</span><span><Check size={15} /> No technical knowledge needed</span><span><Check size={15} /> No commitment</span></div></div>
            <div className="la-quiz-card">
              {!showResult ? <>
                <div className="la-quiz-top"><span>YOUR LAUNCH CHECK</span><span>{activeQuestion + 1} / {questions.length}</span></div>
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
                <div className="la-result-icon"><Check size={25} /></div><span className="la-kicker">YOUR STARTING POINT</span><h3>{result.title}</h3><p>{result.body}</p>
                <div className="la-result-summary"><div><small>PROJECT TYPE</small><strong>{questions[0].options.find((o) => o.value === selectedProject)?.label || "Not sure yet"}</strong></div><div><small>YOUR MAIN NEED</small><strong>{questions[2].options.find((o) => o.value === answers[2])?.label || "Project guidance"}</strong></div></div>
                <div className="la-result-actions"><Link className="la-button la-button-primary" to="/register">Continue to LaunchAlly <ArrowRight size={16} /></Link><button className="la-back-button" onClick={resetQuiz}>Retake check</button></div>
                <small className="la-disclaimer">This is an initial recommendation, not an automated technical audit or deployment guarantee.</small>
              </div>}
            </div>
          </div>
        </section>

        <section className="la-section la-rescue-section" id="launch-rescue">
          <div className="la-container">
            <div className="la-rescue-card">
              <div className="la-rescue-copy"><span className="la-kicker">Prefer a helping hand?</span><h2>Let's get your project unstuck.</h2><p>If your website is built but deployment is getting in the way, Launch Rescue is a guided setup service we're introducing for supported projects.</p><ul><li><Check size={16} /> Review the repository and deployment requirements</li><li><Check size={16} /> Help configure a supported deployment</li><li><Check size={16} /> Explain the result and next steps</li></ul><p className="la-scope-note">Project compatibility and scope are checked before any paid work is agreed.</p></div>
              <div className="la-price-panel"><span className="la-price-label">INITIAL SERVICE OFFER</span><div className="la-price">€49 <small>/ project</small></div><p>Proposed introductory price</p><Link className="la-button la-button-primary la-full-button" to="/register">Get started <ArrowUpRight size={16} /></Link><small>No payment is taken on this page. We'll confirm scope before accepting an order.</small></div>
            </div>
          </div>
        </section>

        <section className="la-section la-principles">
          <div className="la-container"><div className="la-section-heading"><span className="la-kicker">Built around clarity</span><h2>Technology should feel manageable.</h2><p>LaunchAlly is focused on making the launch process easier to understand—not asking you to become a DevOps engineer.</p></div><div className="la-principles-grid"><div><ShieldCheck size={22} /><h3>Security-conscious</h3><p>We aim to use established hosting and security providers rather than inventing infrastructure from scratch.</p></div><div><CircleHelp size={22} /><h3>Clear explanations</h3><p>Understand what a setting means and what a deployment error is asking you to fix.</p></div><div><Zap size={22} /><h3>Practical first steps</h3><p>Start with what your project actually needs. Avoid unnecessary configuration and features.</p></div></div></div>
        </section>

        <section className="la-bottom-cta"><div className="la-container"><span className="la-kicker">Ready when you are</span><h2>Make your next launch<br /><span>feel a little simpler.</span></h2><p>Start with the Launch Check and find the next step for your project.</p><a className="la-button la-button-primary" href="#launch-check">Check my project <ArrowRight size={17} /></a></div></section>
      </main>

      <footer className="la-footer"><div className="la-container la-footer-inner"><Link className="la-brand" to="/"><img src={logo} alt="" /><span>LaunchAlly</span></Link><span>© {new Date().getFullYear()} LaunchAlly. Built to make launching clearer.</span><div><Link to="/login">Log in</Link><Link to="/register">Get started</Link></div></div></footer>

      {showVideo && <div className="la-modal-backdrop" role="presentation" onClick={() => setShowVideo(false)}><div className="la-video-modal" role="dialog" aria-modal="true" aria-label="LaunchAlly product demo" onClick={(event) => event.stopPropagation()}><div className="la-modal-header"><strong>See how LaunchAlly works</strong><button onClick={() => setShowVideo(false)} aria-label="Close video"><X /></button></div><video src={demoVideo} controls autoPlay playsInline /><p>This is a product demonstration. Actual compatibility and deployment results depend on the project.</p></div></div>}
    </div>
  );
}

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');
:root{scroll-behavior:smooth}.la-page{--bg:#080a13;--panel:#101321;--panel2:#14182a;--line:rgba(255,255,255,.09);--muted:#a1a8bc;--purple:#9b8cff;--pink:#e2a5ff;background:var(--bg);color:#f7f7fc;font-family:'DM Sans',Inter,system-ui,sans-serif;overflow:hidden}.la-page *{box-sizing:border-box}.la-container{width:min(1160px,calc(100% - 48px));margin:0 auto}.la-nav{position:sticky;top:0;z-index:50;background:rgba(8,10,19,.78);backdrop-filter:blur(20px);border-bottom:1px solid var(--line)}.la-nav-inner{width:min(1240px,calc(100% - 48px));height:76px;margin:auto;display:flex;align-items:center;justify-content:space-between}.la-brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:white;font:800 19px Manrope,sans-serif;letter-spacing:-.7px}.la-brand img{width:34px;height:34px;object-fit:contain}.la-nav-links{display:flex;align-items:center;gap:30px}.la-nav-links a,.la-footer a{color:#b4b8c9;text-decoration:none;font-size:13px;font-weight:600;transition:color .2s}.la-nav-links a:hover,.la-footer a:hover{color:white}.la-nav-links .la-nav-cta{display:inline-flex;align-items:center;gap:7px;background:#a18fff;color:#0c0b18;padding:12px 17px;border-radius:10px;font-weight:800}.la-menu-toggle{display:none;background:none;border:0;color:white;font-size:24px}.la-hero{position:relative;padding:100px 0 50px;min-height:690px;background:radial-gradient(ellipse at 75% 12%,rgba(128,99,255,.18),transparent 35%),radial-gradient(ellipse at 8% 38%,rgba(221,122,255,.1),transparent 30%),#080a13}.la-hero-glow{position:absolute;width:480px;height:480px;right:-180px;top:100px;background:#795fff;filter:blur(180px);opacity:.13;pointer-events:none}.la-hero-grid{position:relative;display:grid;grid-template-columns:1fr 1.03fr;gap:65px;align-items:center}.la-eyebrow,.la-kicker{display:inline-flex;align-items:center;gap:9px;color:#b8aaff;font-size:11px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase}.la-eyebrow{padding:9px 13px;border:1px solid rgba(168,147,255,.25);background:rgba(153,129,255,.08);border-radius:100px;letter-spacing:.7px;text-transform:none;font-size:12px}.la-live-dot,.la-demo-status b{width:7px;height:7px;border-radius:50%;background:#79e6b1;box-shadow:0 0 12px #79e6b1}.la-hero h1,.la-bottom-cta h2{font:800 clamp(45px,5.3vw,70px)/1.04 Manrope,sans-serif;letter-spacing:-3.8px;margin:27px 0 22px}.la-hero h1 span,.la-bottom-cta h2 span{background:linear-gradient(100deg,#a89aff 10%,#e0a7ff 85%);-webkit-background-clip:text;background-clip:text;color:transparent}.la-hero-lead{font-size:17px;line-height:1.8;color:#a8aec1;max-width:530px;margin:0}.la-hero-actions{display:flex;align-items:center;gap:13px;margin-top:32px;flex-wrap:wrap}.la-button{min-height:48px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:0 19px;border-radius:11px;text-decoration:none;border:0;font:700 13px 'DM Sans',sans-serif;cursor:pointer;transition:transform .2s,filter .2s,background .2s}.la-button:hover{transform:translateY(-2px);filter:brightness(1.08)}.la-button-primary{background:linear-gradient(105deg,#a493ff,#d6a0ff);color:#100d20;box-shadow:0 10px 35px rgba(151,123,255,.2)}.la-button-ghost{background:rgba(255,255,255,.045);border:1px solid var(--line);color:#f0effa}.la-trust-line{display:flex;gap:20px;flex-wrap:wrap;margin-top:27px;color:#858da5;font-size:11px}.la-trust-line span{display:flex;align-items:center;gap:6px}.la-trust-line svg{color:#86e0b7}.la-demo-wrap{border:1px solid rgba(202,190,255,.2);background:linear-gradient(145deg,rgba(26,28,49,.97),rgba(12,14,25,.98));border-radius:19px;padding:12px;box-shadow:0 35px 100px rgba(0,0,0,.4),0 0 65px rgba(142,115,255,.12);transform:perspective(1200px) rotateY(-4deg) rotateX(2deg)}.la-demo-top{height:36px;display:flex;align-items:center;justify-content:space-between;padding:0 8px;color:#8289a0;font-size:9px}.la-window-dots{display:flex;gap:4px}.la-window-dots i{width:6px;height:6px;border-radius:50%;background:#4b5065}.la-demo-status{display:flex;align-items:center;gap:6px;color:#9da5ba}.la-demo-status b{width:5px;height:5px}.la-demo-screen{display:flex;min-height:300px;border:1px solid rgba(255,255,255,.07);border-radius:12px;overflow:hidden;background:#0d1020}.la-demo-sidebar{width:53px;border-right:1px solid var(--line);padding:16px 12px;display:flex;align-items:center;flex-direction:column;gap:17px}.la-mini-logo img{width:23px;height:23px;object-fit:contain}.la-side-line{height:6px;width:23px;border-radius:5px;background:#30354c}.la-side-line.active{background:#a18eff}.la-side-line.short{width:15px}.la-side-bottom{margin-top:auto;width:22px;height:22px;border-radius:50%;background:#282d43}.la-demo-content{padding:22px 22px 17px;flex:1;min-width:0}.la-demo-heading{display:flex;justify-content:space-between;align-items:center;gap:10px}.la-demo-heading small,.la-demo-bottom small{display:block;color:#777f99;font-size:8px;letter-spacing:1.2px;margin-bottom:6px}.la-demo-heading strong{font:700 16px Manrope}.la-status-pill{font-size:9px;color:#8ee4b8;background:rgba(71,190,131,.1);border:1px solid rgba(71,190,131,.2);border-radius:30px;padding:6px 9px}.la-status-pill i{display:inline-block;width:5px;height:5px;background:#7de0aa;border-radius:50%;margin-right:5px}.la-demo-url{display:flex;align-items:center;gap:9px;margin-top:18px;padding:11px 12px;border:1px solid var(--line);border-radius:8px;color:#a9b0c5;font-size:10px}.la-demo-url span{flex:1}.la-deploy-flow{display:flex;align-items:center;margin:29px 0 27px}.la-flow-step{display:flex;flex-direction:column;align-items:center;gap:7px;min-width:72px;color:#737b93}.la-flow-step>span{width:39px;height:39px;border:1px solid #343951;background:#171b2d;border-radius:11px;display:grid;place-items:center}.la-flow-step.done>span{border-color:rgba(163,143,255,.5);background:rgba(156,137,255,.13);color:#c4b8ff}.la-flow-step b{font-size:9px;color:#dce0ee}.la-flow-step small{font-size:8px;color:#7e879e}.la-flow-connector{height:1px;background:#343951;flex:1;margin-top:-30px}.la-flow-connector.done{background:linear-gradient(90deg,#9b8cff,#45405f)}.la-demo-bottom{border:1px solid rgba(126,220,174,.17);background:rgba(67,160,119,.07);border-radius:9px;padding:11px 13px;display:flex;align-items:center;justify-content:space-between}.la-demo-bottom strong{display:flex;align-items:center;gap:7px;font-size:10px;color:#b8e9d0}.la-demo-check{width:26px;height:26px;display:grid;place-items:center;background:rgba(91,204,147,.15);border-radius:50%;color:#85e0b1}.la-demo-caption{display:flex;align-items:center;gap:7px;color:#838ba3;font-size:9px;padding:12px 5px 1px}.la-demo-caption svg{color:#b9a8ff}.la-scroll-cue{display:flex;align-items:center;justify-content:center;gap:9px;color:#788098;text-decoration:none;font-size:10px;margin-top:55px}.la-section{padding:105px 0}.la-section-heading{text-align:center;max-width:660px;margin:0 auto 48px}.la-section-heading h2,.la-quiz-intro h2,.la-rescue-copy h2{font:800 clamp(32px,4vw,47px)/1.12 Manrope,sans-serif;letter-spacing:-2px;margin:14px 0}.la-section-heading p,.la-quiz-intro>p{color:#969eb4;font-size:15px;line-height:1.8;margin:0}.la-how{background:#0b0d18}.la-steps-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:17px}.la-step-card{position:relative;padding:29px 27px 25px;border:1px solid var(--line);border-radius:15px;background:linear-gradient(145deg,#111525,#0d101c);min-height:265px}.la-step-card.featured{border-color:rgba(169,146,255,.38);background:linear-gradient(145deg,rgba(46,37,77,.55),#111321)}.la-step-number{position:absolute;right:25px;top:25px;color:#535b74;font:700 12px Manrope}.la-step-icon{width:46px;height:46px;border:1px solid rgba(169,146,255,.24);background:rgba(155,137,255,.1);color:#b8aaff;border-radius:12px;display:grid;place-items:center;margin-bottom:24px}.la-step-card h3,.la-principles-grid h3{font:700 20px Manrope;margin:0 0 10px}.la-step-card p,.la-principles-grid p{font-size:13px;line-height:1.75;color:#969eb3;margin:0}.la-step-tag{display:inline-block;margin-top:19px;color:#b7aaff;font-size:10px;font-weight:700}.la-quiz-section{background:radial-gradient(ellipse at 15% 50%,rgba(134,105,255,.11),transparent 38%),#080a13}.la-quiz-layout{display:grid;grid-template-columns:.8fr 1.2fr;gap:75px;align-items:center}.la-quiz-intro h2{font-size:clamp(34px,4vw,48px)}.la-quiz-benefit{display:grid;gap:13px;margin-top:28px;color:#c1c5d5;font-size:12px}.la-quiz-benefit span{display:flex;align-items:center;gap:9px}.la-quiz-benefit svg{color:#89dfb6}.la-quiz-card{background:linear-gradient(145deg,#171a2c,#101321);border:1px solid rgba(186,170,255,.22);border-radius:18px;padding:28px;box-shadow:0 30px 90px rgba(0,0,0,.25);min-height:510px}.la-quiz-top{display:flex;justify-content:space-between;color:#929ab0;font-size:9px;font-weight:800;letter-spacing:1.3px}.la-progress{height:3px;background:#2c3044;border-radius:5px;margin:15px 0 28px;overflow:hidden}.la-progress span{display:block;height:100%;background:linear-gradient(90deg,#9d8aff,#e0a5ff);transition:width .25s}.la-quiz-question h3{font:700 23px Manrope;letter-spacing:-.6px;margin:0 0 8px}.la-quiz-question p{color:#9098ae;font-size:12px;margin:0 0 20px}.la-options{display:grid;gap:9px}.la-option{width:100%;display:flex;align-items:center;gap:12px;text-align:left;background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:12px;color:#f4f3fb;cursor:pointer;transition:.18s}.la-option:hover{border-color:rgba(172,153,255,.45);background:rgba(159,137,255,.06)}.la-option.selected{border-color:#a894ff;background:rgba(158,137,255,.12)}.la-option-icon{width:34px;height:34px;border-radius:9px;background:#25243d;color:#b7aaff;display:grid;place-items:center;flex-shrink:0}.la-option-copy{display:grid;gap:3px;flex:1}.la-option-copy strong{font-size:11px}.la-option-copy small{color:#8e96ad;font-size:9px}.la-radio{width:15px;height:15px;border:1px solid #656c84;border-radius:50%;flex-shrink:0}.la-option.selected .la-radio{border:4px solid #b2a1ff;background:#17162b}.la-quiz-controls{display:flex;justify-content:space-between;align-items:center;margin-top:22px}.la-back-button{display:inline-flex;align-items:center;gap:5px;background:none;border:0;color:#a0a7bb;font:600 11px 'DM Sans';cursor:pointer}.la-back-button:disabled{opacity:.3;cursor:default}.la-next-button{min-height:41px;padding:0 15px;font-size:11px}.la-next-button:disabled{opacity:.38;cursor:not-allowed;transform:none}.la-result{display:flex;flex-direction:column;align-items:flex-start;min-height:450px;justify-content:center}.la-result-icon{width:49px;height:49px;border-radius:14px;background:rgba(101,211,154,.13);color:#8be3b5;display:grid;place-items:center;margin-bottom:22px}.la-result h3{font:700 25px/1.2 Manrope;letter-spacing:-.8px;margin:12px 0}.la-result>p{font-size:13px;color:#a0a8bb;line-height:1.8;margin:0}.la-result-summary{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;margin:24px 0}.la-result-summary>div{background:rgba(255,255,255,.04);border:1px solid var(--line);padding:12px;border-radius:9px;min-width:0}.la-result-summary small{display:block;color:#7f88a0;font-size:8px;letter-spacing:1px;margin-bottom:7px}.la-result-summary strong{font-size:10px;line-height:1.4}.la-result-actions{display:flex;align-items:center;gap:15px;flex-wrap:wrap}.la-result-actions .la-button{font-size:11px;min-height:42px}.la-disclaimer{color:#747d95;font-size:9px;line-height:1.5;margin-top:18px}.la-rescue-section{padding-top:50px;background:#0b0d18}.la-rescue-card{display:grid;grid-template-columns:1.35fr .65fr;gap:45px;padding:48px;border:1px solid rgba(176,157,255,.2);border-radius:19px;background:radial-gradient(ellipse at 80% 10%,rgba(153,126,255,.15),transparent 40%),linear-gradient(140deg,#171a2b,#101321)}.la-rescue-copy h2{font-size:39px}.la-rescue-copy>p{color:#a1a8bc;font-size:13px;line-height:1.8;max-width:590px}.la-rescue-copy ul{list-style:none;padding:0;margin:23px 0;display:grid;gap:13px}.la-rescue-copy li{display:flex;align-items:center;gap:10px;color:#d5d8e5;font-size:12px}.la-rescue-copy li svg{color:#8de0b5;flex-shrink:0}.la-rescue-copy .la-scope-note{font-size:10px;color:#818aa2}.la-price-panel{align-self:center;background:rgba(8,10,20,.62);border:1px solid var(--line);border-radius:14px;padding:25px}.la-price-label{color:#b7aaff;font-size:9px;letter-spacing:1.2px;font-weight:800}.la-price{font:800 43px Manrope;letter-spacing:-2px;margin-top:14px}.la-price small{font:500 11px 'DM Sans';color:#9aa2b6;letter-spacing:0}.la-price-panel>p{color:#929bb0;font-size:10px;margin:5px 0 20px}.la-full-button{width:100%;min-height:43px;font-size:11px}.la-price-panel>small{display:block;color:#737d95;font-size:9px;line-height:1.6;margin-top:13px}.la-principles{background:#0b0d18;padding-top:70px}.la-principles-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:30px}.la-principles-grid>div{border-top:1px solid var(--line);padding-top:22px}.la-principles-grid svg{color:#b5a5ff;margin-bottom:17px}.la-principles-grid h3{font-size:16px}.la-bottom-cta{text-align:center;padding:100px 0 110px;background:radial-gradient(ellipse at 50% 100%,rgba(139,109,255,.19),transparent 50%),#080a13}.la-bottom-cta h2{font-size:clamp(39px,5vw,58px);margin:18px 0}.la-bottom-cta p{color:#9da5b9;font-size:13px;margin:0 0 26px}.la-footer{border-top:1px solid var(--line);background:#080a13}.la-footer-inner{min-height:90px;display:flex;align-items:center;justify-content:space-between;gap:20px}.la-footer-inner>span{font-size:10px;color:#6f7890}.la-footer-inner>div{display:flex;gap:20px}.la-footer .la-brand{font-size:15px}.la-footer .la-brand img{width:27px;height:27px}.la-modal-backdrop{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.78);backdrop-filter:blur(10px);display:grid;place-items:center;padding:20px}.la-video-modal{width:min(850px,100%);background:#111424;border:1px solid var(--line);border-radius:16px;padding:17px;box-shadow:0 25px 100px #000}.la-modal-header{display:flex;align-items:center;justify-content:space-between;padding:2px 3px 14px;font:700 14px Manrope}.la-modal-header button{background:none;border:0;color:white;cursor:pointer}.la-video-modal video{width:100%;max-height:70vh;background:#05060a;border-radius:9px}.la-video-modal>p{color:#8f98ae;font-size:10px;margin:12px 2px 2px}
@media(max-width:900px){.la-hero-grid{grid-template-columns:1fr;gap:55px}.la-hero-copy{text-align:center}.la-hero-lead{margin:auto}.la-hero-actions,.la-trust-line{justify-content:center}.la-demo-wrap{width:min(650px,100%);margin:auto;transform:none}.la-quiz-layout{grid-template-columns:1fr;gap:35px}.la-quiz-intro{text-align:center}.la-quiz-benefit{display:flex;justify-content:center;flex-wrap:wrap}.la-rescue-card{grid-template-columns:1fr;gap:25px}.la-price-panel{max-width:420px;width:100%}}
@media(max-width:680px){.la-container,.la-nav-inner{width:calc(100% - 34px)}.la-nav-inner{height:67px}.la-menu-toggle{display:block}.la-nav-links{display:none;position:absolute;top:67px;left:0;right:0;padding:20px 22px 24px;background:#0c0e1a;border-bottom:1px solid var(--line);align-items:stretch;gap:18px;flex-direction:column}.la-nav-links.is-open{display:flex}.la-nav-links .la-nav-cta{justify-content:center}.la-hero{padding:70px 0 35px;min-height:0}.la-hero h1{font-size:46px;letter-spacing:-2.8px}.la-hero-lead{font-size:14px}.la-hero-actions{flex-direction:column}.la-hero-actions .la-button{width:100%}.la-demo-content{padding:15px 12px}.la-demo-screen{min-height:260px}.la-demo-sidebar{width:39px;padding:13px 8px}.la-demo-heading strong{font-size:12px}.la-flow-step{min-width:55px}.la-flow-step>span{width:33px;height:33px}.la-flow-step b{font-size:8px}.la-flow-step small{font-size:7px}.la-section{padding:75px 0}.la-section-heading{margin-bottom:32px}.la-section-heading h2,.la-quiz-intro h2{font-size:34px}.la-steps-grid,.la-principles-grid{grid-template-columns:1fr}.la-step-card{min-height:0}.la-quiz-card{padding:20px;min-height:0}.la-quiz-question h3{font-size:20px}.la-result-summary{grid-template-columns:1fr}.la-rescue-card{padding:27px 22px}.la-rescue-copy h2{font-size:32px}.la-price-panel{padding:21px}.la-bottom-cta{padding:75px 0}.la-bottom-cta h2{font-size:42px;letter-spacing:-2px}.la-footer-inner{padding:22px 0;flex-direction:column;align-items:flex-start}.la-footer-inner>div{padding-bottom:4px}.la-demo-wrap{padding:8px}.la-demo-caption{font-size:8px}.la-scroll-cue{margin-top:35px}}
@media(prefers-reduced-motion:reduce){.la-page *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
`;
 