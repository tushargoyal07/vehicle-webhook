module.exports = {
    apps: [{
        name: 'vehicle-webhook',
        script: 'api.ts',
        interpreter: 'npx',
        interpreter_args: 'ts-node',
        instances: 1,
        autorestart: true,
        watch: false,
        max_memory_restart: '1G',
        env: {
            NODE_ENV: 'production',
            PORT: 3001
        }
    }]
};
