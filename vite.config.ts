import {defineConfig} from 'vite';
import {sites} from './scripts/vite/sites-vite-plugin';
import {configureToolEnvironment} from './scripts/tool-environment.mjs';
configureToolEnvironment(process.cwd());
const {cloudflare}=await import('@cloudflare/vite-plugin');
export default defineConfig({
  publicDir:'public',
  plugins:[sites({mockAuth:false}),cloudflare({inspectorPort:false,viteEnvironment:{name:'server'},config:{
    name:'fahm-ai',main:'./worker/index.js',compatibility_date:'2026-05-15',compatibility_flags:['nodejs_compat'],
    assets:{binding:'ASSETS',run_worker_first:['/api/*']},
    d1_databases:[{binding:'DB',database_name:'site-creator-d1',database_id:'00000000-0000-4000-8000-000000000000',migrations_dir:'drizzle'}]
  }})],
  build:{rollupOptions:{input:'scripts/client-entry.js'}},
});
