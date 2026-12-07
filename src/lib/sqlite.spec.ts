import { gzipSync } from 'node:zlib';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CURRENT_SQLITE_URL_FILENAME } from '$lib/constants';

const REQUIRED_TABLE_ROWS = [
	{ name: 'unified_cards' },
	{ name: 'card_sets' },
	{ name: 'card_cycles' },
	{ name: 'card_subtypes' }
];

const DB_V1_URL = 'https://example.com/db-v1.sqlite3.gz';
const DB_V2_URL = 'https://example.com/db-v2.sqlite3.gz';

const {
	sqlocalConstructorMock,
	runQueryMock,
	overwriteDatabaseFileMock,
	fetchPublishedDatabasesMock
} = vi.hoisted(() => {
	const runQueryMock = vi.fn();
	const overwriteDatabaseFileMock = vi.fn();
	const sqlocalConstructorMock = vi.fn(function () {
		return { sql: runQueryMock, overwriteDatabaseFile: overwriteDatabaseFileMock };
	});
	const fetchPublishedDatabasesMock = vi.fn();

	return {
		sqlocalConstructorMock,
		runQueryMock,
		overwriteDatabaseFileMock,
		fetchPublishedDatabasesMock
	};
});

vi.mock('sqlocal', () => ({
	SQLocal: sqlocalConstructorMock
}));

vi.mock('$lib/utils', () => ({
	fetch_published_databases: fetchPublishedDatabasesMock
}));

const createMockOpfs = () => {
	const files = new Map<string, string>();

	const root = {
		getFileHandle: async (name: string, options?: { create?: boolean }) => {
			if (!files.has(name)) {
				if (!options?.create) {
					throw new DOMException(`${name} not found`, 'NotFoundError');
				}
				files.set(name, '');
			}

			return {
				getFile: async () => ({
					text: async () => files.get(name) ?? ''
				}),
				createWritable: async () => ({
					write: async (content: string) => {
						files.set(name, content);
					},
					close: async () => {}
				})
			};
		}
	};

	return {
		files,
		storage: {
			getDirectory: async () => root
		}
	};
};

const createGzipResponse = (payload: string): Response =>
	new Response(gzipSync(Buffer.from(payload, 'utf8')));

const loadSqliteModule = async () => {
	vi.resetModules();
	return import('./sqlite');
};

describe('ensure_db_ready', () => {
	let opfs: ReturnType<typeof createMockOpfs>;
	let fetchMock: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		sqlocalConstructorMock.mockClear();
		runQueryMock.mockReset();
		overwriteDatabaseFileMock.mockReset().mockResolvedValue(undefined);
		fetchPublishedDatabasesMock.mockReset();

		opfs = createMockOpfs();
		fetchMock = vi.fn();

		vi.stubGlobal('navigator', { storage: opfs.storage });
		vi.stubGlobal('fetch', fetchMock);
		vi.spyOn(console, 'info').mockImplementation(() => {});
		vi.spyOn(console, 'log').mockImplementation(() => {});
		vi.spyOn(console, 'error').mockImplementation(() => {});
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('resolves with a saved database without waiting on published_databases', async () => {
		opfs.files.set(CURRENT_SQLITE_URL_FILENAME, DB_V1_URL);
		runQueryMock.mockResolvedValue(REQUIRED_TABLE_ROWS);
		fetchPublishedDatabasesMock.mockReturnValue(new Promise(() => {}));

		const sqlite = await loadSqliteModule();
		await sqlite.ensure_db_ready();

		expect(fetchPublishedDatabasesMock).toHaveBeenCalledTimes(1);
		expect(overwriteDatabaseFileMock).not.toHaveBeenCalled();
	});

	it('replaces a saved database in the background when a newer one is published', async () => {
		opfs.files.set(CURRENT_SQLITE_URL_FILENAME, DB_V1_URL);
		runQueryMock.mockResolvedValue(REQUIRED_TABLE_ROWS);
		fetchPublishedDatabasesMock.mockResolvedValue(DB_V2_URL);
		fetchMock.mockResolvedValue(createGzipResponse('fresh-sqlite-bytes'));

		const sqlite = await loadSqliteModule();
		await sqlite.ensure_db_ready();

		await vi.waitFor(() => {
			expect(opfs.files.get(CURRENT_SQLITE_URL_FILENAME)).toBe(DB_V2_URL);
		});
		const [database] = overwriteDatabaseFileMock.mock.calls[0];
		expect(new TextDecoder().decode(database)).toBe('fresh-sqlite-bytes');
	});

	it('waits for the download when no database is saved', async () => {
		runQueryMock.mockResolvedValueOnce([]).mockResolvedValueOnce(REQUIRED_TABLE_ROWS);
		fetchPublishedDatabasesMock.mockResolvedValue(DB_V1_URL);
		fetchMock.mockResolvedValue(createGzipResponse('cold-sqlite-bytes'));

		const sqlite = await loadSqliteModule();
		await sqlite.ensure_db_ready();

		expect(overwriteDatabaseFileMock).toHaveBeenCalledTimes(1);
		expect(opfs.files.get(CURRENT_SQLITE_URL_FILENAME)).toBe(DB_V1_URL);
	});
});
