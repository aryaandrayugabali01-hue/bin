import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/index.js';
const env={DB:{prepare(sql){assert.ok(sql==='SELECT 1 AS ok'||sql.includes('system_control'));return{first:async()=>sql.includes('system_control')?{is_paused:0}:{ok:1}};}}};
test('health route reports database connectivity and Koin preview is not active execution',async()=>{
 const response=await app.fetch(new Request('https://biner.my.id/api/health'),env,{});
 assert.equal(response.status,200);assert.equal(response.headers.get('Cache-Control'),'no-store');assert.equal(response.headers.get('X-Frame-Options'),'DENY');
 const body=await response.json();assert.equal(body.ok,true);assert.equal(body.database,true);assert.equal(body.mode,'KOIN_PREVIEW');
 assert.equal(body.realExecution,false);assert.equal(body.legacyFeatures,'DISABLED');assert.equal(body.koinEngine,'NOT_CONFIGURED');assert.equal(body.adminWinrate,'NOT_CONFIGURED');
});
test('readiness route reports schema capabilities separately from liveness',async()=>{
 const strippedEnv={DB:{prepare(sql){assert.ok(sql==='SELECT 1 AS ok'||sql.includes('system_control'));return{first:async()=>sql.includes('system_control')?{is_paused:0}:{ok:1}};}}};
 const stripped=await app.fetch(new Request('https://biner.my.id/api/ready'),strippedEnv,{});
 assert.equal(stripped.status,503);assert.equal(stripped.headers.get('Cache-Control'),'no-store');
 const strippedBody=await stripped.json();
 assert.equal(strippedBody.ok,false);assert.equal(strippedBody.readiness,'NOT_READY');
 assert.equal(strippedBody.checks.database,true);assert.equal(strippedBody.checks.control_table,false);
 assert.equal(strippedBody.checks.koin_tables,false);assert.equal(strippedBody.checks.topup_schema,false);
 const fullEnv={DB:{prepare(sql){assert.ok(sql==='SELECT 1 AS ok'||sql.includes('system_control'));return{first:async()=>sql.includes('system_control')?{ok:1,control_table_count:1,koin_table_count:8,topup_table_count:1,assignment_table_count:1,owner_guard_table_count:1,user_auth_epoch_columns:1}:{ok:1}};}}};
 const full=await app.fetch(new Request('https://biner.my.id/api/ready'),fullEnv,{});
 assert.equal(full.status,200);
 const fullBody=await full.json();
 assert.equal(fullBody.ok,true);assert.equal(fullBody.readiness,'READY');
 assert.deepEqual(fullBody.checks,{database:true,control_table:true,koin_tables:true,topup_schema:true,admin_assignment_schema:true,owner_guard_schema:true,auth_epoch_schema:true});
});
test('public config exposes approved Koin limits and keeps rounds disabled until backend completion',async()=>{
 const response=await app.fetch(new Request('https://biner.my.id/api/config'),env,{});
 assert.equal(response.status,200);assert.equal(response.headers.get('Cache-Control'),'no-store');
 const body=await response.json();assert.equal(body.app,'BINER Member v1.1');assert.equal(body.mode,'KOIN_PREVIEW');
 assert.equal(body.realExecution,false);assert.equal(body.legacyFeatures,'DISABLED');assert.equal(body.koin.initialProvisioning,0);assert.equal(body.koin.provisioning,'ADMIN_MANUAL');
 assert.equal(body.koin.precision,2);assert.equal(body.koin.minimumPerRound,100);assert.equal(body.koin.maximumPerRound,50000);
 assert.deepEqual(body.rounds.durationsSeconds,[15,30,45,60]);assert.deepEqual(body.rounds.hybridResolution,{enabled:false,reason:'MARKET_RESOLUTION_NOT_READY'});assert.equal(body.rounds.enabled,false);
 assert.equal(body.adminWinrate.global,'NOT_CONFIGURED');
});
