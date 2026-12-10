
const ANALYZER_VERSION = "5.0.0";

const FRAMEWORKS = {
  nextjs: {
    dependencies: ["next"],
    name: "nextjs",
    output: ".next",
    strategy: "vercel",
    priority: 100
  },
  nuxt: {
    dependencies: ["nuxt"],
    name: "nuxt",
    output: ".output",
    strategy: "vercel",
    priority: 95
  },
  sveltekit: {
    dependencies: ["@sveltejs/kit"],
    name: "sveltekit",
    output: "build",
    strategy: "vercel",
    priority: 90
  },
  remix: {
    dependencies: ["@remix-run/dev"],
    name: "remix",
    output: "build",
    strategy: "vercel",
    priority: 85
  },
  astro: {
    dependencies: ["astro"],
    name: "astro",
    output: "dist",
    strategy: "vercel",
    priority: 80
  },
  angular: {
    dependencies: ["@angular/core"],
    name: "angular",
    output: "dist",
    strategy: "vercel",
    priority: 75
  },
  vite: {
    dependencies: ["vite"],
    name: "vite",
    output: "dist",
    strategy: "vercel",
    priority: 70
  },
  vue: {
    dependencies: ["vue"],
    name: "vue",
    output: "dist",
    strategy: "vercel",
    priority: 60
  },
  svelte: {
    dependencies: ["svelte"],
    name: "svelte",
    output: "build",
    strategy: "vercel",
    priority: 55
  },
  "create-react-app": {
    dependencies: ["react-scripts"],
    name: "create-react-app",
    output: "build",
    strategy: "vercel",
    priority: 50
  },
  react: {
    dependencies: ["react"],
    name: "react",
    output: "dist",
    strategy: "vercel",
    priority: 40
  },
  nestjs: {
    dependencies: ["@nestjs/core"],
    name: "nestjs",
    output: "dist",
    strategy: "node",
    priority: 35
  },
  express: {
    dependencies: ["express"],
    name: "express",
    output: null,
    strategy: "node",
    priority: 30
  },
  fastify: {
    dependencies: ["fastify"],
    name: "fastify",
    output: null,
    strategy: "node",
    priority: 25
  }
};

const PACKAGE_MANAGER_LOCKFILES = {
  pnpm: ["pnpm-lock.yaml"],
  npm: ["package-lock.json", "npm-shrinkwrap.json"],
  yarn: ["yarn.lock"],
  bun: ["bun.lock", "bun.lockb"]
};

const PYTHON_MANIFESTS = [
  "requirements.txt",
  "pyproject.toml",
  "Pipfile",
  "setup.py",
  "poetry.lock"
];

const PYTHON_FRAMEWORKS = {
  fastapi: {
    name: "fastapi",
    strategy: "python"
  },
  django: {
    name: "django",
    strategy: "python"
  },
  flask: {
    name: "flask",
    strategy: "python"
  }
};

const BUILD_SCRIPT_NAMES = [
  "build",
  "build:prod",
  "generate",
  "export",
  "vercel-build"
];

const TEST_SCRIPT_NAMES = [
  "test",
  "test:unit",
  "test:e2e",
  "test:ci"
];

const MAX_TREE_ENTRIES = 20000;

function githubHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28"
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
}

function normalizePath(path) {
  return String(path || "")
    .replace(/\\/g, "/")
    .replace(/^\/+|\/+$/g, "");
}

