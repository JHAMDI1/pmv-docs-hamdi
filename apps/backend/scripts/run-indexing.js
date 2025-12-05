const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:5010/api/search/bulk-index-by-id';
const CHECKPOINT_FILE = path.join(__dirname, 'indexing_checkpoint.json');
const BATCH_SIZE = 50000;
const CHECKPOINT_INTERVAL = 100000;

async function run() {
    let lastId = 0;
    let totalProcessed = 0;
    let lastCheckpointLog = 0;

    // Read checkpoint if exists
    if (fs.existsSync(CHECKPOINT_FILE)) {
        try {
            const data = JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf8'));
            lastId = data.lastId || 0;
            totalProcessed = data.totalProcessed || 0;
            console.log(`🔄 Resuming from ID: ${lastId} (Processed so far: ${totalProcessed})`);
        } catch (e) {
            console.error('⚠️ Error reading checkpoint file, starting from 0');
        }
    } else {
        console.log('🚀 Starting fresh indexing...');
    }

    while (true) {
        try {
            const res = await fetch(`${API_URL}?batch=${BATCH_SIZE}&lastId=${lastId}`, {
                method: 'POST',
            });

            if (!res.ok) {
                throw new Error(`API Error: ${res.status} ${res.statusText}`);
            }

            const data = await res.json();

            if (!data.ok) {
                throw new Error(`Indexing Error: ${JSON.stringify(data)}`);
            }

            const count = data.count;
            const nextLastId = data.nextLastId;
            const took = data.took;

            if (count === 0) {
                console.log('✅ Indexing complete! No more items found.');
                break;
            }

            lastId = nextLastId;
            totalProcessed += count;

            // Save checkpoint
            fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify({ lastId, totalProcessed, timestamp: new Date() }, null, 2));

            // Log progress
            console.log(`📦 Indexed ${count} items (Took ${took}ms) - Next ID: ${lastId}`);

            // Special log every 100k
            if (totalProcessed - lastCheckpointLog >= CHECKPOINT_INTERVAL) {
                console.log(`\n🚩 [CHECKPOINT] ${totalProcessed} items processed successfully. State saved.\n`);
                lastCheckpointLog = totalProcessed;
            }

        } catch (error) {
            console.error('❌ Error:', error.message);
            console.log('⏳ Retrying in 5 seconds...');
            await new Promise(resolve => setTimeout(resolve, 5000));
        }
    }
}

run();
