import {handleAI} from './ai.js';
import {handleAuth} from './auth.js';
export default {
  async fetch(request,env,ctx){
    const auth=await handleAuth(request,env);if(auth)return auth;
    const response=await handleAI(request,env,ctx);if(response)return response;
    if(new URL(request.url).pathname.startsWith('/api/'))return new Response('Not found',{status:404});
    return env.ASSETS.fetch(request);
  }
};
