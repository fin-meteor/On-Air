import { test, expect } from '@playwright/test';

const BASE_URL = process.env.E2E_BASE_URL ?? 'http://localhost:4173';

test.describe('Dashboard project lifecycle', () => {
  test('user can start custom project and see refreshed list', async ({ page }) => {
    const initialProjects = [
      {
        projectId: 'p-100',
        title: '기존 프로젝트',
        description: '테스트용 프로젝트',
        projectType: 'custom',
        status: 'completed',
        createdAt: '2025-11-10T09:00:00Z',
        updatedAt: '2025-11-10T09:00:00Z',
      },
    ];

    let projects = [...initialProjects];

    await page.addInitScript(({ user }) => {
      window.localStorage.setItem('onair_user', JSON.stringify(user));
      window.localStorage.setItem('onair_is_authenticated', 'true');
    }, {
      user: { userId: 'user-123', name: 'E2E Tester', loginId: 'tester' },
    });

    await page.route('**/api/dashboard/project', async (route) => {
      await route.fulfill({
        status: 200,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ projects }),
      });
    });

    await page.route('**/api/dashboard/project/start', async (route) => {
      const request = (await route.request().postDataJSON()) as { mode: 'manual' | 'custom' };
      const newProject = {
        projectId: 'p-new',
        title: request.mode === 'custom' ? '새 커스텀 프로젝트' : '새 스탠다드 프로젝트',
        description: '자동 생성된 프로젝트',
        projectType: request.mode,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      projects = [newProject, ...projects];

      await route.fulfill({
        status: 200,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ projectId: newProject.projectId }),
      });
    });

    await page.route('**/api/dashboard/project/edit', async (route) => {
      await route.fulfill({
        status: 200,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          status: 'ok',
          workflows: [],
        }),
      });
    });

    await page.goto(`${BASE_URL}/dashboard`);
    await expect(page.getByRole('heading', { name: '대시보드' })).toBeVisible();
    await expect(page.getByText('기존 프로젝트')).toBeVisible();

    await page.getByRole('button', { name: '새 프로젝트 시작' }).click();
    await page.getByRole('button', { name: '커스텀 더빙', exact: true }).click();

    await page.waitForURL('**/custom-dubbing');
    await page.goto(`${BASE_URL}/dashboard`);

    await expect(page.getByText('새 커스텀 프로젝트')).toBeVisible();
  });
});

