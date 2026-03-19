import { http, HttpResponse } from 'msw';

export const projectsHandlers = [
  http.get('/api/projects', () => {
    return HttpResponse.json([
      {
        id: '1',
        name: 'Test Project',
        description: 'Test description',
        status: 'draft',
        createdAt: '2025-01-29T00:00:00Z',
        updatedAt: '2025-01-29T00:00:00Z',
        workflowCount: 0,
      },
    ]);
  }),

  http.post('/api/projects', async ({ request }) => {
    const body = await request.json() as any;
    return HttpResponse.json({
      id: '2',
      ...body,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      workflowCount: 0,
    }, { status: 201 });
  }),

  http.get('/api/projects/:id', ({ params }) => {
    const { id } = params;
    return HttpResponse.json({
      id,
      name: `Project ${id}`,
      description: 'Test project description',
      status: 'draft',
      createdAt: '2025-01-29T00:00:00Z',
      updatedAt: '2025-01-29T00:00:00Z',
      workflowCount: 2,
    });
  }),
];