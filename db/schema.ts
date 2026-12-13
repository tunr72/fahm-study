import {sqliteTable,text,integer,index} from 'drizzle-orm/sqlite-core';
export const aiRequests=sqliteTable('ai_requests',{
  id:text('id').primaryKey(),
  visitor:text('visitor').notNull(),
  network:text('network').notNull(),
  kind:text('kind').notNull(),
  created:integer('created').notNull(),
},t=>[
  index('ai_kind_time').on(t.kind,t.created),
  index('ai_visitor_time').on(t.visitor,t.kind,t.created),
  index('ai_network_time').on(t.network,t.created),
]);
export const authUsers=sqliteTable('auth_users',{
  id:text('id').primaryKey(),email:text('email').notNull().unique(),passwordHash:text('password_hash').notNull(),passwordSalt:text('password_salt').notNull(),created:integer('created').notNull(),
});
export const authSessions=sqliteTable('auth_sessions',{
  tokenHash:text('token_hash').primaryKey(),userId:text('user_id').notNull().references(()=>authUsers.id,{onDelete:'cascade'}),created:integer('created').notNull(),expires:integer('expires').notNull(),
},t=>[index('auth_sessions_expiry').on(t.expires),index('auth_sessions_user').on(t.userId)]);
export const authAttempts=sqliteTable('auth_attempts',{
  id:integer('id').primaryKey({autoIncrement:true}),ipHash:text('ip_hash').notNull(),emailHash:text('email_hash').notNull(),created:integer('created').notNull(),
},t=>[index('auth_attempts_created').on(t.created)]);