function parseRepository(input) {
  if (!input || typeof input !== "string") {
    return null;
  }

  const value = input.trim();

  if (!value) return null;

  let owner;
  let repo;

  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);

      if (
        !["github.com", "www.github.com"].includes(
          url.hostname.toLowerCase()
        )
      ) {
        return null;
      }

      const parts = url.pathname
        .split("/")
        .filter(Boolean)
        .map(part => decodeURIComponent(part));

      if (parts.length < 2) return null;

      owner = parts[0];
      repo = parts[1];
    } catch {
      return null;
    }
  } else {
    const cleaned = value
      .replace(/^github\.com\//i, "")
      .replace(/\.git$/i, "")
      .replace(/^\/+|\/+$/g, "");

    const parts = cleaned.split("/");

    if (parts.length !== 2) return null;

    [owner, repo] = parts;
  }

  // GitHub repository URLs commonly end in .git.
  // Remove it before making GitHub API requests.
  repo = String(repo || "").replace(/\.git$/i, "");

  if (!owner || !repo) return null;

  const validPart = /^[a-zA-Z0-9_.-]+$/;

  if (
    !validPart.test(owner) ||
    !validPart.test(repo) ||
    owner === "." ||
    owner === ".." ||
    repo === "." ||
    repo === ".."
  ) {
    return null;
  }

  return { owner, repo };
}
async function fetchGitHubJson(url) {
  const response = await fetch(url, {
    headers: githubHeaders()
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    // Invalid JSON is handled below.
  }

  if (!response.ok) {
    const error = new Error(
      data?.message || "GitHub API request failed."
    );

    error.status = response.status;
    error.rateLimit =
      response.status === 403 &&
      Number(response.headers.get("x-ratelimit-remaining")) === 0;

    throw error;
  }

  return data;
}

async function fetchRepository(owner, repo) {
  try {
    const data = await fetchGitHubJson(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
    );

    if (data.private) {
      return {
        ok: false,
        private: true,
        reason:
          "This repository is private. LaunchAlly currently supports public repositories only."
      };
    }

    return {
      ok: true,
      data
    };
  } catch (error) {
    if (error.status === 404) {
      return {
        ok: false,
        reason:
          "Repository not found. Check the owner and repository name."
      };
    }

    if (error.rateLimit) {
      return {
        ok: false,
        reason:
          "GitHub API rate limit reached. Try again later."
      };
    }

    if (error.status === 401) {
      return {
        ok: false,
        reason:
          "GitHub authentication failed. Check the configured GitHub token."
      };
    }

    if (error.status === 403) {
      return {
        ok: false,
        reason:
          "GitHub denied access to this repository."
      };
    }

    return {
      ok: false,
      reason:
        error.message || "Unable to retrieve repository information."
    };
  }
}

async function fetchRepositoryTree(owner, repo, branch) {
  const url =
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`;

  try {
    const data = await fetchGitHubJson(url);

    return {
      ok: true,
      tree: Array.isArray(data.tree)
        ? data.tree
        : [],
      truncated: Boolean(data.truncated)
    };
  } catch (error) {
    return {
      ok: false,
      tree: [],
      truncated: false,
      reason:
        error.message || "Unable to retrieve repository files."
    };
  }
}

async function downloadRepositoryFile(
  owner,
  repo,
  branch,
  path
) {
  const encodedPath = normalizePath(path)
    .split("/")
    .map(encodeURIComponent)
    .join("/");

  const url =
    `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${encodedPath}`;

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "text/plain"
      }
    });

    if (!response.ok) return null;

    return await response.text();
  } catch {
    return null;
  }
}

async function downloadPackageJson(
  owner,
  repo,
  branch,
  path
) {
  const content = await downloadRepositoryFile(
    owner,
    repo,
    branch,
    path
  );

  if (!content) return null;

  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

function getDependencies(packageJson) {
  return {
    ...(packageJson.dependencies || {}),
    ...(packageJson.devDependencies || {}),
    ...(packageJson.peerDependencies || {})
  };
}

function getFramework(packageJson) {
  const dependencies = getDependencies(packageJson);

  const matches = Object.values(FRAMEWORKS)
    .filter(framework =>
      framework.dependencies.some(
        dependency => Boolean(dependencies[dependency])
      )
    )
    .sort((a, b) => b.priority - a.priority);

  if (matches.length > 0) {
    return matches[0];
  }

  return null;
}

function getBuildScript(scripts = {}) {
  for (const name of BUILD_SCRIPT_NAMES) {
    if (
      typeof scripts[name] === "string" &&
      scripts[name].trim()
    ) {
      return name;
    }
  }

  return null;
}

function getTestScript(scripts = {}) {
  for (const name of TEST_SCRIPT_NAMES) {
    if (
      typeof scripts[name] === "string" &&
      scripts[name].trim()
    ) {
      return name;
    }
  }

  return null;
}

function getPackageManager(packageJson, repositoryTree) {
  const declared =
    packageJson.packageManager;

  if (typeof declared === "string") {
    const match = declared.match(
      /^(npm|pnpm|yarn|bun)@/i
    );

    if (match) {
      return {
        name: match[1].toLowerCase(),
        source: "packageManager",
        version: declared.split("@").slice(1).join("@")
      };
    }
  }

  const paths = new Set(
    repositoryTree.map(file =>
      normalizePath(file.path)
    )
  );

  const manifestDirectory =
    normalizePath(
      packageJson.__launchallyPath
    ).split("/").slice(0, -1).join("/");

  const candidates = [];

  for (const [manager, lockfiles] of Object.entries(
    PACKAGE_MANAGER_LOCKFILES
  )) {
    for (const lockfile of lockfiles) {
      const rootPath = lockfile;
      const localPath = manifestDirectory
        ? `${manifestDirectory}/${lockfile}`
        : lockfile;

      if (
        paths.has(rootPath) ||
        paths.has(localPath)
      ) {
        candidates.push(manager);
        break;
      }
    }
  }

  if (candidates.length === 1) {
    return {
      name: candidates[0],
      source: "lockfile",
      version: null
    };
  }

  if (candidates.length > 1) {
    return {
      name: "npm",
      source: "conflicting-lockfiles",
      version: null,
      conflict: candidates
    };
  }

  return {
    name: "npm",
    source: "default",
    version: null
  };
}

function getInstallCommand(manager) {
  switch (manager) {
    case "pnpm":
      return "pnpm install --frozen-lockfile";

    case "yarn":
      return "yarn install --immutable";

    case "bun":
      return "bun install --frozen-lockfile";

    default:
      return "npm ci";
  }
}

function getBuildCommand(packageManager, scriptName) {
  if (!scriptName) return null;

  return `${packageManager} run ${scriptName}`;
}

function getStartCommand(packageManager, scripts = {}) {
  if (scripts.start) {
    return `${packageManager} run start`;
  }

  if (scripts["start:prod"]) {
    return `${packageManager} run start:prod`;
  }

  return null;
}

function addFinding(
  findings,
  {
    id,
    severity,
    title,
    evidence,
    recommendation,
    status
  }
) {
  findings.push({
    id,
    severity,
    title,
    evidence,
    recommendation,
    status
  });
}

function analyzeRepositoryType(
  packageJson,
  repoData,
  repoName
) {
  const keywords = Array.isArray(packageJson.keywords)
    ? packageJson.keywords.map(value =>
        String(value).toLowerCase()
      )
    : [];

  const name = String(
    packageJson.name || repoName
  ).toLowerCase();

  const description = String(
    packageJson.description || ""
  ).toLowerCase();

  if (packageJson.bin) {
    return "cli";
  }

  if (
    keywords.includes("plugin") ||
    name.includes("plugin") ||
    repoName.toLowerCase().includes("plugin")
  ) {
    return "plugin";
  }

  if (
    keywords.includes("framework") ||
    description.includes("framework")
  ) {
    return "library";
  }

  if (
    repoData.is_template ||
    /template|starter|boilerplate/i.test(repoName)
  ) {
    return "template";
  }

  return "application";
}

function getConfidence({
  framework,
  packageJson,
  buildScript,
  repositoryType
}) {
  let score = 35;

  if (framework) score += 30;
  if (packageJson) score += 15;
  if (buildScript) score += 15;

  if (repositoryType === "application") score += 5;
  if (repositoryType === "template") score += 5;

  if (
    repositoryType === "library" ||
    repositoryType === "plugin" ||
    repositoryType === "cli"
  ) {
    score -= 30;
  }

  return Math.max(0, Math.min(score, 100));
}

function getConfidenceLabel(score) {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "High";
  if (score >= 60) return "Medium";
  return "Low";
}

function getNodeVersionWarning(nodeVersion) {
  if (!nodeVersion) return null;

  const match = String(nodeVersion).match(
    /(?:^|[^\d])v?(\d+)(?:\.\d+)?/
  );

  if (!match) return null;

  const major = Number(match[1]);

  if (major < 18) {
    return "The declared Node.js version may be outdated for modern deployment environments.";
  }

  return null;
}

function findWorkspaceRoot(packagePath, packageJson) {
  const path = normalizePath(packagePath);
  const parts = path.split("/");

  if (packageJson.workspaces) {
    return parts.slice(0, -1).join("/");
  }

  return null;
}

function scorePackageCandidate(packageJson, path) {
  const framework = getFramework(packageJson);
  const scripts = packageJson.scripts || {};
  const buildScript = getBuildScript(scripts);

  let score = 0;

  if (framework) score += 100;
  if (buildScript) score += 45;

  if (scripts.start || scripts["start:prod"]) {
    score += 20;
  }

  if (
    framework &&
    ["express", "fastify", "nestjs"].includes(framework.name)
  ) {
    score += 15;
  }

  if (packageJson.private === true) {
    score += 5;
  }

  if (packageJson.workspaces) {
    score -= 20;
  }

  const normalized = normalizePath(path);

  if (normalized === "package.json") {
    score += 10;
  }

  if (
    /(^|\/)(examples?|docs?|storybook|packages\/.*\/)(\/|$)/i.test(
      normalized
    )
  ) {
    score -= 35;
  }

  if (
    /(^|\/)(frontend|client|web|apps\/web)(\/|$)/i.test(
      normalized
    )
  ) {
    score += 10;
  }

  return score;
}

async function analyzePythonRepository(
  owner,
  repo,
  branch,
  repositoryTree
) {
  const paths = repositoryTree
    .filter(file => file.type === "blob")
    .map(file => normalizePath(file.path));

  const manifests = paths.filter(path =>
    PYTHON_MANIFESTS.some(manifest =>
      path === manifest ||
      path.endsWith(`/${manifest}`)
    )
  );

  if (!manifests.length) return null;

  const detectedFrameworks = new Set();

  const findings = [];

  for (const manifest of manifests) {
    const content = await downloadRepositoryFile(
      owner,
      repo,
      branch,
      manifest
    );

    if (!content) continue;

    const lower = content.toLowerCase();

    for (const framework of Object.keys(
      PYTHON_FRAMEWORKS
    )) {
      if (
        new RegExp(
          `(^|[^a-z0-9_-])${framework}([^a-z0-9_-]|$)`,
          "i"
        ).test(lower)
      ) {
        detectedFrameworks.add(framework);
      }
    }
  }

  let framework = null;

  if (detectedFrameworks.has("fastapi")) {
    framework = "fastapi";
  } else if (detectedFrameworks.has("django")) {
    framework = "django";
  } else if (detectedFrameworks.has("flask")) {
    framework = "flask";
  }

  if (!framework) {
    addFinding(findings, {
      id: "python-framework-undetected",
      severity: "warning",
      title: "Python framework not identified",
      evidence:
        "Python dependency manifests were found, but no supported web framework could be identified.",
      recommendation:
        "Check the Python dependencies and confirm that the project uses a supported web framework.",
      status: "review"
    });

    return {
      valid: true,
      deployable: false,
      owner,
      repo,
      repositoryType: "application",
      confidence: 45,
      confidenceLabel: "Low",
      deploymentStrategy: "python",
      defaultBranch: branch,
      framework: "python",
      packageManager: "pip",
      installCommand: "pip install -r requirements.txt",
      buildCommand: null,
      outputDirectory: null,
      nodeVersion: null,
      detected: ["python", ...manifests],
      warnings: [
        "Python project detected, but no supported Python web framework was identified."
      ],
      findings,
      readiness: {
        status: "needs-review",
        score: null,
        checks: findings
      },
      reason:
        "Python project detected, but LaunchAlly could not identify FastAPI, Flask, or Django.",
      analysisVersion: ANALYZER_VERSION
    };
  }

  const hasRequirements = manifests.some(path =>
    path.endsWith("requirements.txt")
  );

  if (!hasRequirements) {
    addFinding(findings, {
      id: "python-install-config",
      severity: "warning",
      title: "Requirements installation file not found",
      evidence:
        "No requirements.txt file was identified in the repository.",
      recommendation:
        "Confirm that your Python deployment environment can install dependencies from the project's dependency manager.",
      status: "review"
    });
  }

  const warnings = findings.map(item => item.title);

  return {
    valid: true,
    deployable: true,
    owner,
    repo,
    repositoryType: "application",
    confidence: 85,
    confidenceLabel: "High",
    deploymentStrategy: "python",
    defaultBranch: branch,
    framework,
    packageManager: "pip",
    installCommand: hasRequirements
      ? "pip install -r requirements.txt"
      : null,
    buildCommand: null,
    outputDirectory: null,
    nodeVersion: null,
    detected: [
      "python",
      framework,
      ...manifests
    ],
    warnings,
    findings,
    readiness: {
      status: findings.length
        ? "needs-review"
        : "review",
      score: null,
      checks: findings
    },
    reason: null,
    analysisVersion: ANALYZER_VERSION
  };
}

function buildReadinessReport({
  packageJson,
  packagePath,
  repositoryTree,
  packageManager,
  packageManagerSource,
  framework,
  buildScript,
  repositoryType,
  nodeVersion
}) {
  const findings = [];

  const paths = new Set(
    repositoryTree.map(file =>
      normalizePath(file.path)
    )
  );

  const manifestDirectory =
    normalizePath(packagePath)
      .split("/")
      .slice(0, -1)
      .join("/");

  const lockfiles =
    PACKAGE_MANAGER_LOCKFILES[packageManager] || [];

  const hasLockfile = lockfiles.some(lockfile => {
    const rootPath = lockfile;

    const localPath = manifestDirectory
      ? `${manifestDirectory}/${lockfile}`
      : lockfile;

    return (
      paths.has(rootPath) ||
      paths.has(localPath)
    );
  });

  const scripts = packageJson.scripts || {};

  const isBackend = [
    "express",
    "fastify",
    "nestjs"
  ].includes(framework);

  const hasStartScript = Boolean(
    scripts.start ||
    scripts["start:prod"]
  );

  if (buildScript || isBackend) {
    addFinding(findings, {
      id: "build-script",
      severity: "info",
      title: "Build configuration detected",
      evidence: buildScript
        ? `package.json defines the "${buildScript}" script.`
        : "A supported backend framework was detected; a separate build script may not be required.",
      recommendation:
        "Confirm the build command in the actual deployment environment.",
      status: "passed"
    });
  } else {
    addFinding(findings, {
      id: "missing-build-script",
      severity: "blocker",
      title: "No recognized build script",
      evidence:
        "The selected package.json does not define a recognized build script.",
      recommendation:
        "Define a build script appropriate for this framework before attempting a production build.",
      status: "failed"
    });
  }

  if (hasLockfile) {
    addFinding(findings, {
      id: "dependency-lockfile",
      severity: "info",
      title: "Dependency lockfile detected",
      evidence:
        `A ${packageManager} lockfile was found at the repository root or selected application directory.`,
      recommendation:
        "Keep the lockfile committed so installations can be reproduced.",
      status: "passed"
    });
  } else {
    addFinding(findings, {
      id: "missing-lockfile",
      severity: "warning",
      title: "Dependency lockfile not found",
      evidence:
        `No recognized ${packageManager} lockfile was found at the repository root or selected application directory.`,
      recommendation:
        "Commit the appropriate dependency lockfile and ensure it matches the package manager.",
      status: "review"
    });
  }

  if (packageManagerSource === "conflicting-lockfiles") {
    addFinding(findings, {
      id: "conflicting-lockfiles",
      severity: "warning",
      title: "Multiple package-manager lockfiles detected",
      evidence:
        "More than one package-manager lockfile was detected and no explicit packageManager declaration resolved the conflict.",
      recommendation:
        "Choose one package manager and remove obsolete lockfiles.",
      status: "review"
    });
  }

  const testScript = getTestScript(scripts);

  if (testScript) {
    addFinding(findings, {
      id: "test-script",
      severity: "info",
      title: "Test script detected",
      evidence:
        `package.json defines the "${testScript}" script.`,
      recommendation:
        "Run the test suite in CI or before production deployment.",
      status: "passed"
    });
  } else {
    addFinding(findings, {
      id: "missing-test-script",
      severity: "info",
      title: "No recognized test script",
      evidence:
        "No recognized test script was found in the selected package.json.",
      recommendation:
        "Consider adding automated tests for critical application behavior.",
      status: "review"
    });
  }

  const hasWorkflow = Array.from(paths).some(path =>
    path.startsWith(".github/workflows/") &&
    path.endsWith((".yml", ".yaml"))
  );

  if (hasWorkflow) {
    addFinding(findings, {
      id: "github-actions",
      severity: "info",
      title: "GitHub Actions workflow detected",
      evidence:
        "At least one GitHub Actions workflow file was found.",
      recommendation:
        "Confirm that the workflow runs the checks required by your project.",
      status: "passed"
    });
  } else {
    addFinding(findings, {
      id: "missing-ci",
      severity: "info",
      title: "No GitHub Actions workflow detected",
      evidence:
        "No workflow file was found under .github/workflows.",
      recommendation:
        "Consider adding automated checks before merging or deploying changes.",
      status: "review"
    });
  }

  if (packageJson.description) {
    addFinding(findings, {
      id: "project-description",
      severity: "info",
      title: "Project description found",
      evidence:
        "The selected package.json contains a description.",
      recommendation:
        "No action required.",
      status: "passed"
    });
  }

  if (packageJson.license) {
    addFinding(findings, {
      id: "project-license",
      severity: "info",
      title: "License metadata found",
      evidence:
        `The selected package.json declares "${packageJson.license}".`,
      recommendation:
        "Confirm that the declared license accurately represents the project.",
      status: "passed"
    });
  }

  if (nodeVersion) {
    const nodeWarning =
      getNodeVersionWarning(nodeVersion);

    addFinding(findings, {
      id: "node-version",
      severity: nodeWarning ? "warning" : "info",
      title: "Node.js version declaration found",
      evidence:
        `package.json declares Node.js version "${nodeVersion}".`,
      recommendation: nodeWarning ||
        "Confirm that the deployment provider supports the declared version.",
      status: nodeWarning ? "review" : "passed"
    });
  } else {
    addFinding(findings, {
      id: "node-version-unspecified",
      severity: "info",
      title: "Node.js version not specified",
      evidence:
        "No Node.js version was declared in package.json.",
      recommendation:
        "Consider specifying a supported Node.js version for reproducible deployments.",
      status: "review"
    });
  }

  const hasReadme = Array.from(paths).some(path =>
    /^README(?:\.[^/]+)?$/i.test(path)
  );

  if (!hasReadme) {
    addFinding(findings, {
      id: "missing-readme",
      severity: "info",
      title: "README not detected",
      evidence:
        "No root README file was found.",
      recommendation:
        "Consider documenting setup, environment variables and deployment instructions.",
      status: "review"
    });
  }

  const committedEnvFiles = Array.from(paths).filter(path =>
    /(^|\/)\.env(?:\.[^/]+)?$/.test(path) &&
    !/\.env\.(example|sample|template)$/.test(path)
  );

  if (committedEnvFiles.length) {
    addFinding(findings, {
      id: "possible-committed-env-file",
      severity: "warning",
      title: "Potential environment file committed",
      evidence:
        `${committedEnvFiles.length} environment file path(s) were found in the repository tree. LaunchAlly has not inspected their contents.`,
      recommendation:
        "Verify that no secrets are committed. Remove exposed credentials, rotate them if necessary, and use your hosting provider's secret manager.",
      status: "review"
    });
  }

  const blockerCount = findings.filter(
    item => item.severity === "blocker" &&
      item.status === "failed"
  ).length;

  const warningCount = findings.filter(
    item => item.severity === "warning"
  ).length;

  const passedCount = findings.filter(
    item => item.status === "passed"
  ).length;

  let status = "ready-for-review";

  if (blockerCount > 0) {
    status = "blocked";
  } else if (warningCount > 0) {
    status = "needs-review";
  }

  return {
    status,
    score: null,
    checks: findings,
    summary: {
      total: findings.length,
      passed: passedCount,
      blockers: blockerCount,
      warnings: warningCount,
      informational: findings.filter(
        item => item.severity === "info"
      ).length
    },
    scope: "static-repository-analysis",
    limitations: [
      "The repository has not been built or executed by this analysis.",
      "Runtime behavior, database connectivity and API functionality have not been verified.",
      "Security and production readiness cannot be guaranteed by static checks alone."
    ]
  };
}

export default async function analyzeRepo(repoInput) {
  try {
    const parsed = parseRepository(repoInput);

    if (!parsed) {
      return {
        valid: false,
        deployable: false,
        reason: "Invalid GitHub repository URL.",
        analysisVersion: ANALYZER_VERSION
      };
    }

    const { owner, repo } = parsed;

    const repository = await fetchRepository(
      owner,
      repo
    );

    if (!repository.ok) {
      return {
        valid: false,
        deployable: false,
        private: Boolean(repository.private),
        reason: repository.reason,
        analysisVersion: ANALYZER_VERSION
      };
    }

    const repoData = repository.data;

    const defaultBranch = repoData.default_branch;

    const treeResult = await fetchRepositoryTree(
      owner,
      repo,
      defaultBranch
    );

    if (!treeResult.ok) {
      return {
        valid: false,
        deployable: false,
        owner,
        repo,
        defaultBranch,
        reason:
          "Repository metadata was retrieved, but its file tree could not be analyzed: " +
          treeResult.reason,
        analysisVersion: ANALYZER_VERSION
      };
    }

    const repositoryTree = treeResult.tree;

    const treeWarnings = [];

    if (treeResult.truncated) {
      treeWarnings.push(
        "GitHub returned a truncated repository tree. Some files may not have been inspected."
      );
    }

    if (repositoryTree.length > MAX_TREE_ENTRIES) {
      treeWarnings.push(
        "The repository contains a very large file tree. Analysis may be incomplete."
      );
    }

    const packageFiles = repositoryTree
      .filter(file =>
        file.type === "blob" &&
        normalizePath(file.path).endsWith("package.json")
      )
      .sort((a, b) => {
        const aPath = normalizePath(a.path);
        const bPath = normalizePath(b.path);

        const aDepth = aPath.split("/").length;
        const bDepth = bPath.split("/").length;

        if (aDepth !== bDepth) {
          return aDepth - bDepth;
        }

        return aPath.localeCompare(bPath);
      });

    const candidates = [];

    for (const file of packageFiles.slice(0, 40)) {
      const path = normalizePath(file.path);

      const json = await downloadPackageJson(
        owner,
        repo,
        defaultBranch,
        path
      );

      if (!json || typeof json !== "object") {
        continue;
      }

      json.__launchallyPath = path;

      candidates.push({
        path,
        packageJson: json,
        score: scorePackageCandidate(json, path)
      });
    }

    candidates.sort((a, b) =>
      b.score - a.score
    );

    if (!candidates.length) {
      const pythonResult =
        await analyzePythonRepository(
          owner,
          repo,
          defaultBranch,
          repositoryTree
        );

      if (pythonResult) {
        pythonResult.warnings = [
          ...(pythonResult.warnings || []),
          ...treeWarnings
        ];

        return pythonResult;
      }

      return {
        valid: true,
        deployable: false,
        owner,
        repo,
        defaultBranch,
        repositoryType: "unknown",
        confidence: 0,
        confidenceLabel: "Low",
        deploymentStrategy: "unsupported",
        framework: null,
        packageManager: null,
        installCommand: null,
        buildCommand: null,
        outputDirectory: null,
        nodeVersion: null,
        detected: [],
        warnings: [
          ...treeWarnings,
          "No supported application manifest was detected."
        ],
        findings: [],
        readiness: {
          status: "needs-review",
          score: null,
          checks: []
        },
        reason:
          "No supported JavaScript or Python application manifest was found.",
        analysisVersion: ANALYZER_VERSION
      };
    }

    const selected = candidates[0];

    const packageJson = selected.packageJson;
    const packagePath = selected.path;

    const scripts = packageJson.scripts || {};
    const dependencies = getDependencies(packageJson);

    const frameworkInfo = getFramework(packageJson);

    const framework = frameworkInfo
      ? frameworkInfo.name
      : null;

    const buildScript = getBuildScript(scripts);

    const repositoryType = analyzeRepositoryType(
      packageJson,
      repoData,
      repo
    );

    const managerInfo = getPackageManager(
      packageJson,
      repositoryTree
    );

    const packageManager = managerInfo.name;

    const installCommand =
      getInstallCommand(packageManager);

    const buildCommand =
      getBuildCommand(packageManager, buildScript);

    const startCommand =
      getStartCommand(packageManager, scripts);

    const isBackend = [
      "express",
      "fastify",
      "nestjs"
    ].includes(framework);

    const hasBackendStart =
      isBackend && Boolean(startCommand);

    const deploymentStrategy =
      frameworkInfo
        ? frameworkInfo.strategy
        : "unsupported";

    const warnings = [...treeWarnings];

    if (managerInfo.source === "default") {
      warnings.push(
        "No explicit package manager declaration or recognized lockfile was found. npm is assumed."
      );
    }

    if (managerInfo.conflict) {
      warnings.push(
        "Multiple package-manager lockfiles detected."
      );
    }

    if (packageJson.workspaces) {
      warnings.push(
        "Workspace configuration detected. Confirm that deployment uses the correct workspace root."
      );
    }

    if (!framework) {
      warnings.push(
        "No supported framework was identified in the selected package.json."
      );
    }

    if (!buildScript && !isBackend) {
      warnings.push(
        "No recognized build script was detected."
      );
    }

    if (isBackend && !hasBackendStart) {
      warnings.push(
        "No recognized backend start script was detected."
      );
    }

    if (!packageJson.license) {
      warnings.push(
        "Repository has no license metadata."
      );
    }

    if (!packageJson.description) {
      warnings.push(
        "Repository has no description metadata."
      );
    }

    const nodeVersion =
      packageJson.engines?.node || null;

    const nodeWarning =
      getNodeVersionWarning(nodeVersion);

    if (nodeWarning) {
      warnings.push(nodeWarning);
    }

    const findings = [];

    const readiness = buildReadinessReport({
      packageJson,
      packagePath,
      repositoryTree,
      packageManager,
      packageManagerSource: managerInfo.source,
      framework,
      buildScript,
      repositoryType,
      nodeVersion
    });

    findings.push(...readiness.checks);

    if (treeResult.truncated) {
      addFinding(findings, {
        id: "incomplete-repository-tree",
        severity: "warning",
        title: "Repository analysis may be incomplete",
        evidence:
          "GitHub marked the recursive repository tree as truncated.",
        recommendation:
          "Review the analysis carefully. Some repository files may not have been included.",
        status: "review"
      });

      readiness.status = "needs-review";
      readiness.checks = findings;
    }

    if (nodeWarning) {
      // The node-version finding is already represented
      // in the readiness report.
    }

    const confidence = getConfidence({
      framework,
      packageJson,
      buildScript,
      repositoryType
    });

    const confidenceLabel =
      getConfidenceLabel(confidence);

    const detected = [
      packagePath,
      framework || "unknown framework",
      `package manager: ${packageManager}`,
      `detection confidence: ${confidence}%`
    ];

    if (packageJson.workspaces) {
      detected.push("workspaces");
    }

    if (nodeVersion) {
      detected.push(`node ${nodeVersion}`);
    }

    if (deploymentStrategy) {
      detected.push(deploymentStrategy);
    }

    const deployable =
      Boolean(frameworkInfo) &&
      (
        Boolean(buildScript) ||
        hasBackendStart
      ) &&
      repositoryType !== "library" &&
      repositoryType !== "plugin" &&
      repositoryType !== "cli";

    let reason = null;

    if (!frameworkInfo) {
      reason =
        "No supported application framework was identified.";
    } else if (
      repositoryType === "library" ||
      repositoryType === "plugin" ||
      repositoryType === "cli"
    ) {
      reason =
        "This repository appears to be a library, plugin or CLI rather than a deployable web application.";
    } else if (!buildScript && !hasBackendStart) {
      reason =
        "No recognized build or backend start configuration was detected.";
    }

    const finalWarnings = [
      ...new Set(warnings)
    ];

    return {
      // Existing fields retained for compatibility.

      valid: true,
      deployable,
      owner,
      repo,
      repositoryType,
      confidence,
      confidenceLabel,
      deploymentStrategy,
      defaultBranch,
      framework,
      packageManager,
      installCommand,
      buildCommand,
      outputDirectory: frameworkInfo
        ? frameworkInfo.output
        : null,
      nodeVersion,
      detected,
      warnings: finalWarnings,
      reason,

      // New analysis fields.

      analysisVersion: ANALYZER_VERSION,

      packagePath,

      packageName:
        packageJson.name || null,

      packageManagerSource:
        managerInfo.source,

      packageManagerVersion:
        managerInfo.version,

      startCommand,

      testCommand: getTestScript(scripts)
        ? `${packageManager} run ${getTestScript(scripts)}`
        : null,

      buildScript,

      frameworkDetails: frameworkInfo
        ? {
            name: frameworkInfo.name,
            outputDirectory: frameworkInfo.output,
            deploymentStrategy: frameworkInfo.strategy
          }
        : null,

      workspace: {
        detected: Boolean(packageJson.workspaces),
        root: findWorkspaceRoot(
          packagePath,
          packageJson
        ),
        configuration: packageJson.workspaces || null
      },

      readiness: {
        ...readiness,
        checks: findings,
        summary: {
          total: findings.length,
          passed: findings.filter(
            item => item.status === "passed"
          ).length,
          blockers: findings.filter(
            item =>
              item.severity === "blocker" &&
              item.status === "failed"
          ).length,
          warnings: findings.filter(
            item => item.severity === "warning"
          ).length,
          informational: findings.filter(
            item => item.severity === "info"
          ).length
        }
      },

      findings,

      analysisScope: {
        type: "static-repository-analysis",
        filesInspected: packageFiles.length,
        treeEntries: repositoryTree.length,
        treeTruncated: treeResult.truncated,
        executedBuild: false,
        executedTests: false,
        verifiedRuntime: false
      }
    };
  } catch (error) {
    console.error(
      "[LaunchAlly Analyzer]",
      error
    );

    return {
      valid: false,
      deployable: false,
      reason:
        error.message ||
        "Repository analysis failed.",
      analysisVersion: ANALYZER_VERSION
    };
  }
}
