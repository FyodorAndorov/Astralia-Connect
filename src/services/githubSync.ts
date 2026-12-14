import type {
  GitHubConfig,
  GitHubRepoInfo,
  GitHubUserInfo,
  PendingUploadFile,
  SiteDatabase,
} from '../types/content.ts';
import { base64ToUtf8, utf8ToBase64 } from '../utils/crypto.ts';

const GITHUB_API = 'https://api.github.com';

function buildHeaders(token?: string): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token && token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

async function parseGitHubError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { message?: string; documentation_url?: string };
    if (res.status === 401) {
      return 'Token ไม่ถูกต้องหรือหมดอายุ กรุณาตรวจสอบ GitHub Personal Access Token อีกครั้ง';
    }
    if (res.status === 403) {
      return `ไม่มีสิทธิ์เข้าถึงหรือเกินโควต้า API (${data.message || 'Forbidden'}) — ตรวจสอบสิทธิ์ Contents: Read & Write`;
    }
    if (res.status === 404) {
      return `ไม่พบ Repository หรือ Branch ที่ระบุ (${data.message || 'Not Found'})`;
    }
    return data.message || `GitHub API Error (${res.status})`;
  } catch {
    return `GitHub API Error (${res.status})`;
  }
}

export interface VerifyConnectionResult {
  user: GitHubUserInfo;
  repo: GitHubRepoInfo;
  branchExists: boolean;
  canPush: boolean;
}

export async function verifyGitHubConnection(
  config: GitHubConfig
): Promise<VerifyConnectionResult> {
  if (!config.owner.trim() || !config.repo.trim()) {
    throw new Error('กรุณาระบุชื่อ Owner และ Repository');
  }
  if (!config.token.trim()) {
    throw new Error('กรุณาระบุ GitHub Personal Access Token (PAT)');
  }

  const headers = buildHeaders(config.token);

  const userRes = await fetch(`${GITHUB_API}/user`, { headers });
  if (!userRes.ok) throw new Error(await parseGitHubError(userRes));
  const user = (await userRes.json()) as GitHubUserInfo;

  const repoRes = await fetch(
    `${GITHUB_API}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}`,
    { headers }
  );
  if (!repoRes.ok) throw new Error(await parseGitHubError(repoRes));
  const repo = (await repoRes.json()) as GitHubRepoInfo;

  const branch = config.branch.trim() || repo.default_branch || 'main';
  const branchRes = await fetch(
    `${GITHUB_API}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/branches/${encodeURIComponent(branch)}`,
    { headers }
  );

  return {
    user,
    repo,
    branchExists: branchRes.ok,
    canPush: Boolean(repo.permissions?.push ?? true),
  };
}

export interface GitHubCommitSummary {
  sha: string;
  message: string;
  authorName: string;
  date: string;
  htmlUrl: string;
}

export async function fetchRecentCommits(
  config: GitHubConfig,
  limit = 6
): Promise<GitHubCommitSummary[]> {
  if (!config.owner || !config.repo) return [];
  const branch = config.branch || 'main';
  const res = await fetch(
    `${GITHUB_API}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/commits?sha=${encodeURIComponent(branch)}&per_page=${limit}`,
    { headers: buildHeaders(config.token) }
  );
  if (!res.ok) throw new Error(await parseGitHubError(res));
  const list = (await res.json()) as Array<{
    sha: string;
    html_url: string;
    commit: { message: string; author: { name: string; date: string } };
  }>;
  return list.map((item) => ({
    sha: item.sha.slice(0, 7),
    message: item.commit.message.split('\n')[0],
    authorName: item.commit.author.name,
    date: item.commit.author.date,
    htmlUrl: item.html_url,
  }));
}

export async function pullDatabaseFromGitHub(config: GitHubConfig): Promise<SiteDatabase> {
  const dataPath = (config.dataPath || 'public/data').replace(/^\/|\/$/g, '');
  const branch = config.branch || 'main';
  const filePath = `${dataPath}/database.json`;

  const res = await fetch(
    `${GITHUB_API}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${filePath}?ref=${encodeURIComponent(branch)}`,
    { headers: buildHeaders(config.token) }
  );
  if (!res.ok) throw new Error(await parseGitHubError(res));
  const payload = (await res.json()) as { content?: string; download_url?: string };

  if (payload.content) {
    const jsonText = base64ToUtf8(payload.content);
    return JSON.parse(jsonText) as SiteDatabase;
  }
  if (payload.download_url) {
    const rawRes = await fetch(payload.download_url);
    if (!rawRes.ok) throw new Error('ไม่สามารถดาวน์โหลดไฟล์ข้อมูลจาก GitHub ได้');
    return (await rawRes.json()) as SiteDatabase;
  }
  throw new Error('ไม่พบเนื้อหา database.json ใน Repository');
}

