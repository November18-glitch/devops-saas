
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import analyzeRepo from "./analyzeRepo.js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

function createTroubleshooting(reason) {
  const text = String(reason || "").toLowerCase();
  const fixes = [];

  if (
    text.includes("repository") ||
    text.includes("github") ||
    text.includes("not found") ||
    text.includes("404")
  ) {
    fixes.push(
      `GitHub repository could not be accessed.

Possible causes:
• Incorrect repository owner or name
• Repository URL contains an unsupported format
• Repository is private and GitHub access is unavailable
• GitHub token lacks the required permissions

Solutions:
• Check the repository URL
• Confirm that the repository exists
• Confirm that the repository is public
• Check the configured GITHUB_TOKEN if one is used`
    );
  }

  if (text.includes("framework")) {
    fixes.push(
      `Framework deployment issue.

Possible causes:
• Unsupported framework
• Incorrect framework detection
• Missing configuration files

Solutions:
• Check the framework and package.json
• Confirm the deployment configuration
• Review the detected build command`
    );
  }

  if (text.includes("workspace") || text.includes("root directory")) {
    fixes.push(
      `Project root configuration issue.

Possible causes:
• Application is inside a subfolder
• Monorepo root was selected incorrectly
• Workspace dependencies are not configured correctly

Solutions:
• Check the selected package.json location
• Confirm the Vercel root directory
• Check workspace dependency configuration`
    );
  }

  if (text.includes("build") || text.includes("install")) {
    fixes.push(
      `Build or dependency installation issue.

Possible causes:
• Missing or incorrect build script
• Dependency installation failure
• Incompatible package manager or lockfile
• Application build error

Solutions:
• Run the installation command locally
• Run the build command locally
• Check that the lockfile matches the package manager
• Review the Vercel build logs`
    );
  }

  if (text.includes("vercel") || text.includes("deployment")) {
    fixes.push(
      `Vercel deployment issue.

Possible causes:
• Invalid Vercel token
• GitHub repository not connected to the Vercel account
• Unsupported deployment configuration
• Vercel rejected the deployment request

Solutions:
• Check VERCEL_TOKEN
• Confirm GitHub integration permissions in Vercel
• Review the Vercel API error message
• Verify the deployment settings`
    );
  }

  if (fixes.length === 0) {
    fixes.push(
      `General troubleshooting:

• Check the repository URL
• Review the LaunchAlly analysis
• Verify deployment configuration
• Check GitHub access
• Review Vercel deployment logs`
    );
  }

  return fixes.join("\n\n");
}

function getDeploymentUrl(value) {
  if (!value || typeof value !== "string") {
    return null;
  }

  return value.startsWith("http://") || value.startsWith("https://")
    ? value
    : `https://${value}`;
}

function getProjectRoot(analysis) {
  // The newer analyzer provides the exact selected package.json path.
  if (typeof analysis.packagePath === "string") {
    const path = analysis.packagePath
      .replace(/\\/g, "/")
      .replace(/^\/+|\/+$/g, "");

    const directory = path.split("/").slice(0, -1).join("/");

    return directory || null;
  }

  // Backward compatibility with older analyzer results.
  if (Array.isArray(analysis.detected)) {
    const packageFile = analysis.detected.find(
      item =>
        typeof item === "string" &&
        item.endsWith("/package.json")
    );

    if (packageFile) {
      return packageFile
        .replace(/\\/g, "/")
        .replace(/\/package\.json$/, "");
    }
  }

  return null;
}

function getVercelFramework(analysis) {
  if (analysis.deploymentStrategy === "python") {
    return null;
  }

  if (
    analysis.framework === "react" &&
    analysis.outputDirectory === "dist"
  ) {
    return "vite";
  }

  return analysis.framework || null;
}

async function updateDeployment(
  deploymentId,
  status,
  logs,
  url = null,
  extra = {}
) {
  try {
    const update = {
      status,
      logs,
      ...extra
    };

    if (url) {
      update.url = url;
    }

    const { error } = await supabase
      .from("deployments")
      .update(update)
      .eq("deployment_id", deploymentId);

    if (error) {
      console.error("[UPDATE ERROR]", error.message);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[UPDATE ERROR]", error);
    return false;
  }
}

async function getGitHubRepository(owner, repo) {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28"
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const response = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    { headers }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(
        `GitHub repository "${owner}/${repo}" was not found or is not accessible with the configured GitHub credentials.`
      );
    }

    if (response.status === 401) {
      throw new Error(
        "GitHub authentication failed. Check GITHUB_TOKEN."
      );
    }

    if (response.status === 403) {
      throw new Error(
        "GitHub denied access. Check repository permissions or API rate limits."
      );
    }

    throw new Error(
      data.message || `GitHub request failed with status ${response.status}.`
    );
  }

  if (!data.id) {
    throw new Error(
      "GitHub returned repository information without a repository ID."
    );
  }

  return data;
}

