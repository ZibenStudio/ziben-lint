import { vi } from 'vitest';

vi.mock('posthog-js');
vi.doMock('./client');