export interface PublishResult {
  commitSha: string;
  commitUrl: string;
  filesCommitted: number;
}

/**
 * Replaces temporary local base64 preview Data URLs in database JSON with clean
 * relative GitHub Pages asset paths (e.g. `./uploads/mods/file.webp`) right before commit.
 */
export function rewriteDatabaseUploadUrls(
  database: SiteDatabase,
  pendingUploads: PendingUploadFile[]
): SiteDatabase {
  const replacements = pendingUploads.filter(
    (u): u is PendingUploadFile & { previewDataUrl: string; publicRelativeUrl: string } =>
      Boolean(u.previewDataUrl && u.publicRelativeUrl)
  );
  if (replacements.length === 0) return database;

  let serialized = JSON.stringify(database);
  for (const item of replacements) {
    const encodedPreview = JSON.stringify(item.previewDataUrl);
    const encodedPublic = JSON.stringify(item.publicRelativeUrl);
    if (serialized.includes(encodedPreview)) {
      serialized = serialized.split(encodedPreview).join(encodedPublic);
    }
  }
  return JSON.parse(serialized) as SiteDatabase;
}

/**
 * Publishes database JSON files + all pending uploaded media/mod files
 * into GitHub in ONE clean atomic commit via the Git Data API.
 */
export async function publishToGitHub(
  config: GitHubConfig,
  database: SiteDatabase,
  pendingUploads: PendingUploadFile[],
  commitMessage: string
): Promise<PublishResult> {
  if (!config.owner || !config.repo || !config.token) {
    throw new Error('กรุณาตั้งค่า Owner, Repository และ Token ให้ครบก่อนเผยแพร่');
  }

  const owner = encodeURIComponent(config.owner.trim());
  const repo = encodeURIComponent(config.repo.trim());
  const branch = config.branch.trim() || 'main';
  const dataPath = (config.dataPath || 'public/data').replace(/^\/|\/$/g, '');
  const cleanDb = rewriteDatabaseUploadUrls(database, pendingUploads);
  const headers = {
    ...buildHeaders(config.token),
    'Content-Type': 'application/json',
  };

  // 1. Get latest commit ref on branch
  const refRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/git/ref/heads/${encodeURIComponent(branch)}`, {
    headers,
  });
  if (!refRes.ok) throw new Error(await parseGitHubError(refRes));
  const refData = (await refRes.json()) as { object: { sha: string } };
  const latestCommitSha = refData.object.sha;

  // 2. Get base tree SHA from latest commit
  const commitRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/git/commits/${latestCommitSha}`, {
    headers,
  });
  if (!commitRes.ok) throw new Error(await parseGitHubError(commitRes));
  const commitData = (await commitRes.json()) as { tree: { sha: string } };
  const baseTreeSha = commitData.tree.sha;

  // 3. Prepare modular JSON files + unified database.json
  const filesToCommit: Array<{ path: string; base64: string }> = [
    {
      path: `${dataPath}/database.json`,
      base64: utf8ToBase64(JSON.stringify(cleanDb, null, 2)),
    },
    {
      path: `${dataPath}/mods.json`,
      base64: utf8ToBase64(JSON.stringify(cleanDb.mods, null, 2)),
    },
    {
      path: `${dataPath}/programs.json`,
      base64: utf8ToBase64(JSON.stringify(cleanDb.programs || [], null, 2)),
    },
    {
      path: `${dataPath}/updates.json`,
      base64: utf8ToBase64(JSON.stringify(cleanDb.updates, null, 2)),
    },
    {
      path: `${dataPath}/ads.json`,
      base64: utf8ToBase64(JSON.stringify(cleanDb.ads, null, 2)),
    },
    {
      path: `${dataPath}/encyclopedia.json`,
      base64: utf8ToBase64(
        JSON.stringify(
          {
            categories: cleanDb.encyclopediaCategories,
            entries: cleanDb.encyclopedia,
          },
          null,
          2
        )
      ),
    },
    {
      path: `${dataPath}/articles.json`,
      base64: utf8ToBase64(JSON.stringify(cleanDb.articles, null, 2)),
    },
    {
      path: `${dataPath}/hub.json`,
      base64: utf8ToBase64(
        JSON.stringify(
          {
            resources: cleanDb.resources,
            faqs: cleanDb.faqs,
            statuses: cleanDb.statuses,
            announcements: cleanDb.announcements,
            customSections: cleanDb.customSections || [],
          },
          null,
          2
        )
      ),
    },
    {
      path: `${dataPath}/settings.json`,
      base64: utf8ToBase64(JSON.stringify(cleanDb.settings, null, 2)),
    },
  ];

  // Add queued binary uploads (images, mod files)
  for (const upload of pendingUploads) {
    const cleanPath = upload.path.replace(/^\/+/, '');
    filesToCommit.push({
      path: cleanPath,
      base64: upload.base64Content,
    });
  }

  // 4. Create Git Blobs in parallel batches
  const treeEntries: Array<{ path: string; mode: string; type: string; sha: string }> = [];
  for (const file of filesToCommit) {
    const blobRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/git/blobs`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        content: file.base64,
        encoding: 'base64',
      }),
    });
    if (!blobRes.ok) throw new Error(await parseGitHubError(blobRes));
    const blob = (await blobRes.json()) as { sha: string };
    treeEntries.push({
      path: file.path,
      mode: '100644',
      type: 'blob',
      sha: blob.sha,
    });
  }

  // 5. Create new Tree
  const treeRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/git/trees`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeEntries,
    }),
  });
  if (!treeRes.ok) throw new Error(await parseGitHubError(treeRes));
  const treeData = (await treeRes.json()) as { sha: string };

  // 6. Create Commit
  const newCommitRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/git/commits`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      message: commitMessage.trim() || `chore(content): update Astralia Connect data (${new Date().toISOString()})`,
      tree: treeData.sha,
      parents: [latestCommitSha],
    }),
  });
  if (!newCommitRes.ok) throw new Error(await parseGitHubError(newCommitRes));
  const newCommit = (await newCommitRes.json()) as { sha: string; html_url?: string };

  // 7. Update Branch Reference
  const updateRefRes = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/git/refs/heads/${encodeURIComponent(branch)}`,
    {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ sha: newCommit.sha }),
    }
  );
  if (!updateRefRes.ok) throw new Error(await parseGitHubError(updateRefRes));

  return {
    commitSha: newCommit.sha,
    commitUrl: `https://github.com/${config.owner}/${config.repo}/commit/${newCommit.sha}`,
    filesCommitted: filesToCommit.length,
  };
}