export default async function handler(req, res) {
  const tempDeploymentId = randomUUID();
  let deploymentRecordCreated = false;

  try {
    if (req.method !== "POST") {
      return res.status(405).json({
        error: "Method not allowed"
      });
    }

    if (
      !process.env.SUPABASE_URL ||
      !process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      throw new Error("Supabase server configuration is missing.");
    }

    if (!process.env.VERCEL_TOKEN) {
      throw new Error("VERCEL_TOKEN is not configured.");
    }

    const {
      repoUrl,
      projectName,
      teamId,
      projectId
    } = req.body || {};

    // Validate before making any database queries.
    if (
      typeof repoUrl !== "string" ||
      !repoUrl.trim() ||
      typeof projectName !== "string" ||
      !projectName.trim() ||
      !teamId ||
      !projectId
    ) {
      return res.status(400).json({
        error: "Missing or invalid deployment fields."
      });
    }

    /*
    ==========================
    PROJECT VALIDATION
    ==========================
    */

    const {
      data: project,
      error: projectError
    } = await supabase
      .from("projects")
      .select("id, env_vars")
      .eq("id", projectId)
      .eq("team_id", teamId)
      .single();

    if (projectError || !project) {
      throw new Error(
        "Project not found or does not belong to this team."
      );
    }

    const projectEnv =
      project.env_vars &&
      typeof project.env_vars === "object" &&
      !Array.isArray(project.env_vars)
        ? project.env_vars
        : {};

    /*
    ==========================
    TEAM AND PLAN VALIDATION
    ==========================
    */

    const {
      data: team,
      error: teamError
    } = await supabase
      .from("teams")
      .select("owner_id")
      .eq("id", teamId)
      .single();

    if (teamError || !team?.owner_id) {
      throw new Error(
        "Team not found or team owner could not be identified."
      );
    }

    const {
      data: owner,
      error: ownerError
    } = await supabase
      .from("users")
      .select("plan")
      .eq("id", team.owner_id)
      .single();

    if (ownerError && ownerError.code !== "PGRST116") {
      throw new Error(
        "Unable to verify the team's subscription plan."
      );
    }

    if ((owner?.plan || "FREE").toUpperCase() === "FREE") {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const {
        count,
        error: countError
      } = await supabase
        .from("deployments")
        .select("*", {
          count: "exact",
          head: true
        })
        .eq("team_id", teamId)
        .gte("created_at", startOfMonth.toISOString());

      if (countError) {
        throw new Error(
          "Unable to verify the monthly deployment limit."
        );
      }

      if ((count || 0) >= 5) {
        return res.status(403).json({
          error: "Free plan allows only 5 deployments per month."
        });
      }
    }

    /*
    ==========================
    CREATE DEPLOYMENT RECORD
    ==========================
    */

    const {
      error: insertError
    } = await supabase
      .from("deployments")
      .insert({
        deployment_id: tempDeploymentId,
        project_id: projectId,
        team_id: teamId,
        status: "ANALYZING",
        logs: [
          "🔎 Checking repository...",
          "",
          `Repository: ${repoUrl.trim()}`
        ].join("\n")
      });

    if (insertError) {
      throw new Error(
        `Could not create deployment record: ${insertError.message}`
      );
    }

    deploymentRecordCreated = true;

    /*
    ==========================
    REPOSITORY ANALYSIS
    ==========================
    */

    const analysis = await analyzeRepo(repoUrl.trim());

    console.log("[ANALYSIS]", {
      valid: analysis?.valid,
      deployable: analysis?.deployable,
      owner: analysis?.owner,
      repo: analysis?.repo,
      framework: analysis?.framework,
      packagePath: analysis?.packagePath,
      analysisVersion: analysis?.analysisVersion
    });

    if (!analysis?.valid) {
      throw new Error(
        analysis?.reason || "Repository analysis failed."
      );
    }

    if (!analysis.deployable) {
      throw new Error(
        analysis.reason ||
        "This repository is not currently supported for deployment."
      );
    }

    // Normalize once more as a defensive measure.
    const githubOwner = String(analysis.owner || "").trim();
    const githubRepo = String(analysis.repo || "")
      .trim()
      .replace(/\.git$/i, "");

    if (!githubOwner || !githubRepo) {
      throw new Error(
        "Repository analysis did not return a valid GitHub owner and repository name."
      );
    }

    /*
    ==========================
    VERIFY GITHUB REPOSITORY
    ==========================
    */

    const github = await getGitHubRepository(
      githubOwner,
      githubRepo
    );

    const defaultBranch =
      analysis.defaultBranch ||
      github.default_branch ||
      "main";

    /*
    ==========================
    PREPARE VERCEL DEPLOYMENT
    ==========================
    */

    const vercelFramework = getVercelFramework(analysis);
    const rootDirectory = getProjectRoot(analysis);

    const safeProjectName = projectName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 45);

    if (!safeProjectName) {
      throw new Error(
        "Project name does not contain valid characters for a Vercel deployment."
      );
    }

    const deploymentName =
      `${safeProjectName}-${Date.now()}`.slice(0, 100);

    const projectSettings = {
      framework: vercelFramework,
      installCommand: analysis.installCommand || undefined,
      ...(analysis.buildCommand
        ? { buildCommand: analysis.buildCommand }
        : {}),
      ...(analysis.outputDirectory
        ? { outputDirectory: analysis.outputDirectory }
        : {}),
      ...(rootDirectory
        ? { rootDirectory }
        : {})
    };

    const vercelPayload = {
      name: deploymentName,
      gitSource: {
        type: "github",
        repoId: github.id,
        ref: defaultBranch
      },
      projectSettings,
      env: projectEnv
    };

    console.log("[VERCEL REQUEST]", {
      name: deploymentName,
      repository: `${githubOwner}/${githubRepo}`,
      repositoryId: github.id,
      branch: defaultBranch,
      framework: vercelFramework,
      rootDirectory,
      environmentVariableCount: Object.keys(projectEnv).length
    });

    await updateDeployment(
      tempDeploymentId,
      "BUILDING",
      [
        "🚀 Deployment started",
        "",
        `Repository: ${githubOwner}/${githubRepo}`,
        `Branch: ${defaultBranch}`,
        `Framework: ${analysis.framework || "Auto-detected"}`,
        `Package: ${analysis.packagePath || "Repository root"}`,
        `Install: ${analysis.installCommand || "Vercel default"}`,
        `Build: ${analysis.buildCommand || "Vercel default"}`,
        `Output: ${analysis.outputDirectory || "Vercel default"}`,
        "",
        "Sending deployment request to Vercel..."
      ].join("\n")
    );

    /*
    ==========================
    CREATE VERCEL DEPLOYMENT
    ==========================
    */

    const vercelRes = await fetch(
      "https://api.vercel.com/v13/deployments?skipAutoDetectionConfirmation=1",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.VERCEL_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(vercelPayload)
      }
    );

    const deployment = await vercelRes.json().catch(() => ({}));

    console.log("[VERCEL RESPONSE]", {
      status: vercelRes.status,
      id: deployment.id || null,
      readyState: deployment.readyState || null,
      error: deployment.error?.message || deployment.message || null
    });

    if (!vercelRes.ok) {
      throw new Error(
        deployment?.error?.message ||
        deployment?.message ||
        `Vercel rejected the deployment request (HTTP ${vercelRes.status}).`
      );
    }

    if (!deployment.id) {
      throw new Error(
        "Vercel accepted the request but did not return a deployment ID."
      );
    }

    const deploymentUrl = getDeploymentUrl(deployment.url);

    /*
    ==========================
    SAVE VERCEL DEPLOYMENT
    ==========================
    */

    const { error: saveError } = await supabase
      .from("deployments")
      .update({
        status: deployment.readyState || "BUILDING",
        url: deploymentUrl,
        vercel_deployment_id: deployment.id,
        logs: [
          "🚀 Deployment accepted by Vercel",
          "",
          `Deployment ID: ${deployment.id}`,
          `Repository: ${githubOwner}/${githubRepo}`,
          `Framework: ${analysis.framework || "Auto-detected"}`,
          `Root directory: ${rootDirectory || "/"}`,
          `URL: ${deploymentUrl || "Pending"}`
        ].join("\n")
      })
      .eq("deployment_id", tempDeploymentId);

    if (saveError) {
      console.error("[DEPLOYMENT SAVE ERROR]", saveError.message);

      throw new Error(
        "Vercel created the deployment, but LaunchAlly could not save its deployment details."
      );
    }

    return res.status(200).json({
      deploymentId: deployment.id,
      localDeploymentId: tempDeploymentId,
      url: deploymentUrl,
      analysis
    });

  } catch (err) {
    console.error("[DEPLOY ERROR]", err);

    const reason =
      err?.message || "Unknown deployment error.";

    if (deploymentRecordCreated) {
      await updateDeployment(
        tempDeploymentId,
        "ERROR",
        [
          "❌ Deployment failed",
          "",
          `Reason: ${reason}`,
          "",
          "Troubleshooting:",
          createTroubleshooting(reason)
        ].join("\n")
      );
    }

    return res.status(500).json({
      error: reason
    });
  }
}
