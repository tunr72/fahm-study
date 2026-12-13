export function accountStorageKey(key){let id='';try{id=sessionStorage.getItem('fahm-active-account-id')||'';}catch{}return id?`fahm-account:${id}:${key}`:key;}
