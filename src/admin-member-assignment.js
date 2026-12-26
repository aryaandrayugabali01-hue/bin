function uuid(){return crypto.randomUUID();}
function requestContext(request){if(!request)return {};const cf=request.cf||{};return {ip:request.headers.get('CF-Connecting-IP')||null,city:cf.city||null,region:cf.region||null,country:cf.country||null,timezone:cf.timezone||null,userAgent:String(request.headers.get('User-Agent')||'').slice(0,240)};}
export async function claimAdminMember(env,admin,memberId,request=null){
  const targetId=String(memberId||'').trim();
  if(!admin||admin.role!=='admin'||!admin.id)return {ok:false,status:403,code:'FORBIDDEN'};
  const actorEpoch=Number(admin.sessionAuthEpoch);
  if(!Number.isSafeInteger(actorEpoch)||actorEpoch<0)return {ok:false,status:401,code:'SESSION_GENERATION_CHANGED'};
  if(!/^[0-9a-f-]{36}$/i.test(targetId))return {ok:false,status:404,code:'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED'};
  const assignmentId=uuid(),now=new Date().toISOString();
  const claim=env.DB.prepare(`INSERT OR IGNORE INTO admin_user_assignments(id,user_id,admin_id,status,assigned_at,assigned_by_id)
    SELECT ?,u.id,?,'ACTIVE',?,? FROM users u WHERE u.id=? AND u.role='user' AND u.status IN ('ACTIVE','FROZEN')
      AND EXISTS(SELECT 1 FROM users actor WHERE actor.id=? AND actor.role='admin' AND actor.status='ACTIVE' AND actor.auth_epoch=?)
      AND NOT EXISTS(SELECT 1 FROM admin_user_assignments a WHERE a.user_id=u.id AND a.status='ACTIVE')`).bind(assignmentId,admin.id,now,admin.id,targetId,admin.id,actorEpoch);
  const audit=env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
    SELECT ?,?,'ADMIN_MEMBER_ASSIGNED','USER',?,? WHERE changes()=1`).bind(uuid(),admin.id,targetId,JSON.stringify({assignmentId,adminId:admin.id,request:requestContext(request)}));
  const results=await env.DB.batch([claim,audit]),inserted=Number(results?.[0]?.meta?.changes||0)===1;
  if(!inserted){
    const actorStillCurrent=await env.DB.prepare(`SELECT 1 AS ok FROM users WHERE id=? AND role='admin' AND status='ACTIVE' AND auth_epoch=? LIMIT 1`).bind(admin.id,actorEpoch).first();
    if(!actorStillCurrent)return {ok:false,status:401,code:'SESSION_GENERATION_CHANGED'};
  }
  const current=await env.DB.prepare(`SELECT id,admin_id,status,assigned_at FROM admin_user_assignments WHERE user_id=? AND status='ACTIVE' LIMIT 1`).bind(targetId).first();
  if(!current||current.admin_id!==admin.id)return {ok:false,status:404,code:'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED'};
  return {ok:true,claimed:inserted,assignment:{id:current.id,userId:targetId,adminId:current.admin_id,status:current.status,assignedAt:current.assigned_at}};
}
export async function isMemberAssignedToAdmin(env,adminId,memberId){
  if(!adminId||!memberId)return false;
  return Boolean(await env.DB.prepare(`SELECT 1 AS ok FROM admin_user_assignments WHERE user_id=? AND admin_id=? AND status='ACTIVE' LIMIT 1`).bind(memberId,adminId).first());
}