export async function createGitHubRelease(
  config: GitHubConfig,
  params: {
    tagName: string;
    name: string;
    body: string;
    prerelease: boolean;
  }
): Promise<{ html_url: string; id: number; tag_name: string }> {
  const owner = encodeURIComponent(config.owner.trim());
  const repo = encodeURIComponent(config.repo.trim());
  const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/releases`, {
    method: 'POST',
    headers: {
      ...buildHeaders(config.token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tag_name: params.tagName,
      target_commitish: config.branch || 'main',
      name: params.name,
      body: params.body,
      draft: false,
      prerelease: params.prerelease,
    }),
  });
  if (!res.ok) throw new Error(await parseGitHubError(res));
  return (await res.json()) as { html_url: string; id: number; tag_name: string };
}

/**
 * Loads the published static database bundled with GitHub Pages (`./data/database.json`),
 * and optionally checks raw.githubusercontent.com when repository settings are configured
 * so visitors immediately see newly published updates even before GitHub Actions finishes rebuilding.
 */
export async function fetchStaticDatabase(): Promise<SiteDatabase | null> {
  let staticDb: SiteDatabase | null = null;
  try {
    const res = await fetch(`./data/database.json?v=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as SiteDatabase;
      if (data && Array.isArray(data.mods) && data.settings) {
        staticDb = data;
      }
    }
  } catch {
    // ignore
  }

  // If GitHub repo is configured inside published settings, check raw.githubusercontent.com for fresher commits
  if (staticDb?.settings?.githubOwner && staticDb?.settings?.githubRepo) {
    try {
      const owner = encodeURIComponent(staticDb.settings.githubOwner);
      const repo = encodeURIComponent(staticDb.settings.githubRepo);
      const branch = encodeURIComponent(staticDb.settings.githubBranch || 'main');
      const dataPath = (staticDb.settings.githubDataPath || 'public/data').replace(/^\/|\/$/g, '');
      const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${dataPath}/database.json?v=${Date.now()}`;
      const rawRes = await fetch(rawUrl, { cache: 'no-store' });
      if (rawRes.ok) {
        const rawDb = (await rawRes.json()) as SiteDatabase;
        if (
          rawDb &&
          Array.isArray(rawDb.mods) &&
          rawDb.settings &&
          new Date(rawDb.lastModified).getTime() >= new Date(staticDb.lastModified).getTime()
        ) {
          return rawDb;
        }
      }
    } catch {
      // Fallback cleanly to bundled GitHub Pages static database
    }
  }

  return staticDb;
}
