import cron from 'node-cron';
import ResultService from '../services/result.service.js';

const startCronJobs = () => {

    // Sync live results from External API every 1 minute
    cron.schedule('* * * * *', async () => {
        if (!process.env.TRUSTOPE_API_KEY && !process.env.MATKA_API_KEY) {
            return;
        }

        console.log('[Cron] Fetching live results from External API...');
        try {
            await ResultService.syncExternalResults();
        } catch (error) {
            console.error('[Cron] Error syncing external results:', error);
        }
    });

    console.log('Cron Jobs Initialized (External API result sync active)');
};

export default startCronJobs;

