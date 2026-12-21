import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {resolveGoogleAccount} from '../app/google-accounts.ts';

const google={sub:'google-1',email:'same@gmail.com',name:'Test account'};
const current={id:'owner',email:'same@gmail.com'};
function fixture(){
 const sql=new DatabaseSync(':memory:');
 sql.exec("CREATE TABLE settings (key TEXT PRIMARY KEY,value TEXT NOT NULL); CREATE TABLE profiles(id TEXT PRIMARY KEY,name TEXT); CREATE TABLE accounts(id TEXT PRIMARY KEY,gmail TEXT); INSERT INTO settings VALUES ('admin_user','owner'); INSERT INTO profiles VALUES ('owner','Existing'); INSERT INTO accounts VALUES ('owner','same@gmail.com');");
 const wrapped={prepare(query){const s=sql.prepare(query);return {bind(...args){return {first:()=>s.get(...args),run:()=>s.run(...args)}}}}};
 return {sql,wrapped};
}
test('matching email alone cannot take over an existing account',()=>{
 const {sql,wrapped}=fixture();
 assert.ok(resolveGoogleAccount(wrapped,'login',google,null,()=>true).error);
 const created=resolveGoogleAccount(wrapped,'register',google,null,()=>true);
 assert.ok(created.id);
 assert.notEqual(created.id,'owner');
 assert.equal(sql.prepare("SELECT value FROM settings WHERE key='admin_user'").get()?.value,'owner');
 assert.equal(resolveGoogleAccount(wrapped,'login',google,null,()=>true).id,created.id);
 assert.ok(resolveGoogleAccount(wrapped,'link',google,current,()=>true).error);
});
test('link must use a current session and preserves its original identity',()=>{
 const {sql,wrapped}=fixture();
 assert.ok(resolveGoogleAccount(wrapped,'link',google,null,()=>true).error);
 assert.ok(resolveGoogleAccount(wrapped,'link',google,current,()=>false).error);
 assert.ok(resolveGoogleAccount(wrapped,'login',google,null,()=>true).error);
 assert.deepEqual(resolveGoogleAccount(wrapped,'link',google,current,()=>true),current);
 assert.ok(resolveGoogleAccount(wrapped,'link',{...google,sub:'other'},current,()=>true).error);
 assert.ok(resolveGoogleAccount(wrapped,'login',google,current,()=>true).error);
 assert.ok(resolveGoogleAccount(wrapped,'login',google,null,()=>false).error);
 assert.deepEqual({...resolveGoogleAccount(wrapped,'login',{...google,email:'new@gmail.com'},null,()=>true)},current);
 assert.equal(sql.prepare("SELECT name FROM profiles WHERE id='owner'").get()?.name,'Existing');
});
