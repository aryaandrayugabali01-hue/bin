import { safeInt,nowIso,randomId,formatKoinMinor,publicRound,getEffectivePolicy,formatPercent } from './koin-engine-core.js';
import { createRound,reconcileDueKoinRounds,settleRound } from './koin-engine-rounds.js';
import { provisionKoin,updatePolicy } from './koin-engine-admin.js';
export { parseKoinMinor,formatKoinMinor,calculateKoinWinMinor,buildKoinQuotaSlots } from './koin-engine-core.js';
export { reconcileDueKoinRounds } from './koin-engine-rounds.js';

async function memberLedger(env,userId,url,json,fail) {
  const limit = safeInt(url.searchParams.get('limit') || '30',1,100);
  if (!limit) return fail('limit harus 1 sampai 100.',400,'INVALID_LIMIT');
  const before = String(url.searchParams.get('before') || '').trim();
  if (before && before.length>50) return fail('Cursor ledger tidak valid.',400,'INVALID_CURSOR');
  const result = await env.DB.prepare(`SELECT id,event_type,delta_available_minor,delta_reserved_minor,
      available_after_minor,reserved_after_minor,reference_type,reference_id,reason,created_at
    FROM koin_ledger WHERE user_id=? AND (?='' OR created_at<?)
    ORDER BY created_at DESC,id DESC LIMIT ?`).bind(userId,before,before,limit).all();
  return json({ok:true,items:(result.results||[]).map(row=>({
    id:row.id,event:row.event_type,availableDelta:formatKoinMinor(row.delta_available_minor),
    reservedDelta:formatKoinMinor(row.delta_reserved_minor),availableAfter:formatKoinMinor(row.available_after_minor),
    reservedAfter:formatKoinMinor(row.reserved_after_minor),referenceType:row.reference_type,
    referenceId:row.reference_id,reason:row.reason,createdAt:row.created_at
  }))});
}
export async function handleKoinApi({request,env,user,path,method,json,fail}) {
  const url = new URL(request.url);
  if (path.startsWith('/api/admin/koin/')) {
    if (user.role !== 'admin') return fail('Akses Admin diperlukan.',403,'FORBIDDEN');
    if (path==='/api/admin/koin/accounts' && method==='GET') {
      const limit=safeInt(url.searchParams.get('limit')||'100',1,200);
      if (!limit) return fail('limit harus 1 sampai 200.',400,'INVALID_LIMIT');
      const query=String(url.searchParams.get('q')||'').trim().slice(0,80);
      const rows=await env.DB.prepare(`SELECT u.id,u.display_name,u.phone,u.status,a.available_minor,a.reserved_minor,
          (a.available_minor+a.reserved_minor) AS total_minor,a.version
        FROM koin_accounts a JOIN users u ON u.id=a.user_id
        WHERE u.role='user' AND (?='' OR u.display_name LIKE '%'||?||'%' OR u.phone LIKE '%'||?||'%')
        ORDER BY u.created_at DESC LIMIT ?`).bind(query,query,query,limit).all();
      return json({ok:true,accounts:(rows.results||[]).map(r=>({userId:r.id,name:r.display_name,phone:r.phone,
        status:r.status,total:formatKoinMinor(r.total_minor),available:formatKoinMinor(r.available_minor),
        reserved:formatKoinMinor(r.reserved_minor),version:Number(r.version)}))});
    }
    if (path==='/api/admin/koin/provision' && method==='POST') {
      return provisionKoin({request,env,admin:user,body:await request.json().catch(()=>({})),json,fail});
    }
    if (path==='/api/admin/koin/policies' && method==='GET') {
      const [policies,audit]=await Promise.all([
        env.DB.prepare(`SELECT p.*,u.display_name AS target_name,a.display_name AS actor_name
          FROM koin_policies p LEFT JOIN users u ON u.id=p.target_user_id
          LEFT JOIN users a ON a.id=p.actor_user_id ORDER BY p.version DESC,p.created_at DESC LIMIT 200`).all(),
        env.DB.prepare(`SELECT l.id,l.actor_user_id,l.action,l.entity_type,l.entity_id,l.metadata_json,l.created_at,
            u.display_name AS actor_name,u.email AS actor_email
          FROM audit_logs l LEFT JOIN users u ON u.id=l.actor_user_id
          WHERE l.entity_type='KOIN_POLICY' ORDER BY l.created_at DESC LIMIT 200`).all()
      ]);
      const global=await env.DB.prepare(`SELECT * FROM koin_policies WHERE scope='GLOBAL' AND effective_at<=? ORDER BY version DESC LIMIT 1`).bind(nowIso()).first();
      return json({ok:true,global:global?{id:global.id,version:Number(global.version),winrate:formatPercent(global.target_winrate_bp),
        mode:global.distribution_mode,batchSize:Number(global.batch_size),active:Number(global.is_active)===1,
        paused:Number(global.is_paused)===1,effectiveAt:global.effective_at}:null,
        policies:(policies.results||[]).map(p=>({id:p.id,scope:p.scope,userId:p.target_user_id,
          targetName:p.target_name,version:Number(p.version),winrate:formatPercent(p.target_winrate_bp),
          mode:p.distribution_mode,batchSize:Number(p.batch_size),active:Number(p.is_active)===1,
          paused:Number(p.is_paused)===1,effectiveAt:p.effective_at,reason:p.reason,
          actorId:p.actor_user_id,actorName:p.actor_name,createdAt:p.created_at})),
        audit:(audit.results||[]).map(a=>({id:a.id,actorId:a.actor_user_id,actorName:a.actor_name,
          actorEmail:a.actor_email,action:a.action,entityId:a.entity_id,metadata:a.metadata_json,createdAt:a.created_at}))});
    }
    if (path==='/api/admin/koin/policies' && method==='POST') {
      return updatePolicy({request,env,admin:user,body:await request.json().catch(()=>({})),json,fail});
    }
    if (path==='/api/admin/koin/reconcile' && method==='POST') {
      const body=await request.json().catch(()=>({}));
      const limit=body.limit===undefined?100:safeInt(body.limit,1,500);
      if (!limit) return fail('limit harus 1 sampai 500.',400,'INVALID_LIMIT');
      const report=await reconcileDueKoinRounds(env,limit,user.id,'ADMIN');
      await env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
        VALUES(?,?,'KOIN_RECOVERY_RUN','KOIN_ENGINE',NULL,?)`)
        .bind(randomId(),user.id,JSON.stringify({processed:report.processed,settled:report.settled,
          reconciliationRequired:report.reconciliationRequired})).run();
      return json({ok:true,recovery:report});
    }
    if (path==='/api/admin/koin/rounds' && method==='GET') {
      const rows=await env.DB.prepare(`SELECT r.*,u.display_name FROM koin_rounds r
        JOIN users u ON u.id=r.user_id ORDER BY r.created_at DESC LIMIT 200`).all();
      return json({ok:true,rounds:(rows.results||[]).map(r=>({...publicRound(r),userId:r.user_id,userName:r.display_name}))});
    }
    return fail('Endpoint Koin Admin tidak ditemukan.',404,'NOT_FOUND');
  }
  if (path.startsWith('/api/koin/')) {
    if (user.role !== 'user') return fail('Endpoint ini khusus akun Member.',403,'FORBIDDEN');
    if (path==='/api/koin/account' && method==='GET') {
      await reconcileDueKoinRounds(env,25,user.id,'MEMBER_ACCOUNT_REFRESH',user.id);
      const account=await memberAccount(env,user.id);
      if (!account) return fail('Akun Koin belum tersedia.',409,'KOIN_ACCOUNT_MISSING');
      return json({ok:true,account});
    }
    if (path==='/api/koin/policy' && method==='GET') {
      const policy=await getEffectivePolicy(env,user.id,nowIso());
      if (policy.error) return json({ok:true,configured:false,paused:policy.error==='GLOBAL_PAUSED'});
      return json({ok:true,configured:true,disclosure:'SIMULASI KOIN NON-TUNAI. Hasil ronde mengikuti winrate simulasi yang dikonfigurasi Admin. Market Reference hanya referensi visual dan bukan penentu hasil.',
        effectiveWinrate:formatPercent(policy.effective),scope:policy.scope,
        source:policy.scope==='PER_USER'?'PENGATURAN KHUSUS AKUN':'GLOBAL',
        distributionMode:policy.mode,policyVersion:Number(policy.policyVersion),
        globalPolicyVersion:Number(policy.globalPolicyVersion),userPolicyVersion:policy.userPolicyVersion,
        policyEffectiveAt:policy.policyEffectiveAt,globalPolicyEffectiveAt:policy.globalPolicyEffectiveAt});
    }
    if (path==='/api/koin/ledger' && method==='GET') {
      return memberLedger(env,user.id,url,json,fail);
    }
    if (path==='/api/koin/rounds' && method==='GET') {
      await reconcileDueKoinRounds(env,50,user.id,'MEMBER_ROUND_REFRESH',user.id);
      const limit=safeInt(url.searchParams.get('limit')||'30',1,100);
      if (!limit) return fail('limit harus 1 sampai 100.',400,'INVALID_LIMIT');
      const rows=await env.DB.prepare(`SELECT * FROM koin_rounds WHERE user_id=?
        ORDER BY created_at DESC LIMIT ?`).bind(user.id,limit).all();
      return json({ok:true,rounds:(rows.results||[]).map(publicRound)});
    }
    if (path==='/api/koin/rounds' && method==='POST') {
      const body=await request.json().catch(()=>({}));
      return createRound({request,env,user,body,json,fail});
    }
    const detail=path.match(/^\/api\/koin\/rounds\/([0-9a-f-]{36})$/i);
    if (detail && method==='GET') {
      const owned=await env.DB.prepare('SELECT id FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1')
        .bind(detail[1],user.id).first();
      if (!owned) return fail('Ronde tidak ditemukan.',404,'ROUND_NOT_FOUND');
      await settleRound(env,detail[1],user.id,'MEMBER_ROUND_DETAIL').catch(()=>null);
      const row=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1')
        .bind(detail[1],user.id).first();
      return json({ok:true,round:publicRound(row)});
    }
  }
  return null;
}
export function getKoinPublicConfig(globalPolicy) {
  const configured=Boolean(globalPolicy && Number(globalPolicy.is_active)===1);
  const paused=configured && Number(globalPolicy.is_paused)===1;
  return {
    engine:'READY',
    initialProvisioning:0,
    provisioning:'ADMIN_MANUAL',
    minimumPerRound:100,
    maximumPerRound:50000,
    precision:2,
    rounds:{enabled:configured&&!paused,durationsSeconds:[15,30,45,60,300]},
    adminWinrate:{global:configured?'CONFIGURED':'NOT_CONFIGURED',perUser:'VERSIONED_OVERRIDE'},
    payoutFactor:{minimum:'0.85',maximum:'0.95',step:'0.01'}
  };
}
