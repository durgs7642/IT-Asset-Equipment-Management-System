
export const createSeedHistoryTable = async (client) => {
    await client.query(`
        CREATE TABLE IF NOT EXISTS seed_runs (
            id BIGSERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL UNIQUE,
            executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
    `);
};

export const isSeedExecuted = async (client, seedName) => {
    const result = await client.query(
        `SELECT id
         FROM seed_runs
         WHERE name = $1`,
        [seedName]
    );

    return result.rowCount > 0;
};

export const recordSeedExecution = async (client, seedName) => {
    await client.query(
        `INSERT INTO seed_runs (name)
         VALUES ($1)`,
        [seedName]
    );
};
